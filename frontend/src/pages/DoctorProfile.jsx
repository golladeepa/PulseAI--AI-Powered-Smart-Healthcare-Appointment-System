import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { doctorAPI } from '../services/api';
import { Star, Clock, Calendar, MapPin, Award, ChevronLeft, CheckCircle, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DoctorProfile() {
  const { id }            = useParams();
  const { isAuthenticated } = useAuth();
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorAPI.getById(id)
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );
  if (!data?.doctor) return (
    <div className="min-h-screen flex items-center justify-center text-slate-500">Doctor not found</div>
  );

  const { doctor, reviews = [] } = data;
  const user = doctor.user || {};

  const DAYS_SHORT = { monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun' };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Link to="/" className="p-2 rounded-xl hover:bg-slate-100"><ChevronLeft size={20} /></Link>
          <span className="font-display font-bold text-slate-800">Doctor Profile</span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-5">
            {/* Profile card */}
            <div className="card p-6">
              <div className="flex items-start gap-5">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white font-bold text-3xl overflow-hidden flex-shrink-0">
                  {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user.name?.[0]}
                </div>
                <div className="flex-1">
                  <h1 className="font-display text-2xl font-bold text-slate-800">Dr. {user.name}</h1>
                  <p className="text-blue-600 font-medium">{doctor.specialization}</p>
                  {doctor.subSpecialization && <p className="text-slate-500 text-sm">{doctor.subSpecialization}</p>}
                  <div className="flex flex-wrap gap-3 mt-2 text-sm">
                    <span className="flex items-center gap-1.5 text-amber-500 font-medium">
                      <Star size={14} fill="currentColor" /> {doctor.rating?.average?.toFixed(1)} <span className="text-slate-400 font-normal">({doctor.rating?.count})</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-500"><Clock size={13} /> {doctor.yearsOfExperience} yrs exp</span>
                    {doctor.hospitalAffiliation && <span className="flex items-center gap-1.5 text-slate-500"><MapPin size={13} /> {doctor.hospitalAffiliation}</span>}
                  </div>
                  <div className={`mt-3 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full
                    ${doctor.isAcceptingPatients ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${doctor.isAcceptingPatients ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} />
                    {doctor.isAcceptingPatients ? 'Accepting Patients' : 'Not Available'}
                  </div>
                </div>
              </div>
              {doctor.bio && <p className="text-slate-500 text-sm leading-relaxed mt-4 pt-4 border-t border-slate-100">{doctor.bio}</p>}
              {doctor.languages?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {doctor.languages.map(l => <span key={l} className="badge badge-gray">{l}</span>)}
                </div>
              )}
            </div>

            {/* Availability */}
            {doctor.availability?.length > 0 && (
              <div className="card p-6">
                <h3 className="font-display font-bold text-slate-800 mb-4">Availability</h3>
                <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                  {Object.entries(DAYS_SHORT).map(([day, short]) => {
                    const slot = doctor.availability?.find(a => a.day === day);
                    const isOn = slot?.isAvailable;
                    return (
                      <div key={day} className={`text-center p-2 rounded-xl ${isOn ? 'bg-blue-50' : 'bg-slate-50 opacity-40'}`}>
                        <div className="text-xs font-semibold text-slate-600 mb-0.5">{short}</div>
                        {isOn ? (
                          <div className="text-xs text-blue-600">{slot.startTime}–{slot.endTime}</div>
                        ) : (
                          <div className="text-xs text-slate-400">Off</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Reviews */}
            {reviews.length > 0 && (
              <div className="card p-6">
                <h3 className="font-display font-bold text-slate-800 mb-4">Patient Reviews</h3>
                <div className="space-y-4">
                  {reviews.map(r => (
                    <div key={r._id} className="flex gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {r.patient?.name?.[0] || '?'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-800 text-sm">{r.patient?.name}</span>
                          <div className="flex text-amber-400 text-xs">
                            {[...Array(r.rating?.score || 5)].map((_, i) => <span key={i}>★</span>)}
                          </div>
                        </div>
                        {r.rating?.review && <p className="text-slate-500 text-sm mt-0.5">{r.rating.review}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card p-5 sticky top-6">
              <div className="text-center mb-4">
                <div className="text-3xl font-display font-bold text-emerald-600">₹{doctor.consultationFee}</div>
                <div className="text-sm text-slate-500">Consultation Fee</div>
              </div>
              <div className="space-y-2.5 mb-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Patients</span>
                  <span className="font-medium">{doctor.totalAppointments}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Experience</span>
                  <span className="font-medium">{doctor.yearsOfExperience} years</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department</span>
                  <span className="font-medium">{doctor.department?.name || doctor.specialization}</span>
                </div>
              </div>
              {isAuthenticated ? (
                <Link to={`/patient/book/${doctor._id}`}
                  className={`btn-primary w-full py-3 text-base ${!doctor.isAcceptingPatients ? 'opacity-50 pointer-events-none' : ''}`}>
                  <Calendar size={16} /> Book Appointment
                </Link>
              ) : (
                <Link to="/register" className="btn-primary w-full py-3 text-base">
                  Register to Book
                </Link>
              )}
              {!doctor.isAcceptingPatients && (
                <p className="text-xs text-red-500 text-center mt-2">Currently not accepting new patients</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
