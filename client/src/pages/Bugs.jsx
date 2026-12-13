import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bug, AlertCircle, Activity, Edit, Filter, Link as LinkIcon, MessageSquare, Send, X, Plus, Search, Download, FileText, Trash2, Image as ImageIcon, LayoutGrid, List, History, Clock } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const KANBAN_COLUMNS = [
  { id: 'Open', title: 'Open', dot: 'bg-blue-500', bg: 'bg-blue-50/40', border: 'border-blue-200' },
  { id: 'In Progress', title: 'In Progress', dot: 'bg-amber-500', bg: 'bg-amber-50/40', border: 'border-amber-200' },
  { id: 'Fixed', title: 'Fixed', dot: 'bg-emerald-500', bg: 'bg-emerald-50/40', border: 'border-emerald-200' },
  { id: 'Retest', title: 'Retest', dot: 'bg-purple-500', bg: 'bg-purple-50/40', border: 'border-purple-200' },
  { id: 'Reopened', title: 'Reopened', dot: 'bg-rose-500', bg: 'bg-rose-50/40', border: 'border-rose-200' },
  { id: 'Closed', title: 'Closed', dot: 'bg-slate-500', bg: 'bg-slate-100/60', border: 'border-slate-300' }
];

export default function Bugs() {
  const [bugs, setBugs] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'kanban'
  const [selectedProjectId, setSelectedProjectId] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [submitError, setSubmitError] = useState('');
  const [editingId, setEditingId] = useState(null);
  
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'comments' | 'activity'
  const [comments, setComments] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  
  const location = useLocation();

  const initialFormState = {
    title: '', project: '', severity: 'Medium (Workaround Available)',
    priority: 'P3 - Standard Backlog', environmentDetails: '', assignedTo: '', 
    stepsToReproduce: '', status: 'Open', testCase: '', proofLink: '', proofImage: null
  };
  const [formData, setFormData] = useState(initialFormState);

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const canReportBug = currentUser.role === 'Admin' || currentUser.role === 'Tester' || currentUser.role === 'Manager';
  const canEditBug = ['Admin', 'Tester', 'Manager', 'Developer'].includes(currentUser.role);
  const canDeleteBug = ['Admin', 'Tester', 'Manager'].includes(currentUser.role);

  useEffect(() => { 
    fetchInitialData(); 
  }, []);

  useEffect(() => {
    const query = new URLSearchParams(location.search).get('search');
    if (query !== null) {
      setSearchQuery(query);
    }
  }, [location.search]);

  const fetchInitialData = async () => {
    try {
      setIsLoading(true);
      const [bugsRes, usersRes, projectsRes] = await Promise.all([
        axiosInstance.get('/bugs'),
        axiosInstance.get('/users').catch(() => ({ data: [] })),
        axiosInstance.get('/projects').catch(() => ({ data: [] }))
      ]);
      setBugs(bugsRes.data);
      setUsers(usersRes.data.filter(u => u.role === 'Developer' || u.role === 'Admin'));
      setProjects(projectsRes.data);
      
      if (location.state && location.state.failedTestCase && projectsRes.data.length > 0) {
        const tc = location.state.failedTestCase;
        const autoFillText = `**Pre-conditions:**\n${tc.preConditions || 'None'}\n\n**Test Steps:**\n${tc.steps}\n\n**Expected Result:**\n${tc.expectedResult}\n\n**Actual Result:**\n[Write what actually happened...]`;
        
        setFormData({
          ...initialFormState,
          title: `Defect: ${tc.title}`,
          project: tc.project?._id || tc.project || projectsRes.data[0]._id,
          severity: 'High (Major Feature Broken)',
          priority: 'P2 - High Priority',
          stepsToReproduce: autoFillText,
          testCase: tc._id,
          proofLink: tc.proofLink || ''
        });
        setEditingId(null);
        setActiveTab('details');
        setIsModalOpen(true);
        window.history.replaceState({}, document.title);
      }
    } catch (err) {
      toast.error('Failed to fetch data.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchComments = async (bugId) => {
    try {
      const res = await axiosInstance.get(`/comments/bug/${bugId}`);
      setComments(res.data);
    } catch (err) {
      console.error("Failed to load comments", err);
    }
  };

  const fetchActivityLogs = async (bugId) => {
    try {
      const res = await axiosInstance.get(`/bugs/${bugId}/logs`);
      setActivityLogs(res.data);
    } catch (err) {
      console.error("Failed to load activity logs", err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      setIsCommenting(true);
      const res = await axiosInstance.post('/comments', { bugId: editingId, text: newComment });
      const newMsg = { ...res.data, author: { _id: currentUser._id, name: currentUser.name } };
      setComments([...comments, newMsg]);
      setNewComment('');
    } catch (err) {
      toast.error("Failed to post comment");
    } finally {
      setIsCommenting(false);
    }
  };

  const handleUpdateComment = async (commentId) => {
    if (!editingCommentText.trim()) return;
    try {
      const res = await axiosInstance.put(`/comments/${commentId}`, { text: editingCommentText });
      setComments(comments.map(c => c._id === commentId ? res.data : c));
      setEditingCommentId(null);
      setEditingCommentText('');
      toast.success('Comment updated!');
    } catch (err) {
      toast.error('Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await axiosInstance.delete(`/comments/${commentId}`);
      setComments(comments.filter(c => c._id !== commentId));
      toast.success('Comment deleted!');
    } catch (err) {
      toast.error('Failed to delete comment');
    }
  };

  const openCreateModal = () => {
    setFormData({ ...initialFormState, project: projects.length > 0 ? projects[0]._id : '' });
    setEditingId(null);
    setComments([]);
    setActivityLogs([]);
    setEditingCommentId(null);
    setActiveTab('details');
    setIsModalOpen(true);
  };

  const openEditModal = (bug) => {
    setFormData({
      title: bug.title || '', project: bug.project?._id || bug.project || '',
      severity: bug.severity || 'Medium (Workaround Available)', priority: bug.priority || 'P3 - Standard Backlog',
      environmentDetails: bug.environmentDetails || '', assignedTo: bug.assignedTo?._id || '',
      stepsToReproduce: bug.stepsToReproduce || '', status: bug.status || 'Open',
      testCase: bug.testCase?._id || '', proofLink: bug.proofLink || '', proofImage: null
    });
    setEditingId(bug._id);
    setEditingCommentId(null);
    setActiveTab('details');
    fetchComments(bug._id);
    fetchActivityLogs(bug._id);
    setIsModalOpen(true);
  };

  const handleSubmitBug = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!formData.project) return setSubmitError('Please select a project.');
    
    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('project', formData.project);
      submitData.append('severity', formData.severity);
      submitData.append('priority', formData.priority);
      submitData.append('environmentDetails', formData.environmentDetails);
      submitData.append('stepsToReproduce', formData.stepsToReproduce);
      
      if (editingId) {
        submitData.append('status', formData.status);
      }
      if (formData.assignedTo) {
        submitData.append('assignedTo', formData.assignedTo);
      }
      if (formData.testCase && !editingId) {
        submitData.append('testCase', formData.testCase);
      }
      if (formData.proofImage) {
        submitData.append('proofImage', formData.proofImage);
      }

      if (editingId) {
        await axiosInstance.put(`/bugs/${editingId}`, submitData);
        toast.success('Bug updated successfully!');
      } else {
        await axiosInstance.post('/bugs', submitData);
        toast.success('Bug reported successfully!');
      }
      
      setIsModalOpen(false);
      setEditingId(null);
      fetchInitialData();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit bug report.');
      console.error("Bug Submit Error:", err);
    }
  };

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = destination.droppableId;
    const draggedBug = bugs.find(b => b._id === draggableId);
    if (!draggedBug || draggedBug.status === newStatus) return;

    const previousBugs = [...bugs];
    setBugs(bugs.map(b => b._id === draggableId ? { ...b, status: newStatus } : b));

    try {
      await axiosInstance.put(`/bugs/${draggableId}/status`, { status: newStatus });
      toast.success(`Moved to "${newStatus}"`);
    } catch (err) {
      setBugs(previousBugs);
      toast.error(err.response?.data?.message || 'Failed to update bug status.');
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Delete Bug?',
      text: "This action cannot be undone and will erase all associated comments & logs.",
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
          await axiosInstance.delete(`/bugs/${id}`);
          setBugs(bugs.filter(b => b._id !== id));
          toast.success('Bug deleted successfully!');
        } catch (err) {
          toast.error('Failed to delete bug.');
        }
      }
    });
  };

  const filteredBugs = bugs.filter(bug => {
    const matchProject = selectedProjectId === 'all' || (bug.project?._id || bug.project) === selectedProjectId;
    const matchStatus = statusFilter === 'all' || bug.status === statusFilter;
    const matchSearch = bug.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchProject && matchStatus && matchSearch;
  });

  const exportPDF = () => {
    try {
      const doc = new jsPDF();
      doc.text('Bug Tracker - Defect Report', 14, 15);
      doc.setFontSize(10);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 22);
      
      const tableColumn = ["Bug Title", "Project", "Severity", "Priority", "Status", "Assignee"];
      const tableRows = [];

      filteredBugs.forEach(bug => {
        tableRows.push([
          bug.title,
          bug.project?.name || 'Unknown',
          bug.severity.split(' ')[0],
          bug.priority?.split(' ')[0] || 'P3',
          bug.status,
          bug.assignedTo?.name || 'Unassigned'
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
      
      doc.save('Bug_Report.pdf');
      toast.success('PDF exported successfully!');
    } catch (err) {
      toast.error("Failed to generate PDF.");
    }
  };

  const exportCSV = () => {
    const headers = ['Bug Title', 'Project', 'Severity', 'Priority', 'Status', 'Assignee'];
    const rows = filteredBugs.map(bug => [
      `"${bug.title.replace(/"/g, '""')}"`,
      `"${bug.project?.name || 'Unknown'}"`,
      `"${bug.severity.split(' ')[0]}"`,
      `"${bug.priority?.split(' ')[0] || 'P3'}"`,
      `"${bug.status}"`,
      `"${bug.assignedTo?.name || 'Unassigned'}"`
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Bug_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
  };

  const getSeverityBadge = (severity) => severity?.includes('Critical') ? 'bg-red-50 text-red-600 border-red-100' : severity?.includes('High') ? 'bg-orange-50 text-orange-600 border-orange-100' : severity?.includes('Medium') ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-slate-50 text-slate-600 border-slate-200';
  const getStatusBadge = (status) => status === 'Open' ? 'bg-blue-50 text-blue-600 border-blue-100' : status === 'In Progress' ? 'bg-amber-50 text-amber-600 border-amber-100' : status === 'Fixed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : status === 'Retest' ? 'bg-purple-50 text-purple-600 border-purple-100' : status === 'Reopened' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-slate-50 text-slate-600 border-slate-200';

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Defect Tracking</h1>
          <p className="text-sm text-slate-500 mt-1">Manage, drag & drop on Kanban board, and audit software bugs.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center px-3 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
            >
              <List className="w-4 h-4 mr-1.5" /> List
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center px-3 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'kanban' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
            >
              <LayoutGrid className="w-4 h-4 mr-1.5" /> Kanban Board
            </button>
          </div>

          {canReportBug && (
            <button onClick={openCreateModal} className="flex items-center justify-center bg-indigo-600 text-white px-5 py-2.5 rounded-lg shadow-sm hover:bg-indigo-700 transition-all font-medium whitespace-nowrap">
              <Plus className="w-4 h-4 mr-2" /> Report Bug
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4 justify-between">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" placeholder="Search bugs by title..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            <Filter className="w-4 h-4 text-slate-400 mr-2" />
            <select value={selectedProjectId} onChange={(e) => setSelectedProjectId(e.target.value)} className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none cursor-pointer">
              <option value="all">All Projects</option>
              {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          {viewMode === 'list' && (
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <Activity className="w-4 h-4 text-slate-400 mr-2" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none cursor-pointer">
                <option value="all">All Status</option>
                <option value="Open">Open</option><option value="In Progress">In Progress</option>
                <option value="Fixed">Fixed</option><option value="Retest">Retest</option>
                <option value="Reopened">Reopened</option><option value="Closed">Closed</option>
              </select>
            </div>
          )}
          <div className="flex gap-2 border-l border-slate-200 pl-3 ml-1">
            <button onClick={exportPDF} title="Export as PDF" className="flex items-center justify-center bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 px-3 py-2 rounded-lg transition-colors text-sm font-semibold"><FileText className="w-4 h-4 mr-1.5" /> PDF</button>
            <button onClick={exportCSV} title="Export as CSV/Excel" className="flex items-center justify-center bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100 px-3 py-2 rounded-lg transition-colors text-sm font-semibold"><Download className="w-4 h-4 mr-1.5" /> CSV</button>
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-bold">
                <th className="py-4 px-6">Bug Details</th><th className="py-4 px-6">Severity</th><th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Assignee</th><th className="py-4 px-6 text-right">Actions</th>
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
                    <td className="py-4 px-6"><div className="h-6 bg-slate-200 rounded-full w-20"></div></td>
                    <td className="py-4 px-6"><div className="h-6 bg-slate-200 rounded-full w-24"></div></td>
                    <td className="py-4 px-6 flex items-center">
                      <div className="w-6 h-6 rounded-full bg-slate-200 mr-2"></div>
                      <div className="h-4 bg-slate-200 rounded w-24"></div>
                    </td>
                    <td className="py-4 px-6 text-right"><div className="h-8 bg-slate-200 rounded w-16 ml-auto"></div></td>
                  </tr>
                ))
              ) : filteredBugs.length === 0 ? (
                <tr><td colSpan="5" className="py-8 text-center text-slate-500">No bugs match your search/filter criteria.</td></tr> 
              ) : filteredBugs.map((bug) => (
                  <tr key={bug._id} className="border-b border-slate-100 hover:bg-slate-50 group">
                    <td className="py-4 px-6">
                      <p className="font-semibold text-slate-800 flex items-center">
                        {bug.title}
                        {bug.testCase && <LinkIcon className="w-3 h-3 ml-2 text-indigo-500" title="Linked to Test Case" />}
                        {bug.proofLink && (
                          <a href={bug.proofLink} target="_blank" rel="noreferrer" className="ml-2 hover:opacity-80">
                            <ImageIcon className="w-3.5 h-3.5 text-emerald-500" title="View Uploaded Proof" />
                          </a>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{bug.project?.name || 'Unknown Project'} • {bug.priority}</p>
                    </td>
                    <td className="py-4 px-6"><span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${getSeverityBadge(bug.severity)}`}><AlertCircle className="w-3 h-3 mr-1" /> {bug.severity?.split(' ')[0]}</span></td>
                    <td className="py-4 px-6"><span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(bug.status)}`}><Activity className="w-3 h-3 mr-1" /> {bug.status || 'Open'}</span></td>
                    <td className="py-4 px-6">{bug.assignedTo ? <div className="flex items-center"><div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold mr-2">{bug.assignedTo.name.charAt(0)}</div>{bug.assignedTo.name}</div> : <span className="text-slate-400 italic">Unassigned</span>}</td>
                    <td className="py-4 px-6 text-right flex justify-end space-x-2">
                      {canEditBug && <button onClick={() => openEditModal(bug)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg" title="Edit / View Audit Log"><Edit className="w-4 h-4" /></button>}
                      {canDeleteBug && <button onClick={() => handleDelete(bug._id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg" title="Delete Bug"><Trash2 className="w-4 h-4" /></button>}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4 items-start">
            {KANBAN_COLUMNS.map((col) => {
              const columnBugs = filteredBugs.filter(b => (b.status || 'Open') === col.id);
              return (
                <div key={col.id} className={`w-72 flex-shrink-0 rounded-xl border ${col.border} ${col.bg} p-3 flex flex-col max-h-[75vh]`}>
                  <div className="flex items-center justify-between px-2 py-1.5 mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`}></span>
                      <h3 className="font-bold text-slate-800 text-sm">{col.title}</h3>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 bg-white text-slate-600 rounded-full border border-slate-200 shadow-sm">
                      {columnBugs.length}
                    </span>
                  </div>

                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 overflow-y-auto space-y-3 min-h-[150px] p-1 rounded-lg transition-colors ${snapshot.isDraggingOver ? 'bg-indigo-50/70' : ''}`}
                      >
                        {columnBugs.map((bug, index) => (
                          <Draggable key={bug._id} draggableId={bug._id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                onClick={() => openEditModal(bug)}
                                className={`bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing ${snapshot.isDragging ? 'rotate-2 shadow-xl ring-2 ring-indigo-500' : ''}`}
                              >
                                <div className="flex justify-between items-start gap-2 mb-2">
                                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold border ${getSeverityBadge(bug.severity)}`}>
                                    {bug.severity?.split(' ')[0]}
                                  </span>
                                  <span className="text-[11px] font-semibold text-slate-400">
                                    {bug.priority?.split(' ')[0] || 'P3'}
                                  </span>
                                </div>

                                <h4 className="font-bold text-slate-800 text-sm mb-1 line-clamp-2">{bug.title}</h4>
                                <p className="text-xs text-slate-400 mb-3">{bug.project?.name || 'Unknown Project'}</p>

                                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                  <div className="flex items-center gap-2">
                                    {bug.proofLink && <ImageIcon className="w-3.5 h-3.5 text-emerald-500" title="Proof Attached" />}
                                    {bug.testCase && <LinkIcon className="w-3.5 h-3.5 text-indigo-500" title="Linked to Test Case" />}
                                  </div>
                                  {bug.assignedTo ? (
                                    <div className="flex items-center text-xs text-slate-600 font-medium" title={`Assigned to ${bug.assignedTo.name}`}>
                                      <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                                        {bug.assignedTo.name.charAt(0)}
                                      </div>
                                    </div>
                                  ) : (
                                    <span className="text-[11px] text-slate-400 italic">Unassigned</span>
                                  )}
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden mt-10">
            <div className="px-8 py-5 border-b flex justify-between items-center bg-slate-50/50 rounded-t-2xl">
              <h2 className="text-xl font-bold text-slate-800">{editingId ? 'Bug Tracking & Collaboration' : 'Report New Bug'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-md hover:bg-slate-200 transition-colors focus:outline-none">
                <X className="w-5 h-5 text-slate-500 hover:text-slate-800" />
              </button>
            </div>

            {editingId && (
              <div className="flex border-b px-8 pt-4 space-x-6 bg-white">
                <button onClick={() => setActiveTab('details')} className={`pb-3 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'details' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Bug Details</button>
                <button onClick={() => setActiveTab('comments')} className={`pb-3 font-semibold text-sm transition-colors border-b-2 flex items-center ${activeTab === 'comments' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}><MessageSquare className="w-4 h-4 mr-2" /> Discussion ({comments.length})</button>
                <button onClick={() => setActiveTab('activity')} className={`pb-3 font-semibold text-sm transition-colors border-b-2 flex items-center ${activeTab === 'activity' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}><History className="w-4 h-4 mr-2" /> Activity Log ({activityLogs.length})</button>
              </div>
            )}

            {activeTab === 'details' && (
              <form onSubmit={handleSubmitBug} className="flex flex-col flex-1 overflow-hidden">
                <div className="p-8 overflow-y-auto space-y-6 flex-1">
                  {submitError && <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">{submitError}</div>}
                  {formData.testCase && !editingId && (
                    <div className="p-3 bg-indigo-50 text-indigo-700 text-sm font-medium border border-indigo-100 rounded-lg flex items-center">
                      <LinkIcon className="w-4 h-4 mr-2" /> Automatically linked to a failed test case.
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2"><label className="block text-sm font-semibold mb-1">Title</label><input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                    
                    <div><label className="block text-sm font-semibold mb-1">Project</label>
                      <select required value={formData.project} onChange={e => setFormData({...formData, project: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                        <option value="" disabled>Select project</option>
                        {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                      </select>
                    </div>
                    
                    <div><label className="block text-sm font-semibold mb-1">Assign To</label>
                      <select value={formData.assignedTo} onChange={e => setFormData({...formData, assignedTo: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                        <option value="">Unassigned</option>
                        {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
                      </select>
                    </div>
                    
                    <div><label className="block text-sm font-semibold mb-1">Severity</label>
                      <select value={formData.severity} onChange={e => setFormData({...formData, severity: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                        <option value="Critical (System Crash/Data Loss)">Critical</option><option value="High (Major Feature Broken)">High</option>
                        <option value="Medium (Workaround Available)">Medium</option><option value="Low (Cosmetic/Minor)">Low</option>
                      </select>
                    </div>

                    <div><label className="block text-sm font-semibold mb-1">Priority</label>
                      <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                        <option value="P1 - Immediate Fix">P1 - Immediate Fix</option>
                        <option value="P2 - High Priority">P2 - High Priority</option>
                        <option value="P3 - Standard Backlog">P3 - Standard Backlog</option>
                        <option value="P4 - Low / Future">P4 - Low / Future</option>
                      </select>
                    </div>
                    
                    <div className={editingId ? '' : 'md:col-span-2'}><label className="block text-sm font-semibold mb-1">Environment</label><input type="text" required value={formData.environmentDetails} onChange={e => setFormData({...formData, environmentDetails: e.target.value})} className="w-full border rounded-lg p-3 text-sm placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. Windows 11, Chrome 120"/></div>

                    {editingId && (
                      <div>
                        <label className="block text-sm font-semibold mb-1">Status</label>
                        <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full border rounded-lg p-3 text-sm font-bold text-slate-700 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none">
                          <option value="Open">Open</option><option value="In Progress">In Progress</option>
                          <option value="Fixed">Fixed</option><option value="Retest">Retest</option>
                          <option value="Reopened">Reopened</option><option value="Closed">Closed</option>
                        </select>
                      </div>
                    )}
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold mb-1">Proof (Upload Image/Screenshot)</label>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={e => setFormData({...formData, proofImage: e.target.files[0]})} 
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                      />
                      {formData.proofLink && !formData.proofImage && (
                        <a href={formData.proofLink} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-600 font-semibold mt-2 hover:underline inline-block">
                          View currently attached proof &rarr;
                        </a>
                      )}
                      {formData.proofImage && (
                        <span className="text-xs text-emerald-600 font-semibold mt-2 inline-block">Selected: {formData.proofImage.name}</span>
                      )}
                    </div>
                  </div>
                  <div><label className="block text-sm font-semibold mb-1">Steps to Reproduce / Actual Result</label><textarea required rows="5" value={formData.stepsToReproduce} onChange={e => setFormData({...formData, stepsToReproduce: e.target.value})} className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"></textarea></div>
                </div>
                <div className="px-8 py-5 border-t flex justify-end gap-3 bg-white rounded-b-2xl">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors">Cancel</button>
                  <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-sm">Save Bug Details</button>
                </div>
              </form>
            )}

            {activeTab === 'comments' && (
              <div className="flex flex-col flex-1 overflow-hidden bg-slate-50/50 rounded-b-2xl">
                <div className="flex-1 p-8 overflow-y-auto space-y-4">
                  {comments.length === 0 ? (
                    <div className="text-center text-slate-400 py-10">No comments yet. Start the discussion! Use @name to mention teammates.</div>
                  ) : (
                    comments.map(comment => {
                      const isMe = (comment.author?._id || comment.author) === currentUser._id;
                      const canModify = isMe || currentUser.role === 'Admin';
                      return (
                        <div key={comment._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[75%] rounded-xl p-4 shadow-sm ${isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'}`}>
                            <div className="flex justify-between items-center gap-4 mb-1">
                              <span className={`text-xs font-bold ${isMe ? 'text-indigo-200' : 'text-slate-500'}`}>
                                {comment.author?.name || 'Unknown User'}
                              </span>
                              {canModify && editingCommentId !== comment._id && (
                                <div className="flex items-center gap-1.5 opacity-80 hover:opacity-100">
                                  <button
                                    type="button"
                                    onClick={() => { setEditingCommentId(comment._id); setEditingCommentText(comment.text); }}
                                    className={`text-[11px] underline ${isMe ? 'text-indigo-100' : 'text-indigo-600'}`}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteComment(comment._id)}
                                    className={`text-[11px] underline ${isMe ? 'text-rose-200' : 'text-rose-600'}`}
                                  >
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>

                            {editingCommentId === comment._id ? (
                              <div className="mt-2 space-y-2">
                                <input
                                  type="text"
                                  value={editingCommentText}
                                  onChange={(e) => setEditingCommentText(e.target.value)}
                                  className="w-full px-3 py-1.5 rounded text-slate-800 text-sm border focus:outline-none"
                                />
                                <div className="flex gap-2 justify-end">
                                  <button type="button" onClick={() => setEditingCommentId(null)} className="text-xs px-2 py-1 rounded bg-slate-200 text-slate-700">Cancel</button>
                                  <button type="button" onClick={() => handleUpdateComment(comment._id)} className="text-xs px-2 py-1 rounded bg-emerald-500 text-white font-semibold">Save</button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm whitespace-pre-wrap leading-relaxed">{comment.text}</p>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                <form onSubmit={handleAddComment} className="p-4 bg-white border-t border-slate-200 flex items-center gap-3">
                  <input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Type your comment (use @name to mention)..." className="flex-1 border border-slate-300 rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                  <button type="submit" disabled={isCommenting || !newComment.trim()} className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-colors disabled:opacity-50 flex-shrink-0"><Send className="w-5 h-5" /></button>
                </form>
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="flex-1 p-8 overflow-y-auto bg-slate-50/50 rounded-b-2xl">
                {activityLogs.length === 0 ? (
                  <div className="text-center text-slate-400 py-10">No activity recorded for this bug yet.</div>
                ) : (
                  <div className="relative border-l-2 border-indigo-200 ml-4 space-y-6">
                    {activityLogs.map((log) => (
                      <div key={log._id} className="relative pl-6">
                        <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-indigo-600 border-4 border-white shadow"></span>
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-slate-800 text-sm">
                              {log.action} <span className="font-normal text-slate-500">by</span> {log.user?.name || 'User'}
                              {log.user?.role && <span className="ml-2 text-[11px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-semibold">{log.user.role}</span>}
                            </span>
                            <span className="flex items-center text-xs text-slate-400">
                              <Clock className="w-3 h-3 mr-1" />
                              {new Date(log.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">{log.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}