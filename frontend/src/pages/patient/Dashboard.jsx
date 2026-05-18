import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { appointmentAPI, notificationAPI } from '../../services/api';
import { Calendar, Clock, Stethoscope, FileText, ChevronRight, Brain, Activity, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  pending:   { cls: 'status-pending',   icon: Clock, label: 'Pending' },
  confirmed: { cls: 'status-confirmed', icon: CheckCircle, label: 'Confirmed' },
  completed: { cls: 'status-completed', icon: CheckCircle, label: 'Completed' },
  cancelled: { cls: 'status-cancelled', icon: XCircle, label: 'Cancelled' },
};

function StatCard({ icon: Icon, label, value, color, to }) {
  const inner = (
    <div className={`card p-5 flex items-center gap-4 ${to ? 'card-hover' : ''}`}>
      <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <div className="text-2xl font-display font-bold text-slate-800">{value}</div>
        <div className="text-sm text-slate-500">{label}</div>
      </div>
      {to && <ChevronRight size={16} className="ml-auto text-slate-400" />}
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, upcoming: 0 });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [apptRes, notifRes] = await Promise.all([
          appointmentAPI.getAll({ limit: 5, page: 1 }),
          notificationAPI.getAll(),
        ]);
        setAppointments(apptRes.data.appointments || []);
        const all = apptRes.data.appointments || [];
        setStats({
          total: apptRes.data.total || 0,
          upcoming: all.filter(a => ['pending', 'confirmed'].includes(a.status)).length,
          completed: all.filter(a => a.status === 'completed').length,
        });
        setNotifications((notifRes.data.notifications || []).slice(0, 5));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const upcomingAppts = appointments.filter(a => ['pending', 'confirmed'].includes(a.status));

  return (
    <DashboardLayout title="Patient Dashboard">
      {/* Welcome banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 p-6 mb-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-48 opacity-10">
          <svg viewBox="0 0 200 200" fill="white"><circle cx="150" cy="50" r="100"/></svg>
        </div>
        <div className="relative z-10">
          <h2 className="font-display text-2xl font-bold mb-1">Good {getGreeting()}, {user?.name?.split(' ')[0]}! 👋</h2>
          <p className="text-blue-100 text-sm mb-4">How are you feeling today? Let's take care of your health.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/patient/doctors" className="bg-white text-blue-600 font-semibold text-sm px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors">
              Book Appointment
            </Link>
            <Link to="/ai/symptom-checker" className="bg-white/20 text-white font-semibold text-sm px-4 py-2 rounded-xl hover:bg-white/30 transition-colors flex items-center gap-1.5">
              <Brain size={14} /> Check Symptoms
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Calendar} label="Total Appointments" value={stats.total} color="bg-blue-500" to="/patient/appointments" />
        <StatCard icon={Clock} label="Upcoming" value={stats.upcoming} color="bg-amber-500" to="/patient/appointments" />
        <StatCard icon={CheckCircle} label="Completed" value={stats.completed} color="bg-emerald-500" />
        <StatCard icon={FileText} label="Medical Records" value="—" color="bg-violet-500" to="/patient/records" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming appointments */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-slate-800 text-lg">Upcoming Appointments</h3>
            <Link to="/patient/appointments" className="text-sm text-blue-600 hover:underline font-medium">View all</Link>
          </div>
          <div className="space-y-3">
            {loading ? [...Array(3)].map((_, i) => (
              <div key={i} className="card p-4"><div className="skeleton h-16 rounded-xl" /></div>
            )) : upcomingAppts.length === 0 ? (
              <div className="card p-8 text-center">
                <Calendar size={40} className="text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No upcoming appointments</p>
                <Link to="/patient/doctors" className="btn-primary mt-4 inline-flex text-sm">Find a Doctor</Link>
              </div>
            ) : upcomingAppts.map(appt => {
              const cfg = STATUS_CONFIG[appt.status] || STATUS_CONFIG.pending;
              const StatusIcon = cfg.icon;
              return (
                <div key={appt._id} className="card p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0">
                    {appt.doctor?.user?.avatar ? <img src={appt.doctor.user.avatar} alt="" className="w-full h-full object-cover" /> : appt.doctor?.user?.name?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800 text-sm">Dr. {appt.doctor?.user?.name}</div>
                    <div className="text-xs text-slate-500">{appt.doctor?.specialization}</div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Calendar size={11} /> {appt.appointmentDate ? format(new Date(appt.appointmentDate), 'MMM d, yyyy') : '—'}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock size={11} /> {appt.timeSlot?.start}
                      </span>
                    </div>
                  </div>
                  <span className={`badge ${cfg.cls}`}><StatusIcon size={11} /> {cfg.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* AI Tools card */}
          <div className="card p-5">
            <h3 className="font-display font-bold text-slate-800 mb-4">AI Health Tools</h3>
            <div className="space-y-3">
              {[
                { to: '/ai/symptom-checker', icon: Brain, label: 'Symptom Checker', color: 'bg-violet-100 text-violet-600', desc: 'Identify possible conditions' },
                { to: '/patient/health-risk', icon: Activity, label: 'Health Risk Score', color: 'bg-rose-100 text-rose-600', desc: 'Diabetes & heart risk' },
                { to: '/ai/chatbot', icon: AlertCircle, label: 'AI Assistant', color: 'bg-amber-100 text-amber-600', desc: 'Get instant answers' },
              ].map(({ to, icon: Icon, label, color, desc }) => (
                <Link key={to} to={to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                  <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-slate-800 text-sm">{label}</div>
                    <div className="text-xs text-slate-500">{desc}</div>
                  </div>
                  <ChevronRight size={14} className="text-slate-300 group-hover:text-slate-500" />
                </Link>
              ))}
            </div>
          </div>

          {/* Recent notifications */}
          {notifications.length > 0 && (
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-slate-800">Notifications</h3>
                <Link to="/notifications" className="text-xs text-blue-600">See all</Link>
              </div>
              <div className="space-y-3">
                {notifications.map(n => (
                  <div key={n._id} className={`text-sm p-3 rounded-xl ${n.isRead ? 'bg-slate-50' : 'bg-blue-50 border border-blue-100'}`}>
                    <div className="font-medium text-slate-800 text-xs mb-0.5">{n.title}</div>
                    <div className="text-slate-500 text-xs line-clamp-2">{n.message}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
