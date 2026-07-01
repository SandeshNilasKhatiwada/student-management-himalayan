import React, { useState } from "react";
import { Search, Bell, HelpCircle, User } from "lucide-react";

interface HeaderProps {
  title: string;
  searchPlaceholder: string;
  onSearchChange?: (val: string) => void;
  adminName: string;
  adminDept: string;
}

export default function Header({ title, searchPlaceholder, onSearchChange, adminName, adminDept }: HeaderProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchValue(val);
    if (onSearchChange) {
      onSearchChange(val);
    }
  };

  return (
    <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-surface-container-lowest border-b border-outline-variant/60 flex items-center justify-between px-8 z-40 shadow-sm">
      <div className="flex items-center gap-8 w-full">
        <h2 className="font-display text-lg font-bold text-on-surface whitespace-nowrap">
          {title}
        </h2>
        
        {/* Search Bar */}
        <div className="relative max-w-md w-full ml-4">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
          <input
            type="text"
            value={searchValue}
            onChange={handleSearch}
            placeholder={searchPlaceholder}
            className="w-full bg-surface-container-low border border-outline-variant rounded-full pl-10 pr-4 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface placeholder-outline/70"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications Bell */}
        <div className="relative">
          <button 
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (!showNotifications) {
                setTimeout(() => setShowNotifications(false), 5000);
              }
            }}
            className="w-9 h-9 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors active:scale-95 cursor-pointer relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-error rounded-full"></span>
          </button>
          
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-outline-variant rounded-xl shadow-xl p-4 z-50">
              <h4 className="font-semibold text-xs text-on-surface mb-2">System Alerts</h4>
              <div className="space-y-2 text-xs">
                <div className="p-2 bg-primary-container/10 rounded border-l-2 border-primary">
                  <p className="font-medium">Faculty Catalog Review Cycle</p>
                  <p className="text-on-surface-variant text-[10px]">Evaluation window starts next week.</p>
                </div>
                <div className="p-2 bg-error-container/10 rounded border-l-2 border-error">
                  <p className="font-medium">12 Accounts Flagged</p>
                  <p className="text-on-surface-variant text-[10px]">Outstanding balances require review.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <button 
          onClick={() => alert("Help documentation can be accessed by administrative staff via the intranet.")}
          className="w-9 h-9 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors active:scale-95 cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <div className="h-8 w-px bg-outline-variant/50 mx-1"></div>

        {/* Administrator Profile Card */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-on-surface leading-tight">
              {adminName}
            </p>
            <p className="text-[10px] text-on-surface-variant font-medium uppercase tracking-wider">
              {adminDept}
            </p>
          </div>
          
          <div className="w-9 h-9 rounded-full overflow-hidden border border-outline-variant bg-surface-container flex items-center justify-center text-primary font-bold">
            <User className="w-5 h-5 text-primary" />
          </div>
        </div>
      </div>
    </header>
  );
}
