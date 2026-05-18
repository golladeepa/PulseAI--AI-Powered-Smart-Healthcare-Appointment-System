import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { adminAPI } from '../../services/api';
import { Search, UserX, UserCheck, Shield, Filter, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const ROLE_BADGE = {
  patient: 'badge-blue',
  doctor:  'badge-green',
  admin:   'badge-purple',
};

export default function AdminUsers() {
  const [users, setUsers]         = useState([]);
  const [total, setTotal]         = useState(0);
  const [loading, setLoading]     = useState(true);
  const [actionId, setActionId]   = useState(null);
  const [filters, setFilters]     = useState({ search: '', role: '', isActive: '' });
  const [page, setPage]           = useState(1);
  const LIMIT = 20;

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (filters.search)   params.search   = filters.search;
      if (filters.role)     params.role     = filters.role;
      if (filters.isActive) params.isActive = filters.isActive;
      const { data } = await adminAPI.getUsers(params);
      setUsers(data.users || []);
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [filters, page]);

  const toggleBlock = async (user) => {
    setActionId(user._id);
    try {
      await adminAPI.toggleBlock(user._id);
      toast.success(`User ${user.isActive ? 'blocked' : 'unblocked'} successfully`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally { setActionId(null); }
  };

  return (
    <DashboardLayout title="User Management">
      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-10" placeholder="Search by name or email…"
              value={filters.search}
              onChange={e => { setFilters(p => ({ ...p, search: e.target.value })); setPage(1); }} />
          </div>
          <select className="input sm:w-36" value={filters.role}
            onChange={e => { setFilters(p => ({ ...p, role: e.target.value })); setPage(1); }}>
            <option value="">All Roles</option>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
            <option value="admin">Admin</option>
          </select>
          <select className="input sm:w-40" value={filters.isActive}
            onChange={e => { setFilters(p => ({ ...p, isActive: e.target.value })); setPage(1); }}>
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Blocked</option>
          </select>
        </div>
      </div>

      {/* Count */}
      <p className="text-sm text-slate-500 mb-4">
        {loading ? 'Loading…' : `${total} user${total !== 1 ? 's' : ''} found`}
      </p>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3.5">User</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3.5">Role</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3.5 hidden sm:table-cell">Joined</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3.5">Status</th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="skeleton h-4 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-400 text-sm">No users found</td>
                </tr>
              ) : users.map(user => (
                <tr key={user._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0">
                        {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-slate-800 text-sm">{user.name}</div>
                        <div className="text-slate-400 text-xs">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`badge ${ROLE_BADGE[user.role] || 'badge-gray'} capitalize`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-4 hidden sm:table-cell">
                    <span className="text-xs text-slate-500">
                      {user.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`badge ${user.isActive ? 'badge-green' : 'badge-red'}`}>
                      {user.isActive ? 'Active' : 'Blocked'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {user.role !== 'admin' && (
                      <button
                        onClick={() => toggleBlock(user)}
                        disabled={actionId === user._id}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl transition-all
                          ${user.isActive
                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                          } disabled:opacity-50`}>
                        {actionId === user._id ? (
                          <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : user.isActive ? (
                          <><UserX size={13} /> Block</>
                        ) : (
                          <><UserCheck size={13} /> Unblock</>
                        )}
                      </button>
                    )}
                    {user.role === 'admin' && (
                      <span className="text-xs text-slate-400 flex items-center gap-1 justify-end">
                        <Shield size={12} /> Admin
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > LIMIT && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total}
            </span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40">← Prev</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page * LIMIT >= total}
                className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
