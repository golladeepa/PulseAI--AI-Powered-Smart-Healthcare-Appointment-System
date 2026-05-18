import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { recordsAPI } from '../../services/api';
import { useDropzone } from 'react-dropzone';
import { FileText, Upload, Trash2, Download, Search, Filter, Eye, X, File } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const RECORD_TYPES = [
  { value: '',                label: 'All Types' },
  { value: 'lab_report',     label: 'Lab Report' },
  { value: 'xray',           label: 'X-Ray' },
  { value: 'mri',            label: 'MRI' },
  { value: 'ct_scan',        label: 'CT Scan' },
  { value: 'ecg',            label: 'ECG' },
  { value: 'prescription',   label: 'Prescription' },
  { value: 'discharge_summary', label: 'Discharge Summary' },
  { value: 'vaccination',    label: 'Vaccination' },
  { value: 'other',          label: 'Other' },
];

const TYPE_ICON_MAP = {
  lab_report: '🧪', xray: '🦴', mri: '🧲', ct_scan: '📷',
  ecg: '📈', prescription: '💊', discharge_summary: '📋',
  vaccination: '💉', other: '📄',
};

function UploadModal({ open, onClose, onSuccess }) {
  const [form, setForm]   = useState({ title: '', type: 'lab_report', description: '' });
  const [file, setFile]   = useState(null);
  const [loading, setLoading] = useState(false);

  const onDrop = useCallback(accepted => { if (accepted[0]) setFile(accepted[0]); }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, maxFiles: 1, maxSize: 5 * 1024 * 1024,
    accept: { 'image/*': [], 'application/pdf': [] },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('medicalRecord', file);
      fd.append('title', form.title);
      fd.append('type', form.type);
      fd.append('description', form.description);
      await recordsAPI.upload(fd);
      toast.success('Record uploaded successfully!');
      setFile(null);
      setForm({ title: '', type: 'lab_report', description: '' });
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-slate-800 text-lg">Upload Medical Record</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Drop zone */}
          <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all
            ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'}`}>
            <input {...getInputProps()} />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <File size={24} className="text-blue-600" />
                <div className="text-left">
                  <div className="font-medium text-slate-800 text-sm">{file.name}</div>
                  <div className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</div>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="ml-auto p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-500">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div>
                <Upload size={28} className="text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-600">{isDragActive ? 'Drop file here' : 'Drag & drop or click to upload'}</p>
                <p className="text-xs text-slate-400 mt-1">PDF, JPG, PNG — max 5MB</p>
              </div>
            )}
          </div>

          <div>
            <label className="label">Title *</label>
            <input className="input" placeholder="e.g. Blood test — June 2025" required
              value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          </div>
          <div>
            <label className="label">Record Type *</label>
            <select className="input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
              {RECORD_TYPES.slice(1).map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={2} placeholder="Optional notes…"
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Uploading…' : <><Upload size={15} /> Upload</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MedicalRecords() {
  const [records, setRecords]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch]       = useState('');
  const [deleting, setDeleting]   = useState(null);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeFilter) params.type = typeFilter;
      const { data } = await recordsAPI.getMy(params);
      setRecords(data.records || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchRecords(); }, [typeFilter]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    setDeleting(id);
    try {
      await recordsAPI.delete(id);
      toast.success('Record deleted');
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally { setDeleting(null); }
  };

  const filtered = records.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout title="Medical Records">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-10" placeholder="Search records…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-44" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          {RECORD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <button onClick={() => setUploadOpen(true)} className="btn-primary flex-shrink-0">
          <Upload size={16} /> Upload Record
        </button>
      </div>

      {/* Records grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="card p-5"><div className="skeleton h-28 rounded-xl" /></div>)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <FileText size={48} className="text-slate-200 mx-auto mb-4" />
          <h3 className="font-display font-bold text-slate-600 mb-2">No records found</h3>
          <p className="text-slate-400 text-sm mb-4">Upload your medical reports, test results, and prescriptions</p>
          <button onClick={() => setUploadOpen(true)} className="btn-primary inline-flex">
            <Upload size={15} /> Upload First Record
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(record => (
            <div key={record._id} className="card p-5 group">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-2xl flex-shrink-0">
                  {TYPE_ICON_MAP[record.type] || '📄'}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-slate-800 text-sm truncate">{record.title}</h4>
                  <p className="text-xs text-blue-600 font-medium capitalize">{record.type?.replace('_', ' ')}</p>
                </div>
              </div>
              {record.description && (
                <p className="text-xs text-slate-500 mb-3 line-clamp-2">{record.description}</p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  {record.createdAt ? format(new Date(record.createdAt), 'MMM d, yyyy') : '—'}
                </span>
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a href={record.fileUrl} target="_blank" rel="noreferrer"
                    className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors" title="View">
                    <Eye size={14} />
                  </a>
                  <a href={record.fileUrl} download
                    className="p-1.5 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors" title="Download">
                    <Download size={14} />
                  </a>
                  <button onClick={() => handleDelete(record._id)} disabled={deleting === record._id}
                    className="p-1.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors" title="Delete">
                    {deleting === record._id
                      ? <span className="w-3.5 h-3.5 border-2 border-red-400/40 border-t-red-500 rounded-full animate-spin block" />
                      : <Trash2 size={14} />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onSuccess={fetchRecords} />
    </DashboardLayout>
  );
}
