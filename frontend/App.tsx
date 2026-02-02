
import React, { useState, useEffect, useMemo } from 'react';
import { Student, User } from './types';
import StudentTable from './components/StudentTable';
import StudentForm from './components/StudentForm';
import Auth from './components/Auth';
import { filterStudentsWithAI } from './services/geminiService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('current_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [students, setStudents] = useState<Student[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [studentsError, setStudentsError] = useState<string | null>(null);

  const [isAdding, setIsAdding] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiMatchingIds, setAiMatchingIds] = useState<string[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

  const fetchStudents = async () => {
    setIsLoadingStudents(true);
    setStudentsError(null);
    try {
      const response = await fetch(`${API_BASE}/students`);
      if (!response.ok) {
        throw new Error(`Failed to load students (${response.status})`);
      }
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error(error);
      setStudentsError('Unable to load student records.');
    } finally {
      setIsLoadingStudents(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('current_session', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('current_session');
    }
  }, [currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleSaveStudent = async (studentData: Omit<Student, 'id' | 'enrollmentDate'>) => {
    const payload = {
      first_name: studentData.firstName,
      last_name: studentData.lastName,
      email: studentData.email,
      major: studentData.major,
      year: studentData.year,
      gpa: studentData.gpa,
      status: studentData.status,
    };

    try {
      if (editingStudent) {
        const response = await fetch(`${API_BASE}/students/${editingStudent.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Failed to update student (${response.status})`);
        }

        const updated = await response.json();
        setStudents(prev => prev.map(s => (s.id === updated.id ? updated : s)));
      } else {
        const response = await fetch(`${API_BASE}/students`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Failed to create student (${response.status})`);
        }

        const created = await response.json();
        setStudents(prev => [created, ...prev]);
      }

      closeForm();
    } catch (error) {
      console.error(error);
      alert('Could not save student. Please try again.');
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (!confirm('Are you sure you want to remove this student record? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/students/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok && response.status !== 204) {
        throw new Error(`Failed to delete student (${response.status})`);
      }

      setStudents(prev => prev.filter(s => s.id !== id));
      if (editingStudent?.id === id) closeForm();
    } catch (error) {
      console.error(error);
      alert('Could not delete student. Please try again.');
    }
  };

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student);
    setIsAdding(false);
    // Smooth scroll for mobile users
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setIsAdding(false);
    setEditingStudent(null);
  };

  const handleSmartSearch = async () => {
    if (!searchQuery.trim()) {
      setAiMatchingIds(null);
      return;
    }
    
    setIsSearching(true);
    try {
      const ids = await filterStudentsWithAI(students, searchQuery);
      setAiMatchingIds(ids);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  const filteredStudents = useMemo(() => {
    if (isLoadingStudents) return [];
    if (aiMatchingIds !== null) {
      return students.filter(s => aiMatchingIds.includes(s.id));
    }
    
    return students.filter(s => 
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.major.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery, aiMatchingIds, isLoadingStudents]);

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen pb-12 bg-[#fdfdfd]">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tighter uppercase">StudentHub</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-black text-slate-900 leading-none">{currentUser.fullName}</span>
              <span className="text-[10px] text-indigo-500 font-black uppercase tracking-widest mt-1">System Admin</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-500 transition-all p-2 hover:bg-red-50 rounded-xl group"
              title="Sign Out"
            >
              <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Academic Directory</h2>
            <p className="text-slate-500 font-medium text-lg italic">Comprehensive student management and analytics workspace.</p>
          </div>
          <button
            onClick={() => { setIsAdding(true); setEditingStudent(null); }}
            disabled={isAdding}
            className={`inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-black transition-all shadow-xl shadow-indigo-100 transform hover:-translate-y-1 active:translate-y-0 ${isAdding ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Register Student
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-5 rounded-3xl shadow-[0_10px_25px_-10px_rgba(0,0,0,0.05)] border border-slate-100 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-6 w-6 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Ask AI: 'Find active Computer Science students with GPA > 3.0'..."
                  className="block w-full pl-12 pr-4 py-4 border-none rounded-2xl text-base placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 transition-all font-bold text-slate-700"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (!e.target.value) setAiMatchingIds(null);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleSmartSearch()}
                />
              </div>
              <button 
                onClick={handleSmartSearch}
                disabled={isSearching}
                className={`px-8 py-4 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-black transition-all flex items-center justify-center gap-3 ${isSearching ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isSearching ? (
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                )}
                Run Intelligent Search
              </button>
            </div>

            {isLoadingStudents ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 font-bold">
                Loading student records...
              </div>
            ) : studentsError ? (
              <div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl p-6 font-bold">
                {studentsError}
              </div>
            ) : (
              <StudentTable 
                students={filteredStudents} 
                onDelete={handleDeleteStudent} 
                onEdit={handleEditStudent}
              />
            )}
          </div>

          <div className="space-y-8 sticky top-28">
            {(isAdding || editingStudent) ? (
              <StudentForm 
                initialData={editingStudent} 
                onSave={handleSaveStudent} 
                onCancel={closeForm} 
              />
            ) : (
              <>
                <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-800 rounded-3xl p-8 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group">
                  <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="font-black text-xs uppercase tracking-[0.2em] text-indigo-200">System Records</h3>
                      <div className="p-3 bg-white/15 rounded-2xl backdrop-blur-md">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                    </div>
                    <div className="text-6xl font-black mb-3 tracking-tighter">{students.length}</div>
                    <div className="flex items-center gap-2 text-indigo-200 text-sm font-black italic">
                      <span className="flex h-3 w-3 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                      </span>
                      Registered Students
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                  <h3 className="font-black text-slate-800 text-xs uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                    Quick Metrics
                  </h3>
                  <div className="space-y-8">
                    <div>
                      <div className="flex justify-between text-sm mb-3 font-black italic">
                        <span className="text-slate-400">ACTIVE STATUS</span>
                        <span className="text-emerald-600">
                          {students.filter(s => s.status === 'Active').length} Records
                        </span>
                      </div>
                      <div className="w-full bg-slate-50 rounded-full h-3 overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-full rounded-full transition-all duration-1000 ease-out" 
                          style={{ width: `${(students.filter(s => s.status === 'Active').length / students.length) * 100 || 0}%` }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-3 font-black italic">
                        <span className="text-slate-400">ACADEMIC LEAVE</span>
                        <span className="text-amber-600">
                          {students.filter(s => s.status === 'On Leave').length} Records
                        </span>
                      </div>
                      <div className="w-full bg-slate-50 rounded-full h-3 overflow-hidden">
                        <div 
                          className="bg-amber-500 h-full rounded-full transition-all duration-1000 ease-out" 
                          style={{ width: `${(students.filter(s => s.status === 'On Leave').length / students.length) * 100 || 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-indigo-500 rounded-lg">
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <span className="font-black text-xs uppercase tracking-widest text-slate-400">Developer Note</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed font-bold italic">
                    "This system now features <span className="text-indigo-400 underline decoration-2">full CRUD logic</span>. You can register, view, update, and delete students with persistent local storage and Gemini-powered filtering."
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
