
export type StudentStatus = 'Active' | 'On Leave' | 'Graduated';

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  major: string;
  year: string;
  gpa: number;
  status: StudentStatus;
  enrollmentDate: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  password?: string; // In a real app, this wouldn't be handled like this
}

export interface StudentFilters {
  searchQuery: string;
  major: string;
  status: string;
}
