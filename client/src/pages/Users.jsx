import { useState, useEffect } from 'react';
import { Users as UsersIcon, Shield, UserPlus, Edit, Trash2, X } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState('');
  
  // ফর্ম স্টেট (নতুন ইউজার তৈরি বা রোল আপডেট করার জন্য)
  const initialFormState = { name: '', email: '', password: '', role: 'Developer' };
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = currentUser.role === 'Admin';

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const res = await axiosInstance.get('/users');
      setUsers(res.data);
    } catch (err) {
      setError('Failed to fetch users. Make sure you have Admin access.');
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setFormData(initialFormState);
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setFormData({
      name: user.name,
      email: user.email,
      password: '', // পাসওয়ার্ড ফাঁকা থাকবে এডিট করার সময়
      role: user.role
    });
    setEditingId(user._id);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    try {
      if (editingId) {
        // রোল আপডেট করার API (আপনার ব্যাকএন্ডে এই API থাকতে হবে)
        const payload = { role: formData.role };
        await axiosInstance.put(`/users/${editingId}/role`, payload);
      } else {
        // নতুন ইউজার রেজিস্টার করার API
        await axiosInstance.post('/auth/register', formData);
      }
      setIsModalOpen(false);
      fetchUsers(); // লিস্ট রিফ্রেশ
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to save user.');
    }
  };

  const getRoleBadge = (role) => {
    switch(role) {
      case 'Admin': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Manager': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Tester': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Developer': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <Shield className="w-16 h-16 text-red-400 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800">Access Denied</h2>
        <p className="text-slate-500 mt-2">Only Administrators can view and manage users.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage team members and roles.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="flex items-center justify-center bg-indigo-600 text-white px-5 py-2.5 rounded-lg shadow-sm hover:bg-indigo-700 transition-all font-medium"
        >
          <UserPlus className="w-4 h-4 mr-2" /> Add New User
        </button>
      </div>

      {error && <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 font-medium">{error}</div>}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-bold">
              <th className="py-4 px-6">User Details</th>
              <th className="py-4 px-6">System Role</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {isLoading ? <tr><td colSpan="3" className="py-8 text-center text-slate-500">Loading users...</td></tr> 
            : users.map((u) => (
                <tr key={u._id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg mr-3">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border ${getRoleBadge(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {currentUser._id !== u._id && (
                      <button onClick={() => openEditModal(u)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b flex justify-between items-center bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-800">{editingId ? 'Change User Role' : 'Create New User'}</h2>
              <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-slate-400 hover:text-slate-700" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {submitError && <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">{submitError}</div>}
              
              <div>
                <label className="block text-sm font-semibold mb-1">Full Name</label>
                <input type="text" required={!editingId} disabled={editingId} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-100 disabled:text-slate-500" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Email Address</label>
                <input type="email" required={!editingId} disabled={editingId} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-100 disabled:text-slate-500" />
              </div>

              {!editingId && (
                <div>
                  <label className="block text-sm font-semibold mb-1">Temporary Password</label>
                  <input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" minLength="6" />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold mb-1">Assign Role</label>
                <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700">
                  <option value="Developer">Developer</option>
                  <option value="Tester">Tester</option>
                  <option value="Manager">Project Manager</option>
                  <option value="Admin">Administrator</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-lg hover:bg-slate-50 font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700">
                  {editingId ? 'Update Role' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}