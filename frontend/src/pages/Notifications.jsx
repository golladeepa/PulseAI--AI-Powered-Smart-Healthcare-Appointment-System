// ── Notifications.jsx ─────────────────────────────────────────────────────────
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/common/DashboardLayout';
import { notificationAPI } from '../services/api';
import { Bell, CheckCheck, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const TYPE_STYLE = {
  appointment_booked:    'bg-blue-100 text-blue-600',
  appointment_confirmed: 'bg-emerald-100 text-emerald-600',
  appointment_cancelled: 'bg-red-100 text-red-600',
  appointment_reminder:  'bg-amber-100 text-amber-600',
  prescription_ready:    'bg-violet-100 text-violet-600',
  doctor_verified:       'bg-emerald-100 text-emerald-600',
  account_blocked:       'bg-red-100 text-red-600',
  general:               'bg-slate-100 text-slate-600',
  system:                'bg-slate-100 text-slate-600',
};
const TYPE_EMOJI = {
  appointment_booked: '📅', appointment_confirmed: '✅',
  appointment_cancelled: '❌', appointment_reminder: '⏰',
  prescription_ready: '💊', doctor_verified: '🎉',
  account_blocked: '🚫', general: '📢', system: '⚙️',
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [markingAll, setMarkingAll]       = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await notificationAPI.getAll();
      setNotifications(data.notifications || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id).catch(() => {});
    setNotifications(p => p.map(n => n._id === id ? { ...n, isRead: true } : n));
  };

  const markAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationAPI.markAllRead();
      setNotifications(p => p.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } finally { setMarkingAll(false); }
  };

  const unread = notifications.filter(n => !n.isRead).length;

  return (
    <DashboardLayout title="Notifications">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-slate-500 text-sm">{unread > 0 ? `${unread} unread` : 'All caught up!'}</p>
          </div>
          {unread > 0 && (
            <button onClick={markAllRead} disabled={markingAll}
              className="btn-secondary text-sm flex items-center gap-1.5 py-2">
              <CheckCheck size={14} /> Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="card p-4"><div className="skeleton h-14 rounded-xl" /></div>)}</div>
        ) : notifications.length === 0 ? (
          <div className="card p-12 text-center">
            <Bell size={48} className="text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500">No notifications yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map(n => (
              <div key={n._id}
                onClick={() => !n.isRead && markRead(n._id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer hover:shadow-card-hover
                  ${n.isRead ? 'bg-white border-slate-100' : 'bg-blue-50 border-blue-100'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${TYPE_STYLE[n.type] || TYPE_STYLE.general}`}>
                    {TYPE_EMOJI[n.type] || '📢'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-semibold ${n.isRead ? 'text-slate-700' : 'text-slate-900'}`}>{n.title}</p>
                      {!n.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />}
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">{n.message}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-1.5">
                      <Clock size={10} />
                      {n.createdAt ? formatDistanceToNow(new Date(n.createdAt), { addSuffix: true }) : ''}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
