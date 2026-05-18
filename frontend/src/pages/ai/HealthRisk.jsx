import React, { useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { aiAPI } from '../../services/api';
import { Activity, AlertTriangle, CheckCircle, Loader, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const RISK_CONFIG = {
  Low:    { color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', bar: 'bg-emerald-500', icon: CheckCircle },
  Medium: { color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200',     bar: 'bg-amber-500',   icon: AlertTriangle },
  High:   { color: 'text-red-600',     bg: 'bg-red-50 border-red-200',         bar: 'bg-red-500',     icon: AlertTriangle },
};

function RiskMeter({ label, data }) {
  if (!data) return null;
  const cfg = RISK_CONFIG[data.level] || RISK_CONFIG.Low;
  const Icon = cfg.icon;
  return (
    <div className={`p-5 rounded-2xl border ${cfg.bg}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-slate-800">{label}</span>
        <div className={`flex items-center gap-1.5 font-bold ${cfg.color}`}>
          <Icon size={16} /> {data.level} Risk
        </div>
      </div>
      <div className="h-3 bg-white/60 rounded-full overflow-hidden mb-2">
        <div className={`h-full ${cfg.bar} rounded-full transition-all duration-1000`}
          style={{ width: `${data.percentage}%` }} />
      </div>
      <div className="flex justify-between text-xs text-slate-500">
        <span>0%</span>
        <span className={`font-bold ${cfg.color}`}>{data.percentage}%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

export default function HealthRisk() {
  const [form, setForm] = useState({
    age: '', bmi: '', glucose: '', bloodPressure: '', insulin: '',
    skinThickness: '', dpf: '', pregnancies: '',
  });
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);

  const update = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).filter(([_, v]) => v !== '').map(([k, v]) => [k, parseFloat(v)])
      );
      const { data } = await aiAPI.healthRisk(payload);
      setResult(data);
    } catch {
      toast.error('Risk assessment failed. Please try again.');
    } finally { setLoading(false); }
  };

  const fields = [
    { key: 'age',           label: 'Age',                 placeholder: 'e.g. 35',   unit: 'years', required: true },
    { key: 'bmi',           label: 'BMI',                 placeholder: 'e.g. 24.5', unit: 'kg/m²', required: true },
    { key: 'glucose',       label: 'Blood Glucose',       placeholder: 'e.g. 95',   unit: 'mg/dL', required: true },
    { key: 'bloodPressure', label: 'Blood Pressure',      placeholder: 'e.g. 120',  unit: 'mmHg (systolic)' },
    { key: 'insulin',       label: 'Insulin Level',       placeholder: 'e.g. 85',   unit: 'μU/mL' },
    { key: 'skinThickness', label: 'Skin Thickness',      placeholder: 'e.g. 23',   unit: 'mm' },
    { key: 'dpf',           label: 'Diabetes Pedigree',   placeholder: 'e.g. 0.47', unit: 'function value' },
    { key: 'pregnancies',   label: 'Pregnancies',         placeholder: 'e.g. 0',    unit: 'count' },
  ];

  return (
    <DashboardLayout title="Health Risk Prediction">
      <div className="max-w-2xl mx-auto">
        {/* Info banner */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-start gap-3 mb-6">
          <Info size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-700">
            This tool uses ML-based models to estimate your risk for diabetes and heart disease.
            Fill in as many fields as you have data for. Fields marked * are required.
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 mb-6">
          <h2 className="font-display font-bold text-slate-800 text-xl mb-5">Enter Health Parameters</h2>
          <div className="grid grid-cols-2 gap-4">
            {fields.map(({ key, label, placeholder, unit, required }) => (
              <div key={key}>
                <label className="label text-xs">
                  {label} {required && <span className="text-red-500">*</span>}
                  <span className="text-slate-400 font-normal ml-1">({unit})</span>
                </label>
                <input type="number" step="any" className="input text-sm" placeholder={placeholder}
                  value={form[key]} onChange={update(key)} required={required} min="0" />
              </div>
            ))}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full mt-6 py-3 text-base">
            {loading
              ? <span className="flex items-center gap-2"><Loader size={16} className="animate-spin" /> Calculating risk…</span>
              : <span className="flex items-center gap-2"><Activity size={16} /> Calculate Risk</span>
            }
          </button>
        </form>

        {/* Results */}
        {result && (
          <div className="space-y-4 animate-slide-up">
            <h3 className="font-display font-bold text-slate-800 text-xl">Your Risk Assessment</h3>
            <div className="grid gap-4">
              <RiskMeter label="🩺 Diabetes Risk" data={result.diabetesRisk} />
              <RiskMeter label="❤️ Heart Disease Risk" data={result.heartRisk} />
            </div>

            {/* Recommendations */}
            <div className="card p-5">
              <h4 className="font-semibold text-slate-800 mb-3">Recommendations</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                {[
                  'Maintain a healthy diet rich in vegetables, fruits, and whole grains',
                  'Exercise regularly — aim for at least 150 minutes per week',
                  'Monitor your blood glucose and blood pressure regularly',
                  'Maintain a healthy BMI between 18.5–24.9',
                  'Avoid smoking and limit alcohol consumption',
                  'Schedule regular check-ups with your doctor',
                ].map(rec => (
                  <li key={rec} className="flex items-start gap-2">
                    <CheckCircle size={14} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                    {rec}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 flex items-start gap-2">
              <AlertTriangle size={13} className="flex-shrink-0 mt-0.5" />
              This assessment is for informational purposes only. Always consult a healthcare professional for medical advice.
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
