// ── Date & time ───────────────────────────────────────────────────────────────
import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns';

export const formatDate = (date, fmt = 'MMM d, yyyy') => {
  if (!date) return '—';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? format(d, fmt) : '—';
};

export const formatDateTime = (date) => formatDate(date, 'MMM d, yyyy · h:mm a');
export const formatRelative  = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? formatDistanceToNow(d, { addSuffix: true }) : '';
};

export const formatTime24to12 = (time24) => {
  if (!time24) return '';
  const [h, m] = time24.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12    = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${suffix}`;
};

// ── Currency ──────────────────────────────────────────────────────────────────
export const formatCurrency = (amount, currency = 'INR') => {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
};

// ── String helpers ─────────────────────────────────────────────────────────────
export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';

export const truncate = (str, maxLen = 100) =>
  str && str.length > maxLen ? `${str.slice(0, maxLen)}…` : str || '';

export const getInitials = (name) =>
  name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

export const slugify = (str) =>
  str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ── Status config ─────────────────────────────────────────────────────────────
export const APPOINTMENT_STATUS = {
  pending:   { label: 'Pending',   className: 'status-pending',   color: '#f59e0b' },
  confirmed: { label: 'Confirmed', className: 'status-confirmed', color: '#3b82f6' },
  completed: { label: 'Completed', className: 'status-completed', color: '#10b981' },
  cancelled: { label: 'Cancelled', className: 'status-cancelled', color: '#ef4444' },
  'no-show': { label: 'No Show',   className: 'badge-gray',       color: '#94a3b8' },
};

export const URGENCY_LEVELS = {
  low:      { label: 'Low',      color: 'text-emerald-600', bg: 'bg-emerald-100' },
  medium:   { label: 'Medium',   color: 'text-amber-600',   bg: 'bg-amber-100' },
  high:     { label: 'High',     color: 'text-orange-600',  bg: 'bg-orange-100' },
  critical: { label: 'Critical', color: 'text-red-600',     bg: 'bg-red-100' },
};

export const SPECIALIZATIONS = [
  'Cardiologist', 'Neurologist', 'Dermatologist', 'Pediatrician',
  'Orthopedic Surgeon', 'General Physician', 'Gynecologist',
  'Psychiatrist', 'Ophthalmologist', 'Gastroenterologist',
  'Endocrinologist', 'Pulmonologist', 'Rheumatologist',
  'Urologist', 'ENT Specialist', 'Oncologist', 'Nephrologist',
  'Radiologist', 'Hematologist', 'Immunologist',
];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const RECORD_TYPES = [
  { value: 'lab_report',       label: 'Lab Report',        emoji: '🧪' },
  { value: 'xray',             label: 'X-Ray',             emoji: '🦴' },
  { value: 'mri',              label: 'MRI',               emoji: '🧲' },
  { value: 'ct_scan',          label: 'CT Scan',           emoji: '📷' },
  { value: 'ecg',              label: 'ECG',               emoji: '📈' },
  { value: 'prescription',     label: 'Prescription',      emoji: '💊' },
  { value: 'discharge_summary',label: 'Discharge Summary', emoji: '📋' },
  { value: 'vaccination',      label: 'Vaccination',       emoji: '💉' },
  { value: 'other',            label: 'Other',             emoji: '📄' },
];

// ── Validators ────────────────────────────────────────────────────────────────
export const validators = {
  email:    (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  phone:    (v) => /^\+?[\d\s\-()]{10,15}$/.test(v),
  password: (v) => v.length >= 8,
  required: (v) => v !== null && v !== undefined && v.toString().trim() !== '',
};

// ── File size formatter ───────────────────────────────────────────────────────
export const formatFileSize = (bytes) => {
  if (!bytes) return '—';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
};

// ── Color from string (for avatars) ──────────────────────────────────────────
export const colorFromString = (str) => {
  const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-violet-500', 'bg-amber-500',
    'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-teal-500'];
  const hash = str?.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) || 0;
  return colors[hash % colors.length];
};

// ── API error extractor ───────────────────────────────────────────────────────
export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0] ||
  error?.message ||
  'An unexpected error occurred';

// ── Build query string ────────────────────────────────────────────────────────
export const buildQueryString = (params) =>
  Object.entries(params)
    .filter(([_, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

// ── Greeting helper ───────────────────────────────────────────────────────────
export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};
