import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { adminAPI } from '../../services/api';
import { CheckCircle, XCircle, Clock, Star, Stethoscope, Search } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminDoctors() {
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [allDoctors, setAllDoctors]         = useState([]);
  const [tab, setTab]                       = useState('pending');
  const [loading, setLoading]               = useState(true);
  const [actionId, setActionId]             = useState(null);
  const [rejectModal, setRejectModal]       = useState(null);
  const [rejectReason, setRejectReason]     = useState('');
  const [search, setSearch]                 = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pendRes, allRes] = await Promise.all([
        adminAPI.getPendingDoctors(),
        adminAPI.getUsers({ role: 'doctor', limit: 100 }),
      ]);
      setPendingDoctors(pendRes.data.doctors || []);
      setAllDoctors(allRes.data.users || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleVerify = async (doctorId) => {
    setActionId(doctorId);
    try {
      await adminAPI.verifyDoctor(doctorId, { action: 'verify' });
      toast.success('Doctor verified successfully!');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally { setActionId(null); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please provide a reason'); return; }
    setActionId(rejectModal._id);
    try {
      await adminAPI.verifyDoctor(rejectModal._id, { action: 'reject', reason: rejectReason });
      toast.success('Doctor application rejected');
      setRejectModal(null);
      setRejectReason('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally { setActionId(null); }
  };

  const filtered = (tab === 'pending' ? pendingDoctors : allDoctors).filter(d => {
    const name = d.user?.name || d.name || '';
    return name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <DashboardLayout title="Doctor Management">
      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { key: 'pending', label: `Pending Verification (${pendingDoctors.length})` },
          { key: 'all',     label: 'All Doctors' },
        ].map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${tab === key ? 'bg-blue-600 text-white shadow-blue' : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="card p-3 mb-5">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-10" placeholder="Search doctors…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Cards */}
      {loading ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="card p-5"><div className="skeleton h-40 rounded-xl" /></div>)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Stethoscope size={48} className="text-slate-200 mx-auto mb-4" />
          <p className="text-slate-500">{tab === 'pending' ? 'No pending verifications!' : 'No doctors found'}</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(doctor => {
            const user = doctor.user || doctor;
            const isVerified = doctor.isVerified;
            return (
              <div key={doctor._id} className="card p-5">
                {/* Header */}
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-lg overflow-hidden flex-shrink-0">
                    {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-slate-800 text-sm">{user.name}</div>
                    <div className="text-blue-600 text-xs font-medium">{doctor.specialization}</div>
                    <div className="text-slate-400 text-xs">{user.email}</div>
                  </div>
                  <span className={`badge flex-shrink-0 ${isVerified ? 'badge-green' : 'badge-yellow'}`}>
                    {isVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-1.5 text-xs text-slate-500 mb-4">
                  <div className="flex justify-between">
                    <span>Reg. Number</span>
                    <span className="font-medium text-slate-700 font-mono">{doctor.registrationNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Experience</span>
                    <span className="font-medium text-slate-700">{doctor.yearsOfExperience} years</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Consultation Fee</span>
                    <span className="font-medium text-emerald-600">₹{doctor.consultationFee}</span>
                  </div>
                  {doctor.rating?.count > 0 && (
                    <div className="flex justify-between">
                      <span>Rating</span>
                      <span className="flex items-center gap-1 font-medium text-amber-600">
                        <Star size={11} fill="currentColor" /> {doctor.rating.average?.toFixed(1)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Applied</span>
                    <span className="font-medium text-slate-700">
                      {user.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '—'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                {!isVerified && tab === 'pending' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleVerify(doctor._id)} disabled={actionId === doctor._id}
                      className="btn-primary flex-1 text-xs py-2 flex items-center gap-1.5 justify-center">
                      {actionId === doctor._id
                        ? <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        : <CheckCircle size={13} />}
                      Verify
                    </button>
                    <button onClick={() => setRejectModal(doctor)} disabled={actionId === doctor._id}
                      className="btn-danger flex-1 text-xs py-2 flex items-center gap-1.5 justify-center">
                      <XCircle size={13} /> Reject
                    </button>
                  </div>
                )}
                {isVerified && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                    <CheckCircle size={13} /> Verified
                    {doctor.verifiedAt && <span className="text-slate-400 font-normal">on {format(new Date(doctor.verifiedAt), 'MMM d')}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="font-display font-bold text-slate-800 text-lg mb-1">Reject Application</h3>
            <p className="text-slate-500 text-sm mb-4">Dr. {rejectModal.user?.name || rejectModal.name}</p>
            <div className="mb-4">
              <label className="label">Reason for rejection *</label>
              <textarea className="input resize-none" rows={3} value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="Please provide a clear reason so the doctor can reapply…" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setRejectModal(null); setRejectReason(''); }} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleReject} disabled={!!actionId} className="btn-danger flex-1">
                {actionId ? 'Rejecting…' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
