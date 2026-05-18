import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import { doctorAPI } from '../../services/api';
import { Search, Star, Clock, DollarSign, MapPin, Filter, Stethoscope, ChevronRight, SlidersHorizontal } from 'lucide-react';

const SPECS = ['All', 'Cardiologist', 'Neurologist', 'Dermatologist', 'Pediatrician', 'Orthopedic Surgeon',
  'General Physician', 'Gynecologist', 'Psychiatrist', 'Ophthalmologist', 'Gastroenterologist'];

function DoctorCard({ doctor }) {
  const user = doctor.user || {};
  return (
    <div className="card-hover p-5">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white font-bold text-xl overflow-hidden flex-shrink-0">
          {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user.name?.[0] || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-slate-800">Dr. {user.name}</h3>
          <p className="text-blue-600 font-medium text-sm">{doctor.specialization}</p>
          <p className="text-slate-400 text-xs mt-0.5">{doctor.hospitalAffiliation || 'Private Practice'}</p>
        </div>
        <div className="flex items-center gap-1 text-amber-500 font-medium text-sm">
          <Star size={14} fill="currentColor" /> {doctor.rating?.average?.toFixed(1) || 'N/A'}
          <span className="text-slate-400 font-normal">({doctor.rating?.count || 0})</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-sm text-slate-500 mb-4">
        <span className="flex items-center gap-1.5"><Clock size={13} /> {doctor.yearsOfExperience} yrs exp</span>
        <span className="flex items-center gap-1.5"><Stethoscope size={13} /> {doctor.totalAppointments || 0} patients</span>
        <span className="flex items-center gap-1.5 text-emerald-600 font-medium">₹{doctor.consultationFee} fee</span>
      </div>

      {/* Languages */}
      {doctor.languages?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {doctor.languages.map(lang => (
            <span key={lang} className="badge badge-gray text-xs">{lang}</span>
          ))}
        </div>
      )}

      {/* Availability indicator */}
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-1.5 text-xs font-medium ${doctor.isAcceptingPatients ? 'text-emerald-600' : 'text-red-500'}`}>
          <span className={`w-2 h-2 rounded-full ${doctor.isAcceptingPatients ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} />
          {doctor.isAcceptingPatients ? 'Accepting patients' : 'Not available'}
        </div>
        <Link to={`/patient/book/${doctor._id}`}
          className={`btn-primary text-xs py-2 px-4 ${!doctor.isAcceptingPatients ? 'opacity-50 pointer-events-none' : ''}`}>
          Book Now <ChevronRight size={13} />
        </Link>
      </div>
    </div>
  );
}

export default function DoctorSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    name: '',
    specialization: searchParams.get('specialization') || '',
    sortBy: 'rating',
    rating: '',
  });

  const fetchDoctors = async (reset = false) => {
    setLoading(true);
    const currentPage = reset ? 1 : page;
    try {
      const params = { page: currentPage, limit: 12, ...filters };
      if (!params.specialization || params.specialization === 'All') delete params.specialization;
      if (!params.name) delete params.name;
      if (!params.rating) delete params.rating;

      const { data } = await doctorAPI.getAll(params);
      if (reset) {
        setDoctors(data.doctors || []);
        setPage(1);
      } else {
        setDoctors(prev => [...prev, ...(data.doctors || [])]);
      }
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDoctors(true); }, [filters]);

  return (
    <DashboardLayout title="Find Doctors">
      {/* Search bar */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-10" placeholder="Search by doctor name…"
              value={filters.name} onChange={e => setFilters(p => ({ ...p, name: e.target.value }))} />
          </div>
          <select className="input sm:w-56" value={filters.sortBy} onChange={e => setFilters(p => ({ ...p, sortBy: e.target.value }))}>
            <option value="rating">Sort: Top Rated</option>
            <option value="experience">Sort: Most Experienced</option>
            <option value="fee">Sort: Lowest Fee</option>
          </select>
        </div>

        {/* Specialization chips */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-none">
          {SPECS.map(spec => (
            <button key={spec} onClick={() => setFilters(p => ({ ...p, specialization: spec === 'All' ? '' : spec }))}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all
                ${(filters.specialization === spec || (!filters.specialization && spec === 'All'))
                  ? 'bg-blue-600 text-white shadow-blue'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Results header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-500">
          {loading ? 'Searching…' : `${total} doctor${total !== 1 ? 's' : ''} found`}
          {filters.specialization && <span className="font-medium text-blue-600 ml-1">in {filters.specialization}</span>}
        </p>
      </div>

      {/* Grid */}
      {loading && doctors.length === 0 ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5"><div className="skeleton h-40 rounded-xl" /></div>
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="card p-12 text-center">
          <Stethoscope size={48} className="text-slate-200 mx-auto mb-4" />
          <h3 className="font-display font-bold text-slate-600 mb-2">No doctors found</h3>
          <p className="text-slate-400 text-sm">Try adjusting your filters or search term</p>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {doctors.map(doc => <DoctorCard key={doc._id} doctor={doc} />)}
          </div>
          {doctors.length < total && (
            <div className="text-center mt-8">
              <button onClick={() => { setPage(p => p + 1); fetchDoctors(); }} disabled={loading}
                className="btn-secondary px-8">
                {loading ? 'Loading…' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
