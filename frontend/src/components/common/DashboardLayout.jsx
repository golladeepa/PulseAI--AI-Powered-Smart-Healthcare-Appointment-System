import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Calendar, Search, FileText, Pill, Activity,
  Bell, ChevronRight, LogOut, Menu, X, User, Settings,
  Stethoscope, Users, BarChart3, CheckSquare, Clock, Brain,
  MessageCircle, Shield, Home, ChevronDown, AlertTriangle
} from 'lucide-react';

const PATIENT_NAV = [
  { to: '/patient/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patient/doctors', icon: Search, label: 'Find Doctors' },
  { to: '/patient/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/patient/records', icon: FileText, label: 'Medical Records' },
  { to: '/patient/prescriptions', icon: Pill, label: 'Prescriptions' },
  { separator: true, label: 'AI Tools' },
  { to: '/ai/symptom-checker', icon: Brain, label: 'Symptom Checker' },
  { to: '/patient/health-risk', icon: AlertTriangle, label: 'Health Risk' },
  { to: '/ai/chatbot', icon: MessageCircle, label: 'AI Assistant' },
];

const DOCTOR_NAV = [
  { to: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/doctor/availability', icon: Clock, label: 'Availability' },
];

const ADMIN_NAV = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/doctors', icon: Stethoscope, label: 'Doctors' },
];

const NAV_BY_ROLE = { patient: PATIENT_NAV, doctor: DOCTOR_NAV, admin: ADMIN_NAV };
const ROLE_COLOR = { patient: 'text-blue-600', doctor: 'text-emerald-600', admin: 'text-violet-600' };
const ROLE_BG = { patient: 'bg-blue-50', doctor: 'bg-emerald-50', admin: 'bg-violet-50' };

export default function DashboardLayout({ children, title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-700">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-blue">
            <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
              <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 3a1 1 0 011 1v3h3a1 1 0 010 2h-3v3a1 1 0 01-2 0v-3H8a1 1 0 010-2h3V7a1 1 0 011-1z"/>
            </svg>
          </div>
          <div>
            <div className="font-display font-bold text-slate-800 dark:text-white text-sm leading-tight">Smart</div>
            <div className="font-display font-bold text-slate-800 dark:text-white text-sm leading-tight">Healthcare</div>
          </div>
        </Link>
      </div>

      {/* User card */}
      <div className={`mx-3 mt-3 p-3 rounded-xl ${ROLE_BG[user?.role]} dark:bg-slate-700/50`}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
            {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm truncate">{user?.name}</div>
            <div className={`text-xs capitalize font-medium ${ROLE_COLOR[user?.role]}`}>{user?.role}</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {navItems.map((item, i) => {
          if (item.separator) return (
            <div key={i} className="pt-3 pb-1 px-4">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{item.label}</div>
            </div>
          );
          const isActive = location.pathname === item.to;
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to}
              className={isActive ? 'nav-item-active' : 'nav-item'}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              {item.label}
              {isActive && <ChevronRight size={14} className="ml-auto opacity-50" />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-700 space-y-0.5">
        <Link to="/notifications" className="nav-item" onClick={() => setSidebarOpen(false)}>
          <Bell size={18} />
          Notifications
        </Link>
        <button onClick={handleLogout} className="nav-item w-full text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 flex-col bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 fixed h-full z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white dark:bg-slate-800 shadow-2xl">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100">
              <X size={18} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-60 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-700 px-4 lg:px-6 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700">
            <Menu size={20} />
          </button>
          <h1 className="font-display font-bold text-slate-800 dark:text-slate-100 text-lg flex-1">{title}</h1>
          <div className="flex items-center gap-2">
            <Link to="/notifications" className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 relative">
              <Bell size={20} className="text-slate-500" />
            </Link>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
