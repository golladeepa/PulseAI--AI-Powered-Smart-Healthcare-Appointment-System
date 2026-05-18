import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { appointmentAPI } from '../../services/api';
import { Calendar, Clock, X, Star, ChevronDown, Filter, Video, MapPin, Phone } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

const STATUS_STYLES = {
  pending:   'status-pending',
  confirmed: 'status-confirmed',
  completed: 'status-completed',
  cancelled: 'status-cancelled',
  'no-show': 'badge-gray',
};

const TYPE_ICON = { 'in-person': MapPin, video: Video, phone: Phone };

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancelModal, setCancelModal] = useState(null);
  const [rateModal, setRateModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [rating, setRating] = useState({ score: 5, review: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const { data } = await appointmentAPI.getAll({ ...params, limit: 50 });
      setAppointments(data.appointments || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAppointments(); }, [statusFilter]);

  const handleCancel = async () => {
    if (!cancelReason.trim()) { toast.error('Please provide a cancellation reason'); return; }
    setActionLoading(true);
    try {
      await appointmentAPI.cancel(cancelModal._id, { reason: cancelReason });
      toast.success('Appointment cancelled');
      setCancelModal(null);
      setCancelReason('');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    } finally { setActionLoading(false); }
  };

  const handleRate = async () => {
    setActionLoading(true);
    try {
      await appointmentAPI.rate(rateModal._id, rating);
      toast.success('Rating submitted!');
      setRateModal(null);
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rating failed');
    } finally { setActionLoading(false); }
  };

  return (
    <DashboardLayout title="My Appointments">
      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-6">
        {STATUS_OPTIONS.map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize whitespace-nowrap transition-all
              ${statusFilter === s ? 'bg-blue-600 text-white shadow-blue' : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'}`}>
            {s === 'all' ? 'All Appointments' : s}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="card p-5"><div className="skeleton h-24 rounded-xl" /></div>)}</div>
      ) : appointments.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar size={48} className="text-slate-200 mx-auto mb-4" />
          <h3 className="font-display font-bold text-slate-600 mb-2">No appointments found</h3>
          <p className="text-slate-400 text-sm">Book your first appointment with a verified doctor</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map(appt => {
            const TypeIcon = TYPE_ICON[appt.type] || MapPin;
            const canCancel = ['pending', 'confirmed'].includes(appt.status);
            const canRate = appt.status === 'completed' && !appt.rating?.score;
            return (
              <div key={appt._id} className="card p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Doctor avatar */}
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white font-bold text-xl overflow-hidden flex-shrink-0">
                    {appt.doctor?.user?.avatar
                      ? <img src={appt.doctor.user.avatar} alt="" className="w-full h-full object-cover" />
                      : appt.doctor?.user?.name?.[0] || '?'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start gap-2 mb-1">
                      <h3 className="font-display font-bold text-slate-800">Dr. {appt.doctor?.user?.name}</h3>
                      <span className={`badge ${STATUS_STYLES[appt.status] || 'badge-gray'}`}>{appt.status}</span>
                    </div>
                    <p className="text-blue-600 text-sm font-medium">{appt.doctor?.specialization}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Calendar size={11} />{appt.appointmentDate ? format(new Date(appt.appointmentDate), 'EEE, MMM d, yyyy') : '—'}</span>
                      <span className="flex items-center gap-1"><Clock size={11} />{appt.timeSlot?.start} – {appt.timeSlot?.end}</span>
                      <span className="flex items-center gap-1"><TypeIcon size={11} />{appt.type?.replace('-', ' ')}</span>
                      <span className="text-emerald-600 font-medium">₹{appt.fee?.amount}</span>
                    </div>
                    {appt.symptoms?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {appt.symptoms.map(s => <span key={s} className="badge badge-blue text-xs">{s}</span>)}
                      </div>
                    )}
                    {appt.rating?.score && (
                      <div className="flex items-center gap-1 mt-2 text-amber-500 text-xs">
                        {[...Array(5)].map((_, i) => <Star key={i} size={11} fill={i < appt.rating.score ? 'currentColor' : 'none'} />)}
                        <span className="text-slate-500 ml-1">{appt.rating.review}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-shrink-0">
                    {canRate && (
                      <button onClick={() => setRateModal(appt)} className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5">
                        <Star size={13} /> Rate
                      </button>
                    )}
                    {canCancel && (
                      <button onClick={() => setCancelModal(appt)} className="btn-danger text-xs py-2 px-3 flex items-center gap-1.5">
                        <X size={13} /> Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Consultation notes (if completed) */}
                {appt.consultationNotes && (
                  <div className="mt-4 p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs font-semibold text-slate-500 mb-1">Doctor's Notes</p>
                    <p className="text-sm text-slate-700">{appt.consultationNotes}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Modal */}
      {cancelModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="font-display font-bold text-slate-800 text-lg mb-1">Cancel Appointment</h3>
            <p className="text-slate-500 text-sm mb-4">Appointment with Dr. {cancelModal.doctor?.user?.name}</p>
            <div className="mb-4">
              <label className="label">Reason for cancellation *</label>
              <textarea className="input resize-none" rows={3} value={cancelReason}
                onChange={e => setCancelReason(e.target.value)} placeholder="Please tell us why you're cancelling…" />
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-xs text-amber-700 mb-5 flex items-center gap-2">
              <Clock size={13} /> Cancellations must be made at least 24 hours in advance.
            </div>
            <div className="flex gap-3">
              <button onClick={() => setCancelModal(null)} className="btn-secondary flex-1">Keep Appointment</button>
              <button onClick={handleCancel} disabled={actionLoading} className="btn-danger flex-1">
                {actionLoading ? 'Cancelling…' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rate Modal */}
      {rateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="font-display font-bold text-slate-800 text-lg mb-1">Rate Your Experience</h3>
            <p className="text-slate-500 text-sm mb-5">With Dr. {rateModal.doctor?.user?.name}</p>
            <div className="flex justify-center gap-2 mb-5">
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => setRating(p => ({ ...p, score: s }))}
                  className={`text-3xl transition-all ${s <= rating.score ? 'text-amber-400 scale-110' : 'text-slate-200'}`}>★</button>
              ))}
            </div>
            <textarea className="input resize-none mb-4" rows={3} value={rating.review}
              onChange={e => setRating(p => ({ ...p, review: e.target.value }))} placeholder="Share your experience (optional)…" />
            <div className="flex gap-3">
              <button onClick={() => setRateModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleRate} disabled={actionLoading} className="btn-primary flex-1">
                {actionLoading ? 'Submitting…' : 'Submit Rating'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
