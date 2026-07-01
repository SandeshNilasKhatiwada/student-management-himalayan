import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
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

// Ensure the data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getFilePath(filename: string): string {
  return path.join(DATA_DIR, filename);
}

function readJSON<T>(filename: string, defaultData: T): T {
  const filePath = getFilePath(filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), "utf-8");
    return defaultData;
  }
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content) as T;
  } catch (err) {
    console.error(`Error reading database file: ${filename}`, err);
    return defaultData;
  }
}

function writeJSON<T>(filename: string, data: T): void {
  const filePath = getFilePath(filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// SEED DATA PRESETS
const initialUsers: User[] = [
  {
    id: "user-1",
    name: "Admin User",
    email: "admin@eduportal.edu",
    password: "admin", // Simple plaintext matching for demo admin ease
    department: "Registrar's Office",
  }
];

const initialStudents: Student[] = [
  {
    id: "#STU-2024-001",
    name: "Julianne Davenport",
    enrolledCourse: "Advanced Quantum Mechanics",
    date: "Oct 24, 2023",
    status: "Enrolled",
    department: "Computer Science",
    contactNumber: "+1 (555) 012-3344",
  },
  {
    id: "#STU-2024-005",
    name: "Arthur K. Sterling",
    enrolledCourse: "Ethics in AI & Governance",
    date: "Oct 23, 2023",
    status: "Completed",
    department: "Natural Sciences",
    contactNumber: "+1 (555) 987-1122",
  },
  {
    id: "#STU-2024-012",
    name: "Lydia Morales",
    enrolledCourse: "Macroeconomic Forecasting",
    date: "Oct 23, 2023",
    status: "Dropped",
    department: "Economics",
    contactNumber: "+1 (555) 443-9090",
  },
  {
    id: "#STU-2024-019",
    name: "Thomas P. Vickers",
    enrolledCourse: "Discrete Mathematics III",
    date: "Oct 22, 2023",
    status: "Enrolled",
    department: "Computer Science",
    contactNumber: "+1 (555) 232-1100",
  },
  {
    id: "#STU-2024-024",
    name: "Sarah Finnegan",
    enrolledCourse: "Comparative Literature",
    date: "Oct 21, 2023",
    status: "Enrolled",
    department: "Humanities",
    contactNumber: "+1 (555) 777-8899",
  },
  {
    id: "#STU-2023-0041",
    name: "Julianne Smithers",
    enrolledCourse: "Introduction to Computer Science",
    date: "Oct 24, 2023",
    status: "Enrolled",
    department: "Computer Science",
    contactNumber: "+1 (555) 012-3344",
  },
  {
    id: "#STU-2023-0089",
    name: "Marcus L. Thorne",
    enrolledCourse: "Macroeconomics & Global Markets",
    date: "Oct 23, 2023",
    status: "On Leave",
    department: "Economics",
    contactNumber: "+1 (555) 987-1122",
  },
  {
    id: "#STU-2022-1250",
    name: "Elena D’Amico",
    enrolledCourse: "Quantum Mechanics Laboratory",
    date: "Oct 23, 2023",
    status: "Graduated",
    department: "Natural Sciences",
    contactNumber: "+1 (555) 443-9090",
  },
  {
    id: "#STU-2023-0911",
    name: "Aaron H. Patterson",
    enrolledCourse: "Advanced Calculus II",
    date: "Oct 22, 2023",
    status: "Enrolled",
    department: "Computer Science",
    contactNumber: "+1 (555) 232-1100",
  },
  {
    id: "#STU-2023-0102",
    name: "Sarah K. Jenkins",
    enrolledCourse: "Renaissance Art History",
    date: "Oct 21, 2023",
    status: "Withdrawn",
    department: "Humanities",
    contactNumber: "+1 (555) 777-8899",
  }
];

const initialCourses: Course[] = [
  {
    id: "CS101",
    title: "Introduction to Computer Science",
    instructor: "Dr. Sarah Jenkins",
    credits: 4.0,
    enrolledCount: 28,
    maxCapacity: 30
  },
  {
    id: "MTH204",
    title: "Advanced Calculus II",
    instructor: "Prof. Michael Chen",
    credits: 3.0,
    enrolledCount: 12,
    maxCapacity: 25
  },
  {
    id: "BIO105",
    title: "Molecular Biology Fundamentals",
    instructor: "Dr. Elena Rodriguez",
    credits: 4.0,
    enrolledCount: 45,
    maxCapacity: 50
  },
  {
    id: "ECO110",
    title: "Macroeconomics & Global Markets",
    instructor: "Prof. Robert Walmsley",
    credits: 3.0,
    enrolledCount: 30,
    maxCapacity: 30
  },
  {
    id: "PHY301",
    title: "Quantum Mechanics Laboratory",
    instructor: "Dr. Neil Bohr",
    credits: 5.0,
    enrolledCount: 18,
    maxCapacity: 20
  },
  {
    id: "ART220",
    title: "Renaissance Art History",
    instructor: "Dr. Lisa Gherardini",
    credits: 3.0,
    enrolledCount: 15,
    maxCapacity: 15
  }
];

const initialTransactions: Transaction[] = [
  {
    id: "#TRX-94021",
    studentName: "Elena Martinez",
    studentId: "22-0491-B",
    type: "Tuition Fee",
    amount: 4500.00,
    status: "Completed",
    date: "Oct 24, 2023"
  },
  {
    id: "#TRX-94022",
    studentName: "Julian Waters",
    studentId: "23-1102-C",
    type: "Library Fine",
    amount: 25.50,
    status: "Pending",
    date: "Oct 24, 2023"
  },
  {
    id: "#TRX-94023",
    studentName: "Sarah Lousie",
    studentId: "21-8843-A",
    type: "Tuition Fee",
    amount: 1200.00,
    status: "Failed",
    date: "Oct 23, 2023"
  },
  {
    id: "#TRX-94024",
    studentName: "David Beck",
    studentId: "22-0112-D",
    type: "Lab Usage",
    amount: 150.00,
    status: "Completed",
    date: "Oct 23, 2023"
  }
];

// Data access functions implementing MVC Model
export const DB = {
  getUsers: (): User[] => readJSON<User[]>("users.json", initialUsers),
  saveUsers: (users: User[]): void => writeJSON<User[]>("users.json", users),

  getStudents: (): Student[] => readJSON<Student[]>("students.json", initialStudents),
  saveStudents: (students: Student[]): void => writeJSON<Student[]>("students.json", students),

  getCourses: (): Course[] => readJSON<Course[]>("courses.json", initialCourses),
  saveCourses: (courses: Course[]): void => writeJSON<Course[]>("courses.json", courses),

  getTransactions: (): Transaction[] => readJSON<Transaction[]>("transactions.json", initialTransactions),
  saveTransactions: (transactions: Transaction[]): void => writeJSON<Transaction[]>("transactions.json", transactions),
};
