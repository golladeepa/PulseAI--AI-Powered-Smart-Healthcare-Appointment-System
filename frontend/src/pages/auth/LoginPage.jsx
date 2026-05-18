import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const DEMO = [
    { role: 'Patient', email: 'patient@healthcare.com', pw: 'Patient@123', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { role: 'Doctor', email: 'arjun.mehta@hospital.com', pw: 'Doctor@123', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { role: 'Admin', email: 'admin@healthcare.com', pw: 'Admin@123', color: 'bg-violet-50 text-violet-700 border-violet-200' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name}!`);
      const redirects = { patient: '/patient/dashboard', doctor: '/doctor/dashboard', admin: '/admin/dashboard' };
      navigate(redirects[data.user.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-cyan-50/20 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-cyan-600 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute rounded-full border border-white"
              style={{ width: `${(i + 1) * 120}px`, height: `${(i + 1) * 120}px`, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
          ))}
        </div>
        <Link to="/" className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur">
            <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 3a1 1 0 011 1v3h3a1 1 0 010 2h-3v3a1 1 0 01-2 0v-3H8a1 1 0 010-2h3V7a1 1 0 011-1z" /></svg>
          </div>
          <span className="font-display font-bold text-white text-xl">SmartHealth</span>
        </Link>
        <div className="relative z-10">
          <h2 className="font-display text-4xl font-extrabold text-white mb-4">Welcome back to your health journey</h2>
          <p className="text-blue-100 text-lg leading-relaxed">Access your appointments, prescriptions, and AI health tools — all in one place.</p>
          <div className="mt-8 space-y-3">
            {['Verified Doctors Network', 'AI-Powered Symptom Analysis', 'Secure Health Records', '24/7 Support'].map(f => (
              <div key={f} className="flex items-center gap-3 text-white/90">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">✓</div>
                <span className="text-sm font-medium">{f}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-blue-200 text-sm relative z-10">© 2025 SmartHealth System</p>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="lg:hidden inline-flex items-center gap-2 mb-6">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 3a1 1 0 011 1v3h3a1 1 0 010 2h-3v3a1 1 0 01-2 0v-3H8a1 1 0 010-2h3V7a1 1 0 011-1z" /></svg>
              </div>
              <span className="font-display font-bold text-slate-800 text-lg">SmartHealth</span>
            </Link>
            <h1 className="font-display text-3xl font-extrabold text-slate-900">Sign in</h1>
            <p className="text-slate-500 mt-2">Don't have an account? <Link to="/register" className="text-blue-600 font-medium hover:underline">Register</Link></p>
          </div>

          {/* Demo credentials */}
          <div className="mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wide">Demo Credentials</p>
            <div className="flex flex-wrap gap-2">
              {DEMO.map(d => (
                <button key={d.role} onClick={() => setForm({ email: d.email, password: d.pw })}
                  className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-all hover:scale-105 ${d.color}`}>
                  {d.role}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  className="input pl-10" placeholder="you@example.com" required />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  className="input pl-10 pr-10" placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
              {loading ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in…</span> : <span className="flex items-center gap-2">Sign In <ArrowRight size={16} /></span>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
