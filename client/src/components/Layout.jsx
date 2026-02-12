import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children, title }) {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-slate-800 text-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14">
            <div className="flex items-center gap-6">
              <Link to="/dashboard" className="font-semibold text-lg">
                Academic Provenance Tracker
              </Link>
              <Link to="/dashboard" className="hover:bg-slate-700 px-3 py-2 rounded">
                Dashboard
              </Link>
              {(hasRole('admin', 'staff', 'support', 'management')) && (
                <Link to="/students" className="hover:bg-slate-700 px-3 py-2 rounded">
                  Students
                </Link>
              )}
              {hasRole('admin') && (
                <Link to="/students/add" className="hover:bg-slate-700 px-3 py-2 rounded">
                  Add Student
                </Link>
              )}
              {(hasRole('admin', 'staff', 'support', 'management')) && (
                <Link to="/reports" className="hover:bg-slate-700 px-3 py-2 rounded">
                  Reports
                </Link>
              )}
              {hasRole('admin') && (
                <Link to="/users" className="hover:bg-slate-700 px-3 py-2 rounded">
                  Role Management
                </Link>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="text-slate-300 text-sm">
                {user?.name} ({user?.role})
              </span>
              <button
                onClick={handleLogout}
                className="bg-slate-600 hover:bg-slate-500 px-4 py-2 rounded text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {title && <h1 className="text-2xl font-bold text-gray-900 mb-6">{title}</h1>}
        {children}
      </main>
    </div>
  );
}
