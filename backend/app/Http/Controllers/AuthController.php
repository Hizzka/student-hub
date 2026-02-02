<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request): Response
    {
        $data = $request->validate([
            'fullName' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        $user = User::create([
            'name' => $data['fullName'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
        ]);

        return response($this->toPayload($user), 201);
    }

    public function login(Request $request): Response
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response(['message' => 'Invalid email or password.'], 401);
        }

        return response($this->toPayload($user), 200);
    }

    public function firebaseSync(Request $request): Response
    {
        $token = $request->bearerToken();
        if (!$token) {
            return response(['message' => 'Missing Firebase token.'], 401);
        }

        $tokenInfo = Http::get('https://oauth2.googleapis.com/tokeninfo', [
            'id_token' => $token,
        ]);

        if (!$tokenInfo->ok()) {
            return response(['message' => 'Invalid Firebase token.'], 401);
        }

        $payload = $tokenInfo->json();
        $projectId = config('services.firebase.project_id');

        if ($projectId && (($payload['aud'] ?? null) !== $projectId)) {
            return response(['message' => 'Firebase token audience mismatch.'], 401);
        }

        $firebaseUid = $payload['user_id'] ?? $payload['sub'] ?? null;
        if (!$firebaseUid) {
            return response(['message' => 'Firebase user id missing.'], 422);
        }

        $email = $payload['email'] ?? $request->input('email');
        $name = $request->input('fullName')
            ?? $payload['name']
            ?? $payload['email']
            ?? 'User';

        $user = User::where('firebase_uid', $firebaseUid)->first();

        if (!$user && $email) {
            $user = User::where('email', $email)->first();
        }

        if ($user) {
            $user->firebase_uid = $firebaseUid;
            if ($email) {
                $user->email = $email;
            }
            $user->name = $name;
            $user->save();
        } else {
            $user = User::create([
                'firebase_uid' => $firebaseUid,
                'name' => $name,
                'email' => $email ?? Str::uuid().'@example.com',
                'password' => Hash::make(Str::random(32)),
            ]);
        }

        return response($this->toPayload($user), 200);
    }

    /**
     * @return array<string, string>
     */
    private function toPayload(User $user): array
    {
        return [
            'id' => $user->uuid,
            'firebaseUid' => $user->firebase_uid,
            'fullName' => $user->name,
            'email' => $user->email,
        ];
    }
}