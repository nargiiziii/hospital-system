import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { patientsAPI } from '../api/index.js';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

const bloodColors = {
  'A+': 'bg-red-100 text-red-700', 'A-': 'bg-red-100 text-red-800',
  'B+': 'bg-blue-100 text-blue-700', 'B-': 'bg-blue-100 text-blue-800',
  'AB+': 'bg-purple-100 text-purple-700', 'AB-': 'bg-purple-100 text-purple-800',
  'O+': 'bg-green-100 text-green-700', 'O-': 'bg-green-100 text-green-800',
};

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const { user } = useAuth();

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await patientsAPI.getAll({ page, limit: 10, search, gender });
      setPatients(data.patients);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
      toast.error('Failed to load patients');
    } finally {
      setLoading(false);
    }
  }, [page, search, gender]);

  useEffect(() => {
    const timer = setTimeout(fetchPatients, 300);
    return () => clearTimeout(timer);
  }, [fetchPatients]);

  useEffect(() => { setPage(1); }, [search, gender]);

  const handleDelete = async (id) => {
    try {
      await patientsAPI.delete(id);
      toast.success('Patient deleted');
      setDeleteId(null);
      fetchPatients();
    } catch {
      toast.error('Failed to delete patient');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-500 mt-1">Total: {total}</p>
        </div>
        <Link to="/patients/new" className="btn-primary flex items-center gap-2">
          + New Patient
        </Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex gap-4 flex-wrap">
          <input
            type="text"
            placeholder="Search by name, policy, phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field flex-1 min-w-64"
          />
          <select value={gender} onChange={e => setGender(e.target.value)} className="input-field w-40">
            <option value="">All (gender)</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Patient</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Date of Birth</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Phone</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Policy</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Blood</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : patients.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">No patients found</td></tr>
              ) : patients.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                        {p.first_name?.charAt(0)}{p.last_name?.charAt(0)}
                      </div>
                      <div>
                        <Link to={`/patients/${p.id}`} className="text-sm font-medium text-gray-900 hover:text-blue-600">
                          {p.last_name} {p.first_name} {p.middle_name}
                        </Link>
                        <p className="text-xs text-gray-500">{p.gender === 'male' ? '♂ Male' : '♀ Female'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {p.date_of_birth ? format(new Date(p.date_of_birth), 'dd.MM.yyyy') : '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{p.phone || '—'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-mono text-xs">{p.policy_number || '—'}</td>
                  <td className="px-6 py-4">
                    {p.blood_type ? (
                      <span className={`badge ${bloodColors[p.blood_type] || 'bg-gray-100 text-gray-700'}`}>
                        {p.blood_type}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <Link to={`/patients/${p.id}`} className="text-blue-600 hover:text-blue-700 text-sm">Open</Link>
                      <Link to={`/patients/${p.id}/edit`} className="text-gray-600 hover:text-gray-700 text-sm">Edit</Link>
                      {user?.role === 'admin' && (
                        <button onClick={() => setDeleteId(p.id)} className="text-red-500 hover:text-red-600 text-sm">Delete</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 p-4 border-t border-gray-100">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary py-1 px-3 text-sm disabled:opacity-40">←</button>
            <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary py-1 px-3 text-sm disabled:opacity-40">→</button>
          </div>
        )}
      </div>

      {/* Delete modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete patient?</h3>
            <p className="text-gray-600 text-sm mb-6">This action cannot be undone. All medical records of the patient will also be deleted.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="btn-danger flex-1">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}