import React, { useState } from "react";
import { School, ArrowRight, Lock, Mail, Loader2 } from "lucide-react";

interface SignInViewProps {
  onAuthSuccess: (token: string, user: { id: string; name: string; email: string; department: string }) => void;
  onNavigateToSignUp: () => void;
}

export default function SignInView({ onAuthSuccess, onNavigateToSignUp }: SignInViewProps) {
  const [email, setEmail] = useState("admin@eduportal.edu");
  const [password, setPassword] = useState("password");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        onAuthSuccess(data.token, data.user);
      } else {
        setError(data.error || "Authentication failed. Double check your registrar credentials.");
      }
    } catch (err) {
      console.error("Sign-in error", err);
      setError("Unable to connect to EduPortal central services.");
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
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-md">
            <School className="w-7 h-7" />
          </div>
          <h2 className="font-display font-extrabold text-2xl text-on-background tracking-tight">
            EduPortal Console
          </h2>
          <p className="text-xs text-on-surface-variant font-medium mt-1">
            Student Management System &amp; Academic Registrar
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600 font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="e.g. registrar@eduportal.edu"
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                Console Password
              </label>
              <span className="text-[10px] text-primary font-bold hover:underline cursor-pointer">
                Forgot password?
              </span>
            </div>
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-2.5 rounded-lg text-xs font-bold hover:opacity-95 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50 mt-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Sign In to Console</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Credentials hints for easy testing */}
        <div className="mt-6 p-3 bg-surface-container-low border border-outline-variant rounded-lg text-[11px] text-on-surface-variant font-medium">
          <p className="font-bold text-primary mb-1">Registrar Sandbox Account:</p>
          <p>Email: <span className="font-mono text-xs text-on-surface font-semibold select-all">admin@eduportal.edu</span></p>
          <p>Password: <span className="font-mono text-xs text-on-surface font-semibold select-all">password</span></p>
        </div>

        {/* Navigation to sign up */}
        <p className="text-center text-xs text-on-surface-variant mt-6">
          Need secondary administrator authorization?{" "}
          <button
            onClick={onNavigateToSignUp}
            className="text-primary font-bold hover:underline cursor-pointer"
          >
            Register Here
          </button>
        </p>
      </div>
    </div>
  );
}
