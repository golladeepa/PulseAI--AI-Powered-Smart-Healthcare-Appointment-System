import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { doctorAPI, appointmentAPI } from '../../services/api';
import { Calendar, Clock, Users, Star, CheckCircle, XCircle, ChevronRight, Activity, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

export default function DoctorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchDashboard = async () => {
    try {
      const { data: d } = await doctorAPI.getDashboard();
      setData(d);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const handleAction = async (apptId, status, notes = '') => {
    setActionLoading(apptId);
    try {
      await appointmentAPI.updateStatus(apptId, { status, consultationNotes: notes });
      toast.success(`Appointment ${status}`);
      fetchDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally { setActionLoading(null); }
  };

  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyData = DAYS.map((day, i) => ({
    day,
    count: data?.weeklyStats?.find(s => s._id === i + 1)?.count || 0,
  }));

  return (
    <DashboardLayout title="Doctor Dashboard">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { icon: Calendar, label: "Today's Appointments", value: data?.stats?.todayAppointments ?? '—', color: 'bg-blue-500' },
          { icon: Clock, label: 'Pending Requests', value: data?.stats?.pendingRequests ?? '—', color: 'bg-amber-500' },
          { icon: Users, label: 'Total Patients', value: data?.stats?.totalPatients ?? '—', color: 'bg-emerald-500' },
          { icon: Star, label: 'Average Rating', value: data?.stats?.rating?.average?.toFixed(1) ?? '—', color: 'bg-violet-500' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center flex-shrink-0`}>
              <Icon size={22} className="text-white" />
            </div>
            <div>
              <div className="text-2xl font-display font-bold text-slate-800">{value}</div>
              <div className="text-xs text-slate-500">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's schedule */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-slate-800 text-lg">Today's Schedule</h3>
            <span className="text-sm text-slate-500">{format(new Date(), 'EEEE, MMM d')}</span>
          </div>

          {loading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="card p-4"><div className="skeleton h-20 rounded-xl" /></div>)}</div>
          ) : (data?.todaysAppointments?.length === 0) ? (
            <div className="card p-8 text-center">
              <Calendar size={40} className="text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500">No appointments scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data?.todaysAppointments?.map(appt => (
                <div key={appt._id} className="card p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0">
                      {appt.patient?.avatar ? <img src={appt.patient.avatar} alt="" className="w-full h-full object-cover" /> : appt.patient?.name?.[0] || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 text-sm">{appt.patient?.name}</div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <Clock size={11} /> {appt.timeSlot?.start}
                        {appt.symptoms?.length > 0 && <span className="text-slate-400">· {appt.symptoms.slice(0, 2).join(', ')}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`badge ${appt.status === 'confirmed' ? 'status-confirmed' : 'status-pending'}`}>{appt.status}</span>
                      {appt.status === 'pending' && (
                        <>
                          <button onClick={() => handleAction(appt._id, 'confirmed')} disabled={actionLoading === appt._id}
                            className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors">
                            <CheckCircle size={16} />
                          </button>
                          <button onClick={() => handleAction(appt._id, 'cancelled', 'Declined by doctor')} disabled={actionLoading === appt._id}
                            className="p-1.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors">
                            <XCircle size={16} />
                          </button>
                        </>
                      )}
                      {appt.status === 'confirmed' && (
                        <button onClick={() => handleAction(appt._id, 'completed')} disabled={actionLoading === appt._id}
                          className="btn-primary text-xs py-1.5 px-3">Complete</button>
                      )}
                    </div>
                  </div>
                  {appt.notes && <p className="text-xs text-slate-500 mt-2 pl-16">{appt.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: chart + quick stats */}
        <div className="space-y-5">
          {/* Weekly chart */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Activity size={16} className="text-blue-600" />
              <h3 className="font-display font-bold text-slate-800">Weekly Appointments</h3>
            </div>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={weeklyData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick links */}
          <div className="card p-5">
            <h3 className="font-display font-bold text-slate-800 mb-3">Quick Actions</h3>
            {[
              { to: '/doctor/appointments', label: 'Manage Appointments', icon: Calendar },
              { to: '/doctor/availability', label: 'Set Availability', icon: Clock },
            ].map(({ to, label, icon: Icon }) => (
              <a key={to} href={to} className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors group">
                <Icon size={16} className="text-slate-500" />
                <span className="text-sm font-medium text-slate-700">{label}</span>
                <ChevronRight size={14} className="ml-auto text-slate-300 group-hover:text-slate-500" />
              </a>
            ))}
          </div>

          {/* Doctor profile completion */}
          {data?.doctor && !data.doctor.isVerified && (
            <div className="card p-5 border-amber-200 bg-amber-50">
              <h4 className="font-semibold text-amber-800 text-sm mb-1">⏳ Verification Pending</h4>
              <p className="text-amber-700 text-xs">Your account is awaiting admin verification. You'll be notified once approved.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
