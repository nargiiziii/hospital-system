import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { patientsAPI } from '../api/index.js';
import toast from 'react-hot-toast';

const initialForm = {
  first_name: '', last_name: '', middle_name: '',
  date_of_birth: '', gender: 'male',
  phone: '', email: '', address: '',
  policy_number: '', passport_number: '',
  blood_type: '', allergies: '',
  emergency_contact_name: '', emergency_contact_phone: '',
};

const FieldGroup = ({ label, children, required }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

export default function PatientFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);
  const isEdit = !!id;

  useEffect(() => {
    if (id) {
      patientsAPI.getById(id).then(({ data }) => {
        setForm({
          ...data,
          date_of_birth: data.date_of_birth ? data.date_of_birth.split('T')[0] : '',
        });
      }).catch(() => {
        toast.error('Patient not found');
        navigate('/patients');
      }).finally(() => setFetching(false));
    }
  }, [id]);

  const setField = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await patientsAPI.update(id, form);
        toast.success('Data updated');
        navigate(`/patients/${id}`);
      } else {
        const { data } = await patientsAPI.create(form);
        toast.success('Patient registered');
        navigate(`/patients/${data.id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving data');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-4 mb-6">
        <Link to={isEdit ? `/patients/${id}` : '/patients'} className="text-gray-400 hover:text-gray-600">←</Link>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Patient' : 'Register Patient'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Info */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Personal Information</h2>
          <div className="grid grid-cols-3 gap-4">
            <FieldGroup label="Last Name" required>
              <input value={form.last_name} onChange={setField('last_name')} className="input-field" required />
            </FieldGroup>
            <FieldGroup label="First Name" required>
              <input value={form.first_name} onChange={setField('first_name')} className="input-field" required />
            </FieldGroup>
            <FieldGroup label="Middle Name">
              <input value={form.middle_name} onChange={setField('middle_name')} className="input-field" />
            </FieldGroup>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FieldGroup label="Date of Birth" required>
              <input type="date" value={form.date_of_birth} onChange={setField('date_of_birth')} className="input-field" required />
            </FieldGroup>
            <FieldGroup label="Gender" required>
              <select value={form.gender} onChange={setField('gender')} className="input-field">
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </FieldGroup>
          </div>
        </div>

        {/* Contact Info */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Contact Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <FieldGroup label="Phone">
              <input value={form.phone} onChange={setField('phone')} className="input-field" placeholder="+7-999-123-45-67" />
            </FieldGroup>
            <FieldGroup label="Email">
              <input type="email" value={form.email} onChange={setField('email')} className="input-field" />
            </FieldGroup>
          </div>
          <FieldGroup label="Address">
            <textarea value={form.address} onChange={setField('address')} className="input-field" rows={2} />
          </FieldGroup>
        </div>

        {/* Documents */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Documents</h2>
          <div className="grid grid-cols-2 gap-4">
            <FieldGroup label="Insurance Policy Number">
              <input value={form.policy_number} onChange={setField('policy_number')} className="input-field" />
            </FieldGroup>
            <FieldGroup label="Passport Number">
              <input value={form.passport_number} onChange={setField('passport_number')} className="input-field" placeholder="4510 123456" />
            </FieldGroup>
          </div>
        </div>

        {/* Medical Info */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Medical Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <FieldGroup label="Blood Type">
              <select value={form.blood_type} onChange={setField('blood_type')} className="input-field">
                <option value="">Unknown</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bt => <option key={bt} value={bt}>{bt}</option>)}
              </select>
            </FieldGroup>
          </div>
          <FieldGroup label="Allergies">
            <textarea value={form.allergies} onChange={setField('allergies')} className="input-field" rows={2} placeholder="Specify known allergies" />
          </FieldGroup>
        </div>

        {/* Emergency Contact */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Emergency Contact</h2>
          <div className="grid grid-cols-2 gap-4">
            <FieldGroup label="Full Name">
              <input value={form.emergency_contact_name} onChange={setField('emergency_contact_name')} className="input-field" />
            </FieldGroup>
            <FieldGroup label="Phone">
              <input value={form.emergency_contact_phone} onChange={setField('emergency_contact_phone')} className="input-field" />
            </FieldGroup>
          </div>
        </div>

        <div className="flex gap-3">
          <Link to={isEdit ? `/patients/${id}` : '/patients'} className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Register Patient'}
          </button>
        </div>
      </form>
    </div>
  );
}