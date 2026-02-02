<?php

namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class StudentController extends Controller
{
    public function index(): Response
    {
        $students = Student::orderByDesc('id')->get()->map(fn (Student $student) => $this->toPayload($student));

        return response($students, 200);
    }

    public function store(Request $request): Response
    {
        $data = $this->validatePayload($request, true);
        $data['enrollment_date'] = $data['enrollment_date'] ?? now()->toDateString();

        $student = Student::create($data);

        return response($this->toPayload($student), 201);
    }

    public function show(Student $student): Response
    {
        return response($this->toPayload($student), 200);
    }

    public function update(Request $request, Student $student): Response
    {
        $data = $this->validatePayload($request, false, $student->id);
        $student->update($data);

        return response($this->toPayload($student->fresh()), 200);
    }

    public function destroy(Student $student): Response
    {
        $student->delete();

        return response(null, 204);
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePayload(Request $request, bool $isCreate, ?int $studentId = null): array
    {
        $emailRule = 'unique:students,email';
        if (!$isCreate && $studentId) {
            $emailRule = 'unique:students,email,' . $studentId;
        }

        return $request->validate([
            'first_name' => [$isCreate ? 'required' : 'sometimes', 'string', 'max:255'],
            'last_name' => [$isCreate ? 'required' : 'sometimes', 'string', 'max:255'],
            'email' => [$isCreate ? 'required' : 'sometimes', 'email', 'max:255', $emailRule],
            'major' => [$isCreate ? 'required' : 'sometimes', 'string', 'max:255'],
            'year' => [$isCreate ? 'required' : 'sometimes', 'string', 'max:255'],
            'gpa' => [$isCreate ? 'required' : 'sometimes', 'numeric', 'min:0', 'max:4.0'],
            'status' => [$isCreate ? 'required' : 'sometimes', 'string', 'max:255', 'in:Active,On Leave,Graduated'],
            'enrollment_date' => ['nullable', 'date'],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function toPayload(Student $student): array
    {
        return [
            'id' => (string) $student->id,
            'firstName' => $student->first_name,
            'lastName' => $student->last_name,
            'email' => $student->email,
            'major' => $student->major,
            'year' => $student->year,
            'gpa' => $student->gpa,
            'status' => $student->status,
            'enrollmentDate' => optional($student->enrollment_date)->format('Y-m-d'),
        ];
    }
}