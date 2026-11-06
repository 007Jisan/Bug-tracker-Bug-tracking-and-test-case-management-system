import { useState } from 'react';
import { User, Mail, Lock, Shield, Save } from 'lucide-react';
import toast from 'react-hot-toast'; // <-- Toast ইমপোর্ট করা হলো
import axiosInstance from '../api/axiosInstance';

export default function Profile() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  });
  
  const [profileData, setProfileData] = useState({
    name: user.name || '',
    email: user.email || ''
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [isLoading, setIsLoading] = useState(false);

  // Update Profile Information
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const res = await axiosInstance.put('/users/profile', profileData);
      const updatedUser = { ...user, name: res.data.name, email: res.data.email };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      
      toast.success('Profile updated successfully!'); // <-- Success Toast
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.'); // <-- Error Toast
    } finally {
      setIsLoading(false);
    }
  };

  // Update Password
  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error('New passwords do not match.'); // <-- Warning Toast
    }

    if (passwordData.newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters long.'); // <-- Warning Toast
    }

    setIsLoading(true);
    try {
      await axiosInstance.put('/users/profile/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      toast.success('Password changed successfully!'); // <-- Success Toast
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.'); // <-- Error Toast
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-6">
        <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-4xl font-bold border-4 border-white shadow-md">
          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <div className="text-center md:text-left flex-1">
          <h1 className="text-2xl font-bold text-slate-800">{user.name || 'User'}</h1>
          <p className="text-slate-500 flex items-center justify-center md:justify-start mt-1">
            <Mail className="w-4 h-4 mr-2" /> {user.email || 'No Email'}
          </p>
        </div>
        <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-200 text-center">
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">System Role</p>
          <div className="flex items-center justify-center text-indigo-600 font-bold">
            <Shield className="w-4 h-4 mr-1.5" /> {user.role || 'Member'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Information Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-800 flex items-center">
              <User className="w-5 h-5 mr-2 text-indigo-500" /> Personal Information
            </h2>
          </div>
          <form onSubmit={handleUpdateProfile} className="p-6 flex-1 flex flex-col">
            <div className="space-y-4 flex-1">
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">Full Name</label>
                <input 
                  type="text" 
                  required 
                  value={profileData.name} 
                  onChange={e => setProfileData({...profileData, name: e.target.value})} 
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">Email Address</label>
                <input 
                  type="email" 
                  required 
                  value={profileData.email} 
                  onChange={e => setProfileData({...profileData, email: e.target.value})} 
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                />
              </div>
            </div>
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full mt-6 flex items-center justify-center bg-indigo-600 text-white px-5 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors disabled:opacity-70"
            >
              <Save className="w-4 h-4 mr-2" /> Save Changes
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-800 flex items-center">
              <Lock className="w-5 h-5 mr-2 text-indigo-500" /> Change Password
            </h2>
          </div>
          <form onSubmit={handleUpdatePassword} className="p-6 flex-1 flex flex-col">
            <div className="space-y-4 flex-1">
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">Current Password</label>
                <input 
                  type="password" 
                  required 
                  value={passwordData.currentPassword} 
                  onChange={e => setPasswordData({...passwordData, currentPassword: e.target.value})} 
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">New Password</label>
                <input 
                  type="password" 
                  required 
                  minLength="6"
                  value={passwordData.newPassword} 
                  onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})} 
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">Confirm New Password</label>
                <input 
                  type="password" 
                  required 
                  minLength="6"
                  value={passwordData.confirmPassword} 
                  onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})} 
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                />
              </div>
            </div>
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full mt-6 flex items-center justify-center bg-slate-800 text-white px-5 py-3 rounded-lg font-bold hover:bg-slate-900 transition-colors disabled:opacity-70"
            >
              <Lock className="w-4 h-4 mr-2" /> Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}