import React, { useState, useEffect } from "react";
import { Plus, Search, Eye, Edit, Trash2, ShieldAlert, X, Check, RefreshCw, Smartphone, GraduationCap, FileText, CheckCircle } from "lucide-react";
import { Student, Course } from "../types";

export default function StudentDirectoryView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedDept, setSelectedDept] = useState("All Departments");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Form / Modal States
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // New Student Input States
  const [formData, setFormData] = useState({
    name: "",
    enrolledCourse: "Introduction to Computer Science",
    status: "Enrolled" as Student["status"],
    department: "Computer Science",
    contactNumber: "",
  });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const url = new URL("/api/students", window.location.origin);
      url.searchParams.append("department", selectedDept);
      url.searchParams.append("status", selectedStatus);
      url.searchParams.append("search", searchQuery);
      url.searchParams.append("page", String(currentPage));
      url.searchParams.append("limit", "5");

      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        setStudents(data.students);
        setTotalStudents(data.total);
        setTotalPages(data.pages);
      }
    } catch (err) {
      console.error("Error fetching students", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/courses");
      if (res.ok) {
        setCourses(await res.json());
      }
    } catch (err) {
      console.error("Error fetching courses", err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [selectedDept, selectedStatus, searchQuery, currentPage]);

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsRegisterOpen(false);
        setFormData({
          name: "",
          enrolledCourse: "Introduction to Computer Science",
          status: "Enrolled",
          department: "Computer Science",
          contactNumber: "",
        });
        setCurrentPage(1);
        fetchStudents();
        alert("Student registered successfully! Profile ID generated dynamically.");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to register student");
      }
    } catch (err) {
      console.error("Error creating student", err);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    try {
      const res = await fetch(`/api/students/${selectedStudent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsEditOpen(false);
        setSelectedStudent(null);
        fetchStudents();
        alert("Student record updated successfully.");
      }
    } catch (err) {
      console.error("Error updating student", err);
    }
  };

  const handleDeleteClick = async (studentId: string) => {
    if (!confirm("Are you sure you want to securely archive this student's academic record?")) {
      return;
    }

    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchStudents();
        alert("Student record archived successfully.");
      }
    } catch (err) {
      console.error("Error deleting student", err);
    }
  };

  const openEditModal = (student: Student) => {
    setSelectedStudent(student);
    setFormData({
      name: student.name,
      enrolledCourse: student.enrolledCourse,
      status: student.status,
      department: student.department,
      contactNumber: student.contactNumber,
    });
    setIsEditOpen(true);
  };

  const openViewModal = (student: Student) => {
    setSelectedStudent(student);
    setIsViewOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Control Bar */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-2xl font-bold text-on-surface">Student Directory</h2>
          <p className="text-sm text-on-surface-variant">
            Manage institutional records and academic profiles of enrolled students.
          </p>
        </div>

        {/* Filters and Registration Action */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              Department
            </label>
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-white border border-outline-variant rounded-lg px-3 py-2 text-xs focus:border-primary focus:ring-1 focus:ring-primary outline-none min-w-[180px] shadow-sm cursor-pointer"
            >
              <option>All Departments</option>
              <option>Computer Science</option>
              <option>Natural Sciences</option>
              <option>Economics</option>
              <option>Humanities</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-white border border-outline-variant rounded-lg px-3 py-2 text-xs focus:border-primary focus:ring-1 focus:ring-primary outline-none min-w-[150px] shadow-sm cursor-pointer"
            >
              <option>All Statuses</option>
              <option value="Enrolled">Enrolled</option>
              <option value="On Leave">On Leave</option>
              <option value="Graduated">Graduated</option>
              <option value="Withdrawn">Withdrawn</option>
              <option value="Completed">Completed</option>
              <option value="Dropped">Dropped</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              Search Text
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="text"
                placeholder="Search name, ID..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-white border border-outline-variant rounded-lg pl-9 pr-4 py-2 text-xs focus:border-primary focus:ring-1 focus:ring-primary outline-none max-w-[180px] shadow-sm"
              />
            </div>
          </div>

          <button
            onClick={() => setIsRegisterOpen(true)}
            className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-lg text-xs font-semibold hover:opacity-95 transition-all shadow-sm self-end h-[36px] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register New Student</span>
          </button>
        </div>
      </section>

      {/* Main Content: Data Table */}
      <div className="bg-white border border-outline-variant rounded-xl overflow-hidden flex flex-col shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="px-6 py-4 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Student ID
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Full Name
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Major / Department
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Contact Number
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider text-center">
                  Status
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-on-surface-variant">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                      <span>Syncing student directory...</span>
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-on-surface-variant">
                    No student records located matching the selected filters.
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const initials = student.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
                  const statusStyles =
                    student.status === "Enrolled" ? "bg-green-100 text-green-700 border-green-200" :
                    student.status === "On Leave" ? "bg-amber-100 text-amber-700 border-amber-200" :
                    student.status === "Graduated" ? "bg-indigo-100 text-indigo-700 border-indigo-200" :
                    student.status === "Withdrawn" ? "bg-gray-100 text-gray-700 border-gray-200" :
                    student.status === "Completed" ? "bg-blue-100 text-blue-700 border-blue-200" :
                    "bg-red-100 text-red-700 border-red-200";

                  return (
                    <tr key={student.id} className="hover:bg-surface-container-low/30 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-on-surface-variant font-medium">
                        {student.id}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shadow-sm">
                            {initials}
                          </div>
                          <span className="font-semibold text-on-surface text-xs">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-on-surface text-xs font-medium">
                        <span className="block">{student.enrolledCourse}</span>
                        <span className="text-[10px] text-on-surface-variant font-normal uppercase tracking-wider">
                          {student.department}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-on-surface-variant text-xs font-medium">
                        {student.contactNumber}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusStyles} shadow-sm`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openViewModal(student)}
                            className="p-1.5 text-on-surface-variant hover:text-primary transition-colors hover:bg-surface-container-high rounded cursor-pointer"
                            title="View Profile"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(student)}
                            className="p-1.5 text-on-surface-variant hover:text-secondary transition-colors hover:bg-surface-container-high rounded cursor-pointer"
                            title="Edit Record"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(student.id)}
                            className="p-1.5 text-on-surface-variant hover:text-red-600 transition-colors hover:bg-red-50 rounded cursor-pointer"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <footer className="bg-surface-container-low border-t border-outline-variant px-6 py-4 flex items-center justify-between">
          <p className="text-xs text-on-surface-variant font-medium">
            Showing <strong className="text-on-surface">{(currentPage - 1) * 5 + 1}-{Math.min(currentPage * 5, totalStudents)}</strong> of <strong className="text-on-surface">{totalStudents}</strong> student records
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1 || loading}
              className="px-3 py-1.5 border border-outline-variant rounded-lg text-xs font-semibold bg-white text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Previous
            </button>
            <span className="text-xs font-semibold text-on-surface">
              Page {currentPage} of {totalPages || 1}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages || loading}
              className="px-3 py-1.5 border border-outline-variant rounded-lg text-xs font-semibold bg-white text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
            </button>
          </div>
        </footer>
      </div>

      {/* Statistics Mini Bento Row */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-outline-variant p-5 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-on-surface-variant font-semibold text-xs uppercase tracking-wider">Total Enrolled</span>
            <GraduationCap className="w-5 h-5 text-primary" />
          </div>
          <p className="text-2xl font-bold text-on-surface">1,284</p>
          <p className="text-[10px] text-green-600 font-bold flex items-center gap-1 mt-1">
            <span>↑ +3.2% from last sem</span>
          </p>
        </div>

        <div className="bg-white border border-outline-variant p-5 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-on-surface-variant font-semibold text-xs uppercase tracking-wider">Active Applications</span>
            <FileText className="w-5 h-5 text-secondary animate-pulse" />
          </div>
          <p className="text-2xl font-bold text-on-surface">456</p>
          <p className="text-[10px] text-on-surface-variant font-medium mt-1">Processing current intake</p>
        </div>

        <div className="bg-white border border-outline-variant p-5 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-on-surface-variant font-semibold text-xs uppercase tracking-wider">Retention Rate</span>
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-on-surface">94.2%</p>
          <p className="text-[10px] text-green-600 font-bold flex items-center gap-1 mt-1">
            <span>✓ Industry standard high</span>
          </p>
        </div>

        <div className="bg-white border border-outline-variant p-5 rounded-xl shadow-sm border-l-4 border-l-red-500">
          <div className="flex items-center justify-between mb-2">
            <span className="text-on-surface-variant font-semibold text-xs uppercase tracking-wider">Outstanding Fees</span>
            <ShieldAlert className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-2xl font-bold text-on-surface">$12,400</p>
          <p className="text-[10px] text-red-500 font-semibold flex items-center gap-1 mt-1">
            <span>⚠ 12 accounts flagged</span>
          </p>
        </div>
      </section>

      {/* MODAL: Register New Student */}
      {isRegisterOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-outline-variant shadow-2xl max-w-lg w-full overflow-hidden animate-scale-up">
            <div className="bg-surface-container-low p-6 border-b border-outline-variant flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-on-surface">Register New Administrator Student</h3>
              <button onClick={() => setIsRegisterOpen(false)} className="text-on-surface-variant hover:text-primary cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Full Student Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Julianne Davenport"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Department
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                  >
                    <option>Computer Science</option>
                    <option>Natural Sciences</option>
                    <option>Economics</option>
                    <option>Humanities</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Admission Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as Student["status"] })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                  >
                    <option value="Enrolled">Enrolled</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Withdrawn">Withdrawn</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Course Assignment
                </label>
                <select
                  value={formData.enrolledCourse}
                  onChange={(e) => setFormData({ ...formData, enrolledCourse: e.target.value })}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.title}>
                      {course.id} - {course.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Contact Number
                </label>
                <input
                  type="text"
                  placeholder="+1 (555) 012-3344"
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                />
              </div>

              <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsRegisterOpen(false)}
                  className="px-4 py-2 border border-outline-variant text-on-surface-variant rounded-lg text-xs font-semibold hover:bg-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:opacity-95 shadow-sm cursor-pointer"
                >
                  Save Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Student */}
      {isEditOpen && selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-outline-variant shadow-2xl max-w-lg w-full overflow-hidden animate-scale-up">
            <div className="bg-surface-container-low p-6 border-b border-outline-variant flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-on-surface">Edit Student Record: {selectedStudent.id}</h3>
              <button onClick={() => setIsEditOpen(false)} className="text-on-surface-variant hover:text-primary cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Full Student Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Department
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                  >
                    <option>Computer Science</option>
                    <option>Natural Sciences</option>
                    <option>Economics</option>
                    <option>Humanities</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as Student["status"] })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                  >
                    <option value="Enrolled">Enrolled</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Withdrawn">Withdrawn</option>
                    <option value="Completed">Completed</option>
                    <option value="Dropped">Dropped</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Enrolled Course
                </label>
                <select
                  value={formData.enrolledCourse}
                  onChange={(e) => setFormData({ ...formData, enrolledCourse: e.target.value })}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.title}>
                      {course.id} - {course.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Contact Number
                </label>
                <input
                  type="text"
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                />
              </div>

              <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 border border-outline-variant text-on-surface-variant rounded-lg text-xs font-semibold hover:bg-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:opacity-95 shadow-sm cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: View Profile Details */}
      {isViewOpen && selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-outline-variant shadow-2xl max-w-md w-full overflow-hidden animate-scale-up">
            <div className="bg-surface-container-low p-6 border-b border-outline-variant flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-on-surface uppercase tracking-wider">
                Student Enrollment Dossier
              </h3>
              <button onClick={() => setIsViewOpen(false)} className="text-on-surface-variant hover:text-primary cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4 border-b border-outline-variant/40 pb-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xl shadow-inner">
                  {selectedStudent.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-display font-bold text-md text-on-surface">{selectedStudent.name}</h4>
                  <p className="text-xs font-mono text-on-surface-variant/80">{selectedStudent.id}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-xs">
                <div>
                  <p className="text-[10px] text-outline uppercase font-semibold">Department</p>
                  <p className="font-semibold text-on-surface mt-0.5">{selectedStudent.department}</p>
                </div>
                <div>
                  <p className="text-[10px] text-outline uppercase font-semibold">Dossier Status</p>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-primary-container/20 text-primary font-bold mt-0.5">
                    {selectedStudent.status}
                  </span>
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] text-outline uppercase font-semibold">Primary Curriculum Module</p>
                  <p className="font-semibold text-on-surface mt-0.5">{selectedStudent.enrolledCourse}</p>
                </div>
                <div>
                  <p className="text-[10px] text-outline uppercase font-semibold">Registered On</p>
                  <p className="font-semibold text-on-surface mt-0.5">{selectedStudent.date}</p>
                </div>
                <div>
                  <p className="text-[10px] text-outline uppercase font-semibold">Contact Registry</p>
                  <p className="font-semibold text-on-surface mt-0.5 flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-primary" />
                    {selectedStudent.contactNumber}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-end">
                <button
                  onClick={() => setIsViewOpen(false)}
                  className="px-5 py-2.5 bg-primary text-white rounded-lg text-xs font-semibold hover:opacity-95 shadow-sm cursor-pointer"
                >
                  Close Dossier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
