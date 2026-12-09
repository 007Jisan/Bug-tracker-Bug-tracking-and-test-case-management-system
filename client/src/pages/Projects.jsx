import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Trash2, FolderPlus, ArrowRight, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import axiosInstance from '../api/axiosInstance';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form States
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [editingProjectId, setEditingProjectId] = useState(null);

  // Get current user to check permissions (Updated based on PDF Module 3)
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const canCreateOrEditProject = user.role === 'Admin' || user.role === 'Manager'; // Admin & Manager can create/edit
  const canDeleteProject = user.role === 'Admin'; // ONLY Admin can delete

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get('/projects');
      setProjects(response.data);
    } catch (err) {
      toast.error('Failed to fetch projects. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingProjectId(null);
    setFormData({ name: '', description: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (project) => {
    setEditingProjectId(project._id);
    setFormData({ name: project.name, description: project.description });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProjectId) {
        await axiosInstance.put(`/projects/${editingProjectId}`, formData);
        toast.success('Project updated successfully!');
      } else {
        await axiosInstance.post('/projects', formData);
        toast.success('Project created successfully!');
      }
      setIsModalOpen(false);
      fetchProjects(); 
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save project.');
    }
  };

  // SweetAlert2 Delete Confirmation
  const handleDelete = (id) => {
    Swal.fire({
      title: 'Delete Project?',
      text: "All bugs and test cases under this project might be affected. This cannot be undone!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48', // rose-600
      cancelButtonColor: '#94a3b8',  // slate-400
      confirmButtonText: 'Yes, delete it!',
      customClass: {
        popup: 'rounded-2xl shadow-xl border border-slate-100',
        title: 'text-xl font-bold text-slate-800',
        htmlContainer: 'text-sm text-slate-500'
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axiosInstance.delete(`/projects/${id}`);
          setProjects(projects.filter(p => p._id !== id));
          toast.success('Project deleted successfully!');
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to delete project.');
        }
      }
    });
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Projects</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and track all your team's workspaces.</p>
        </div>
        
        {/* Only Admin and Manager can see the Create Button */}
        {canCreateOrEditProject && (
          <button onClick={handleOpenCreate} className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg shadow-sm hover:bg-indigo-700 hover:shadow transition-all font-semibold flex items-center">
            <FolderPlus className="w-4 h-4 mr-2" /> Create Project
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-pulse h-48 flex flex-col justify-between">
              <div>
                <div className="h-5 bg-slate-200 rounded w-3/4 mb-3"></div>
                <div className="h-4 bg-slate-100 rounded w-1/2 mb-4"></div>
                <div className="h-3 bg-slate-100 rounded w-full mb-2"></div>
                <div className="h-3 bg-slate-100 rounded w-5/6"></div>
              </div>
              <div className="h-4 bg-slate-200 rounded w-1/3 mt-4"></div>
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-slate-500 py-12 bg-white text-center rounded-xl shadow-sm border border-slate-200">
          <FolderPlus className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <h3 className="text-lg font-semibold text-slate-700">No projects found</h3>
          <p className="text-sm mt-1">Get started by creating a new project workspace.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div key={project._id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-indigo-200 transition-all group flex flex-col">
              
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-lg font-bold text-slate-800 truncate pr-4" title={project.name}>{project.name}</h2>
                
                {/* Conditionally render action buttons based on exact PDF permissions */}
                {(canCreateOrEditProject || canDeleteProject) && (
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {canCreateOrEditProject && (
                      <button onClick={() => handleOpenEdit(project)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="Edit Project"><Edit2 className="w-4 h-4" /></button>
                    )}
                    {canDeleteProject && (
                      <button onClick={() => handleDelete(project._id)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors" title="Delete Project"><Trash2 className="w-4 h-4" /></button>
                    )}
                  </div>
                )}
              </div>
              
              <div className="mt-2 text-sm text-slate-600 space-y-2 flex-1">
                <p className="flex items-center"><span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span><span className="font-medium text-slate-700 mr-1">Status:</span> {project.status || 'Active'}</p>
                <p className="truncate text-slate-500"><strong className="text-slate-700">Manager:</strong> {project.manager?.name || 'Unassigned'}</p>
                <p className="line-clamp-2 text-slate-500 mt-3" title={project.description}>{project.description}</p>
              </div>
              
              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link to={`/projects/${project._id}`} className="text-indigo-600 hover:text-indigo-700 text-sm font-bold flex items-center w-max group-hover:translate-x-1 transition-transform">
                  View Workspace <ArrowRight className="w-4 h-4 ml-1.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">{editingProjectId ? 'Edit Project' : 'Create New Project'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1 rounded-md transition-colors"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Project Name</label>
                <input type="text" required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-colors" placeholder="e.g., Core API Upgrade" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                <textarea required rows="4" className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none resize-none transition-colors" placeholder="Briefly describe the project goals..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}></textarea>
              </div>
              <div className="pt-2 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2.5 text-sm font-bold text-white bg-indigo-600 rounded-lg shadow-sm hover:bg-indigo-700 transition-colors">{editingProjectId ? 'Update Project' : 'Save Project'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}