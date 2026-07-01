import React, { useEffect, useState } from "react";
import { Download, Plus, Filter, MoreVertical, X, Calendar, Wallet, AlertTriangle, RefreshCw, Check, Landmark } from "lucide-react";
import { Transaction } from "../types";

export default function FinancialTransactionsView() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNewTxOpen, setIsNewTxOpen] = useState(false);
  const [tooltipState, setTooltipState] = useState<{ show: boolean; x: number; y: number; title: string; text: string }>({
    show: false,
    x: 0,
    y: 0,
    title: "",
    text: "",
  });

  // New Transaction Form inputs
  const [formData, setFormData] = useState({
    studentName: "",
    studentId: "",
    type: "Tuition Fee",
    amount: "",
    status: "Completed" as Transaction["status"],
  });

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/transactions");
      if (res.ok) {
        setTransactions(await res.json());
      }
    } catch (err) {
      console.error("Error fetching transactions", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handlePostTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentName || !formData.studentId || !formData.amount) return;

    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount) || 0,
        }),
      });

      if (res.ok) {
        setIsNewTxOpen(false);
        setFormData({
          studentName: "",
          studentId: "",
          type: "Tuition Fee",
          amount: "",
          status: "Completed",
        });
        fetchTransactions();
        alert("Financial transaction posted to general ledger successfully!");
      }
    } catch (err) {
      console.error("Error creating transaction", err);
    }
  };

  // Compute stats based on ledger
  const completedTxTotal = transactions
    .filter((t) => t.status === "Completed")
    .reduce((sum, t) => sum + t.amount, 0);

  const pendingTxTotal = transactions
    .filter((t) => t.status === "Pending")
    .reduce((sum, t) => sum + t.amount, 0);

  const formattedRevenue = `$${(2845900 + completedTxTotal).toLocaleString()}`;
  const formattedOutstanding = `$${(12450 + pendingTxTotal).toLocaleString()}`;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-on-surface">Financial Transactions</h2>
          <p className="text-sm text-on-surface-variant">
            Monitoring institutional revenue and student balance records for Semester 2, {new Date().getFullYear()}.
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => alert("Statement generated successfully as a spreadsheet.")}
            className="px-4 py-2.5 bg-white border border-outline-variant text-on-surface-variant rounded-lg text-xs font-semibold flex items-center gap-2 hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Statement</span>
          </button>
          <button
            onClick={() => setIsNewTxOpen(true)}
            className="px-4 py-2.5 bg-primary text-white rounded-lg text-xs font-semibold flex items-center gap-2 hover:opacity-95 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Transaction</span>
          </button>
        </div>
      </div>

      {/* Bento Grid Dashboard */}
      <div className="grid grid-cols-12 gap-6">
        {/* Main Analytics Chart Card */}
        <div className="col-span-12 lg:col-span-8 bg-white border border-outline-variant rounded-xl p-6 flex flex-col shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-bold text-sm text-on-surface uppercase tracking-wide">Collection Analytics</h3>
              <p className="text-xs text-on-surface-variant">Fee collections vs Pending balances (USD)</p>
            </div>
            <select className="bg-surface border border-outline-variant rounded-lg text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 outline-none cursor-pointer">
              <option>Current Semester</option>
              <option>Full Academic Year</option>
            </select>
          </div>

          {/* Handcrafted Interactive SVG Line Graph */}
          <div className="flex-1 h-[240px] relative mt-2 select-none">
            {/* Horizontal Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
              <div className="border-b border-on-surface w-full h-0"></div>
              <div className="border-b border-on-surface w-full h-0"></div>
              <div className="border-b border-on-surface w-full h-0"></div>
              <div className="border-b border-on-surface w-full h-0"></div>
              <div className="border-b border-on-surface w-full h-0"></div>
            </div>

            <svg 
              className="w-full h-full overflow-visible" 
              viewBox="0 0 800 200"
              preserveAspectRatio="none"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const xPct = (e.clientX - rect.left) / rect.width;
                const tooltipX = e.clientX - rect.left + 20;
                const tooltipY = e.clientY - rect.top - 20;

                // Bind tooltip to segments
                if (xPct > 0.70 && xPct < 0.85) {
                  setTooltipState({
                    show: true,
                    x: tooltipX,
                    y: tooltipY,
                    title: "January Collections",
                    text: `Total Collected: $${(240000 + completedTxTotal).toLocaleString()}\nTarget: $220,000`
                  });
                } else if (xPct > 0.85) {
                  setTooltipState({
                    show: true,
                    x: tooltipX,
                    y: tooltipY,
                    title: "February Forecast",
                    text: `Total Collected: $${(380000 + completedTxTotal).toLocaleString()}\nTarget: $350,000`
                  });
                } else {
                  setTooltipState({ ...tooltipState, show: false });
                }
              }}
              onMouseLeave={() => setTooltipState({ ...tooltipState, show: false })}
            >
              {/* Collection Path (Graded Blue Filled Area) */}
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3525cd" stopOpacity="0.2"/>
                  <stop offset="100%" stopColor="#3525cd" stopOpacity="0"/>
                </linearGradient>
              </defs>
              <path 
                d="M 0 160 Q 150 140 300 120 T 600 40 T 800 30" 
                fill="none" 
                stroke="#3525cd" 
                strokeWidth="3.5" 
                strokeLinecap="round"
              />
              <path 
                d="M 0 160 Q 150 140 300 120 T 600 40 T 800 30 L 800 200 L 0 200 Z" 
                fill="url(#blueGrad)"
              />

              {/* Pending Path (Dashed Red Line) */}
              <path 
                d="M 0 40 Q 150 60 300 80 T 600 90 T 800 100" 
                fill="none" 
                stroke="#ba1a1a" 
                strokeWidth="2" 
                strokeDasharray="6,4"
              />

              {/* Focus Interaction Dots */}
              <circle cx="600" cy="40" r="5" fill="#3525cd" className="animate-ping" />
              <circle cx="600" cy="40" r="4.5" fill="#3525cd" />
              <circle cx="600" cy="90" r="4" fill="#ba1a1a" />
            </svg>

            {/* Float details popup tooltip */}
            {tooltipState.show && (
              <div 
                className="absolute bg-inverse-surface text-white p-3 rounded-lg shadow-xl z-50 text-xs pointer-events-none max-w-[200px] border border-outline-variant/30"
                style={{ left: tooltipState.x, top: tooltipState.y }}
              >
                <p className="font-bold text-primary-fixed mb-1">{tooltipState.title}</p>
                <p className="text-[10px] text-outline-variant whitespace-pre-line">{tooltipState.text}</p>
              </div>
            )}
          </div>

          <div className="flex justify-between mt-4 text-[10px] font-bold text-on-surface-variant/80 tracking-wider">
            <span>AUG</span><span>SEP</span><span>OCT</span><span>NOV</span><span>DEC</span><span>JAN</span><span>FEB</span>
          </div>

          <div className="flex gap-6 mt-6 pt-6 border-t border-outline-variant/60 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary"></div>
              <span className="text-on-surface">Collected: $1.2M</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-600"></div>
              <span className="text-on-surface">Pending: $342k</span>
            </div>
          </div>
        </div>

        {/* Stats Summary Cards */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white border border-outline-variant rounded-xl p-6 flex flex-col justify-between flex-1 shadow-sm">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-secondary-container rounded-xl text-primary shadow-sm">
                <Wallet className="w-6 h-6" />
              </div>
              <span className="text-primary font-bold text-xs uppercase tracking-wider">+14% vs LY</span>
            </div>
            <div className="mt-4">
              <p className="text-on-surface-variant font-bold text-[10px] uppercase tracking-wider">Total Revenue</p>
              <h4 className="text-3xl font-display font-extrabold text-on-surface mt-1">{formattedRevenue}</h4>
            </div>
          </div>

          <div className="bg-white border border-outline-variant rounded-xl p-6 flex flex-col justify-between flex-1 shadow-sm border-l-4 border-l-red-500">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-red-50 text-red-600 rounded-xl shadow-sm border border-red-100">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <span className="text-red-500 font-bold text-xs uppercase tracking-wider">High Priority</span>
            </div>
            <div className="mt-4">
              <p className="text-on-surface-variant font-bold text-[10px] uppercase tracking-wider">Outstanding Fines</p>
              <h4 className="text-3xl font-display font-extrabold text-on-surface mt-1">{formattedOutstanding}</h4>
            </div>
          </div>
        </div>

        {/* Recent Transactions list */}
        <div className="col-span-12 bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 flex items-center justify-between bg-surface-container-low border-b border-outline-variant">
            <h3 className="font-display font-bold text-sm text-on-surface uppercase tracking-wide">Recent General Ledger Entries</h3>
            <div className="flex gap-2">
              <button className="p-1.5 hover:bg-surface-container-high rounded text-on-surface-variant cursor-pointer">
                <Filter className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-outline-variant">
                  <th className="px-6 py-3.5 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                    Transaction ID
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                    Student Reference
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                    Entry Type
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider text-right">
                    Amount
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                    Ledger Status
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                    Timestamp
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-on-surface-variant">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                        <span>Synchronizing ledger transactions...</span>
                      </div>
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-on-surface-variant">
                      No transactional general ledger entries located.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => {
                    const initials = tx.studentName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
                    const statusCapsules = 
                      tx.status === "Completed" ? "bg-green-100 text-green-700 border-green-200" :
                      tx.status === "Pending" ? "bg-amber-100 text-amber-700 border-amber-200" :
                      "bg-red-100 text-red-700 border-red-200";

                    return (
                      <tr key={tx.id} className="hover:bg-surface-container-low/30 transition-colors">
                        <td className="px-6 py-4 font-mono text-xs text-primary font-bold">
                          {tx.id}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-[10px] font-extrabold shadow-sm text-secondary">
                              {initials}
                            </div>
                            <div>
                              <p className="font-semibold text-on-surface text-xs leading-none">{tx.studentName}</p>
                              <p className="text-[10px] text-on-surface-variant/80 font-mono mt-0.5">ID: {tx.studentId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-semibold text-on-surface-variant">
                          {tx.type}
                        </td>
                        <td className="px-6 py-4 text-right font-display font-extrabold text-on-surface text-xs">
                          ${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusCapsules} shadow-sm`}>
                            <span className={`w-1 h-1 rounded-full ${
                              tx.status === "Completed" ? "bg-green-600" :
                              tx.status === "Pending" ? "bg-amber-500 animate-pulse" :
                              "bg-red-500"
                            }`}></span>
                            {tx.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-on-surface-variant font-medium">
                          {tx.date}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 bg-surface-container-low flex items-center justify-between border-t border-outline-variant/60 text-xs text-on-surface-variant font-semibold">
            <span>Showing {transactions.length} ledger general ledger rows</span>
            <span className="text-[10px] uppercase text-primary font-bold">✓ General Ledger Synced</span>
          </div>
        </div>
      </div>

      {/* MODAL: Post New Transaction */}
      {isNewTxOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-outline-variant shadow-2xl max-w-md w-full overflow-hidden animate-scale-up">
            <div className="bg-surface-container-low p-6 border-b border-outline-variant flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-on-surface">Post General Ledger Transaction</h3>
              <button onClick={() => setIsNewTxOpen(false)} className="text-on-surface-variant hover:text-primary cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostTx} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Student Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Julian Waters"
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Reference Student ID
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 23-1102-C"
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Amount (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 1500.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                  >
                    <option>Tuition Fee</option>
                    <option>Library Fine</option>
                    <option>Lab Usage</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wide">
                    Transaction Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as Transaction["status"] })}
                    className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2.5 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewTxOpen(false)}
                  className="px-4 py-2 border border-outline-variant text-on-surface-variant rounded-lg text-xs font-semibold hover:bg-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:opacity-95 shadow-sm cursor-pointer"
                >
                  Post Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
