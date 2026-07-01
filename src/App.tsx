import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DashboardView from "./components/DashboardView";
import StudentDirectoryView from "./components/StudentDirectoryView";
import CourseCatalogView from "./components/CourseCatalogView";
import FinancialTransactionsView from "./components/FinancialTransactionsView";
import SignInView from "./components/SignInView";
import SignUpView from "./components/SignUpView";
import { User } from "./types";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [searchVal, setSearchVal] = useState<string>("");
  const [isInitializing, setIsInitializing] = useState<boolean>(true);

  // Validate session on mount
  useEffect(() => {
    const checkSession = async () => {
      const savedToken = localStorage.getItem("eduportal-token");
      if (!savedToken) {
        setIsInitializing(false);
        return;
      }

      try {
        const res = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        });

        if (res.ok) {
          const userData = await res.json();
          setToken(savedToken);
          setUser(userData);
          setIsAuthenticated(true);
        } else {
          // Token expired or invalid
          localStorage.removeItem("eduportal-token");
        }
      } catch (err) {
        console.error("Session restoration failed", err);
      } finally {
        setIsInitializing(false);
      }
    };

    checkSession();
  }, []);

  const handleAuthSuccess = (newToken: string, newUser: User) => {
    localStorage.setItem("eduportal-token", newToken);
    setToken(newToken);
    setUser(newUser);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("eduportal-token");
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setActiveTab("dashboard");
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-inverse-surface flex flex-col items-center justify-center p-6 text-white font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold tracking-wide text-outline-variant">
            Validating Secure EduPortal Session...
          </p>
        </div>
      </div>
    );
  }

  // Not authenticated layouts
  if (!isAuthenticated) {
    if (authMode === "signup") {
      return (
        <SignUpView
          onAuthSuccess={handleAuthSuccess}
          onNavigateToSignIn={() => setAuthMode("signin")}
        />
      );
    }
    return (
      <SignInView
        onAuthSuccess={handleAuthSuccess}
        onNavigateToSignUp={() => setAuthMode("signup")}
      />
    );
  }

  // Dynamic header properties based on active tab
  const getHeaderProps = () => {
    switch (activeTab) {
      case "students":
        return {
          title: "Academic Student Directory",
          placeholder: "Search students in database...",
        };
      case "courses":
        return {
          title: "Curriculum & Course Catalog",
          placeholder: "Search syllabus, classes...",
        };
      case "transactions":
        return {
          title: "Institutional Ledger Logs",
          placeholder: "Search ledger IDs, reference codes...",
        };
      default:
        return {
          title: "Registrar Console Summary",
          placeholder: "Search administrative actions...",
        };
    }
  };

  const headerProps = getHeaderProps();

  return (
    <div className="min-h-screen bg-background text-on-background flex font-sans">
      
      {/* 1. Sidebar Panel */}
      <Sidebar
        currentTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setSearchVal(""); // reset search between views
        }}
        adminName={user?.name || "Administrator"}
        adminDept={user?.department || "Academic Registrar"}
        onLogout={handleLogout}
      />

      {/* 2. Top Header and Main Workspace content */}
      <div className="flex flex-col flex-1 ml-64 min-w-0">
        
        {/* Header (Top navigation bar) */}
        <Header
          title={headerProps.title}
          searchPlaceholder={headerProps.placeholder}
          onSearchChange={setSearchVal}
          adminName={user?.name || "Administrator"}
          adminDept={user?.department || "Academic Registrar"}
        />

        {/* Workspace Body */}
        <main className="flex-1 mt-16 p-8 overflow-y-auto">
          {activeTab === "dashboard" && <DashboardView />}
          {activeTab === "students" && <StudentDirectoryView />}
          {activeTab === "courses" && <CourseCatalogView />}
          {activeTab === "transactions" && <FinancialTransactionsView />}
        </main>
      </div>
    </div>
  );
}
