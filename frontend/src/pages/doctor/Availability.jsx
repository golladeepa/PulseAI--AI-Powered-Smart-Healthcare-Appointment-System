import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { doctorAPI } from '../../services/api';
import { Clock, Save, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const TIMES = Array.from({ length: 28 }, (_, i) => {
  const h = Math.floor(i / 2) + 8;
  const m = i % 2 === 0 ? '00' : '30';
  return `${h.toString().padStart(2, '0')}:${m}`;
});

const defaultSchedule = () => DAYS.reduce((acc, day) => {
  acc[day] = {
    isAvailable: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day),
    startTime: '09:00',
    endTime: '17:00',
    slotDuration: 30,
    maxAppointments: 10,
  };
  return acc;
}, {});

export default function DoctorAvailability() {
  const [schedule, setSchedule] = useState(defaultSchedule());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await doctorAPI.getDashboard();
        if (data.doctor?.availability?.length > 0) {
          const s = defaultSchedule();
          data.doctor.availability.forEach(slot => {
            if (DAYS.includes(slot.day)) {
              s[slot.day] = { isAvailable: slot.isAvailable, startTime: slot.startTime, endTime: slot.endTime, slotDuration: slot.slotDuration || 30, maxAppointments: slot.maxAppointments || 10 };
            }
          });
          setSchedule(s);
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const toggleDay = (day) => setSchedule(p => ({ ...p, [day]: { ...p[day], isAvailable: !p[day].isAvailable } }));
  const updateDay = (day, field, value) => setSchedule(p => ({ ...p, [day]: { ...p[day], [field]: value } }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const availability = DAYS.map(day => ({ day, ...schedule[day] }));
      await doctorAPI.setAvailability({ availability });
      toast.success('Availability updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const slotsPerDay = (day) => {
    if (!schedule[day].isAvailable) return 0;
    const [sh, sm] = schedule[day].startTime.split(':').map(Number);
    const [eh, em] = schedule[day].endTime.split(':').map(Number);
    return Math.floor(((eh * 60 + em) - (sh * 60 + sm)) / schedule[day].slotDuration);
  };

  return (
    <DashboardLayout title="Set Availability">
      <div className="max-w-3xl mx-auto">
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Clock size={20} className="text-blue-600" />
            <h2 className="font-display font-bold text-slate-800 text-xl">Weekly Schedule</h2>
          </div>
          <p className="text-slate-500 text-sm">Configure your working hours. Patients can only book during available slots.</p>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(7)].map((_, i) => <div key={i} className="card p-4"><div className="skeleton h-16 rounded-xl" /></div>)}</div>
        ) : (
          <div className="space-y-3">
            {DAYS.map(day => {
              const isOn = schedule[day].isAvailable;
              const slots = slotsPerDay(day);
              return (
                <div key={day} className={`card p-4 transition-all ${!isOn ? 'opacity-60' : ''}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <button onClick={() => toggleDay(day)} className="flex items-center gap-2">
                        {isOn
                          ? <ToggleRight size={28} className="text-blue-600" />
                          : <ToggleLeft size={28} className="text-slate-300" />}
                        <span className={`font-display font-bold capitalize text-sm ${isOn ? 'text-slate-800' : 'text-slate-400'}`}>{day}</span>
                      </button>
                    </div>
                    {isOn && (
                      <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2.5 py-1 rounded-full">
                        {slots} slot{slots !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  {isOn && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="label text-xs">Start Time</label>
                        <select className="input text-sm py-2" value={schedule[day].startTime}
                          onChange={e => updateDay(day, 'startTime', e.target.value)}>
                          {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="label text-xs">End Time</label>
                        <select className="input text-sm py-2" value={schedule[day].endTime}
                          onChange={e => updateDay(day, 'endTime', e.target.value)}>
                          {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="label text-xs">Slot Duration</label>
                        <select className="input text-sm py-2" value={schedule[day].slotDuration}
                          onChange={e => updateDay(day, 'slotDuration', Number(e.target.value))}>
                          {[15, 20, 30, 45, 60].map(d => <option key={d} value={d}>{d} min</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="label text-xs">Max Appointments</label>
                        <input type="number" min="1" max="30" className="input text-sm py-2"
                          value={schedule[day].maxAppointments}
                          onChange={e => updateDay(day, 'maxAppointments', Number(e.target.value))} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="sticky bottom-4 mt-6">
          <button onClick={handleSave} disabled={saving} className="btn-primary w-full py-3.5 text-base shadow-blue">
            {saving
              ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</span>
              : <span className="flex items-center gap-2"><Save size={18} /> Save Availability</span>
            }
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
