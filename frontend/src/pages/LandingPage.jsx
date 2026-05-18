import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain, Calendar, Shield, Star, ChevronRight, Heart, Activity,
  MessageCircle, Search, Clock, CheckCircle, ArrowRight, Stethoscope,
  Users, Award, Zap, Phone, Mail, MapPin
} from 'lucide-react';

const SPECIALIZATIONS = [
  { icon: '❤️', name: 'Cardiology', color: 'bg-red-50 text-red-600' },
  { icon: '🧠', name: 'Neurology', color: 'bg-purple-50 text-purple-600' },
  { icon: '🦴', name: 'Orthopedics', color: 'bg-orange-50 text-orange-600' },
  { icon: '👁️', name: 'Ophthalmology', color: 'bg-cyan-50 text-cyan-600' },
  { icon: '🦷', name: 'Dentistry', color: 'bg-blue-50 text-blue-600' },
  { icon: '🌿', name: 'Dermatology', color: 'bg-green-50 text-green-600' },
  { icon: '👶', name: 'Pediatrics', color: 'bg-yellow-50 text-yellow-600' },
  { icon: '🧘', name: 'Psychiatry', color: 'bg-indigo-50 text-indigo-600' },
];

const STATS = [
  { value: '500+', label: 'Verified Doctors', icon: Stethoscope },
  { value: '50K+', label: 'Patients Served', icon: Users },
  { value: '4.9★', label: 'Average Rating', icon: Star },
  { value: '24/7', label: 'AI Support', icon: Brain },
];

const FEATURES = [
  {
    icon: Brain,
    color: 'from-violet-500 to-purple-600',
    title: 'AI Symptom Checker',
    desc: 'Describe your symptoms and our AI instantly suggests the right specialist and urgency level.',
  },
  {
    icon: Calendar,
    color: 'from-blue-500 to-cyan-600',
    title: 'Smart Booking',
    desc: 'Book appointments with real-time slot availability. Get AI-recommended less-crowded time slots.',
  },
  {
    icon: Shield,
    color: 'from-emerald-500 to-teal-600',
    title: 'Secure Health Records',
    desc: 'Upload and manage medical records, lab reports, and prescriptions in one secure place.',
  },
  {
    icon: MessageCircle,
    color: 'from-orange-500 to-amber-600',
    title: 'AI Health Assistant',
    desc: '24/7 chatbot that answers health FAQs and helps you navigate your care journey.',
  },
  {
    icon: Activity,
    color: 'from-rose-500 to-pink-600',
    title: 'Health Risk Prediction',
    desc: 'Predict your risk for diabetes and heart disease using ML-powered health assessment.',
  },
  {
    icon: CheckCircle,
    color: 'from-indigo-500 to-blue-600',
    title: 'Digital Prescriptions',
    desc: 'Receive and download digital prescriptions from your doctor instantly after consultation.',
  },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Create Account', desc: 'Register as a patient in under 2 minutes. No paperwork needed.' },
  { step: '02', title: 'Find a Doctor', desc: 'Search by specialty, location, or use AI to find the best match for your symptoms.' },
  { step: '03', title: 'Book & Confirm', desc: 'Select a time slot, submit your symptoms, and receive instant confirmation.' },
  { step: '04', title: 'Get Care', desc: 'Attend your appointment and receive digital prescriptions and follow-up plans.' },
];

