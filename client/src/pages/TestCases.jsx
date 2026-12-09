import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Play, CheckCircle, XCircle, Clock, X, Plus, Edit, Filter, AlertTriangle, Trash2, Link as LinkIcon, Image as ImageIcon, Upload, Download, BarChart2 } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function TestCases() {
  const [testCases, setTestCases] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('all');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [isLoading, setIsLoading] = useState(true);
  const [submitError, setSubmitError] = useState('');
  
  const [editingId, setEditingId] = useState(null);
  const [showBugPrompt, setShowBugPrompt] = useState(null);
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const initialFormState = {
    title: '', project: '', module: 'Authentication', preConditions: '', steps: '', expectedResult: '', status: 'Draft', proofLink: ''
  };
  const [formData, setFormData] = useState(initialFormState);

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  // Updated based on PDF Module 4: Only Admin and Tester can Manage Test Cases (Create, Edit, Delete, Import)
  const canManageTestCase = currentUser.role === 'Admin' || currentUser.role === 'Tester';

  useEffect(() => { fetchInitialData(); }, []);

  const fetchInitialData = async () => {
    try {
      setIsLoading(true);
      const [tcRes, projRes] = await Promise.all([
        axiosInstance.get('/testcases'),
        axiosInstance.get('/projects').catch(() => ({ data: [] }))
      ]);
      setTestCases(tcRes.data);
      setProjects(projRes.data);
    } catch (err) {
      toast.error('Failed to fetch test cases.');
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setFormData({ ...initialFormState, project: projects.length > 0 ? projects[0]._id : '' });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (tc) => {
    setFormData({
      title: tc.title || '', project: tc.project?._id || tc.project || '',
      module: tc.module || 'Authentication', preConditions: tc.preConditions || '',
      steps: tc.steps || '', expectedResult: tc.expectedResult || '', status: tc.status || 'Draft',
      proofLink: tc.proofLink || ''
    });
    setEditingId(tc._id);
    setIsModalOpen(true);
  };

  const handleSubmitTestCase = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!formData.project) return setSubmitError('Please select a project.');
    
    try {
      const payload = { ...formData };
      let savedTestCase;

      if (editingId) {
        const response = await axiosInstance.put(`/testcases/${editingId}`, payload);
        savedTestCase = response.data;
        toast.success('Test case updated successfully!');
      } else {
        const response = await axiosInstance.post('/testcases', payload);
        savedTestCase = response.data;
        toast.success('Test case created successfully!');
      }

      setIsModalOpen(false);
      setEditingId(null);
      
      if (payload.status === 'Failed') {
        setShowBugPrompt(savedTestCase);
      } else {
        fetchInitialData();
      }

    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit test case.');
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Delete Test Case?',
      text: "This action cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Yes, delete it!',
      customClass: {
        popup: 'rounded-2xl shadow-xl border border-slate-100',
        title: 'text-xl font-bold text-slate-800',
        htmlContainer: 'text-sm text-slate-500'
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axiosInstance.delete(`/testcases/${id}`);
          toast.success('Test case deleted successfully!');
          setTestCases(testCases.filter(tc => tc._id !== id));
        } catch (err) {
          toast.error('Failed to delete test case.');
        }
      }
    });
  };

  const handleCreateBugFromTest = () => {
    navigate('/bugs', { state: { failedTestCase: showBugPrompt } });
  };

  const filteredTCs = selectedProjectId === 'all' 
    ? testCases 
    : testCases.filter(tc => (tc.project?._id || tc.project) === selectedProjectId);

  // --- Export PDF ---
  const exportPDF = () => {
    try {
      const doc = new jsPDF();
      doc.text('Test Cases Report', 14, 15);
      doc.setFontSize(10);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 22);
      
      const tableColumn = ["Title", "Project", "Module", "Status", "Author"];
      const tableRows = [];

      filteredTCs.forEach(tc => {
        tableRows.push([
          tc.title,
          tc.project?.name || 'Unknown',
          tc.module || 'General',
          tc.status,
          tc.author?.name || 'System'
        ]);
      });

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 28,
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [79, 70, 229] }
      });
      
      doc.save('Test_Cases_Report.pdf');
      toast.success('PDF exported successfully!');
    } catch (err) {
      toast.error("Failed to generate PDF.");
    }
  };

  // --- Export CSV ---
  const exportCSV = () => {
    const headers = ['Title', 'Project', 'Module', 'Status', 'Author'];
    const rows = filteredTCs.map(tc => [
      `"${tc.title.replace(/"/g, '""')}"`,
      `"${tc.project?.name || 'Unknown'}"`,
      `"${tc.module || 'General'}"`,
      `"${tc.status}"`,
      `"${tc.author?.name || 'System'}"`
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Test_Cases.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
  };

  // --- Import CSV ---
  const handleImportCSV = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const importData = new FormData();
    importData.append('csvFile', file);
    importData.append('projectId', selectedProjectId !== 'all' ? selectedProjectId : (projects[0]?._id || ''));

    try {
      setIsLoading(true);
      await axiosInstance.post('/testcases/import', importData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Test cases imported successfully!');
      fetchInitialData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to import CSV.');
    } finally {
      setIsLoading(false);
      e.target.value = null; 
    }
  };

  // --- Execution Progress % Calculation ---
  const totalTCs = filteredTCs.length;
  const executedTCs = filteredTCs.filter(tc => ['Passed', 'Failed', 'Blocked'].includes(tc.status)).length;
  const passedTCs = filteredTCs.filter(tc => tc.status === 'Passed').length;
  const failedTCs = filteredTCs.filter(tc => tc.status === 'Failed').length;
  const progressPercent = totalTCs === 0 ? 0 : Math.round((executedTCs / totalTCs) * 100);

  const getStatusBadge = (status) => status === 'Passed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : status === 'Failed' ? 'bg-red-50 text-red-600 border-red-100' : status === 'Blocked' ? 'bg-orange-50 text-orange-600 border-orange-100' : status === 'Pending' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-slate-50 text-slate-600 border-slate-200';
  const getStatusIcon = (status) => status === 'Passed' ? <CheckCircle className="w-3 h-3 mr-1" /> : status === 'Failed' ? <XCircle className="w-3 h-3 mr-1" /> : status === 'Pending' ? <Play className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />;

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Test Cases</h1>
          <p className="text-sm text-slate-500 mt-1">Design, import/export, and execute testing scenarios.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-wrap">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 mr-2" />
            <select value={selectedProjectId} onChange={(e) => setSelectedProjectId(e.target.value)} className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none w-full cursor-pointer">
              <option value="all">All Projects</option>
              {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>

          <div className="flex gap-2 border-l border-slate-200 pl-3 ml-1">
            <button onClick={exportPDF} title="Export as PDF" className="flex items-center justify-center bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 px-3 py-2 rounded-lg transition-colors text-sm font-semibold">
              <FileText className="w-4 h-4 mr-1.5" /> PDF
            </button>
            <button onClick={exportCSV} title="Export as CSV" className="flex items-center justify-center bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100 px-3 py-2 rounded-lg transition-colors text-sm font-semibold">
              <Download className="w-4 h-4 mr-1.5" /> CSV
            </button>
            {canManageTestCase && (
              <>
                <button onClick={() => fileInputRef.current.click()} title="Import CSV" className="flex items-center justify-center bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 px-3 py-2 rounded-lg transition-colors text-sm font-semibold">
                  <Upload className="w-4 h-4 mr-1.5" /> Import
                </button>
                <input type="file" accept=".csv" ref={fileInputRef} onChange={handleImportCSV} className="hidden" />
              </>
            )}
          </div>

          {canManageTestCase && (
            <button onClick={openCreateModal} className="w-full sm:w-auto flex items-center justify-center bg-indigo-600 text-white px-5 py-2.5 rounded-lg shadow-sm hover:bg-indigo-700 transition-all font-medium whitespace-nowrap">
              <Plus className="w-4 h-4 mr-2" /> Create Test
            </button>
          )}
        </div>
      </div>

      {selectedProjectId !== 'all' && totalTCs > 0 && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-6">
          <div className="flex items-center gap-4 min-w-[200px]">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <BarChart2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Execution Progress</p>
              <h3 className="text-2xl font-bold text-slate-800">{progressPercent}%</h3>
            </div>
          </div>
          
          <div className="flex-1 w-full">
            <div className="flex justify-between text-xs font-semibold text-slate-500 mb-2">
              <span>{executedTCs} Executed</span>
              <span>{totalTCs} Total Tests</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
              <div style={{ width: `${totalTCs ? (passedTCs/totalTCs)*100 : 0}%` }} className="h-full bg-emerald-500 transition-all duration-500"></div>
              <div style={{ width: `${totalTCs ? (failedTCs/totalTCs)*100 : 0}%` }} className="h-full bg-red-500 transition-all duration-500"></div>
              <div style={{ width: `${totalTCs ? ((executedTCs - passedTCs - failedTCs)/totalTCs)*100 : 0}%` }} className="h-full bg-orange-400 transition-all duration-500"></div>
            </div>
            <div className="flex gap-4 mt-2 text-xs font-medium">
              <span className="flex items-center text-emerald-600"><div className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5"></div> Passed ({passedTCs})</span>
              <span className="flex items-center text-red-600"><div className="w-2 h-2 rounded-full bg-red-500 mr-1.5"></div> Failed ({failedTCs})</span>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-bold">
              <th className="py-4 px-6">Test Case Details</th><th className="py-4 px-6">Module</th>
              <th className="py-4 px-6">Status</th><th className="py-4 px-6">Author</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="border-b border-slate-100 animate-pulse">
                  <td className="py-4 px-6">
                    <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                  </td>
                  <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
                  <td className="py-4 px-6"><div className="h-6 bg-slate-200 rounded-full w-24"></div></td>
                  <td className="py-4 px-6 flex items-center">
                    <div className="w-6 h-6 rounded-full bg-slate-200 mr-2"></div>
                    <div className="h-4 bg-slate-200 rounded w-24"></div>
                  </td>
                  <td className="py-4 px-6 text-right"><div className="h-8 bg-slate-200 rounded w-16 ml-auto"></div></td>
                </tr>
              ))
            ) : filteredTCs.length === 0 ? (
              <tr><td colSpan="5" className="py-8 text-center text-slate-500">No test cases found.</td></tr> 
            ) : filteredTCs.map((tc) => (
                <tr key={tc._id} className="border-b border-slate-100 hover:bg-slate-50 group">
                  <td className="py-4 px-6">
                    <p className="font-semibold text-slate-800 flex items-center">
                      {tc.title}
                      {tc.proofLink && <ImageIcon className="w-3 h-3 ml-2 text-emerald-500" title="Proof Attached" />}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">Project: {tc.project?.name || 'Unknown'}</p>
                  </td>
                  <td className="py-4 px-6">{tc.module || 'General'}</td>
                  <td className="py-4 px-6"><span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(tc.status)}`}>{getStatusIcon(tc.status)} {tc.status}</span></td>
                  <td className="py-4 px-6">{tc.author ? <div className="flex items-center"><div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs mr-2">{tc.author.name.charAt(0)}</div>{tc.author.name}</div> : 'System'}</td>
                  <td className="py-4 px-6 text-right flex justify-end space-x-2">
                    {canManageTestCase && <button onClick={() => openEditModal(tc)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit className="w-4 h-4" /></button>}
                    {canManageTestCase && <button onClick={() => handleDelete(tc._id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
          <form onSubmit={handleSubmitTestCase} className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] mt-10">
            
            <div className="px-8 py-5 border-b flex justify-between items-center bg-slate-50/50 rounded-t-2xl">
              <h2 className="text-xl font-bold text-slate-800">{editingId ? 'Execute / Edit Test' : 'Create Test'}</h2>
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md hover:bg-slate-200 transition-colors focus:outline-none"
              >
                <X className="w-5 h-5 text-slate-500 hover:text-slate-800" />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto space-y-6">
              {submitError && <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">{submitError}</div>}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold mb-1">Title</label>
                  <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-1">Project</label>
                  <select required value={formData.project} onChange={e => setFormData({...formData, project: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="" disabled>Select project</option>
                    {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-1">Module</label>
                  <select value={formData.module} onChange={e => setFormData({...formData, module: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="Authentication">Authentication</option>
                    <option value="User Profile">User Profile</option>
                    <option value="Checkout">Checkout</option>
                    <option value="Dashboard">Dashboard</option>
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold mb-1">Execution Proof (Image/Video URL)</label>
                  <div className="relative">
                    <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                      type="url" value={formData.proofLink} onChange={e => setFormData({...formData, proofLink: e.target.value})} 
                      className="w-full border rounded-lg pl-9 pr-3 py-3 text-sm placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none" 
                      placeholder="https://drive.google.com/..." 
                    />
                  </div>
                  {formData.proofLink && <a href={formData.proofLink} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 mt-1 hover:underline inline-block">View attached proof &rarr;</a>}
                </div>

                {editingId && (
                  <div className="md:col-span-2 p-4 bg-slate-50 border rounded-lg">
                    <label className="block text-sm font-bold text-slate-800 mb-2">Execution Status (Update to run test)</label>
                    <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full border rounded-lg p-3 text-sm font-semibold text-slate-700 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                      <option value="Draft">Draft (Not Ready)</option>
                      <option value="Pending">Pending (Ready to Test)</option>
                      <option value="Passed">Passed ✅</option>
                      <option value="Failed">Failed ❌</option>
                      <option value="Blocked">Blocked 🚫</option>
                    </select>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Pre-conditions</label>
                <textarea rows="2" value={formData.preConditions} onChange={e => setFormData({...formData, preConditions: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"></textarea>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Steps</label>
                <textarea required rows="3" value={formData.steps} onChange={e => setFormData({...formData, steps: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"></textarea>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Expected Result</label>
                <textarea required rows="2" value={formData.expectedResult} onChange={e => setFormData({...formData, expectedResult: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"></textarea>
              </div>
            </div>
            
            <div className="px-8 py-5 border-t flex justify-end gap-3 bg-white rounded-b-2xl">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-sm">
                Save Test Case
              </button>
            </div>
          </form>
        </div>
      )}

      {showBugPrompt && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center z-[80] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-center animate-in zoom-in-95">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Test Case Failed!</h3>
            <p className="text-slate-500 mb-6 text-sm">
              You marked "{showBugPrompt.title}" as Failed. Would you like to automatically generate a Bug Report with these test details and proof?
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={handleCreateBugFromTest} className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors">Yes, Report Bug Now</button>
              <button onClick={() => { setShowBugPrompt(null); fetchInitialData(); }} className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors">No, maybe later</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}