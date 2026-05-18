import React from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ children, variant = 'default', size = 'sm' }) {
  const variants = {
    default:  'badge-gray',
    success:  'badge-green',
    warning:  'badge-yellow',
    danger:   'badge-red',
    info:     'badge-blue',
    purple:   'badge-purple',
  };
  return (
    <span className={`badge ${variants[variant] || 'badge-gray'} ${size === 'xs' ? 'text-[11px] px-2 py-0.5' : ''}`}>
      {children}
    </span>
  );
}

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ src, name, size = 'md', className = '' }) {
  const sizes = { xs: 'w-6 h-6 text-xs', sm: 'w-8 h-8 text-sm', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-lg', xl: 'w-20 h-20 text-2xl' };
  const initials = name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white font-bold overflow-hidden flex-shrink-0 ${className}`}>
      {src ? <img src={src} alt={name || ''} className="w-full h-full object-cover" /> : initials}
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="card p-12 text-center">
      {Icon && <Icon size={48} className="text-slate-200 mx-auto mb-4" />}
      <h3 className="font-display font-bold text-slate-600 mb-2">{title}</h3>
      {description && <p className="text-slate-400 text-sm mb-4">{description}</p>}
      {action && action}
    </div>
  );
}

// ── Skeleton card ─────────────────────────────────────────────────────────────
export function SkeletonCard({ lines = 3, className = '' }) {
  return (
    <div className={`card p-5 space-y-3 ${className}`}>
      {[...Array(lines)].map((_, i) => (
        <div key={i} className={`skeleton h-4 rounded ${i === 0 ? 'w-3/4' : i === lines - 1 ? 'w-1/2' : 'w-full'}`} />
      ))}
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  if (!open) return null;
  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl' };
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${sizes[size]}`}>
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h3 className="font-display font-bold text-slate-800 text-lg">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
        {footer && <div className="px-5 pb-5 flex gap-3">{footer}</div>}
      </div>
    </div>
  );
}

// ── Alert ─────────────────────────────────────────────────────────────────────
const ALERT_VARIANTS = {
  info:    { cls: 'bg-blue-50 border-blue-200 text-blue-700',    Icon: Info },
  success: { cls: 'bg-emerald-50 border-emerald-200 text-emerald-700', Icon: CheckCircle },
  warning: { cls: 'bg-amber-50 border-amber-200 text-amber-700', Icon: AlertTriangle },
  danger:  { cls: 'bg-red-50 border-red-200 text-red-700',       Icon: AlertCircle },
};

export function Alert({ variant = 'info', title, children }) {
  const { cls, Icon } = ALERT_VARIANTS[variant] || ALERT_VARIANTS.info;
  return (
    <div className={`p-4 rounded-2xl border flex items-start gap-3 ${cls}`}>
      <Icon size={18} className="flex-shrink-0 mt-0.5" />
      <div>
        {title && <div className="font-semibold text-sm mb-0.5">{title}</div>}
        <div className="text-sm">{children}</div>
      </div>
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, color = 'bg-blue-500', trend, to }) {
  const content = (
    <div className={`card p-5 flex items-center gap-4 ${to ? 'card-hover' : ''}`}>
      <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-2xl font-display font-bold text-slate-800">{value ?? '—'}</div>
        <div className="text-sm text-slate-500">{label}</div>
        {trend && (
          <div className={`text-xs font-medium mt-0.5 ${trend > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% this month
          </div>
        )}
      </div>
    </div>
  );
  return to ? <a href={to}>{content}</a> : content;
}

// ── Progress bar ──────────────────────────────────────────────────────────────
export function ProgressBar({ value, max = 100, color = 'bg-blue-500', showLabel = false }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>{value}</span><span>{Math.round(pct)}%</span>
        </div>
      )}
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ── Tab group ─────────────────────────────────────────────────────────────────
export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
      {tabs.map(({ key, label, count }) => (
        <button key={key} onClick={() => onChange(key)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
            ${active === key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
          {label}
          {count !== undefined && (
            <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${active === key ? 'bg-blue-100 text-blue-600' : 'bg-slate-200 text-slate-500'}`}>
              {count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

// ── Search input ──────────────────────────────────────────────────────────────
import { Search, X as XIcon } from 'lucide-react';
export function SearchInput({ value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      <input
        type="search"
        className="input pl-10 pr-9"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      {value && (
        <button onClick={() => onChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
          <XIcon size={15} />
        </button>
      )}
    </div>
  );
}
