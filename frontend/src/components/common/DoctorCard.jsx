import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Stethoscope, ChevronRight, MapPin } from 'lucide-react';
import { Avatar } from './index.jsx';
import { formatCurrency } from '../../utils/helpers';

export function DoctorCard({ doctor, showBookButton = true }) {
  const user = doctor.user || {};
  return (
    <div className="card-hover p-5 group">
      <div className="flex items-start gap-4 mb-4">
        <Avatar src={user.avatar} name={user.name} size="lg" />
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-slate-800 truncate">Dr. {user.name}</h3>
          <p className="text-blue-600 font-medium text-sm">{doctor.specialization}</p>
          <p className="text-slate-400 text-xs truncate">{doctor.hospitalAffiliation || 'Private Practice'}</p>
        </div>
        <div className="flex items-center gap-1 text-amber-500 font-semibold text-sm flex-shrink-0">
          <Star size={13} fill="currentColor" />
          {doctor.rating?.average?.toFixed(1) || 'New'}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-slate-500 mb-4">
        <span className="flex items-center gap-1"><Clock size={12} /> {doctor.yearsOfExperience} yrs exp</span>
        <span className="flex items-center gap-1"><Stethoscope size={12} /> {doctor.totalAppointments || 0} patients</span>
        {doctor.clinicAddress?.city && (
          <span className="flex items-center gap-1"><MapPin size={12} /> {doctor.clinicAddress.city}</span>
        )}
      </div>

      {doctor.languages?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {doctor.languages.map(l => (
            <span key={l} className="badge badge-gray text-[11px]">{l}</span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-slate-50">
        <div>
          <div className={`flex items-center gap-1.5 text-xs font-medium ${doctor.isAcceptingPatients ? 'text-emerald-600' : 'text-red-500'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${doctor.isAcceptingPatients ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} />
            {doctor.isAcceptingPatients ? 'Available' : 'Unavailable'}
          </div>
          <div className="text-emerald-600 font-bold text-sm mt-0.5">
            {formatCurrency(doctor.consultationFee)}
          </div>
        </div>
        {showBookButton && (
          <Link
            to={`/patient/book/${doctor._id}`}
            className={`btn-primary text-xs py-2 px-4 group-hover:shadow-blue ${!doctor.isAcceptingPatients ? 'opacity-50 pointer-events-none' : ''}`}
          >
            Book <ChevronRight size={13} />
          </Link>
        )}
      </div>
    </div>
  );
}

export function DoctorListItem({ doctor }) {
  const user = doctor.user || {};
  return (
    <div className="card p-4 flex items-center gap-4">
      <Avatar src={user.avatar} name={user.name} size="md" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-slate-800 text-sm">Dr. {user.name}</span>
          {doctor.isVerified && <span className="badge badge-green text-[11px]">✓ Verified</span>}
        </div>
        <div className="text-xs text-slate-500">{doctor.specialization} · {doctor.yearsOfExperience} yrs</div>
      </div>
      <div className="flex items-center gap-1 text-amber-500 text-sm font-semibold flex-shrink-0">
        <Star size={12} fill="currentColor" /> {doctor.rating?.average?.toFixed(1) || '—'}
      </div>
      <div className="text-emerald-600 font-bold text-sm flex-shrink-0">
        {formatCurrency(doctor.consultationFee)}
      </div>
      <Link to={`/doctors/${doctor._id}`} className="btn-secondary text-xs py-2 px-3 flex-shrink-0">
        View
      </Link>
    </div>
  );
}
