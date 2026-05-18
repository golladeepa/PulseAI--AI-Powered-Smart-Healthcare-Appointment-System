import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { adminAPI } from '../../services/api';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const PIE_COLORS  = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316','#ec4899'];

export default function AdminAnalytics() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAnalytics()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const monthlyData = data?.monthlyTrend?.map(item => ({
    month:     MONTH_NAMES[item._id.month - 1],
    total:     item.count,
    completed: item.completed,
    cancelled: item.cancelled,
  })) || [];

  const specData = data?.bySpecialization?.map(item => ({
    name:  item._id,
    value: item.count,
  })) || [];

  const userTrendMap = {};
  (data?.userTrend || []).forEach(item => {
    const key = `${MONTH_NAMES[item._id.month - 1]} ${item._id.year}`;
    if (!userTrendMap[key]) userTrendMap[key] = { month: key, patients: 0, doctors: 0 };
    userTrendMap[key][item._id.role + 's'] = item.count;
  });
  const userTrendData = Object.values(userTrendMap);

  if (loading) return (
    <DashboardLayout title="Analytics">
      <div className="grid lg:grid-cols-2 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card p-6"><div className="skeleton h-64 rounded-xl" /></div>
        ))}
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Analytics & Reports">
      {/* Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Appointments', value: data?.overview?.totalAppointments, color: 'text-blue-600' },
          { label: 'Active Doctors',     value: data?.overview?.totalDoctors,      color: 'text-emerald-600' },
          { label: 'Total Patients',     value: data?.overview?.totalPatients,     color: 'text-violet-600' },
          { label: 'Active Bookings',    value: data?.overview?.activeAppointments,color: 'text-amber-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-5 text-center">
            <div className={`font-display text-3xl font-extrabold ${color}`}>{value ?? '—'}</div>
            <div className="text-slate-500 text-sm mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Appointment trends */}
        <div className="card p-6">
          <h3 className="font-display font-bold text-slate-800 mb-5">Appointment Trends (6 months)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
              <Area type="monotone" dataKey="total"     stroke="#3b82f6" strokeWidth={2} fill="url(#g1)" name="Total" />
              <Area type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} fill="url(#g2)" name="Completed" />
              <Area type="monotone" dataKey="cancelled" stroke="#ef4444" strokeWidth={2} fill="none"     name="Cancelled" strokeDasharray="4 4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* User registrations */}
        <div className="card p-6">
          <h3 className="font-display font-bold text-slate-800 mb-5">User Registrations</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={userTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="patients" fill="#3b82f6" radius={[4,4,0,0]} name="Patients" />
              <Bar dataKey="doctors"  fill="#10b981" radius={[4,4,0,0]} name="Doctors" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* By specialization */}
        <div className="card p-6">
          <h3 className="font-display font-bold text-slate-800 mb-5">Appointments by Specialization</h3>
          {specData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-slate-400 text-sm">No data available yet</div>
          ) : (
            <div className="flex gap-6 items-center">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={specData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                    paddingAngle={3} dataKey="value">
                    {specData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {specData.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-xs text-slate-600 truncate max-w-[130px]">{item.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-700 ml-2">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary table */}
        <div className="card p-6">
          <h3 className="font-display font-bold text-slate-800 mb-5">Platform Summary</h3>
          <div className="space-y-3">
            {[
              { label: 'Total Users',             value: data?.overview?.totalUsers },
              { label: 'Verified Doctors',        value: data?.overview?.totalDoctors },
              { label: 'Registered Patients',     value: data?.overview?.totalPatients },
              { label: 'Total Appointments',      value: data?.overview?.totalAppointments },
              { label: 'Active Appointments',     value: data?.overview?.activeAppointments },
              { label: 'Pending Verifications',   value: data?.overview?.pendingVerifications },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <span className="text-sm text-slate-600">{label}</span>
                <span className="font-semibold text-slate-800">{value ?? 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
