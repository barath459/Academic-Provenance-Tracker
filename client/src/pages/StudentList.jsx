import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/api';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

export default function StudentList() {
  const { hasRole } = useAuth();
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStudents = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await studentService.list({
        page,
        limit: 10,
        search: search || undefined,
        department: department || undefined,
      });
      setStudents(data.data);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (_) {
      setError('Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => fetchStudents(1), 300);
    return () => clearTimeout(t);
  }, [search, department]);

  const handlePage = (p) => {
    if (p >= 1 && p <= pagination.pages) fetchStudents(p);
  };

  return (
    <Layout title="Students">
      {error && <Alert type="error" message={error} onDismiss={() => setError('')} className="mb-4" />}
      <div className="flex flex-wrap gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by name or roll number"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 w-64"
        />
        <input
          type="text"
          placeholder="Filter by department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 w-48"
        />
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Roll No</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Sem</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Attendance %</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">CGPA</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {students.map((s) => (
                  <tr key={s._id}>
                    <td className="px-4 py-2 text-sm">{s.rollNumber}</td>
                    <td className="px-4 py-2 text-sm">{s.name}</td>
                    <td className="px-4 py-2 text-sm">{s.department}</td>
                    <td className="px-4 py-2 text-sm">{s.semester}</td>
                    <td className="px-4 py-2 text-sm">{s.attendance ?? 0}</td>
                    <td className="px-4 py-2 text-sm">{s.cgpa ?? 0}</td>
                    <td className="px-4 py-2 text-sm">
                      {hasRole('admin', 'staff') && (
                        <Link to={`/students/${s._id}/edit`} className="text-indigo-600 hover:underline mr-2">Edit</Link>
                      )}
                      {(hasRole('admin', 'management')) && (
                        <Link to={`/audit/${s._id}`} className="text-indigo-600 hover:underline">Audit</Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <button
                onClick={() => handlePage(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="px-4 py-2 border rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2">
                Page {pagination.page} of {pagination.pages} ({pagination.total} total)
              </span>
              <button
                onClick={() => handlePage(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages}
                className="px-4 py-2 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
