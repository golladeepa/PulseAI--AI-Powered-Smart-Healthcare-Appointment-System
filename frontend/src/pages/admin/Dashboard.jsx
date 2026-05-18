import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { adminAPI } from '../../services/api';
import {
  Users, Stethoscope, Calendar, TrendingUp, Clock, CheckCircle,
  AlertCircle, ChevronRight, BarChart3, Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899'];

function StatCard({ icon: Icon, label, value, color, delta, to }) {
  const inner = (
    <div className={`card p-5 flex items-start gap-4 ${to ? 'card-hover' : ''}`}>
      <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-2xl font-display font-bold text-slate-800">{value ?? '—'}</div>
        <div className="text-sm text-slate-500 mt-0.5">{label}</div>
        {delta && <div className="text-xs text-emerald-600 font-medium mt-1">↑ {delta}</div>}
      </div>
      {to && <ChevronRight size={16} className="text-slate-300 flex-shrink-0 mt-1" />}
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAnalytics()
      .then(({ data }) => setAnalytics(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Build monthly trend data for chart
  const monthlyData = analytics?.monthlyTrend?.map(item => ({
    month: MONTH_NAMES[(item._id.month - 1)],
    total: item.count,
    completed: item.completed,
    cancelled: item.cancelled,
  })) || [];

  // Appointments by specialization
  const specData = analytics?.bySpecialization?.map(item => ({
    name: item._id?.length > 14 ? item._id.slice(0, 12) + '…' : item._id,
    value: item.count,
  })) || [];

  return (
    <DashboardLayout title="Admin Dashboard">
      {/* Overview stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <StatCard icon={Users}       label="Total Users"       value={analytics?.overview?.totalUsers}         color="bg-blue-500"    to="/admin/users" />
        <StatCard icon={Stethoscope} label="Active Doctors"    value={analytics?.overview?.totalDoctors}       color="bg-emerald-500" to="/admin/doctors" />
        <StatCard icon={Users}       label="Patients"          value={analytics?.overview?.totalPatients}      color="bg-cyan-500" />
        <StatCard icon={Calendar}    label="Total Bookings"    value={analytics?.overview?.totalAppointments}  color="bg-violet-500" />
        <StatCard icon={Clock}       label="Pending Verify"    value={analytics?.overview?.pendingVerifications} color="bg-amber-500"  to="/admin/doctors" />
        <StatCard icon={Activity}    label="Active Now"        value={analytics?.overview?.activeAppointments} color="bg-rose-500" />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Monthly trend */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold text-slate-800">Appointment Trends</h3>
            <span className="text-xs text-slate-400">Last 6 months</span>
          </div>
          {loading ? (
            <div className="skeleton h-48 rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="total"     stroke="#3b82f6" strokeWidth={2} fill="url(#gradTotal)"     name="Total" />
                <Area type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} fill="url(#gradCompleted)" name="Completed" />
                <Area type="monotone" dataKey="cancelled" stroke="#ef4444" strokeWidth={2} fill="none"                name="Cancelled" strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* By specialization pie */}
        <div className="card p-6">
          <h3 className="font-display font-bold text-slate-800 mb-5">By Specialization</h3>
          {loading ? (
            <div className="skeleton h-48 rounded-xl" />
          ) : specData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-slate-400 text-sm">No data yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={specData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                    paddingAngle={3} dataKey="value">
                    {specData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-3">
                {specData.slice(0, 4).map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                      <span className="text-slate-600 truncate max-w-[120px]">{item.name}</span>
                    </div>
                    <span className="font-medium text-slate-700">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Quick action cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            to: '/admin/doctors',
            title: 'Pending Verifications',
            desc: `${analytics?.overview?.pendingVerifications || 0} doctor${analytics?.overview?.pendingVerifications !== 1 ? 's' : ''} awaiting verification`,
            color: 'bg-amber-50 border-amber-200',
            iconColor: 'bg-amber-100 text-amber-600',
            Icon: AlertCircle,
          },
          {
            to: '/admin/users',
            title: 'User Management',
            desc: `Manage ${analytics?.overview?.totalUsers || 0} registered users`,
            color: 'bg-blue-50 border-blue-200',
            iconColor: 'bg-blue-100 text-blue-600',
            Icon: Users,
          },
          {
            to: '/admin/analytics',
            title: 'Full Analytics',
            desc: 'View detailed reports and insights',
            color: 'bg-violet-50 border-violet-200',
            iconColor: 'bg-violet-100 text-violet-600',
            Icon: BarChart3,
          },
        ].map(({ to, title, desc, color, iconColor, Icon }) => (
          <Link key={to} to={to} className={`card p-5 border ${color} hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-4`}>
            <div className={`w-11 h-11 rounded-2xl ${iconColor} flex items-center justify-center flex-shrink-0`}>
              <Icon size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-slate-800 text-sm">{title}</div>
              <div className="text-slate-500 text-xs mt-0.5">{desc}</div>
            </div>
            <ChevronRight size={16} className="text-slate-300 flex-shrink-0" />
          </Link>
        ))}
      </div>
    </DashboardLayout>
  );
}
