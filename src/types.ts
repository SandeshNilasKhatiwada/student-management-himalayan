export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
}

export interface Student {
  id: string;
  name: string;
  enrolledCourse: string;
  date: string;
  status: "Enrolled" | "Completed" | "Dropped" | "On Leave" | "Graduated" | "Withdrawn";
  department: string;
  contactNumber: string;
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  credits: number;
  enrolledCount: number;
  maxCapacity: number;
}

export interface Transaction {
  id: string;
  studentName: string;
  studentId: string;
  type: string;
  amount: number;
  status: "Completed" | "Pending" | "Failed";
  date: string;
}
