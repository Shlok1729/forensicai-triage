import { ShieldAlert, LogOut, CheckCircle } from "lucide-react";

export default function DashboardHeader({ userEmail, onLogout, isApproved }: any) {
  return (
    <header className="flex items-center justify-between mb-8 border-b border-slate-800 pb-5">
      <div className="flex items-center space-x-3">
        <ShieldAlert className="text-emerald-500 w-8 h-8" />
        <h1 className="text-2xl font-bold tracking-wider text-white">FORENSIC<span className="text-emerald-500">AI</span> WORKSPACE</h1>
      </div>
      
      <div className="flex items-center space-x-4">
        {isApproved && (
          <span className="bg-emerald-900/50 text-emerald-400 px-4 py-2 rounded-full text-sm font-bold flex items-center hidden md:flex">
            <CheckCircle className="w-4 h-4 mr-2" /> Human Review Completed
          </span>
        )}
        <span className="text-sm text-slate-400 font-mono hidden md:block">{userEmail}</span>
        <button onClick={onLogout} className="text-xs bg-slate-900 border border-slate-700 hover:bg-slate-800 text-white px-3 py-2 rounded flex items-center transition-colors">
          <LogOut className="w-3 h-3 mr-2" /> Secure Logout
        </button>
      </div>
    </header>
  );
}