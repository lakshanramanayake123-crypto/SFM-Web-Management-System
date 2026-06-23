import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import {
  Menu, LogOut, Settings, Home, Users, FolderOpen, CheckSquare,
  FileText, Bell, BarChart3, Search, Moon, Sun, X, ChevronDown
} from 'lucide-react';

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDpxh0xAsEGBnHaPRdWMPMYogeLsGgEHj4",
  authDomain: "sfm-web-management-system.firebaseapp.com",
  projectId: "sfm-web-management-system",
  storageBucket: "sfm-web-management-system.firebasestorage.app",
  messagingSenderId: "360739940659",
  appId: "1:360739940659:web:36dc19cd2e2c74cccb7646",
  measurementId: "G-0JZTEXWYV7"
};

// Auth Context
const AuthContext = createContext();

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// Auth Provider
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);

  useEffect(() => {
    // Simulate Firebase Auth check
    const timer = setTimeout(() => {
      const stored = localStorage.getItem('user');
      if (stored) {
        const userData = JSON.parse(stored);
        setUser(userData);
        setRole(userData.role);
      }
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const login = (email, password, userRole) => {
    const userData = { 
      id: Date.now().toString(),
      email, 
      role: userRole,
      name: email.split('@')[0],
      createdAt: new Date()
    };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setRole(userRole);
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Login Page
function LoginPage() {
  const [email, setEmail] = useState('admin@sfm.com');
  const [password, setPassword] = useState('password');
  const [selectedRole, setSelectedRole] = useState('admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if (email && password) {
        login(email, password, selectedRole);
      } else {
        setError('Please fill in all fields');
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#9528D9] to-[#FC8309] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <img 
            src="https://sellfiremedia.com/wp-content/uploads/2026/03/SellFire-Media-Logo-Wide-2-2048x616.png" 
            alt="SellFire Media Logo"
            className="h-16 object-contain mx-auto mb-4"
          />
          <p className="text-gray-600 text-center">Web Management System</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#9528D9] outline-none"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#9528D9] outline-none"
              placeholder="Enter your password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Login as</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#9528D9] outline-none"
            >
              <option value="admin">Admin</option>
              <option value="manager">Project Manager</option>
              <option value="team">Team Member</option>
            </select>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#9528D9] text-white py-2 rounded-lg font-semibold hover:bg-[#7a1fb8] transition disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg text-sm text-gray-700">
          <p className="font-semibold mb-2">Demo Credentials:</p>
          <p>Email: admin@sfm.com</p>
          <p>Password: password</p>
        </div>
      </div>
    </div>
  );
}

// Protected Route
function ProtectedRoute({ children, requiredRole = null }) {
  const { user, loading, role } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && role !== requiredRole && role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  return children;
}

// Loading Spinner
function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
}

// Navigation Sidebar
function Sidebar({ isOpen, setIsOpen, darkMode, setDarkMode }) {
  const { user, logout, role } = useAuth();
  const [expandedMenu, setExpandedMenu] = useState(null);

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard', roles: ['admin', 'manager', 'team'] },
    { icon: Users, label: 'User Management', path: '/users', roles: ['admin'] },
    { icon: FolderOpen, label: 'Projects', path: '/projects', roles: ['admin', 'manager', 'team'] },
    { icon: CheckSquare, label: 'Tasks', path: '/tasks', roles: ['admin', 'manager', 'team'] },
    { icon: FileText, label: 'Website Updates', path: '/website-updates', roles: ['admin', 'manager'] },
    { icon: Bell, label: 'Notifications', path: '/notifications', roles: ['admin', 'manager', 'team'] },
    { icon: BarChart3, label: 'Reports', path: '/reports', roles: ['admin', 'manager'] },
    { icon: Settings, label: 'Settings', path: '/settings', roles: ['admin', 'manager', 'team'] },
  ];

  const availableItems = menuItems.filter(item => item.roles.includes(role));

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full bg-gray-900 text-white w-64 transform transition-transform duration-300 ease-in-out z-50 lg:relative lg:translate-x-0 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-gray-700">
          <img 
            src="https://sellfiremedia.com/wp-content/uploads/2026/03/SellFire-Media-Logo-Wide-2-2048x616.png" 
            alt="SellFire Media Logo"
            className="h-12 object-contain"
          />
          <p className="text-gray-400 text-sm mt-2">Management System</p>
        </div>

        <nav className="p-4 space-y-2">
          {availableItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.path}
                href={item.path}
                className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-gray-800 transition text-gray-300 hover:text-white"
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
          <div className="bg-gray-800 p-4 rounded-lg mb-4">
            <p className="text-sm text-gray-400">Logged in as</p>
            <p className="text-white font-semibold truncate">{user?.email}</p>
            <p className="text-xs text-gray-400 capitalize">{role}</p>
          </div>

          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              <span className="text-sm">{darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition text-white"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

// Top Navigation Bar
function TopNav({ onMenuClick, darkMode }) {
  return (
    <div className={`bg-gradient-to-r from-[#9528D9] to-[#FC8309] border-b border-gray-200 sticky top-0 z-40`}>
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-white/20 rounded-lg transition"
        >
          <Menu size={24} className="text-white" />
        </button>

        <h2 className={`text-xl font-semibold text-white`}>
          SellFire Media - Management System
        </h2>

        <div className="flex items-center gap-4">
          <button className={`p-2 hover:bg-white/20 rounded-lg relative transition`}>
            <Bell size={20} className="text-white" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
        </div>
      </div>
    </div>
  );
}

// Dashboard Component
function Dashboard({ darkMode }) {
  const { role } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 24,
    activeProjects: 8,
    completedProjects: 16,
    totalTasks: 156,
    pendingTasks: 42,
    completedTasks: 114,
    websiteUpdates: 12,
    notifications: 8
  });

  const recentActivities = [
    { id: 1, action: 'Project Created', details: 'New Website Redesign project', time: '2 hours ago', type: 'project' },
    { id: 2, action: 'Task Assigned', details: 'Homepage redesign assigned to John', time: '4 hours ago', type: 'task' },
    { id: 3, action: 'Update Approved', details: 'Blog section update approved', time: '1 day ago', type: 'update' },
    { id: 4, action: 'User Added', details: 'New team member Sarah joined', time: '2 days ago', type: 'user' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Projects', value: stats.totalProjects, icon: '📁', color: '#9528D9' },
          { label: 'Active Projects', value: stats.activeProjects, icon: '🚀', color: '#FC8309' },
          { label: 'Total Tasks', value: stats.totalTasks, icon: '✓', color: '#9528D9' },
          { label: 'Pending Tasks', value: stats.pendingTasks, icon: '⏳', color: '#FC8309' },
        ].map((stat, idx) => (
          <div
            key={idx}
            className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6 hover:shadow-lg transition`}
            style={{ borderLeft: `4px solid ${stat.color}` }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{stat.label}</p>
                <p className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mt-2`}>
                  {stat.value}
                </p>
              </div>
              <div className="text-4xl">{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6 lg:col-span-2`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Recent Activities
          </h3>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className={`flex items-start space-x-4 pb-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} last:border-0`}>
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                  {activity.type === 'project' && '📁'}
                  {activity.type === 'task' && '✓'}
                  {activity.type === 'update' && '📝'}
                  {activity.type === 'user' && '👤'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{activity.action}</p>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{activity.details}</p>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'} mt-1`}>{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Quick Stats
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Task Completion</span>
                <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>73%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="h-2 rounded-full" style={{ width: '73%', backgroundColor: '#FC8309' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Project Progress</span>
                <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>67%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="h-2 rounded-full" style={{ width: '67%', backgroundColor: '#9528D9' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Website Updates</span>
                <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>85%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="h-2 rounded-full" style={{ width: '85%', backgroundColor: '#FC8309' }}></div>
              </div>
            </div>
          </div>

          <div className={`mt-6 p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-blue-50'}`}>
            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-blue-900'}`}>
              🎯 Keep up the great work! Your team is performing excellently.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Users Management Component
function UserManagement({ darkMode }) {
  const [users, setUsers] = useState([
    { id: 1, name: 'John Doe', email: 'john@sfm.com', role: 'admin', status: 'Active', createdDate: '2024-01-15' },
    { id: 2, name: 'Jane Smith', email: 'jane@sfm.com', role: 'manager', status: 'Active', createdDate: '2024-02-20' },
    { id: 3, name: 'Mike Johnson', email: 'mike@sfm.com', role: 'team', status: 'Active', createdDate: '2024-03-10' },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', role: 'team', status: 'Active' });
  const [searchTerm, setSearchTerm] = useState('');

  const handleAddUser = (e) => {
    e.preventDefault();
    if (formData.name && formData.email) {
      setUsers([...users, {
        id: Date.now(),
        ...formData,
        createdDate: new Date().toISOString().split('T')[0]
      }]);
      setFormData({ name: '', email: '', role: 'team', status: 'Active' });
      setShowForm(false);
    }
  };

  const handleDeleteUser = (id) => {
    setUsers(users.filter(u => u.id !== id));
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>User Management</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#9528D9] text-white px-4 py-2 rounded-lg hover:bg-[#7a1fb8] transition"
        >
          {showForm ? '✕ Cancel' : '+ Add User'}
        </button>
      </div>

      {showForm && (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6`}>
          <form onSubmit={handleAddUser} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
              />
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
              >
                <option value="team">Team Member</option>
                <option value="manager">Project Manager</option>
                <option value="admin">Admin</option>
              </select>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <button
              type="submit"
              className="bg-[#9528D9] text-white px-6 py-2 rounded-lg hover:bg-[#7a1fb8] transition"
            >
              Add User
            </button>
          </form>
        </div>
      )}

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6`}>
        <div className="mb-6 flex items-center space-x-2">
          <Search size={20} className={darkMode ? 'text-gray-400' : 'text-gray-500'} />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
              darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
            }`}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${darkMode ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'}`}>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Name</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Role</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Status</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Created</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className={`border-b ${darkMode ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-200 hover:bg-gray-50'} transition`}>
                  <td className={`px-6 py-4 text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{user.name}</td>
                  <td className={`px-6 py-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{user.email}</td>
                  <td className={`px-6 py-4 text-sm`}>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      user.role === 'admin' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                      user.role === 'manager' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                      'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    }`}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-sm`}>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200`}>
                      {user.status}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{user.createdDate}</td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    <button className="text-blue-600 hover:underline">Edit</button>
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Projects Management Component
function ProjectsManagement({ darkMode }) {
  const [projects, setProjects] = useState([
    { id: 1, name: 'Website Redesign', status: 'In Progress', priority: 'High', startDate: '2024-01-10', endDate: '2024-06-30', members: 5, progress: 65 },
    { id: 2, name: 'Mobile App Dev', status: 'Completed', priority: 'High', startDate: '2023-08-15', endDate: '2024-03-20', members: 8, progress: 100 },
    { id: 3, name: 'Database Migration', status: 'Pending', priority: 'Medium', startDate: '2024-04-01', endDate: '2024-05-30', members: 3, progress: 0 },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', status: 'Pending', priority: 'Medium' });

  const handleAddProject = (e) => {
    e.preventDefault();
    if (formData.name) {
      setProjects([...projects, {
        id: Date.now(),
        ...formData,
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        members: 0,
        progress: 0
      }]);
      setFormData({ name: '', status: 'Pending', priority: 'Medium' });
      setShowForm(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Projects</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#9528D9] text-white px-4 py-2 rounded-lg hover:bg-[#7a1fb8] transition"
        >
          {showForm ? '✕ Cancel' : '+ New Project'}
        </button>
      </div>

      {showForm && (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6`}>
          <form onSubmit={handleAddProject} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Project Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
              />
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <button
              type="submit"
              className="bg-[#9528D9] text-white px-6 py-2 rounded-lg hover:bg-[#7a1fb8] transition"
            >
              Create Project
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <div
            key={project.id}
            className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6 hover:shadow-lg transition`}
          >
            <div className="flex items-start justify-between mb-4">
              <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{project.name}</h3>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                project.status === 'Completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                project.status === 'In Progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
              }`}>
                {project.status}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Priority:</span>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  project.priority === 'High' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                  project.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                  'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                }`}>
                  {project.priority}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Team Members:</span>
                <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{project.members}</span>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Progress</span>
                  <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{project.progress}%</span>
                </div>
                <div className={`w-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2`}>
                  <div
                    className={`h-2 rounded-full ${project.progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                    style={{ width: `${project.progress}%` }}
                  ></div>
                </div>
              </div>

              <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {project.startDate} to {project.endDate || 'TBD'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Tasks Management Component
function TasksManagement({ darkMode }) {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Design homepage mockup', status: 'In Progress', priority: 'High', dueDate: '2024-04-15', assignee: 'John Doe' },
    { id: 2, title: 'Review API documentation', status: 'Pending', priority: 'Medium', dueDate: '2024-04-20', assignee: 'Jane Smith' },
    { id: 3, title: 'Update database schema', status: 'Completed', priority: 'High', dueDate: '2024-04-10', assignee: 'Mike Johnson' },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Tasks</h2>
        <button className="bg-[#9528D9] text-white px-4 py-2 rounded-lg hover:bg-[#7a1fb8] transition">
          + New Task
        </button>
      </div>

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6`}>
        <div className="space-y-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`flex items-start justify-between p-4 rounded-lg ${
                darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-50 hover:bg-gray-100'
              } transition`}
            >
              <div className="flex-1">
                <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{task.title}</h3>
                <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Assigned to: {task.assignee}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  task.status === 'Completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                  task.status === 'In Progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                  'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                }`}>
                  {task.status}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  task.priority === 'High' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                  task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                  'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                }`}>
                  {task.priority}
                </span>
                <span className={`text-sm whitespace-nowrap ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {task.dueDate}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Website Updates Component
function WebsiteUpdates({ darkMode }) {
  const [updates, setUpdates] = useState([
    { id: 1, title: 'Homepage Banner Update', status: 'Approved', requestedBy: 'John Doe', approvedBy: 'Admin', publishDate: '2024-04-15' },
    { id: 2, title: 'Blog Section Redesign', status: 'Pending', requestedBy: 'Jane Smith', approvedBy: '', publishDate: '' },
    { id: 3, title: 'Contact Form Update', status: 'Rejected', requestedBy: 'Mike Johnson', approvedBy: 'Admin', publishDate: '' },
  ]);

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Website Updates</h2>

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6`}>
        <div className="space-y-4">
          {updates.map((update) => (
            <div
              key={update.id}
              className={`p-4 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{update.title}</h3>
                  <div className={`text-sm mt-2 space-y-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    <p>Requested by: {update.requestedBy}</p>
                    {update.approvedBy && <p>Approved by: {update.approvedBy}</p>}
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                  update.status === 'Approved' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                  update.status === 'Pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                  'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                  {update.status}
                </span>
              </div>
              {update.status === 'Pending' && (
                <div className="flex gap-2 mt-4">
                  <button className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition text-sm" style={{ backgroundColor: '#9528D9' }}>
                    Approve
                  </button>
                  <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm">
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Notifications Component
function NotificationsPage({ darkMode }) {
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'New Task Assigned', message: 'You have been assigned to "Design Homepage"', time: '2 hours ago', read: false },
    { id: 2, title: 'Project Deadline', message: 'Website Redesign project deadline is in 5 days', time: '4 hours ago', read: false },
    { id: 3, title: 'Update Approved', message: 'Your website update "Contact Form" has been approved', time: '1 day ago', read: true },
  ]);

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Notifications</h2>

      <div className="space-y-4">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            onClick={() => markAsRead(notif.id)}
            className={`p-4 rounded-lg border cursor-pointer transition ${
              notif.read
                ? darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                : darkMode ? 'bg-blue-900 border-blue-700' : 'bg-blue-50 border-blue-200'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{notif.title}</h3>
                <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{notif.message}</p>
              </div>
              {!notif.read && <div className="w-3 h-3 bg-blue-500 rounded-full mt-1"></div>}
            </div>
            <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{notif.time}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Reports Component
function Reports({ darkMode }) {
  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Reports</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { title: 'Project Progress Report', icon: '📊', color: 'blue' },
          { title: 'Task Completion Report', icon: '✓', color: 'green' },
          { title: 'User Activities Report', icon: '👥', color: 'purple' },
          { title: 'Website Updates Report', icon: '📝', color: 'orange' },
        ].map((report, idx) => (
          <div
            key={idx}
            className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6 hover:shadow-lg transition cursor-pointer`}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl">{report.icon}</div>
              <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{report.title}</h3>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition text-sm" style={{ backgroundColor: '#9528D9' }}>
                View
              </button>
              <button className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition text-sm" style={{ backgroundColor: '#FC8309' }}>
                Export PDF
              </button>
              <button className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition text-sm" style={{ backgroundColor: '#9528D9' }}>
                Export Excel
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Settings Component
function Settings({ darkMode }) {
  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Settings</h2>

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6`}>
        <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Account Settings</h3>
        <div className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email</label>
            <input
              type="email"
              value="admin@sfm.com"
              disabled
              className={`w-full px-4 py-2 border rounded-lg ${
                darkMode ? 'bg-gray-700 border-gray-600 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-600'
              }`}
            />
          </div>
          <button className="bg-[#9528D9] text-white px-6 py-2 rounded-lg hover:bg-[#7a1fb8] transition">
            Change Password
          </button>
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6`}>
        <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>System Settings</h3>
        <div className="space-y-4">
          <label className={`flex items-center space-x-3 cursor-pointer ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <span>Email Notifications</span>
          </label>
          <label className={`flex items-center space-x-3 cursor-pointer ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <span>Real-time Updates</span>
          </label>
          <label className={`flex items-center space-x-3 cursor-pointer ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            <input type="checkbox" className="w-4 h-4" />
            <span>Activity Logging</span>
          </label>
        </div>
      </div>
    </div>
  );
}

// Main App Component
export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <div className={`flex h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
                  <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} darkMode={darkMode} setDarkMode={setDarkMode} />

                  <div className="flex-1 flex flex-col overflow-hidden">
                    <TopNav onMenuClick={() => setSidebarOpen(!sidebarOpen)} darkMode={darkMode} />

                    <main className={`flex-1 overflow-auto ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} p-4 lg:p-6`}>
                      <Routes>
                        <Route path="/dashboard" element={<Dashboard darkMode={darkMode} />} />
                        <Route path="/users" element={<ProtectedRoute requiredRole="admin"><UserManagement darkMode={darkMode} /></ProtectedRoute>} />
                        <Route path="/projects" element={<ProjectsManagement darkMode={darkMode} />} />
                        <Route path="/tasks" element={<TasksManagement darkMode={darkMode} />} />
                        <Route path="/website-updates" element={<WebsiteUpdates darkMode={darkMode} />} />
                        <Route path="/notifications" element={<NotificationsPage darkMode={darkMode} />} />
                        <Route path="/reports" element={<Reports darkMode={darkMode} />} />
                        <Route path="/settings" element={<Settings darkMode={darkMode} />} />
                        <Route path="/" element={<Navigate to="/dashboard" />} />
                      </Routes>
                    </main>
                  </div>
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
