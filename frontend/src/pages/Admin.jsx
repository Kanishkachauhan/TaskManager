import React, { useState, useEffect } from 'react';
import { Shield, Users, CheckSquare, Trash2, UserX, UserCheck, Crown } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/ui/Navbar';
import { adminAPI } from '../../utils/tasksAPI';
import { useAuth } from '../../context/AuthContext';

const AdminPage = () => {
  const { user: currentUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers({ limit: 50 }),
      ]);
      setStats(statsRes.data.data.stats);
      setUsers(usersRes.data.data.users);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleToggle = async (id) => {
    try {
      const res = await adminAPI.toggleStatus(id);
      toast.success(res.data.message);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await adminAPI.changeRole(id, role);
      toast.success('Role updated');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user and ALL their tasks? This cannot be undone.')) return;
    try {
      await adminAPI.deleteUser(id);
      toast.success('User deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1><Shield size={22} style={{ display: 'inline', marginRight: 8 }} />Admin Panel</h1>
            <p className="page-subtitle">Manage users and platform overview</p>
          </div>
        </div>

        {loading ? (
          <div className="loading-grid">{[1, 2, 3].map((i) => <div key={i} className="skeleton-card" />)}</div>
        ) : (
          <>
            {/* Platform Stats */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
              {[
                { icon: <Users size={22} />, label: 'Total Users', value: stats?.totalUsers, color: 'purple' },
                { icon: <CheckSquare size={22} />, label: 'Total Tasks', value: stats?.totalTasks, color: 'blue' },
                { icon: <Crown size={22} />, label: 'Admins', value: stats?.adminCount, color: 'amber' },
              ].map((s) => (
                <div key={s.label} className={`stat-card stat-${s.color}`}>
                  <div className="stat-icon">{s.icon}</div>
                  <div className="stat-info">
                    <span className="stat-value">{s.value ?? 0}</span>
                    <span className="stat-label">{s.label}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Users Table */}
            <h2 style={{ marginBottom: '1rem', marginTop: '2rem' }}>All Users</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className={!u.isActive ? 'row-inactive' : ''}>
                      <td>
                        <div className="user-cell">
                          <span className="user-avatar-sm">{u.name.charAt(0)}</span>
                          {u.name}
                          {u._id === currentUser._id && <span className="you-badge">you</span>}
                        </div>
                      </td>
                      <td className="text-muted">{u.email}</td>
                      <td>
                        {u._id !== currentUser._id ? (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            className={`role-select role-${u.role}`}
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        ) : (
                          <span className={`badge badge-${u.role === 'admin' ? 'purple' : 'gray'}`}>{u.role}</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="text-muted">
                        {new Date(u.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td>
                        <div className="action-btns">
                          {u._id !== currentUser._id && (
                            <>
                              <button
                                onClick={() => handleToggle(u._id)}
                                className={`btn-icon ${u.isActive ? 'btn-warning' : 'btn-success'}`}
                                title={u.isActive ? 'Deactivate' : 'Activate'}
                              >
                                {u.isActive ? <UserX size={15} /> : <UserCheck size={15} />}
                              </button>
                              <button
                                onClick={() => handleDelete(u._id)}
                                className="btn-icon btn-delete"
                                title="Delete user"
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminPage;
