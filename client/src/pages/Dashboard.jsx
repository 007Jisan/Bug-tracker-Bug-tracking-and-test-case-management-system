import { useState, useEffect } from 'react';
import { Bug, FileText, Folder, AlertTriangle, ArrowRight } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalBugs: 0,
    openBugs: 0,
    fixedBugs: 0,
    totalTestCases: 0,
    severity: {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0
    }
  });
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

        setStats({
          totalProjects: projRes.data.length || 0,
          totalBugs: bugs.length || 0,
          openBugs: bugs.filter(b => b.status === 'Open' || b.status === 'In Progress').length || 0,
          fixedBugs: bugs.filter(b => b.status === 'Fixed' || b.status === 'Closed' || b.status === 'Resolved').length || 0,
          totalTestCases: tcRes.data.length || 0,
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Welcome back, {user.name || 'User'}
          </h1>
          <p className="text-slate-500 mt-1 flex items-center">
            Here's what's happening in your workspace today. 
            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              Role: {user.role || 'Member'}
            </span>
          </p>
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
    </div>
  );
}