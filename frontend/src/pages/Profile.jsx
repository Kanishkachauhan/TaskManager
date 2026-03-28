import React, { useState } from 'react';
import { User, Lock, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/ui/Navbar';
import { authAPI } from '../../utils/authAPI';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [nameLoading, setNameLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwErrors, setPwErrors] = useState({});

  const handleNameSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }
    setNameLoading(true);
    try {
      const res = await authAPI.updateMe({ name: name.trim() });
      updateUser(res.data.data.user);
      toast.success('Name updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setNameLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pwForm.currentPassword) errs.currentPassword = 'Required';
    if (!pwForm.newPassword || pwForm.newPassword.length < 6) errs.newPassword = 'Min 6 characters';
    if (pwForm.newPassword !== pwForm.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setPwErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setPwLoading(true);
    try {
      await authAPI.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwErrors({});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1>My Profile</h1>
            <p className="page-subtitle">Manage your account details</p>
          </div>
        </div>

        <div className="profile-grid">
          {/* Account Info Card */}
          <div className="card">
            <div className="card-header">
              <User size={18} />
              <h2>Account Info</h2>
            </div>

            <div className="profile-avatar">
              <span>{user?.name?.charAt(0).toUpperCase()}</span>
            </div>

            <div className="info-row">
              <span className="info-label">Email</span>
              <span className="info-value">{user?.email}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Role</span>
              <span className={`badge badge-${user?.role === 'admin' ? 'purple' : 'gray'}`}>{user?.role}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Member since</span>
              <span className="info-value">{new Date(user?.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</span>
            </div>

            <form onSubmit={handleNameSave} style={{ marginTop: '1.5rem' }}>
              <div className="form-group">
                <label>Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={nameLoading}>
                {nameLoading ? <span className="spinner-sm" /> : <Save size={15} />}
                {nameLoading ? 'Saving...' : 'Save Name'}
              </button>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="card">
            <div className="card-header">
              <Lock size={18} />
              <h2>Change Password</h2>
            </div>

            <form onSubmit={handlePasswordChange}>
              {['currentPassword', 'newPassword', 'confirmPassword'].map((field) => (
                <div className="form-group" key={field}>
                  <label>
                    {field === 'currentPassword' ? 'Current Password'
                      : field === 'newPassword' ? 'New Password'
                      : 'Confirm New Password'}
                  </label>
                  <input
                    type="password"
                    value={pwForm[field]}
                    onChange={(e) => { setPwForm({ ...pwForm, [field]: e.target.value }); setPwErrors({ ...pwErrors, [field]: '' }); }}
                    placeholder="••••••••"
                    className={pwErrors[field] ? 'input-error' : ''}
                  />
                  {pwErrors[field] && <span className="error-text">{pwErrors[field]}</span>}
                </div>
              ))}
              <button type="submit" className="btn btn-primary" disabled={pwLoading}>
                {pwLoading ? <span className="spinner-sm" /> : <Lock size={15} />}
                {pwLoading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
