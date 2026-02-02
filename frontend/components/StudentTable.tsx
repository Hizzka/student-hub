
import React from 'react';
import { Student } from '../types';

interface StudentTableProps {
  students: Student[];
  onDelete: (id: string) => void;
  onEdit: (student: Student) => void;
}

const StudentTable: React.FC<StudentTableProps> = ({ students, onDelete, onEdit }) => {
  if (students.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-50 rounded-full mb-6">
          <svg className="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-slate-900">No students matching criteria</h3>
        <p className="text-slate-500 mt-2 max-w-sm mx-auto">We couldn't find any student records for your current selection. Try clearing filters or adding a new student.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/50 border-b border-slate-200">
            <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Student Identity</th>
            <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Academic Info</th>
            <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">GPA</th>
            <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Enrollment</th>
            <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {students.map((student) => (
            <tr key={student.id} className="hover:bg-slate-50/80 transition-all group">
              <td className="px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm border border-indigo-100">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900">{student.firstName} {student.lastName}</span>
                    <span className="text-xs text-slate-500 font-medium">{student.email}</span>
                  </div>
                </div>
              </td>
              <td className="px-6 py-5">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-700">{student.major}</span>
                  <span className="text-xs text-slate-500 font-medium">{student.year}</span>
                </div>
              </td>
              <td className="px-6 py-5 text-center">
                <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold border ${
                  student.gpa >= 3.5 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                  student.gpa >= 2.5 ? 'bg-blue-50 text-blue-700 border-blue-100' : 
                  'bg-slate-50 text-slate-600 border-slate-200'
                }`}>
                  {student.gpa.toFixed(2)}
                </span>
              </td>
              <td className="px-6 py-5">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  student.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                  student.status === 'On Leave' ? 'bg-amber-100 text-amber-800' :
                  'bg-slate-200 text-slate-800'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    student.status === 'Active' ? 'bg-emerald-500' :
                    student.status === 'On Leave' ? 'bg-amber-500' :
                    'bg-slate-500'
                  }`}></span>
                  {student.status}
                </span>
              </td>
              <td className="px-6 py-5 text-right">
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button
                    onClick={() => onEdit(student)}
                    className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-all"
                    title="Edit record"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDelete(student.id)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="Delete record"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StudentTable;
