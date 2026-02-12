import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { notificationService, reportService } from '../services/api';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const [notifRes, reportRes] = await Promise.all([
          notificationService.list({ limit: 10 }),
          hasRole('admin', 'staff', 'support', 'management') ? reportService.attendance() : Promise.resolve({ data: null }),
        ]);
        setNotifications(notifRes.data?.data || []);
        if (reportRes?.data?.data?.overall) {
          setStats(reportRes.data.data.overall);
        }
      } catch (_) {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [hasRole]);

  return (
    <Layout title="Dashboard">
      {error && <Alert type="error" message={error} onDismiss={() => setError('')} className="mb-4" />}
      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          <div className="mb-6 p-4 bg-white rounded-lg shadow">
            <p className="text-gray-600">Welcome, <strong>{user?.name}</strong>. Role: <strong>{user?.role}</strong>.</p>
          </div>
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-500">Total Students</p>
                <p className="text-2xl font-bold">{stats.total ?? 0}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-500">Avg. Attendance (%)</p>
                <p className="text-2xl font-bold">{Number(stats.avgAttendance ?? 0).toFixed(1)}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-500">Quick links</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(hasRole('admin', 'staff', 'support', 'management')) && (
                    <Link to="/students" className="text-indigo-600 hover:underline text-sm">Students</Link>
                  )}
                  {(hasRole('admin', 'staff', 'support', 'management')) && (
                    <Link to="/reports" className="text-indigo-600 hover:underline text-sm">Reports</Link>
                  )}
                </div>
              </div>
            </div>
          )}
          <div className="bg-white rounded-lg shadow">
            <h2 className="text-lg font-semibold p-4 border-b">Recent Notifications</h2>
            <ul className="divide-y">
              {notifications.length === 0 ? (
                <li className="p-4 text-gray-500">No notifications.</li>
              ) : (
                notifications.map((n) => (
                  <li key={n._id} className="p-4 text-sm">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs mr-2 ${
                      n.type === 'error' ? 'bg-red-100' : n.type === 'success' ? 'bg-green-100' : n.type === 'warning' ? 'bg-amber-100' : 'bg-blue-100'
                    }`}>
                      {n.type}
                    </span>
                    {n.message}
                  </li>
                ))
              )}
            </ul>
          </div>
        </>
      )}
    </Layout>
  );
}
