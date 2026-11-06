import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Bug as BugIcon, FileText, AlertCircle, Activity, CheckCircle, XCircle, Clock, Play } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [bugs, setBugs] = useState([]);
  const [testCases, setTestCases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        setIsLoading(true);
        // Fetch Project Info
        const projRes = await axiosInstance.get('/projects');
        const currentProj = projRes.data.find(p => p._id === id);
        setProject(currentProj);

        if (currentProj) {
          // Fetch bugs and test cases specifically for this project id
          const [bugsRes, tcRes] = await Promise.all([
            axiosInstance.get(`/bugs/project/${id}`),
            axiosInstance.get(`/testcases/project/${id}`)
          ]);
          setBugs(bugsRes.data);
          setTestCases(tcRes.data);
        }
      } catch (err) {
        setError('Failed to load project details and related data.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjectData();
  }, [id]);

  // Helper functions for badges
  const getSeverityBadge = (severity) => {
    if (severity?.includes('Critical')) return 'bg-red-50 text-red-600 border-red-100';
    if (severity?.includes('High')) return 'bg-orange-50 text-orange-600 border-orange-100';
    if (severity?.includes('Medium')) return 'bg-amber-50 text-amber-600 border-amber-100';
    return 'bg-slate-50 text-slate-600 border-slate-200';
  };

  const getBugStatusBadge = (status) => {
    switch (status) {
      case 'Open': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'In Progress': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Fixed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Retest': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'Closed': return 'bg-slate-50 text-slate-600 border-slate-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getTcStatusBadge = (status) => {
    switch (status) {
      case 'Passed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Failed': return 'bg-red-50 text-red-600 border-red-100';
      case 'Blocked': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'Pending': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Draft': return 'bg-slate-50 text-slate-600 border-slate-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  if (isLoading) return <div className="py-8 text-center text-slate-500 font-medium">Loading project workspace...</div>;
  if (error || !project) return <div className="py-8 text-center text-red-500 font-medium">{error || 'Project not found.'}</div>;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-4">
          <Link to="/projects" className="p-2 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors border border-slate-200">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{project.name}</h1>
            <p className="text-sm text-slate-500 mt-1">{project.description}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Project Bugs Section */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center">
              <div className="bg-red-50 p-2 rounded-lg mr-3">
                <BugIcon className="w-5 h-5 text-red-500" />
              </div>
              <h2 className="text-lg font-bold text-slate-800">Project Bugs</h2>
            </div>
            <span className="bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1 rounded-full">{bugs.length}</span>
          </div>
          
          <div className="overflow-y-auto max-h-[500px] p-0">
            {bugs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">No bugs reported for this project yet.</div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-xs font-semibold">
                  <tr>
                    <th className="py-3 px-5">Title</th>
                    <th className="py-3 px-5">Severity</th>
                    <th className="py-3 px-5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bugs.map(bug => (
                    <tr key={bug._id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-5 font-medium text-slate-800">{bug.title}</td>
                      <td className="py-3 px-5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${getSeverityBadge(bug.severity)}`}>
                          {bug.severity?.split(' ')[0]}
                        </span>
                      </td>
                      <td className="py-3 px-5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${getBugStatusBadge(bug.status)}`}>
                          {bug.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Project Test Cases Section */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center">
              <div className="bg-indigo-50 p-2 rounded-lg mr-3">
                <FileText className="w-5 h-5 text-indigo-600" />
              </div>
              <h2 className="text-lg font-bold text-slate-800">Test Cases</h2>
            </div>
            <span className="bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1 rounded-full">{testCases.length}</span>
          </div>
          
          <div className="overflow-y-auto max-h-[500px] p-0">
            {testCases.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">No test cases created for this project yet.</div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-xs font-semibold">
                  <tr>
                    <th className="py-3 px-5">Title</th>
                    <th className="py-3 px-5">Module</th>
                    <th className="py-3 px-5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {testCases.map(tc => (
                    <tr key={tc._id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-5 font-medium text-slate-800">{tc.title}</td>
                      <td className="py-3 px-5 text-slate-500">{tc.module}</td>
                      <td className="py-3 px-5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${getTcStatusBadge(tc.status)}`}>
                          {tc.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}