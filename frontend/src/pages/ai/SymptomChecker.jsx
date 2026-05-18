import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { aiAPI } from '../../services/api';
import { Brain, Plus, X, AlertTriangle, Stethoscope, ArrowRight, Loader, ChevronLeft, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const COMMON_SYMPTOMS = [
  'Fever', 'Headache', 'Cough', 'Fatigue', 'Nausea', 'Vomiting', 'Chest Pain',
  'Shortness of Breath', 'Joint Pain', 'Skin Rash', 'Diarrhea', 'Abdominal Pain',
  'Dizziness', 'Blurred Vision', 'Back Pain', 'Loss of Appetite', 'Insomnia',
  'Anxiety', 'Palpitations', 'Swelling',
];

const URGENCY_CONFIG = {
  low:      { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: '✅', label: 'Low Urgency', desc: 'Schedule a regular appointment within the week.' },
  medium:   { color: 'bg-amber-100 text-amber-700 border-amber-200', icon: '⚠️', label: 'Moderate Urgency', desc: 'See a doctor within 24–48 hours.' },
  high:     { color: 'bg-orange-100 text-orange-700 border-orange-200', icon: '🚨', label: 'High Urgency', desc: 'Seek medical attention today.' },
  critical: { color: 'bg-red-100 text-red-700 border-red-200', icon: '🆘', label: 'Critical — Emergency', desc: 'Call 108 or go to emergency room immediately!' },
};

export default function SymptomChecker() {
  const [symptoms, setSymptoms] = useState([]);
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const addSymptom = (s) => {
    const trimmed = s.trim();
    if (trimmed && !symptoms.includes(trimmed)) setSymptoms(p => [...p, trimmed]);
    setInput('');
  };

  const removeSymptom = (s) => setSymptoms(p => p.filter(x => x !== s));

  const handleCheck = async () => {
    if (symptoms.length === 0) { toast.error('Add at least one symptom'); return; }
    setLoading(true);
    setResult(null);
    try {
      const { data } = await aiAPI.checkSymptoms(symptoms);
      setResult(data);
    } catch (err) {
      toast.error('Analysis failed. Please try again.');
    } finally { setLoading(false); }
  };

  const urgency = result ? URGENCY_CONFIG[result.urgency] || URGENCY_CONFIG.low : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-purple-50/20">
      {/* Top bar */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 px-4 py-4 flex items-center gap-4">
        <Link to="/" className="p-2 rounded-xl hover:bg-slate-100 text-slate-600">
          <ChevronLeft size={20} />
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <Brain size={17} color="white" />
          </div>
          <span className="font-display font-bold text-slate-800">AI Symptom Checker</span>
        </div>
        <span className="ml-auto text-xs bg-violet-100 text-violet-700 px-3 py-1.5 rounded-full font-medium flex items-center gap-1">
          <Zap size={11} /> Powered by AI
        </span>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Disclaimer */}
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 mb-6">
          <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-700">
            <strong>Disclaimer:</strong> This AI tool provides informational guidance only and is not a substitute for professional medical advice. Always consult a qualified doctor for diagnosis and treatment.
          </div>
        </div>

        {/* Symptom input */}
        <div className="card p-6 mb-6">
          <h2 className="font-display font-bold text-slate-800 text-xl mb-1">What symptoms are you experiencing?</h2>
          <p className="text-slate-500 text-sm mb-5">Add your symptoms below. You can type or select from common ones.</p>

          {/* Input field */}
          <div className="flex gap-2 mb-4">
            <input className="input flex-1" value={input} onChange={e => setInput(e.target.value)}
              placeholder="Type a symptom…"
              onKeyDown={e => e.key === 'Enter' && addSymptom(input)} />
            <button onClick={() => addSymptom(input)} disabled={!input.trim()} className="btn-primary px-4 py-2.5">
              <Plus size={18} />
            </button>
          </div>

          {/* Selected symptoms */}
          {symptoms.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5 p-3 bg-slate-50 rounded-xl">
              {symptoms.map(s => (
                <span key={s} className="flex items-center gap-1.5 bg-violet-100 text-violet-700 px-3 py-1.5 rounded-full text-sm font-medium">
                  {s}
                  <button onClick={() => removeSymptom(s)} className="hover:text-violet-900 transition-colors">
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Common symptoms */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Common Symptoms</p>
            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS.map(s => (
                <button key={s} onClick={() => addSymptom(s)}
                  disabled={symptoms.includes(s)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                    ${symptoms.includes(s) ? 'bg-violet-200 text-violet-400 cursor-default' : 'bg-slate-100 text-slate-600 hover:bg-violet-50 hover:text-violet-600'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleCheck} disabled={loading || symptoms.length === 0} className="btn-primary w-full mt-6 py-3 text-base">
            {loading
              ? <span className="flex items-center gap-2"><Loader size={16} className="animate-spin" /> Analyzing symptoms…</span>
              : <span className="flex items-center gap-2"><Brain size={16} /> Analyze Symptoms</span>
            }
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-4 animate-slide-up">
            {/* Urgency banner */}
            <div className={`p-4 rounded-2xl border flex items-start gap-3 ${urgency.color}`}>
              <span className="text-2xl">{urgency.icon}</span>
              <div>
                <div className="font-bold text-base">{urgency.label}</div>
                <div className="text-sm mt-0.5">{urgency.desc}</div>
              </div>
            </div>

            {/* Analysis card */}
            <div className="card p-6">
              <h3 className="font-display font-bold text-slate-800 text-lg mb-4">Analysis Results</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
                  <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                    <Brain size={20} className="text-violet-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium mb-0.5">Possible Condition</p>
                    <p className="font-bold text-slate-800 text-base">{result.disease}</p>
                    {result.confidence && (
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-slate-500 mb-1">
                          <span>AI Confidence</span>
                          <span>{Math.round(result.confidence)}%</span>
                        </div>
                        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full transition-all duration-700"
                            style={{ width: `${result.confidence}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Stethoscope size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-blue-600 font-medium mb-0.5">Recommended Specialist</p>
                    <p className="font-bold text-slate-800 text-base">{result.specialization}</p>
                    <p className="text-slate-500 text-sm mt-1">Book an appointment with a {result.specialization} for proper evaluation.</p>
                  </div>
                </div>

                {result.note && (
                  <div className="p-4 bg-amber-50 rounded-xl text-sm text-amber-700">
                    <strong>Note:</strong> {result.note}
                  </div>
                )}
              </div>

              <Link to={`/patient/doctors?specialization=${result.specialization}`}
                className="btn-primary w-full mt-5">
                Find {result.specialization} <ArrowRight size={16} />
              </Link>
            </div>

            {result.source === 'fallback' && (
              <p className="text-xs text-center text-slate-400">Analysis provided by built-in rules. Connect AI service for enhanced predictions.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
