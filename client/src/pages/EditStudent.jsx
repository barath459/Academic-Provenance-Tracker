import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/api';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [student, setStudent] = useState(null);
  const [form, setForm] = useState({
    name: '',
    rollNumber: '',
    department: '',
    semester: '',
    attendance: '',
    internalMarks: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const { data } = await studentService.getById(id);
        setStudent(data.data);
        setForm({
          name: data.data.name || '',
          rollNumber: data.data.rollNumber || '',
          department: data.data.department || '',
          semester: data.data.semester ?? '',
          attendance: data.data.attendance ?? '',
          internalMarks: data.data.internalMarks ?? '',
        });
      } catch (_) {
        setError('Student not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchStudent();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: ['semester', 'attendance', 'internalMarks'].includes(name) ? (value === '' ? '' : Number(value)) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {};
      if (isAdmin) {
        payload.name = form.name.trim();
        payload.rollNumber = form.rollNumber.trim();
        payload.department = form.department.trim();
        payload.semester = form.semester ? Number(form.semester) : undefined;
      }
      payload.attendance = form.attendance === '' ? undefined : Number(form.attendance);
      payload.internalMarks = form.internalMarks === '' ? undefined : Number(form.internalMarks);
      await studentService.update(id, payload);
      navigate('/students');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin || !window.confirm('Delete this student? This cannot be undone.')) return;
    setSubmitting(true);
    try {
      await studentService.delete(id);
      navigate('/students');
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Edit Student">
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      </Layout>
    );
  }
  if (!student) {
    return (
      <Layout title="Edit Student">
        <Alert type="error" message={error} />
      </Layout>
    );
  }

  return (
    <Layout title={`Edit: ${student.name}`}>
      {error && <Alert type="error" message={error} onDismiss={() => setError('')} className="mb-4" />}
      <form onSubmit={handleSubmit} className="max-w-md space-y-4">
        {isAdmin && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
              <input
                name="rollNumber"
                value={form.rollNumber}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <input
                name="department"
                value={form.department}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Semester (1-10)</label>
              <input
                name="semester"
                type="number"
                min={1}
                max={10}
                value={form.semester}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
          </>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Attendance (%)</label>
          <input
            name="attendance"
            type="number"
            min={0}
            max={100}
            value={form.attendance}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Internal Marks (0-100)</label>
          <input
            name="internalMarks"
            type="number"
            min={0}
            max={100}
            value={form.internalMarks}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
          <p className="text-xs text-gray-500 mt-1">CGPA is auto-calculated from internal marks.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? <LoadingSpinner size="sm" /> : null}
            Save
          </button>
          <button
            type="button"
            onClick={() => navigate('/students')}
            className="border border-gray-300 px-4 py-2 rounded"
          >
            Cancel
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              Delete Student
            </button>
          )}
        </div>
      </form>
    </Layout>
  );
}