const fadeUp = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };
const stagger = { show: { transition: { staggerChildren: 0.1 } } };

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-xl shadow-sm border-b border-slate-100' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-blue">
              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 3a1 1 0 011 1v3h3a1 1 0 010 2h-3v3a1 1 0 01-2 0v-3H8a1 1 0 010-2h3V7a1 1 0 011-1z" />
              </svg>
            </div>
            <span className="font-display font-bold text-slate-800 text-lg">Smart<span className="text-blue-600">Health</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-blue-600 transition-colors">How It Works</a>
            <a href="#specializations" className="hover:text-blue-600 transition-colors">Specializations</a>
            <Link to="/ai/symptom-checker" className="hover:text-blue-600 transition-colors">AI Tools</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors px-3 py-2">Login</Link>
            <Link to="/register" className="btn-primary text-sm py-2">Get Started <ArrowRight size={15} /></Link>
          </div>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative pt-28 pb-20 overflow-hidden">
        {/* Background blobs */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-blue-100 to-cyan-50 rounded-full blur-3xl opacity-60 translate-x-1/3 -translate-y-1/4" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-violet-100 to-purple-50 rounded-full blur-3xl opacity-50 -translate-x-1/4 translate-y-1/4" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left copy */}
            <motion.div initial="hidden" animate="show" variants={stagger} className="text-center lg:text-left">
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
                <Zap size={14} /> AI-Powered Healthcare Platform
              </motion.div>
              <motion.h1 variants={fadeUp} className="font-display text-5xl sm:text-6xl font-extrabold text-slate-900 leading-[1.1] mb-6">
                Your Health,<br />
                <span className="gradient-text">Smarter</span> &amp;<br />
                Simpler
              </motion.h1>
              <motion.p variants={fadeUp} className="text-slate-500 text-lg leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0">
                Book appointments with verified doctors, get AI-powered symptom analysis, manage your health records — all in one intelligent platform.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link to="/register" className="btn-primary text-base py-3 px-7">
                  Start For Free <ChevronRight size={16} />
                </Link>
                <Link to="/ai/symptom-checker" className="btn-secondary text-base py-3 px-7 flex items-center gap-2">
                  <Brain size={16} /> Try AI Checker
                </Link>
              </motion.div>

              {/* Trust badges */}
              <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-4 mt-8 justify-center lg:justify-start">
                {['HIPAA Compliant', 'ISO 27001', '256-bit Encryption'].map(badge => (
                  <div key={badge} className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                    <CheckCircle size={14} className="text-emerald-500" /> {badge}
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: floating card UI */}
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="relative hidden lg:block">
              <div className="relative">
                {/* Main card */}
                <div className="bg-white rounded-3xl shadow-[0_20px_80px_rgba(0,0,0,0.12)] p-6 border border-slate-100">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white font-bold text-lg">A</div>
                    <div>
                      <div className="font-semibold text-slate-800">Dr. Arjun Mehta</div>
                      <div className="text-sm text-slate-500">Cardiologist · 15 yrs exp</div>
                    </div>
                    <div className="ml-auto flex items-center gap-1 text-amber-500 text-sm font-medium">
                      <Star size={14} fill="currentColor" /> 4.8
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-5">
                    {['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'].map((t, i) => (
                      <div key={t} className={`text-center text-sm py-2 rounded-xl font-medium ${i === 2 ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-blue-50'}`}>{t}</div>
                    ))}
                  </div>
                  <button className="btn-primary w-full">Confirm Booking</button>
                </div>

                {/* Floating cards */}
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-6 -right-6 bg-white rounded-2xl shadow-card p-4 flex items-center gap-3 border border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <CheckCircle size={20} className="text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Appointment</div>
                    <div className="text-sm font-semibold text-slate-800">Confirmed!</div>
                  </div>
                </motion.div>

                <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 5, repeat: Infinity, delay: 1 }} className="absolute -bottom-4 -left-6 bg-white rounded-2xl shadow-card p-4 border border-slate-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain size={16} className="text-violet-600" />
                    <span className="text-xs font-semibold text-slate-700">AI Analysis</span>
                  </div>
                  <div className="text-xs text-slate-500">Symptoms suggest:</div>
                  <div className="text-sm font-bold text-violet-700">Cardiologist</div>
                  <div className="text-xs text-emerald-600 mt-0.5">● Low urgency</div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────────────── */}
      <section className="py-12 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map(({ value, label, icon: Icon }) => (
              <motion.div key={label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center">
                <div className="flex justify-center mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                    <Icon size={22} className="text-blue-600" />
                  </div>
                </div>
                <div className="font-display text-3xl font-extrabold text-slate-900">{value}</div>
                <div className="text-slate-500 text-sm mt-1">{label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────────── */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.div variants={fadeUp} className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-3">Features</motion.div>
            <motion.h2 variants={fadeUp} className="font-display text-4xl font-extrabold text-slate-900">Everything you need,<br />in one platform</motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, color, title, desc }) => (
              <motion.div key={title} variants={fadeUp} className="card p-6 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 group">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={22} color="white" />
                </div>
                <h3 className="font-display font-bold text-slate-800 mb-2">{title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <div className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-3">Process</div>
            <h2 className="font-display text-4xl font-extrabold text-slate-900">How it works</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map(({ step, title, desc }, i) => (
              <motion.div key={step} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center mx-auto mb-4 text-white font-display font-bold text-lg shadow-blue">
                  {step}
                </div>
                {i < 3 && <div className="hidden lg:block absolute top-7 left-[calc(50%+2rem)] right-0 h-0.5 bg-gradient-to-r from-blue-200 to-transparent" />}
                <h3 className="font-display font-bold text-slate-800 mb-2">{title}</h3>
                <p className="text-slate-500 text-sm">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Specializations ───────────────────────────────────────────────────── */}
      <section id="specializations" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <div className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-3">Departments</div>
            <h2 className="font-display text-4xl font-extrabold text-slate-900">Find the right specialist</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {SPECIALIZATIONS.map(({ icon, name, color }) => (
              <Link key={name} to={`/patient/doctors?specialization=${name}`}
                className="card-hover p-4 text-center group flex flex-col items-center gap-2">
                <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform`}>
                  {icon}
                </div>
                <span className="text-xs font-semibold text-slate-700">{name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-cyan-600">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="font-display text-4xl font-extrabold text-white mb-4">
            Take control of your health today
          </motion.h2>
          <p className="text-blue-100 text-lg mb-8">Join thousands of patients managing their healthcare smarter.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-blue-600 font-semibold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors shadow-lg">
              Get Started Free
            </Link>
            <Link to="/ai/chatbot" className="bg-blue-500/30 text-white border border-white/30 font-semibold px-8 py-3.5 rounded-xl hover:bg-blue-500/50 transition-colors flex items-center gap-2 justify-center">
              <MessageCircle size={18} /> Chat with AI
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────────── */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 3a1 1 0 011 1v3h3a1 1 0 010 2h-3v3a1 1 0 01-2 0v-3H8a1 1 0 010-2h3V7a1 1 0 011-1z" /></svg>
                </div>
                <span className="text-white font-display font-bold">SmartHealth</span>
              </div>
              <p className="text-sm leading-relaxed">AI-powered healthcare appointment system. Modern, secure, and patient-first.</p>
            </div>
            {[
              { heading: 'Platform', links: ['Find Doctors', 'AI Symptom Checker', 'Health Risk', 'Prescriptions'] },
              { heading: 'For Doctors', links: ['Join Network', 'Dashboard', 'Patient Management', 'Availability'] },
              { heading: 'Support', links: ['Help Center', 'Privacy Policy', 'Terms of Service', 'Contact Us'] },
            ].map(({ heading, links }) => (
              <div key={heading}>
                <h4 className="text-white font-semibold mb-4 text-sm">{heading}</h4>
                <ul className="space-y-2">
                  {links.map(link => <li key={link}><a href="#" className="text-sm hover:text-white transition-colors">{link}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm">© 2025 SmartHealth System. All rights reserved.</p>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5"><Phone size={13} /> +91 1800-HEALTH</span>
              <span className="flex items-center gap-1.5"><Mail size={13} /> support@smarthealth.com</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
