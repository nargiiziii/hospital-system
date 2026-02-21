import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../api/index.js';
import { format } from 'date-fns';

const StatCard = ({ icon, label, value, color }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value ?? '—'}</p>
    </div>
  </div>
);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI
      .getStats()
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64" />
        <div className="grid grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-xl" />
          ))}
        </div>
      </div>
    );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon="👥"
          label="Total Patients"
          value={data?.stats?.totalPatients}
          color="bg-blue-50"
        />
        <StatCard
          icon="📋"
          label="Medical Records"
          value={data?.stats?.totalRecords}
          color="bg-green-50"
        />
        <StatCard
          icon="💊"
          label="Active Treatments"
          value={data?.stats?.activeTreatments}
          color="bg-orange-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent patients */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">
              Recent Patients
            </h2>
            <Link
              to="/patients"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View All →
            </Link>
          </div>

          <div className="space-y-3">
            {data?.recentPatients?.length === 0 && (
              <p className="text-gray-500 text-sm">No data available</p>
            )}

            {data?.recentPatients?.map((p) => (
              <Link
                key={p.id}
                to={`/patients/${p.id}`}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold">
                  {p.first_name?.charAt(0)}
                  {p.last_name?.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {p.last_name} {p.first_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {p.date_of_birth
                      ? format(new Date(p.date_of_birth), 'MM/dd/yyyy')
                      : ''}{' '}
                    · {p.gender === 'male' ? 'Male' : 'Female'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent records */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">
            Recent Records
          </h2>

          <div className="space-y-3">
            {data?.recentRecords?.length === 0 && (
              <p className="text-gray-500 text-sm">No data available</p>
            )}

            {data?.recentRecords?.map((r) => (
              <Link
                key={r.id}
                to={`/records/${r.id}`}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-sm flex-shrink-0">
                  📋
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {r.diagnosis}
                  </p>
                  <p className="text-xs text-gray-500">
                    {r.patient_name} ·{' '}
                    {format(new Date(r.visit_date), 'MM/dd/yyyy')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}