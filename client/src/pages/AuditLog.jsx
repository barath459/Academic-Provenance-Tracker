import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { provenanceService } from '../services/api';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AuditLog() {
  const { studentId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const { data: res } = await provenanceService.getByStudent(studentId);
        setData(res.data);
      } catch (_) {
        setError('Failed to load audit log.');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, [studentId]);

  return (
    <Layout title="Audit Log">
      {error && <Alert type="error" message={error} onDismiss={() => setError('')} className="mb-4" />}
      <Link to="/students" className="text-indigo-600 hover:underline mb-4 inline-block">← Back to Students</Link>
      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : data ? (
        <>
          <div className="mb-4 p-4 bg-white rounded-lg shadow">
            <p><strong>Student:</strong> {data.student?.name} ({data.student?.rollNumber})</p>
          </div>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Field</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Old Value</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">New Value</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Modified By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.logs?.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">No audit entries.</td></tr>
                ) : (
                  data.logs?.map((log) => (
                    <tr key={log._id}>
                      <td className="px-4 py-2 text-sm">{new Date(log.timestamp).toLocaleString()}</td>
                      <td className="px-4 py-2 text-sm font-medium">{log.fieldModified}</td>
                      <td className="px-4 py-2 text-sm">{String(log.oldValue ?? '')}</td>
                      <td className="px-4 py-2 text-sm">{String(log.newValue ?? '')}</td>
                      <td className="px-4 py-2 text-sm">
                        {log.modifiedBy?.name} ({log.modifiedBy?.role})
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="text-gray-500">No data.</p>
      )}
    </Layout>
  );
}
