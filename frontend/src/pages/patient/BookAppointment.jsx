import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import { doctorAPI, appointmentAPI } from '../../services/api';
import { Calendar, Clock, ChevronLeft, ChevronRight, Star, Video, MapPin, Phone, AlertCircle, CheckCircle } from 'lucide-react';
import { format, addDays, startOfDay, isToday, isPast } from 'date-fns';
import toast from 'react-hot-toast';

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [calendarWeekStart, setCalendarWeekStart] = useState(0);
  const [form, setForm] = useState({
    symptoms: '',
    notes: '',
    type: 'in-person',
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await doctorAPI.getById(doctorId);
        setDoctor(data.doctor);
      } catch { toast.error('Doctor not found'); navigate(-1); }
      finally { setLoading(false); }
    };
    load();
  }, [doctorId]);

  useEffect(() => {
    if (!selectedDate) return;
    const fetch = async () => {
      setSlotsLoading(true);
      setSelectedSlot(null);
      try {
        const { data } = await doctorAPI.getSlots(doctorId, format(selectedDate, 'yyyy-MM-dd'));
        setSlots(data.slots || []);
      } catch { setSlots([]); }
      finally { setSlotsLoading(false); }
    };
    fetch();
  }, [selectedDate, doctorId]);

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot) { toast.error('Please select date and time slot'); return; }
    setBookingLoading(true);
    try {
      await appointmentAPI.book({
        doctorId,
        appointmentDate: selectedDate.toISOString(),
        timeSlot: selectedSlot,
        type: form.type,
        symptoms: form.symptoms.split(',').map(s => s.trim()).filter(Boolean),
        notes: form.notes,
      });
      toast.success('Appointment booked successfully!');
      navigate('/patient/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setBookingLoading(false); }
  };

  // Generate next 14 days
  const calendarDays = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i + 1));
  const weekDays = calendarDays.slice(calendarWeekStart, calendarWeekStart + 7);

  if (loading) return <DashboardLayout title="Book Appointment"><div className="skeleton h-96 rounded-2xl" /></DashboardLayout>;
  if (!doctor) return null;

  const user = doctor.user || {};

  return (
    <DashboardLayout title="Book Appointment">
      <div className="max-w-4xl mx-auto">
        {/* Doctor header */}
        <div className="card p-6 mb-6 flex flex-col sm:flex-row items-start gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white font-bold text-3xl overflow-hidden flex-shrink-0">
            {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user.name?.[0]}
          </div>
          <div className="flex-1">
            <h2 className="font-display text-2xl font-bold text-slate-800">Dr. {user.name}</h2>
            <p className="text-blue-600 font-medium">{doctor.specialization}</p>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><Star size={13} className="text-amber-500" fill="currentColor" /> {doctor.rating?.average?.toFixed(1)} ({doctor.rating?.count} reviews)</span>
              <span className="flex items-center gap-1.5"><Clock size={13} /> {doctor.yearsOfExperience} years experience</span>
              <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">₹{doctor.consultationFee} consultation fee</span>
            </div>
            {doctor.bio && <p className="text-slate-500 text-sm mt-2 line-clamp-2">{doctor.bio}</p>}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Date & Slot selection */}
          <div className="lg:col-span-2 space-y-5">
            {/* Calendar */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-slate-800">Select Date</h3>
                <div className="flex gap-2">
                  <button onClick={() => setCalendarWeekStart(p => Math.max(0, p - 7))} disabled={calendarWeekStart === 0}
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30"><ChevronLeft size={16} /></button>
                  <button onClick={() => setCalendarWeekStart(p => Math.min(7, p + 7))} disabled={calendarWeekStart >= 7}
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30"><ChevronRight size={16} /></button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map(day => {
                  const isSelected = selectedDate && format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                  return (
                    <button key={day.toISOString()} onClick={() => setSelectedDate(day)}
                      className={`flex flex-col items-center py-3 px-1 rounded-xl text-sm transition-all
                        ${isSelected ? 'bg-blue-600 text-white shadow-blue' : 'hover:bg-slate-50 text-slate-600'}`}>
                      <span className={`text-xs mb-1 ${isSelected ? 'text-blue-200' : 'text-slate-400'}`}>{format(day, 'EEE')}</span>
                      <span className="font-bold">{format(day, 'd')}</span>
                    </button>
                  );
                })}
              </div>
              {selectedDate && <p className="text-sm text-slate-500 mt-3 text-center">{format(selectedDate, 'EEEE, MMMM d, yyyy')}</p>}
            </div>

            {/* Time slots */}
            {selectedDate && (
              <div className="card p-5">
                <h3 className="font-display font-bold text-slate-800 mb-4">Select Time Slot</h3>
                {slotsLoading ? (
                  <div className="grid grid-cols-4 gap-2">
                    {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-10 rounded-xl" />)}
                  </div>
                ) : slots.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <Clock size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No slots available for this day</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.map(slot => {
                      const isSelected = selectedSlot?.start === slot.start;
                      return (
                        <button key={slot.start} onClick={() => slot.isAvailable && setSelectedSlot(slot)}
                          disabled={!slot.isAvailable}
                          className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-all
                            ${!slot.isAvailable ? 'bg-slate-50 text-slate-300 cursor-not-allowed line-through'
                              : isSelected ? 'bg-blue-600 text-white shadow-blue'
                              : 'bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600'}`}>
                          {slot.start}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Appointment details */}
            <div className="card p-5">
              <h3 className="font-display font-bold text-slate-800 mb-4">Appointment Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="label">Visit Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { val: 'in-person', icon: MapPin, label: 'In-Person' },
                      { val: 'video', icon: Video, label: 'Video Call' },
                      { val: 'phone', icon: Phone, label: 'Phone' },
                    ].map(({ val, icon: Icon, label }) => (
                      <button key={val} type="button" onClick={() => setForm(p => ({ ...p, type: val }))}
                        className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-all text-sm font-medium
                          ${form.type === val ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}>
                        <Icon size={16} />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Symptoms (comma-separated)</label>
                  <input className="input" placeholder="e.g. fever, headache, fatigue" value={form.symptoms}
                    onChange={e => setForm(p => ({ ...p, symptoms: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Additional Notes</label>
                  <textarea className="input resize-none" rows={3} placeholder="Any specific concerns or medical history to share…"
                    value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
                </div>
              </div>
            </div>
          </div>

          {/* Booking summary */}
          <div>
            <div className="card p-5 sticky top-24">
              <h3 className="font-display font-bold text-slate-800 mb-4">Booking Summary</h3>
              <div className="space-y-3 text-sm mb-5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Doctor</span>
                  <span className="font-medium text-slate-800">Dr. {user.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date</span>
                  <span className="font-medium text-slate-800">{selectedDate ? format(selectedDate, 'MMM d, yyyy') : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Time</span>
                  <span className="font-medium text-slate-800">{selectedSlot ? `${selectedSlot.start} - ${selectedSlot.end}` : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Type</span>
                  <span className="font-medium text-slate-800 capitalize">{form.type.replace('-', ' ')}</span>
                </div>
                <div className="border-t border-slate-100 pt-3 flex justify-between">
                  <span className="font-semibold text-slate-700">Consultation Fee</span>
                  <span className="font-bold text-emerald-600 text-base">₹{doctor.consultationFee}</span>
                </div>
              </div>

              {(!selectedDate || !selectedSlot) && (
                <div className="p-3 bg-amber-50 rounded-xl flex items-start gap-2 text-xs text-amber-700 mb-4">
                  <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                  Please select a date and time slot to continue.
                </div>
              )}

              <button onClick={handleBook} disabled={!selectedDate || !selectedSlot || bookingLoading}
                className="btn-primary w-full py-3">
                {bookingLoading
                  ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Booking…</span>
                  : <span className="flex items-center gap-2"><CheckCircle size={16} /> Confirm Booking</span>
                }
              </button>
              <p className="text-xs text-slate-400 text-center mt-3">Free cancellation up to 24h before appointment</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
