import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { reportService } from '../services/api';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from 'recharts';

export default function Reports() {
  const [attendance, setAttendance] = useState(null);
  const [cgpa, setCgpa] = useState(null);
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('attendance');

  useEffect(() => {
    const fetch = async () => {
      try {
        const [attRes, cgpaRes, deptRes] = await Promise.all([
          reportService.attendance(),
          reportService.cgpa(),
          reportService.department(),
        ]);
        setAttendance(attRes.data?.data);
        setCgpa(cgpaRes.data?.data);
        setDepartment(deptRes.data?.data);
      } catch (_) {
        setError('Failed to load reports.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const deptChartData = (department || []).map((d) => ({
    name: d._id,
    attendance: Number(Number(d.avgAttendance ?? 0).toFixed(1)),
    cgpa: Number(Number(d.avgCGPA ?? 0).toFixed(2)),
    students: d.studentCount,
  }));

  return (
    <Layout title="Reports">
      {error && <Alert type="error" message={error} onDismiss={() => setError('')} className="mb-4" />}
      <div className="flex gap-2 mb-6">
        {['attendance', 'cgpa', 'department'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded capitalize ${activeTab === tab ? 'bg-indigo-600 text-white' : 'bg-white border'}`}
          >
            {tab}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          {activeTab === 'attendance' && attendance && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-500">Total Students</p>
                  <p className="text-xl font-bold">{attendance.overall?.total ?? 0}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-500">Avg. Attendance %</p>
                  <p className="text-xl font-bold">{Number(attendance.overall?.avgAttendance ?? 0).toFixed(1)}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-500">Min</p>
                  <p className="text-xl font-bold">{Number(attendance.overall?.minAttendance ?? 0).toFixed(1)}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-500">Max</p>
                  <p className="text-xl font-bold">{Number(attendance.overall?.maxAttendance ?? 0).toFixed(1)}</p>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <h3 className="font-semibold mb-4">By Department</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={attendance.byDepartment || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgAttendance" name="Avg Attendance %" fill="#4f46e5" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
          {activeTab === 'cgpa' && cgpa && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-500">Total Students</p>
                  <p className="text-xl font-bold">{cgpa.overall?.total ?? 0}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-500">Avg. CGPA</p>
                  <p className="text-xl font-bold">{Number(cgpa.overall?.avgCGPA ?? 0).toFixed(2)}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-500">Min CGPA</p>
                  <p className="text-xl font-bold">{Number(cgpa.overall?.minCGPA ?? 0).toFixed(2)}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-500">Max CGPA</p>
                  <p className="text-xl font-bold">{Number(cgpa.overall?.maxCGPA ?? 0).toFixed(2)}</p>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <h3 className="font-semibold mb-4">CGPA by Department</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={cgpa.byDepartment || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgCGPA" name="Avg CGPA" fill="#059669" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
          {activeTab === 'department' && department && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Students</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Avg Attendance %</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Avg CGPA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {department.map((d) => (
                    <tr key={d._id}>
                      <td className="px-4 py-2 font-medium">{d._id}</td>
                      <td className="px-4 py-2">{d.studentCount}</td>
                      <td className="px-4 py-2">{Number(d.avgAttendance ?? 0).toFixed(1)}</td>
                      <td className="px-4 py-2">{Number(d.avgCGPA ?? 0).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="p-4">
                <h3 className="font-semibold mb-4">Department Comparison</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={deptChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="attendance" name="Avg Attendance %" fill="#4f46e5" />
                    <Bar dataKey="cgpa" name="Avg CGPA" fill="#059669" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
