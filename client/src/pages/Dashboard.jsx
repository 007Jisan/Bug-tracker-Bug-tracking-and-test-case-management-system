import { useState, useEffect } from 'react';
import {
  Bug,
  FileText,
  Folder,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Plus,
  FolderKanban,
  ClipboardCheck,
  Users,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

const getSeverityBadge = (severity = '') => {
  if (severity.includes('Critical')) {
    return { label: 'Critical', cls: 'bg-red-50 text-red-700 border-red-200/80' };
  }
  if (severity.includes('High')) {
    return { label: 'High', cls: 'bg-orange-50 text-orange-700 border-orange-200/80' };
  }
  if (severity.includes('Medium')) {
    return { label: 'Medium', cls: 'bg-amber-50 text-amber-700 border-amber-200/80' };
  }
  return { label: 'Low', cls: 'bg-blue-50 text-blue-700 border-blue-200/80' };
};

const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Open':
      return 'bg-blue-50 text-blue-700 border-blue-200/80';
    case 'In Progress':
      return 'bg-amber-50 text-amber-700 border-amber-200/80';
    case 'Fixed':
    case 'Resolved':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'Retest':
      return 'bg-purple-50 text-purple-700 border-purple-200/80';
    case 'Reopened':
      return 'bg-rose-50 text-rose-700 border-rose-200/80';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalBugs: 0,
    openBugs: 0,
    fixedBugs: 0,
    totalTestCases: 0,
    executedTestCases: 0,
    severity: {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0
    }
  });
  const [recentBugs, setRecentBugs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const [projRes, bugsRes, tcRes] = await Promise.all([
          axiosInstance.get('/projects').catch(() => ({ data: [] })),
          axiosInstance.get('/bugs').catch(() => ({ data: [] })),
          axiosInstance.get('/testcases').catch(() => ({ data: [] }))
        ]);

        const bugs = bugsRes.data || [];
        const testCases = tcRes.data || [];

        const sortedRecent = [...bugs]
          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
          .slice(0, 5);
        setRecentBugs(sortedRecent);

        setStats({
          totalProjects: projRes.data.length || 0,
          totalBugs: bugs.length || 0,
          openBugs: bugs.filter(b => b.status === 'Open' || b.status === 'In Progress').length || 0,
          fixedBugs: bugs.filter(b => b.status === 'Fixed' || b.status === 'Closed' || b.status === 'Resolved').length || 0,
          totalTestCases: testCases.length || 0,
          executedTestCases: testCases.filter(tc => ['Passed', 'Failed', 'Blocked'].includes(tc.status)).length || 0,
          severity: {
            // .includes() ব্যবহার করা হলো যাতে ফ্রন্টএন্ড এবং ব্যাকএন্ডের টেক্সট আলাদা হলেও কাজ করে
            Critical: bugs.filter(b => b.severity && b.severity.includes('Critical')).length || 0,
            High: bugs.filter(b => b.severity && b.severity.includes('High')).length || 0,
            Medium: bugs.filter(b => b.severity && b.severity.includes('Medium')).length || 0,
            Low: bugs.filter(b => b.severity && b.severity.includes('Low')).length || 0,
          }
        });
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const resolutionRate = stats.totalBugs
    ? Math.round((stats.fixedBugs / stats.totalBugs) * 100)
    : 0;
  const executionCoverage = stats.totalTestCases
    ? Math.round((stats.executedTestCases / stats.totalTestCases) * 100)
    : 0;
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const chartData = [
    { name: 'Projects', count: stats.totalProjects, color: '#6366f1' }, 
    { name: 'Total Bugs', count: stats.totalBugs, color: '#f43f5e' },    
    { name: 'Open Bugs', count: stats.openBugs, color: '#f59e0b' },      
    { name: 'Fixed Bugs', count: stats.fixedBugs, color: '#0ea5e9' },    
    { name: 'Test Cases', count: stats.totalTestCases, color: '#10b981' } 
  ];

  const severityData = [
    { name: 'Critical', value: stats.severity.Critical, color: '#ef4444' }, // Red
    { name: 'High', value: stats.severity.High, color: '#f97316' },     // Orange
    { name: 'Medium', value: stats.severity.Medium, color: '#eab308' },   // Yellow
    { name: 'Low', value: stats.severity.Low, color: '#3b82f6' }        // Blue
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <div className="text-slate-500 font-medium">Loading workspace data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Clean Professional Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Welcome back, {user.name || 'User'}
          </h1>
          <p className="text-slate-500 mt-1 flex flex-wrap items-center gap-2">
            <span>Here&apos;s what&apos;s happening in your workspace today.</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              Role: {user.role || 'Member'}
            </span>
          </p>
        </div>

        {/* Header Action Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-600 shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {formattedToday}
          </span>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
          >
            <FolderKanban className="w-3.5 h-3.5 text-slate-500" />
            View Projects
          </Link>
          <Link
            to="/bugs"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Bug
          </Link>
        </div>
      </div>

      {/* Refined Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group">
          <div className="flex justify-between items-start mb-6">
            <div className="bg-indigo-50/50 p-2.5 rounded-lg text-indigo-600 border border-indigo-100">
              <Folder className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{stats.totalProjects}</h3>
            <p className="text-sm font-medium text-slate-500 mt-1">Total Projects</p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-50">
            <Link to="/projects" className="text-sm text-indigo-600 font-semibold hover:text-indigo-700 flex items-center group-hover:translate-x-1 transition-transform w-max">
              View projects <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-rose-200 transition-all group">
          <div className="flex justify-between items-start mb-6">
            <div className="bg-rose-50/50 p-2.5 rounded-lg text-rose-600 border border-rose-100">
              <Bug className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{stats.totalBugs}</h3>
            <p className="text-sm font-medium text-slate-500 mt-1">Total Defects</p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-50">
            <Link to="/bugs" className="text-sm text-rose-600 font-semibold hover:text-rose-700 flex items-center group-hover:translate-x-1 transition-transform w-max">
              Go to tracking <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-amber-200 transition-all group">
          <div className="flex justify-between items-start mb-6">
            <div className="bg-amber-50/50 p-2.5 rounded-lg text-amber-600 border border-amber-100">
              <AlertTriangle className="w-5 h-5" />
            </div>
            {stats.openBugs > 0 && (
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
              </span>
            )}
          </div>
          <div>
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{stats.openBugs}</h3>
            <p className="text-sm font-medium text-slate-500 mt-1">Active Issues</p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-50">
            <p className="text-sm text-emerald-600 font-medium">{stats.fixedBugs} issues fixed so far</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group">
          <div className="flex justify-between items-start mb-6">
            <div className="bg-emerald-50/50 p-2.5 rounded-lg text-emerald-600 border border-emerald-100">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{stats.totalTestCases}</h3>
            <p className="text-sm font-medium text-slate-500 mt-1">Test Cases</p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-50">
            <Link to="/testcases" className="text-sm text-emerald-600 font-semibold hover:text-emerald-700 flex items-center group-hover:translate-x-1 transition-transform w-max">
              Manage tests <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* Chart Section - Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Bar Chart */}
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm lg:col-span-2">
          <div className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">System Overview Analytics</h2>
            <p className="text-sm text-slate-500 mt-1">Real-time breakdown of current workspace metrics</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#64748b', fontSize: 13, fontWeight: 500}} 
                  dy={15} 
                />
                <YAxis 
                  allowDecimals={false} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12}} 
                />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: '1px solid #e2e8f0', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    padding: '12px'
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution Donut Chart */}
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm lg:col-span-1">
          <div className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">Severity Distribution</h2>
            <p className="text-sm text-slate-500 mt-1">Breakdown of reported defects</p>
          </div>
          <div className="h-80 w-full flex items-center justify-center">
            {stats.totalBugs === 0 ? (
              <div className="text-slate-400 text-sm font-medium">No defects reported yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="45%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '8px', 
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
                    }}
                    itemStyle={{ color: '#1e293b', fontWeight: 600 }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    wrapperStyle={{ fontSize: '13px', fontWeight: 500, color: '#64748b' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* Bottom Section - Recent Defects & QA Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recent Defects Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm lg:col-span-2 overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">Recent Defects</h2>
              <p className="text-sm text-slate-500 mt-0.5">5 most recently reported issues across projects</p>
            </div>
            <Link
              to="/bugs"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 shrink-0"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            {recentBugs.length === 0 ? (
              <div className="p-10 text-center text-slate-400 text-sm font-medium">
                No defects reported yet.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase text-[11px] font-bold tracking-wider">
                    <th className="py-3 px-6">Bug Title</th>
                    <th className="py-3 px-4">Project Name</th>
                    <th className="py-3 px-4">Severity</th>
                    <th className="py-3 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentBugs.map((bug) => {
                    const sev = getSeverityBadge(bug.severity);
                    return (
                      <tr key={bug._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-6 font-medium text-slate-800 max-w-[240px] truncate">
                          <Link to="/bugs" className="hover:text-indigo-600 transition-colors">
                            {bug.title}
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                          {bug.project?.name || 'Unassigned'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sev.cls}`}
                          >
                            {sev.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClass(bug.status)}`}
                          >
                            {bug.status || 'Open'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right: QA Resolution & Test Summary */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-1 flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">
              QA Resolution &amp; Test Summary
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Release readiness and execution progress
            </p>

            <div className="mt-6 space-y-5">
              {/* Bug Resolution Rate */}
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-semibold text-slate-700">Bug Resolution Rate</span>
                  <span className="font-bold text-indigo-600">{resolutionRate}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${resolutionRate}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1.5">
                  {stats.fixedBugs} of {stats.totalBugs} defects fixed or closed
                </p>
              </div>

              {/* Test Execution Coverage */}
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-semibold text-slate-700">Test Execution Coverage</span>
                  <span className="font-bold text-emerald-600">{executionCoverage}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${executionCoverage}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1.5">
                  {stats.executedTestCases} of {stats.totalTestCases} test cases executed
                </p>
              </div>
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Quick Navigation
            </p>
            <Link
              to="/bugs"
              className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors group"
            >
              <span className="inline-flex items-center gap-2">
                <Bug className="w-4 h-4 text-rose-500" />
                Issues &amp; Defect Board
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </Link>
            <Link
              to="/testcases"
              className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors group"
            >
              <span className="inline-flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-emerald-500" />
                Test Case Repository
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </Link>
            <Link
              to="/projects"
              className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors group"
            >
              <span className="inline-flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-indigo-500" />
                Active Projects
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </Link>
            {user.role === 'Admin' && (
              <Link
                to="/users"
                className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors group"
              >
                <span className="inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-500" />
                  Users &amp; Roles
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}