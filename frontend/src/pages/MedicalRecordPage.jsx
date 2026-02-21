import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { recordsAPI, treatmentsAPI } from '../api/index.js';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

export default function MedicalRecordPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTreatmentForm, setShowTreatmentForm] = useState(false);
  const [treatForm, setTreatForm] = useState({
    treatment_type: 'medication',
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    start_date: '',
    end_date: '',
    notes: ''
  });

  const fetchRecord = () => {
    recordsAPI
      .getById(id)
      .then(({ data }) => setRecord(data))
      .catch(() => toast.error('Record not found'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRecord();
  }, [id]);

  const handleAddTreatment = async (e) => {
    e.preventDefault();
    try {
      await treatmentsAPI.create({ ...treatForm, medical_record_id: id, patient_id: record.patient_id });
      toast.success('Treatment added');
      setShowTreatmentForm(false);
      setTreatForm({
        treatment_type: 'medication',
        name: '',
        dosage: '',
        frequency: '',
        duration: '',
        start_date: '',
        end_date: '',
        notes: ''
      });
      fetchRecord();
    } catch {
      toast.error('Failed to add treatment');
    }
  };

  const handleStatusChange = async (treatId, status) => {
    try {
      await treatmentsAPI.updateStatus(treatId, status);
      toast.success('Status updated');
      fetchRecord();
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
    </div>
  );
  if (!record) return null;

  const typeLabels = {
    medication: '💊 Medication',
    procedure: '🔬 Procedure',
    surgery: '🏥 Surgery',
    physiotherapy: '🏃 Physiotherapy'
  };

  const statusColors = {
    active: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
    cancelled: 'bg-gray-100 text-gray-600'
  };

  const statusLabels = {
    active: 'Active',
    completed: 'Completed',
    cancelled: 'Cancelled'
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link to={`/patients/${record.patient_id}`} className="text-gray-400 hover:text-gray-600">←</Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medical Record</h1>
          <p className="text-gray-500 text-sm">
            Patient: <Link to={`/patients/${record.patient_id}`} className="text-blue-600 hover:text-blue-700">{record.patient_name}</Link>
          </p>
        </div>
      </div>

      <div className="card space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-xl text-gray-900">{record.diagnosis}</h2>
              {record.icd_code && <span className="badge bg-gray-100 text-gray-600">{record.icd_code}</span>}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {format(new Date(record.visit_date), 'MMMM d, yyyy, HH:mm')} · Doctor: {record.doctor_name || 'Not specified'}
            </p>
          </div>
        </div>

        {record.chief_complaint && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Patient Complaints</h3>
            <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{record.chief_complaint}</p>
          </div>
        )}

        {record.examination_notes && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Examination Notes</h3>
            <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{record.examination_notes}</p>
          </div>
        )}
      </div>

      {/* Treatments */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Treatments ({record.treatments?.length || 0})</h2>
          {(user?.role === 'admin' || user?.role === 'doctor') && (
            <button onClick={() => setShowTreatmentForm(!showTreatmentForm)} className="btn-primary text-sm py-1.5">
              + Add
            </button>
          )}
        </div>

        {showTreatmentForm && (
          <div className="card mb-4">
            <h3 className="font-medium text-gray-900 mb-4">New Treatment</h3>
            <form onSubmit={handleAddTreatment} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select value={treatForm.treatment_type} onChange={e => setTreatForm({...treatForm, treatment_type: e.target.value})} className="input-field">
                    <option value="medication">Medication</option>
                    <option value="procedure">Procedure</option>
                    <option value="surgery">Surgery</option>
                    <option value="physiotherapy">Physiotherapy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input value={treatForm.name} onChange={e => setTreatForm({...treatForm, name: e.target.value})} className="input-field" required />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                  <input value={treatForm.dosage} onChange={e => setTreatForm({...treatForm, dosage: e.target.value})} className="input-field" placeholder="50 mg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                  <input value={treatForm.frequency} onChange={e => setTreatForm({...treatForm, frequency: e.target.value})} className="input-field" placeholder="Twice a day" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                  <input value={treatForm.duration} onChange={e => setTreatForm({...treatForm, duration: e.target.value})} className="input-field" placeholder="14 days" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" value={treatForm.start_date} onChange={e => setTreatForm({...treatForm, start_date: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input type="date" value={treatForm.end_date} onChange={e => setTreatForm({...treatForm, end_date: e.target.value})} className="input-field" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={treatForm.notes} onChange={e => setTreatForm({...treatForm, notes: e.target.value})} className="input-field" rows={2} />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setShowTreatmentForm(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-3">
          {!record.treatments?.length ? (
            <div className="card text-center py-8 text-gray-500">No treatments</div>
          ) : record.treatments.map(t => (
            <div key={t.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm">{typeLabels[t.treatment_type] || t.treatment_type}</span>
                    <span className="font-medium text-gray-900">{t.name}</span>
                    <span className={`badge ${statusColors[t.status]}`}>{statusLabels[t.status]}</span>
                  </div>
                  {(t.dosage || t.frequency || t.duration) && (
                    <p className="text-sm text-gray-600">
                      {[t.dosage, t.frequency, t.duration].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {t.notes && <p className="text-xs text-gray-500 mt-1">{t.notes}</p>}
                </div>

                {t.status === 'active' && (user?.role === 'admin' || user?.role === 'doctor') && (
                  <div className="flex gap-2 ml-4">
                    <button onClick={() => handleStatusChange(t.id, 'completed')} className="text-xs text-blue-600 hover:text-blue-700 border border-blue-200 px-2 py-1 rounded">Complete</button>
                    <button onClick={() => handleStatusChange(t.id, 'cancelled')} className="text-xs text-gray-600 hover:text-gray-700 border border-gray-200 px-2 py-1 rounded">Cancel</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}