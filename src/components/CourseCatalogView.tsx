import React, { useEffect, useState } from "react";
import { Plus, Filter, Users, Award, BookOpen, ChevronLeft, ChevronRight, X, Trash2, Calendar, Layout, Check, MoreVertical } from "lucide-react";
import { Course } from "../types";

export default function CourseCatalogView() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState(12);

  // Form Inputs
  const [formData, setFormData] = useState({
    id: "",
    title: "",
    instructor: "",
    credits: 3.0,
    enrolledCount: 0,
    maxCapacity: 30,
  });

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/courses");
      if (res.ok) {
        setCourses(await res.json());
      }
    } catch (err) {
      console.error("Error fetching courses", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.id || !formData.title || !formData.instructor) return;

    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsCreateOpen(false);
        setFormData({
          id: "",
          title: "",
          instructor: "",
          credits: 3.0,
          enrolledCount: 0,
          maxCapacity: 30,
        });
        fetchCourses();
        alert("Course created successfully in master curriculum database!");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create course");
      }
    } catch (err) {
      console.error("Error creating course", err);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm(`Are you sure you want to securely remove ${courseId} from the master curriculum?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchCourses();
        alert("Course successfully removed from catalog.");
      }
    } catch (err) {
      console.error("Error removing course", err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-on-surface mb-1">Course &amp; Subject Catalog</h2>
          <p className="text-sm text-on-surface-variant">
            Manage curriculum modules, faculty assignments, and enrollment capacities for the 2024 Academic Year.
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => alert("Filters option can be customized via Department load settings.")}
            className="flex items-center gap-2 px-4 py-2.5 border border-outline-variant rounded-lg text-xs font-semibold text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg text-xs font-semibold hover:opacity-95 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Course</span>
          </button>
        </div>
      </div>

      {/* Grid Layout (Courses left, sidebar right) */}
      <div className="grid grid-cols-12 gap-6">
        {/* Course Cards Grid */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {loading ? (
            <div className="bg-white rounded-xl border border-outline-variant p-12 text-center text-on-surface-variant">
              <Plus className="w-6 h-6 animate-spin text-primary mx-auto mb-2" />
              <p className="text-sm">Fetching catalog curriculum...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="bg-white rounded-xl border border-outline-variant p-12 text-center text-on-surface-variant">
              <p className="text-sm font-medium">No courses found in database records.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map((course) => {
                const isFull = course.enrolledCount >= course.maxCapacity;
                const fillRatio = (course.enrolledCount / course.maxCapacity) * 100;

                return (
                  <div 
                    key={course.id} 
                    className="bg-white border border-outline-variant rounded-xl p-5 hover:border-primary/40 hover:shadow-md transition-all group flex flex-col justify-between"
                  >
                    <div>
                      {/* Badge / Capacity Status */}
                      <div className="flex justify-between items-start mb-4">
                        <span className="px-2 py-1 bg-secondary-container text-on-secondary-container text-[10px] font-bold uppercase rounded tracking-wider shadow-sm">
                          {course.id}
                        </span>
                        
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          isFull 
                            ? "bg-red-50 text-red-600 border-red-200" 
                            : "bg-surface-container-high text-on-surface-variant border-outline-variant/60"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isFull ? "bg-red-500 animate-pulse" : "bg-primary"}`}></span>
                          <span>{isFull ? "FULL" : `${course.enrolledCount}/${course.maxCapacity} Enrolled`}</span>
                        </div>
                      </div>

                      <h3 className="font-display font-bold text-sm text-on-surface mb-1 group-hover:text-primary transition-colors line-clamp-1">
                        {course.title}
                      </h3>
                      
                      <div className="flex items-center gap-2 mb-4 text-xs text-on-surface-variant font-medium">
                        <Users className="w-3.5 h-3.5 text-outline" />
                        <span>{course.instructor}</span>
                      </div>
                    </div>

                    {/* Footer action bar */}
                    <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-on-surface font-semibold">
                        <Award className="w-4 h-4 text-primary" />
                        <span>{course.credits.toFixed(1)} Credits</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleDeleteCourse(course.id)}
                          className="p-1.5 text-on-surface-variant hover:text-red-500 transition-colors hover:bg-red-50 rounded cursor-pointer"
                          title="Remove Course"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer p-1">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side Schedule & Department Snapshot */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          
          {/* Weekly schedule */}
          <div className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
              <h4 className="font-display font-bold text-sm text-on-surface">Active Slots</h4>
              <div className="flex gap-1">
                <button className="p-1 hover:bg-surface-container-high rounded transition-colors text-on-surface-variant cursor-pointer">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className="p-1 hover:bg-surface-container-high rounded transition-colors text-on-surface-variant cursor-pointer">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="p-4">
              {/* Calendar Grid */}
              <div className="flex justify-between mb-4">
                {[
                  { day: "Mon", date: 12 },
                  { day: "Tue", date: 13 },
                  { day: "Wed", date: 14 },
                  { day: "Thu", date: 15 },
                  { day: "Fri", date: 16 }
                ].map((item) => (
                  <div 
                    key={item.date} 
                    onClick={() => setSelectedDay(item.date)}
                    className="text-center cursor-pointer group"
                  >
                    <p className="text-[9px] font-bold text-on-surface-variant/70 uppercase mb-1">{item.day}</p>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                      selectedDay === item.date 
                        ? "bg-primary text-white shadow-md font-extrabold" 
                        : "hover:bg-surface-container-high text-on-surface"
                    }`}>
                      {item.date}
                    </div>
                  </div>
                ))}
              </div>

              {/* Slot Items list */}
              <div className="space-y-3 pt-2">
                <div className="relative pl-3 border-l-2 border-primary">
                  <p className="text-[9px] font-bold text-primary uppercase">09:00 - 10:30</p>
                  <p className="text-xs text-on-surface font-bold">CS101: Comp Sci</p>
                  <p className="text-[10px] text-on-surface-variant/80 font-medium">Lab Hall A</p>
                </div>
                <div className="relative pl-3 border-l-2 border-outline">
                  <p className="text-[9px] font-bold text-on-surface-variant uppercase">11:00 - 12:30</p>
                  <p className="text-xs text-on-surface font-bold">ECO110: Macro</p>
                  <p className="text-[10px] text-on-surface-variant/80 font-medium">Lecture Room 4</p>
                </div>
                <div className="relative pl-3 border-l-2 border-primary-container">
                  <p className="text-[9px] font-bold text-primary-container uppercase">14:00 - 16:00</p>
                  <p className="text-xs text-on-surface font-bold">PHY301: Quantum</p>
                  <p className="text-[10px] text-on-surface-variant/80 font-medium">Science Annex</p>
                </div>
              </div>
            </div>

            <div className="p-3 bg-surface-container-low border-t border-outline-variant/60 text-center">
              <button 
                onClick={() => alert("Displaying master university scheduling index...")}
                className="w-full text-xs text-primary font-bold hover:underline cursor-pointer"
              >
                View Full Schedule
              </button>
            </div>
          </div>

          {/* Department Load progress widgets */}
          <div className="bg-white border border-outline-variant rounded-xl p-5 shadow-sm">
            <h4 className="font-display font-bold text-sm text-on-surface mb-4">Department Load</h4>
            <div className="space-y-4 text-xs font-semibold">
              <div>
                <div className="flex justify-between mb-1 text-on-surface">
                  <span>Computer Science</span>
                  <span className="text-on-surface-variant">92%</span>
                </div>
                <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden shadow-inner">
                  <div className="bg-primary h-full w-[92%] rounded-full"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1 text-on-surface">
                  <span>Natural Sciences</span>
                  <span className="text-on-surface-variant">74%</span>
                </div>
                <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden shadow-inner">
                  <div className="bg-primary-container h-full w-[74%] rounded-full"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1 text-on-surface">
                  <span>Economics</span>
                  <span className="text-red-600">100%</span>
                </div>
                <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden shadow-inner">
                  <div className="bg-red-500 h-full w-full rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Evaluation Period Promotion Banner */}
          <div className="relative bg-inverse-surface rounded-xl p-6 overflow-hidden min-h-[160px] flex flex-col justify-end shadow-md">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <BookOpen className="w-16 h-16 text-white rotate-12" />
            </div>
            <h5 className="text-white font-display font-bold text-sm relative z-10 mb-1">
              Faculty Evaluation Period
            </h5>
            <p className="text-outline-variant text-[11px] relative z-10 mb-4 font-medium leading-relaxed">
              Review cycle for the Spring semester starts next week. Ensure all syllabus updates are submitted.
            </p>
            <button 
              onClick={() => alert("Evaluation portal initialized. Please sync syllabus files.")}
              className="w-fit px-4 py-2 bg-white text-primary text-[10px] font-bold rounded-lg relative z-10 hover:bg-surface-container transition-colors cursor-pointer uppercase tracking-wider"
            >
              Start Review
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Contextual action bar */}
      <div className="mt-8 flex flex-col md:flex-row items-center justify-between bg-surface-container border border-outline-variant p-4 rounded-xl shadow-sm gap-4">
        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-500 text-white flex items-center justify-center font-bold text-[10px]">SJ</div>
            <div className="w-8 h-8 rounded-full border-2 border-white bg-primary text-white flex items-center justify-center font-bold text-[10px]">MC</div>
            <div className="w-8 h-8 rounded-full border-2 border-white bg-primary-container text-on-primary-container flex items-center justify-center text-[10px] font-extrabold">+12</div>
          </div>
          <span className="text-on-surface-variant italic">
            14 faculty members are currently editing the catalog.
          </span>
        </div>
        
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="text-on-surface-variant/60">Auto-saved: Live</span>
          <button 
            onClick={() => alert("Catalog catalog.pdf generated successfully.")}
            className="px-4 py-2 border border-outline-variant bg-white text-on-surface rounded-lg hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            Export Catalog (PDF)
          </button>
          <button 
            onClick={() => alert("Catalog modifications pushed to institutional server databases successfully.")}
            className="px-5 py-2 bg-primary text-white rounded-lg hover:opacity-95 shadow-md cursor-pointer"
          >
            Publish Updates
          </button>
        </div>
      </div>

      {/* MODAL: Create New Course */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-outline-variant shadow-2xl max-w-lg w-full overflow-hidden animate-scale-up">
            <div className="bg-surface-container-low p-6 border-b border-outline-variant flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-on-surface">Create New Catalog Module</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-on-surface-variant hover:text-primary cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Catalog ID
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS101"
                    value={formData.id}
                    onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Course Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Intro to Computer Science"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Assigned Instructor
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Sarah Jenkins"
                  value={formData.instructor}
                  onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Credits
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={formData.credits}
                    onChange={(e) => setFormData({ ...formData, credits: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Initial Enrolled
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.enrolledCount}
                    onChange={(e) => setFormData({ ...formData, enrolledCount: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Max Capacity
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.maxCapacity}
                    onChange={(e) => setFormData({ ...formData, maxCapacity: parseInt(e.target.value, 10) || 30 })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-outline-variant text-on-surface-variant rounded-lg text-xs font-semibold hover:bg-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:opacity-95 shadow-sm cursor-pointer"
                >
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
