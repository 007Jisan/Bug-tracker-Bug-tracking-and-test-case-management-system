import { useState, useRef } from 'react';
import { User, Mail, Lock, Shield, Save, Upload, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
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

  // Image Upload & Remove States
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [removePic, setRemovePic] = useState(false);
  const fileInputRef = useRef(null);
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [isLoading, setIsLoading] = useState(false);

  // Handle Image Selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setRemovePic(false);
    }
  };

  // Handle Image Remove
  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setRemovePic(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Update Profile Information
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('name', profileData.name);
      formData.append('email', profileData.email);
      
      if (selectedFile) {
        formData.append('profilePic', selectedFile);
      } else if (removePic) {
        formData.append('removeProfilePic', 'true');
      }

      const res = await axiosInstance.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const updatedUser = { 
        ...user, 
        name: res.data.name, 
        email: res.data.email,
        profilePic: res.data.profilePic 
      };
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setSelectedFile(null);
      setPreviewUrl('');
      setRemovePic(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setIsLoading(false);
    }
  };

  // Update Password
  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error('New passwords do not match.');
    }
    if (passwordData.newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters long.');
    }

    setIsLoading(true);
    try {
      await axiosInstance.put('/users/profile/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password changed successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setIsLoading(false);
    }
  };

  const apiOrigin = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '');
  const displayImage = previewUrl
    ? previewUrl
    : !removePic && user.profilePic
      ? user.profilePic.startsWith('http')
        ? user.profilePic
        : `${apiOrigin}/${user.profilePic.replace(/^\/+/, '')}`
      : null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-6">
        <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-4xl font-bold border-4 border-white shadow-md overflow-hidden shrink-0">
          {displayImage ? (
            <img src={displayImage} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            user.name ? user.name.charAt(0).toUpperCase() : 'U'
          )}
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

              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">Profile Picture</label>
                <div className="flex items-center gap-3 mt-2">
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    className="flex items-center justify-center px-4 py-2 bg-slate-50 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 font-medium transition-colors text-sm"
                  >
                    <Upload className="w-4 h-4 mr-2 text-slate-500" /> 
                    {selectedFile ? 'Change Photo' : 'Upload Photo'}
                  </button>

                  {displayImage && (
                    <button 
                      type="button"
                      onClick={handleRemovePhoto}
                      className="flex items-center justify-center px-3 py-2 bg-red-50 border border-red-200 text-red-600 rounded-lg hover:bg-red-100 font-medium transition-colors text-sm"
                      title="Remove Photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <span className="text-xs text-slate-400 truncate max-w-[150px]">
                    {selectedFile ? selectedFile.name : (removePic ? 'Image removed' : '')}
                  </span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                  />
                </div>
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