import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrainCircuit, Briefcase, FileText, LayoutDashboard, LogOut } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-brand-600">
            <BrainCircuit size={28} />
            <span>ResumeMatch AI</span>
          </Link>

          {user && (
            <div className="hidden md:flex items-center gap-8">
              <Link to="/dashboard" className={`flex items-center gap-2 font-medium ${isActive('/dashboard') ? 'text-brand-600' : 'text-slate-600 hover:text-brand-500'}`}>
                <LayoutDashboard size={18} /> Profile Audit
              </Link>
              <Link to="/jobs" className={`flex items-center gap-2 font-medium ${isActive('/jobs') ? 'text-brand-600' : 'text-slate-600 hover:text-brand-500'}`}>
                <Briefcase size={18} /> Job Machine
              </Link>
            </div>
          )}

          <div className="flex items-center gap-4">
            {user ? (
              <button 
                onClick={onLogout}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            ) : (
              <Link to="/login" className="bg-brand-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-brand-700 transition-all">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
