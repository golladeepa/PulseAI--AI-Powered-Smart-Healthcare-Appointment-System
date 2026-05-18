import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { appointmentAPI } from '../../services/api';
import { Calendar, Clock, CheckCircle, XCircle, MessageSquare, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [notesModal, setNotesModal] = useState(null);
  const [notes, setNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchAppts = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'all' ? { status: statusFilter, limit: 50 } : { limit: 50 };
      const { data } = await appointmentAPI.getAll(params);
      setAppointments(data.appointments || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchAppts(); }, [statusFilter]);

  const handleAction = async (id, status, consultationNotes = '') => {
    setActionLoading(id + status);
    try {
      await appointmentAPI.updateStatus(id, { status, consultationNotes });
      toast.success(`Appointment ${status}`);
      setNotesModal(null);
      setNotes('');
      fetchAppts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally { setActionLoading(null); }
  };

  const STATUS_TABS = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];
  const STATUS_STYLES = { pending: 'status-pending', confirmed: 'status-confirmed', completed: 'status-completed', cancelled: 'status-cancelled' };

  return (
    <DashboardLayout title="Appointments">
      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-6">
        {STATUS_TABS.map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize whitespace-nowrap transition-all
              ${statusFilter === s ? 'bg-blue-600 text-white shadow-blue' : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'}`}>
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="card p-4"><div className="skeleton h-20 rounded-xl" /></div>)}</div>
      ) : appointments.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar size={48} className="text-slate-200 mx-auto mb-4" />
          <p className="text-slate-500">No appointments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map(appt => (
            <div key={appt._id} className="card p-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white font-bold overflow-hidden flex-shrink-0">
                  {appt.patient?.avatar ? <img src={appt.patient.avatar} alt="" className="w-full h-full object-cover" /> : appt.patient?.name?.[0] || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-800">{appt.patient?.name}</h3>
                    <span className={`badge ${STATUS_STYLES[appt.status] || 'badge-gray'}`}>{appt.status}</span>
                    {appt.urgencyLevel && appt.urgencyLevel !== 'low' && (
                      <span className={`badge ${appt.urgencyLevel === 'critical' ? 'badge-red' : 'badge-yellow'}`}>
                        {appt.urgencyLevel} urgency
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1"><Calendar size={11} />{appt.appointmentDate ? format(new Date(appt.appointmentDate), 'MMM d, yyyy') : '—'}</span>
                    <span className="flex items-center gap-1"><Clock size={11} />{appt.timeSlot?.start}</span>
                    <span className="text-slate-400">{appt.patient?.email}</span>
                  </div>
                  {appt.symptoms?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {appt.symptoms.map(s => <span key={s} className="badge badge-blue text-xs">{s}</span>)}
                    </div>
                  )}
                  {appt.notes && <p className="text-xs text-slate-500 mt-1 italic">"{appt.notes}"</p>}
                </div>
                <div className="flex flex-wrap gap-2 flex-shrink-0">
                  {appt.status === 'pending' && (
                    <>
                      <button onClick={() => handleAction(appt._id, 'confirmed')}
                        disabled={actionLoading === appt._id + 'confirmed'}
                        className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5">
                        <CheckCircle size={13} /> Accept
                      </button>
                      <button onClick={() => handleAction(appt._id, 'cancelled', 'Declined by doctor')}
                        disabled={actionLoading === appt._id + 'cancelled'}
                        className="btn-danger text-xs py-2 px-3 flex items-center gap-1.5">
                        <XCircle size={13} /> Decline
                      </button>
                    </>
                  )}
                  {appt.status === 'confirmed' && (
                    <button onClick={() => { setNotesModal(appt); setNotes(appt.consultationNotes || ''); }}
                      className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5">
                      <MessageSquare size={13} /> Complete + Notes
                    </button>
                  )}
                </div>
              </div>
              {appt.consultationNotes && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 mb-1">Consultation Notes</p>
                  <p className="text-sm text-slate-600">{appt.consultationNotes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Complete modal with notes */}
      {notesModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="font-display font-bold text-slate-800 text-lg mb-1">Complete Appointment</h3>
            <p className="text-slate-500 text-sm mb-4">Patient: {notesModal.patient?.name}</p>
            <div className="space-y-4">
              <div>
                <label className="label">Consultation Notes *</label>
                <textarea className="input resize-none" rows={4} value={notes}
                  onChange={e => setNotes(e.target.value)} placeholder="Diagnosis, treatment plan, observations…" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setNotesModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => handleAction(notesModal._id, 'completed', notes)}
                disabled={actionLoading || !notes.trim()} className="btn-primary flex-1">
                {actionLoading ? 'Completing…' : 'Mark Complete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
