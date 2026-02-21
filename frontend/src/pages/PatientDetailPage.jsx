import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { patientsAPI, recordsAPI, treatmentsAPI, dashboardAPI } from '../api/index.js';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

const InfoRow = ({ label, value }) => (
  <div className="flex gap-2">
    <span className="text-gray-500 text-sm w-40 flex-shrink-0">{label}:</span>
    <span className="text-sm text-gray-900 font-medium">{value || '—'}</span>
  </div>
);

export default function PatientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [tab, setTab] = useState('info');
  const [loading, setLoading] = useState(true);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [recordForm, setRecordForm] = useState({
    doctor_id: '',
    chief_complaint: '',
    diagnosis: '',
    icd_code: '',
    examination_notes: ''
  });

  useEffect(() => {
    Promise.all([
      patientsAPI.getById(id),
      recordsAPI.getByPatient(id),
      treatmentsAPI.getByPatient(id),
      patientsAPI.getStats(id),
      dashboardAPI.getDoctors(),
    ]).then(([pat, rec, treat, st, doc]) => {
      setPatient(pat.data);
      setRecords(rec.data);
      setTreatments(treat.data);
      setStats(st.data);
      setDoctors(doc.data);
    }).catch(() => {
      toast.error('Failed to load data');
      navigate('/patients');
    }).finally(() => setLoading(false));
  }, [id]);

  const handleCreateRecord = async (e) => {
    e.preventDefault();
    try {
      await recordsAPI.create({ ...recordForm, patient_id: id, visit_date: new Date().toISOString() });
      const { data } = await recordsAPI.getByPatient(id);
      setRecords(data);
      setShowRecordForm(false);
      setRecordForm({ doctor_id: '', chief_complaint: '', diagnosis: '', icd_code: '', examination_notes: '' });
      toast.success('Record added');
    } catch {
      toast.error('Failed to create record');
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" /></div>;
  if (!patient) return null;

  const bloodColors = {
    'A+': 'bg-red-100 text-red-700',
    'A-': 'bg-red-100 text-red-800',
    'B+': 'bg-blue-100 text-blue-700',
    'B-': 'bg-blue-100 text-blue-800',
    'AB+': 'bg-purple-100 text-purple-700',
    'AB-': 'bg-purple-100 text-purple-800',
    'O+': 'bg-green-100 text-green-700',
    'O-': 'bg-green-100 text-green-800'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link to="/patients" className="text-gray-400 hover:text-gray-600">←</Link>
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-2xl">
            {patient.first_name?.charAt(0)}{patient.last_name?.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {patient.last_name} {patient.first_name} {patient.middle_name}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-gray-500 text-sm">{patient.gender === 'male' ? '♂ Male' : '♀ Female'}</span>
              {patient.blood_type && <span className={`badge ${bloodColors[patient.blood_type] || 'bg-gray-100'}`}>{patient.blood_type}</span>}
              {patient.allergies && <span className="badge bg-yellow-100 text-yellow-700">⚠️ Allergies</span>}
            </div>
          </div>
        </div>
        <Link to={`/patients/${id}/edit`} className="btn-secondary">Edit</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Visits', value: stats?.totalRecords },
          { label: 'Treatments', value: stats?.totalTreatments },
          { label: 'Last Visit', value: stats?.lastVisit ? format(new Date(stats.lastVisit), 'MM/dd/yyyy') : 'None' },
        ].map(s => (
          <div key={s.label} className="card text-center py-4">
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        {['info', 'records', 'treatments'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors mr-4 ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t === 'info' ? '📋 Info' : t === 'records' ? `🏥 Medical Records (${records.length})` : `💊 Treatments (${treatments.length})`}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'info' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card space-y-3">
            <h3 className="font-semibold text-gray-900 mb-4">Basic Info</h3>
            <InfoRow label="Date of Birth" value={patient.date_of_birth ? format(new Date(patient.date_of_birth), 'MM/dd/yyyy') : null} />
            <InfoRow label="Phone" value={patient.phone} />
            <InfoRow label="Email" value={patient.email} />
            <InfoRow label="Address" value={patient.address} />
            <InfoRow label="Policy Number" value={patient.policy_number} />
            <InfoRow label="Passport" value={patient.passport_number} />
          </div>
          <div className="card space-y-3">
            <h3 className="font-semibold text-gray-900 mb-4">Medical Info</h3>
            <InfoRow label="Blood Type" value={patient.blood_type} />
            <InfoRow label="Allergies" value={patient.allergies} />
            <InfoRow label="Emergency Contact" value={patient.emergency_contact_name} />
            <InfoRow label="Contact Phone" value={patient.emergency_contact_phone} />
            <InfoRow label="Registration Date" value={patient.created_at ? format(new Date(patient.created_at), 'MM/dd/yyyy') : null} />
          </div>
        </div>
      )}

      {tab === 'records' && (
        <div className="space-y-4">
          {(user?.role === 'admin' || user?.role === 'doctor') && (
            <button onClick={() => setShowRecordForm(!showRecordForm)} className="btn-primary">
              + Add Record
            </button>
          )}

          {showRecordForm && (
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">New Medical Record</h3>
              <form onSubmit={handleCreateRecord} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Doctor</label>
                    <select value={recordForm.doctor_id} onChange={e => setRecordForm({...recordForm, doctor_id: e.target.value})} className="input-field">
                      <option value="">Not specified</option>
                      {doctors.map(d => <option key={d.id} value={d.id}>{d.last_name} {d.first_name} ({d.specialization})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ICD-10 Code</label>
                    <input value={recordForm.icd_code} onChange={e => setRecordForm({...recordForm, icd_code: e.target.value})} className="input-field" placeholder="I10" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Chief Complaint</label>
                  <textarea value={recordForm.chief_complaint} onChange={e => setRecordForm({...recordForm, chief_complaint: e.target.value})} className="input-field" rows={2} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis *</label>
                  <input value={recordForm.diagnosis} onChange={e => setRecordForm({...recordForm, diagnosis: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Examination Notes</label>
                  <textarea value={recordForm.examination_notes} onChange={e => setRecordForm({...recordForm, examination_notes: e.target.value})} className="input-field" rows={3} />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowRecordForm(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Save</button>
                </div>
              </form>
            </div>
          )}

          {records.length === 0 ? (
            <div className="card text-center py-12 text-gray-500">No medical records</div>
          ) : records.map(r => (
            <Link key={r.id} to={`/records/${r.id}`} className="card block hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-gray-900">{r.diagnosis}</span>
                    {r.icd_code && <span className="badge bg-gray-100 text-gray-600">{r.icd_code}</span>}
                  </div>
                  {r.chief_complaint && <p className="text-sm text-gray-600 mb-1">Complaints: {r.chief_complaint}</p>}
                  <p className="text-xs text-gray-500">Doctor: {r.doctor_name || 'Not specified'} · {r.specialization || ''}</p>
                </div>
                <p className="text-sm text-gray-400 ml-4 flex-shrink-0">{format(new Date(r.visit_date), 'MM/dd/yyyy')}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {tab === 'treatments' && (
        <div className="space-y-4">
          {treatments.length === 0 ? (
            <div className="card text-center py-12 text-gray-500">No treatments</div>
          ) : treatments.map(t => (
            <div key={t.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">{t.name}</span>
                    <span className={`badge ${t.status === 'active' ? 'bg-green-100 text-green-700' : t.status === 'completed' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                      {t.status === 'active' ? 'Active' : t.status === 'completed' ? 'Completed' : 'Cancelled'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {t.dosage && `Dosage: ${t.dosage}`}
                    {t.frequency && ` · ${t.frequency}`}
                    {t.duration && ` · ${t.duration}`}
                  </p>
                  {t.diagnosis && <p className="text-xs text-gray-500 mt-1">Diagnosis: {t.diagnosis}</p>}
                  {t.notes && <p className="text-xs text-gray-500">{t.notes}</p>}
                </div>
                <div className="text-right text-xs text-gray-400">
                  {t.start_date && <p>{format(new Date(t.start_date), 'MM/dd/yyyy')}</p>}
                  {t.end_date && <p>→ {format(new Date(t.end_date), 'MM/dd/yyyy')}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}