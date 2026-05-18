import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, AlertCircle, User, Mail, Lock, Phone, Stethoscope, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('patient');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: '', registrationNumber: '', yearsOfExperience: '', consultationFee: '',
  });
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      const payload = { ...form, role };
      const data = await register(payload);
      toast.success('Account created successfully!');
      const redirects = { patient: '/patient/dashboard', doctor: '/doctor/dashboard' };
      navigate(redirects[role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const SPECIALIZATIONS = ['Cardiologist', 'Neurologist', 'Dermatologist', 'Pediatrician', 'Orthopedic Surgeon',
    'General Physician', 'Gynecologist', 'Psychiatrist', 'Ophthalmologist', 'Gastroenterologist',
    'Endocrinologist', 'Pulmonologist', 'Rheumatologist', 'Urologist', 'ENT Specialist'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-cyan-50/20 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 3a1 1 0 011 1v3h3a1 1 0 010 2h-3v3a1 1 0 01-2 0v-3H8a1 1 0 010-2h3V7a1 1 0 011-1z" /></svg>
            </div>
            <span className="font-display font-bold text-slate-800 text-lg">SmartHealth</span>
          </Link>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">Create your account</h1>
          <p className="text-slate-500 mt-2">Already have one? <Link to="/login" className="text-blue-600 font-medium hover:underline">Sign in</Link></p>
        </div>

        {/* Role selector */}
        <div className="card p-2 flex gap-2 mb-6">
          {[
            { val: 'patient', label: '🏥 Patient', desc: 'Book appointments' },
            { val: 'doctor', label: '👨‍⚕️ Doctor', desc: 'Join network' },
          ].map(({ val, label, desc }) => (
            <button key={val} onClick={() => setRole(val)} type="button"
              className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${role === val ? 'bg-blue-600 text-white shadow-blue' : 'hover:bg-slate-50 text-slate-600'}`}>
              {label}
              <div className={`text-xs mt-0.5 ${role === val ? 'text-blue-100' : 'text-slate-400'}`}>{desc}</div>
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="card p-6 space-y-5">
          {/* Basic info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Full Name</label>
              <div className="relative">
                <User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-10" placeholder={role === 'doctor' ? 'Dr. Full Name' : 'Your full name'} value={form.name} onChange={update('name')} required />
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" className="input pl-10" placeholder="you@example.com" value={form.email} onChange={update('email')} required />
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Phone</label>
              <div className="relative">
                <Phone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-10" placeholder="+91 9876543210" value={form.phone} onChange={update('phone')} />
              </div>
            </div>
            <div className="col-span-2">
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPass ? 'text' : 'password'} className="input pl-10 pr-10" placeholder="Min 8 characters" value={form.password} onChange={update('password')} required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <div className="flex gap-1.5 mt-2">
                {[8, 12, 16].map(len => (
                  <div key={len} className={`h-1 flex-1 rounded-full transition-all ${form.password.length >= len ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                ))}
              </div>
            </div>
          </div>

          {/* Doctor-specific fields */}
          {role === 'doctor' && (
            <div className="pt-2 border-t border-slate-100 space-y-4">
              <p className="text-sm font-semibold text-slate-700 flex items-center gap-2"><Stethoscope size={16} /> Doctor Information</p>
              <div>
                <label className="label">Specialization</label>
                <select className="input" value={form.specialization} onChange={update('specialization')} required>
                  <option value="">Select specialization</option>
                  {SPECIALIZATIONS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Medical Registration Number</label>
                <input className="input" placeholder="MCI-XXXXXXXX" value={form.registrationNumber} onChange={update('registrationNumber')} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Years of Experience</label>
                  <input type="number" className="input" placeholder="5" min="0" value={form.yearsOfExperience} onChange={update('yearsOfExperience')} required />
                </div>
                <div>
                  <label className="label">Consultation Fee (₹)</label>
                  <input type="number" className="input" placeholder="500" min="0" value={form.consultationFee} onChange={update('consultationFee')} required />
                </div>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
                ⚠️ Doctor accounts require admin verification before accepting appointments.
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
            {loading
              ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account…</span>
              : <span className="flex items-center gap-2">Create Account <ChevronRight size={16} /></span>
            }
          </button>

          <p className="text-xs text-center text-slate-400">
            By registering, you agree to our <a href="#" className="text-blue-600 hover:underline">Terms of Service</a> and <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>
          </p>
        </form>
      </div>
    </div>
  );
}
