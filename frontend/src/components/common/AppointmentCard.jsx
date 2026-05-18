import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Video, Phone, Star, X, CheckCircle } from 'lucide-react';
import { formatDate, formatTime24to12, APPOINTMENT_STATUS } from '../../utils/helpers';
import { Avatar } from './index.jsx';

const TYPE_ICONS = { 'in-person': MapPin, video: Video, phone: Phone };

export function AppointmentCard({
  appointment,
  role = 'patient',
  onCancel,
  onRate,
  onAccept,
  onReject,
  onComplete,
  actionLoading,
}) {
  const { doctor, patient, status, appointmentDate, timeSlot, type, symptoms, consultationNotes, rating, fee } = appointment;
  const statusCfg = APPOINTMENT_STATUS[status] || APPOINTMENT_STATUS.pending;
  const TypeIcon  = TYPE_ICONS[type] || MapPin;

  const isPatient = role === 'patient';
  const person    = isPatient ? doctor?.user : patient;
  const subtitle  = isPatient ? doctor?.specialization : patient?.email;

  const canCancel   = isPatient && ['pending', 'confirmed'].includes(status);
  const canRate     = isPatient && status === 'completed' && !rating?.score;
  const canAccept   = !isPatient && status === 'pending';
  const canComplete = !isPatient && status === 'confirmed';

  return (
    <div className="card p-5">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        {/* Avatar */}
        <Avatar src={person?.avatar} name={person?.name} size="lg" className="flex-shrink-0" />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-display font-bold text-slate-800">
              {isPatient ? `Dr. ${person?.name}` : person?.name}
            </span>
            <span className={`badge ${statusCfg.className}`}>{statusCfg.label}</span>
            {appointment.urgencyLevel && appointment.urgencyLevel !== 'low' && (
              <span className={`badge ${appointment.urgencyLevel === 'critical' ? 'badge-red' : 'badge-yellow'}`}>
                {appointment.urgencyLevel} urgency
              </span>
            )}
          </div>

          {subtitle && <p className="text-blue-600 text-sm font-medium mb-1">{subtitle}</p>}

          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Calendar size={11} /> {formatDate(appointmentDate)}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={11} /> {formatTime24to12(timeSlot?.start)} – {formatTime24to12(timeSlot?.end)}
            </span>
            <span className="flex items-center gap-1 capitalize">
              <TypeIcon size={11} /> {type?.replace('-', ' ')}
            </span>
            {fee?.amount && (
              <span className="text-emerald-600 font-medium">₹{fee.amount}</span>
            )}
          </div>

          {/* Symptoms */}
          {symptoms?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {symptoms.map(s => (
                <span key={s} className="badge badge-blue text-[11px]">{s}</span>
              ))}
            </div>
          )}

          {/* Rating */}
          {rating?.score && (
            <div className="flex items-center gap-1 mt-2 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={12} fill={i < rating.score ? 'currentColor' : 'none'} />
              ))}
              {rating.review && <span className="text-slate-400 text-xs ml-1">"{rating.review}"</span>}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 flex-shrink-0">
          {canRate && (
            <button onClick={() => onRate?.(appointment)}
              className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5">
              <Star size={13} /> Rate
            </button>
          )}
          {canAccept && (
            <button onClick={() => onAccept?.(appointment._id)}
              disabled={actionLoading === appointment._id}
              className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700">
              {actionLoading === appointment._id
                ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><CheckCircle size={13} /> Accept</>
              }
            </button>
          )}
          {canComplete && (
            <button onClick={() => onComplete?.(appointment)}
              className="btn-primary text-xs py-2 px-3">
              Complete
            </button>
          )}
          {(canCancel || (!isPatient && ['pending', 'confirmed'].includes(status))) && (
            <button onClick={() => onCancel?.(appointment)}
              disabled={actionLoading === appointment._id}
              className="btn-danger text-xs py-2 px-3 flex items-center gap-1.5">
              <X size={13} /> Cancel
            </button>
          )}
        </div>
      </div>

      {/* Consultation notes */}
      {consultationNotes && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
            {isPatient ? "Doctor's Notes" : 'Consultation Notes'}
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">{consultationNotes}</p>
        </div>
      )}
    </div>
  );
}
