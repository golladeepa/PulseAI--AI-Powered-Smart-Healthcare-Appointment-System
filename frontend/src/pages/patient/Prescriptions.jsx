// ── Prescriptions.jsx ─────────────────────────────────────────────────────────
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { prescriptionAPI } from '../../services/api';
import { Pill, Download, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [expanded, setExpanded]           = useState(null);
  const [downloading, setDownloading]     = useState(null);

  useEffect(() => {
    prescriptionAPI.getMy()
      .then(({ data }) => setPrescriptions(data.prescriptions || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (id) => {
    setDownloading(id);
    try {
      const { data } = await prescriptionAPI.getPDF(id);
      const url  = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url; link.download = `prescription-${id}.pdf`; link.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Download failed'); }
    finally { setDownloading(null); }
  };

  return (
    <DashboardLayout title="My Prescriptions">
      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="card p-5"><div className="skeleton h-20 rounded-xl" /></div>)}</div>
      ) : prescriptions.length === 0 ? (
        <div className="card p-12 text-center">
          <Pill size={48} className="text-slate-200 mx-auto mb-4" />
          <h3 className="font-display font-bold text-slate-600 mb-2">No prescriptions yet</h3>
          <p className="text-slate-400 text-sm">Digital prescriptions from your doctors will appear here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {prescriptions.map(p => (
            <div key={p._id} className="card overflow-hidden">
              <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center flex-shrink-0">
                  <Pill size={20} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-semibold text-slate-800">Dr. {p.doctor?.user?.name}</h3>
                    <span className="badge badge-green">Active</span>
                  </div>
                  <p className="text-sm text-slate-500 font-medium">{p.diagnosis}</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <Calendar size={11} /> {p.createdAt ? format(new Date(p.createdAt), 'MMM d, yyyy') : '—'}
                    &nbsp;·&nbsp; {p.medications?.length} medication{p.medications?.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => handleDownload(p._id)} disabled={downloading === p._id}
                    className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5">
                    {downloading === p._id
                      ? <span className="w-3 h-3 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                      : <Download size={13} />}
                    PDF
                  </button>
                  <button onClick={() => setExpanded(expanded === p._id ? null : p._id)}
                    className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5">
                    {expanded === p._id ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    Details
                  </button>
                </div>
              </div>

              {expanded === p._id && (
                <div className="border-t border-slate-100 p-5 bg-slate-50">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Medications</h4>
                  <div className="space-y-2">
                    {p.medications?.map((med, i) => (
                      <div key={i} className="bg-white rounded-xl p-3 border border-slate-100">
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                          <span className="font-semibold text-slate-800">{med.name}</span>
                          <span className="text-slate-500">{med.dosage}</span>
                          <span className="text-blue-600">{med.frequency}</span>
                          {med.duration && <span className="text-slate-500">for {med.duration}</span>}
                        </div>
                        {med.instructions && <p className="text-xs text-slate-400 mt-1">{med.instructions}</p>}
                      </div>
                    ))}
                  </div>
                  {p.notes && (
                    <div className="mt-3 p-3 bg-amber-50 rounded-xl">
                      <p className="text-xs font-semibold text-amber-700 mb-1">Doctor's Notes</p>
                      <p className="text-sm text-amber-800">{p.notes}</p>
                    </div>
                  )}
                  {p.followUpDate && (
                    <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
                      <Calendar size={12} /> Follow-up: {format(new Date(p.followUpDate), 'MMMM d, yyyy')}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
