import React, { useState } from "react";
import { School, ArrowRight, Lock, Mail, User, Briefcase, Loader2 } from "lucide-react";

interface SignUpViewProps {
  onAuthSuccess: (token: string, user: { id: string; name: string; email: string; department: string }) => void;
  onNavigateToSignIn: () => void;
}

export default function SignUpView({ onAuthSuccess, onNavigateToSignIn }: SignUpViewProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Computer Science");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      setError("Please fill out all registration fields.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, department, password }),
      });

      const data = await res.json();
      if (res.ok) {
        onAuthSuccess(data.token, data.user);
        alert("Administrator registration complete! Institutional session initialized.");
      } else {
        setError(data.error || "Failed to register administrator.");
      }
    } catch (err) {
      console.error("Sign-up error", err);
      setError("Unable to connect to EduPortal authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-inverse-surface flex items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Decorative vector meshes */}
      <div className="absolute w-[500px] h-[500px] bg-primary/20 rounded-full blur-3xl -top-40 -left-40 pointer-events-none"></div>
      <div className="absolute w-[500px] h-[500px] bg-primary-container/10 rounded-full blur-3xl -bottom-40 -right-40 pointer-events-none"></div>

      <div className="w-full max-w-md bg-white border border-outline-variant/30 rounded-2xl p-8 shadow-2xl relative z-10 animate-scale-up">
        
        {/* Branding header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-md">
            <School className="w-7 h-7" />
          </div>
          <h2 className="font-display font-extrabold text-xl text-on-background tracking-tight">
            Register Administrator
          </h2>
          <p className="text-xs text-on-surface-variant font-medium mt-1">
            Create an academic registrar credentials login profile.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600 font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Full Administrator Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Professor Albus Dumbledore"
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Institutional Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. name@eduportal.edu"
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                Department
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                >
                  <option>Computer Science</option>
                  <option>Natural Sciences</option>
                  <option>Economics</option>
                  <option>Humanities</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-2.5 rounded-lg text-xs font-bold hover:opacity-95 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50 mt-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Register &amp; Launch Console</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Navigation back to sign in */}
        <p className="text-center text-xs text-on-surface-variant mt-6">
          Already authorized?{" "}
          <button
            onClick={onNavigateToSignIn}
            className="text-primary font-bold hover:underline cursor-pointer"
          >
            Sign In Here
          </button>
        </p>
      </div>
    </div>
  );
}
