
import React, { useState } from 'react';
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, updateProfile } from 'firebase/auth';
import { User } from '../types';
import { auth } from '../services/firebase';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

  const syncWithBackend = async (idToken: string, fullName?: string) => {
    try {
      const response = await fetch(`${API_BASE}/auth/firebase/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ fullName }),
      });

      if (!response.ok) {
        return null;
      }

      return (await response.json()) as User;
    } catch (syncError) {
      console.error(syncError);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (isLogin) {
        const credential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        const firebaseUser = credential.user;
        const idToken = await firebaseUser.getIdToken();
        const backendUser = await syncWithBackend(idToken, firebaseUser.displayName || formData.fullName);
        const user: User = {
          id: backendUser?.id ?? firebaseUser.uid,
          fullName: backendUser?.fullName ?? firebaseUser.displayName ?? formData.fullName ?? 'User',
          email: backendUser?.email ?? firebaseUser.email ?? formData.email,
        };
        onLogin(user);
      } else {
        const credential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        if (formData.fullName) {
          await updateProfile(credential.user, { displayName: formData.fullName });
        }
        const idToken = await credential.user.getIdToken();
        const backendUser = await syncWithBackend(idToken, formData.fullName);
        const user: User = {
          id: backendUser?.id ?? credential.user.uid,
          fullName: backendUser?.fullName ?? formData.fullName ?? credential.user.displayName ?? 'User',
          email: backendUser?.email ?? credential.user.email ?? formData.email,
        };
        onLogin(user);
      }
    } catch (firebaseError: any) {
      console.error(firebaseError);
      const message = firebaseError?.code === 'auth/invalid-credential'
        ? 'Invalid email or password.'
        : firebaseError?.code === 'auth/email-already-in-use'
        ? 'User already exists with this email.'
        : firebaseError?.message || 'Authentication failed.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setIsSubmitting(true);

    try {
      const provider = new GoogleAuthProvider();
      const credential = await signInWithPopup(auth, provider);
      const firebaseUser = credential.user;
      const idToken = await firebaseUser.getIdToken();
      const backendUser = await syncWithBackend(idToken, firebaseUser.displayName || firebaseUser.email || 'User');
      const user: User = {
        id: backendUser?.id ?? firebaseUser.uid,
        fullName: backendUser?.fullName ?? firebaseUser.displayName ?? 'User',
        email: backendUser?.email ?? firebaseUser.email ?? '',
      };
      onLogin(user);
    } catch (firebaseError: any) {
      console.error(firebaseError);
      const message = firebaseError?.code === 'auth/popup-closed-by-user'
        ? 'Sign-in popup was closed.'
        : firebaseError?.message || 'Google sign-in failed.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">StudentHub</h1>
          <p className="text-slate-500 mt-2">{isLogin ? 'Welcome back! Please enter your details.' : 'Create an account to manage your students.'}</p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-100">
                {error}
              </div>
            )}
            
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-slate-50"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                required
                type="email"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-slate-50"
                placeholder="admin@university.edu"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
              <input
                required
                type="password"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-slate-50"
                placeholder="••••••••"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 transform active:scale-[0.98]"
            >
              {isSubmitting ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Or</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M23.49 12.27c0-.78-.07-1.5-.2-2.2H12v4.16h6.48c-.28 1.52-1.14 2.8-2.44 3.66v3h3.95c2.3-2.12 3.5-5.24 3.5-8.6z"
                  fill="#4285F4"
                />
                <path
                  d="M12 24c3.24 0 5.95-1.08 7.94-2.92l-3.95-3c-1.1.74-2.5 1.18-3.99 1.18-3.07 0-5.66-2.07-6.59-4.85H1.32v3.04C3.3 21.53 7.34 24 12 24z"
                  fill="#34A853"
                />
                <path
                  d="M5.41 14.41A7.2 7.2 0 0 1 5.03 12c0-.84.15-1.66.38-2.41V6.55H1.32A12 12 0 0 0 0 12c0 1.93.46 3.76 1.32 5.45l4.09-3.04z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 4.75c1.76 0 3.34.6 4.58 1.78l3.43-3.43C17.95 1.08 15.24 0 12 0 7.34 0 3.3 2.47 1.32 6.55l4.09 3.04C6.34 6.82 8.93 4.75 12 4.75z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
        
        <p className="text-center text-slate-400 text-xs mt-8">
          © 2024 StudentHub Management System. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Auth;
