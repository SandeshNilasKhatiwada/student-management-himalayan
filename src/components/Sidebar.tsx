import React from "react";
import { 
  School, 
  LayoutDashboard, 
  Users, 
  BadgeCheck, 
  BookOpen, 
  Layers, 
  CreditCard, 
  Settings, 
  HelpCircle,
  LogOut
} from "lucide-react";

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  adminName: string;
  adminDept: string;
  onLogout: () => void;
}

export default function Sidebar({ currentTab, onTabChange, adminName, adminDept, onLogout }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
    { id: "students", name: "Student Directory", icon: Users },
    { id: "courses", name: "Course Catalog", icon: BookOpen },
    { id: "transactions", name: "Financial Transactions", icon: CreditCard },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 flex flex-col z-50 border-r border-slate-850 shadow-sm text-slate-300">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-800 shrink-0">
        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white shadow-sm">
          <School className="w-4.5 h-4.5" />
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-white tracking-tight text-sm leading-none">EduPortal Pro</span>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Admin Console</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-2">
          Management
        </div>
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-left transition-colors duration-200 cursor-pointer w-full text-xs font-medium ${
                isActive
                  ? "bg-blue-600/10 text-blue-400 font-semibold"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <IconComponent className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-slate-400"}`} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Profile & Actions */}
      <div className="mt-auto p-4 border-t border-slate-800 bg-slate-950/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-white font-semibold uppercase shrink-0">
            {adminName.split(" ").map(n => n[0]).join("").slice(0, 2)}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-white truncate leading-tight">{adminName}</span>
            <span className="text-[10px] text-slate-500 truncate mt-0.5">{adminDept}</span>
          </div>
        </div>

        <div className="space-y-0.5">
          <button
            onClick={() => alert("Settings panel configuration is accessible to authorized system administrators.")}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded text-left text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors cursor-pointer text-[11px] w-full"
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            <span>Settings</span>
          </button>
          <button
            onClick={() => alert("Please contact IT Operations helpdesk at support@eduportal.edu for system maintenance.")}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded text-left text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors cursor-pointer text-[11px] w-full"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>Help &amp; Support</span>
          </button>
          <button
            onClick={onLogout}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded text-left text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer text-[11px] w-full font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
