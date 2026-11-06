import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { Bell, Bug, LogOut } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);
  
  const [notifications, setNotifications] = useState([]);

  // Fetch real notifications from backend
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axiosInstance.get('/notifications');
        setNotifications(res.data);
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      }
    };
    fetchNotifications();
    // Poll every 30 seconds for live feel
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllAsRead = async () => {
    try {
      await axiosInstance.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch (err) {
      toast.error('Failed to update notifications');
    }
  };

  const toggleNotificationRead = async (id) => {
    try {
      await axiosInstance.put(`/notifications/${id}/toggle`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: !n.isRead } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const clearAllNotifications = async () => {
    try {
      await axiosInstance.delete('/notifications/clear');
      setNotifications([]);
      toast.success('Notifications cleared');
    } catch (err) {
      toast.error('Failed to clear notifications');
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navClass = ({ isActive }) => 
    `flex items-center px-6 py-3 text-sm font-medium transition-all duration-200 border-l-4 ${
      isActive 
        ? 'bg-slate-800/50 text-indigo-400 border-indigo-500' 
        : 'text-slate-400 border-transparent hover:bg-slate-800/30 hover:text-slate-200'
    }`;

  const getPageTitle = () => {
    const path = location.pathname.replace('/', '');
    return path.charAt(0).toUpperCase() + path.slice(1) || 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans">
      
      {/* Sidebar */}
      <aside className="w-64 flex flex-col bg-[#0f172a] shadow-lg z-10 border-r border-slate-800">
        <Link to="/dashboard" className="flex items-center h-20 px-6 border-b border-slate-800/60 hover:bg-slate-800/20 transition-colors group">
          <Bug className="w-7 h-7 text-indigo-500 mr-2.5 group-hover:text-indigo-400 transition-colors" />
          <h1 className="text-xl font-bold text-white tracking-wide">Bug<span className="text-indigo-500">Tracker</span></h1>
        </Link>
        
        <nav className="flex-1 overflow-y-auto py-6 space-y-1">
          <NavLink to="/dashboard" className={navClass}>Dashboard</NavLink>
          <NavLink to="/projects" className={navClass}>Projects</NavLink>
          <NavLink to="/bugs" className={navClass}>Issues & Bugs</NavLink>
          <NavLink to="/testcases" className={navClass}>Test Cases</NavLink>
          
          {user.role === 'Admin' && (
            <NavLink to="/users" className={navClass}>Users & Roles</NavLink>
          )}
        </nav>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-slate-800/60 bg-[#0f172a]">
          <Link to="/profile" className="flex items-center mb-3 p-2 rounded-lg hover:bg-slate-800/50 transition-colors group cursor-pointer">
            <div className="h-9 w-9 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold shadow-inner flex-shrink-0 border border-indigo-500/30">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="ml-3 truncate">
              <p className="text-sm font-medium text-slate-200 truncate group-hover:text-indigo-300 transition-colors">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.role}</p>
            </div>
          </Link>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-20">
          <h2 className="text-xl font-bold text-slate-800">{getPageTitle()}</h2>
          
          <div className="flex items-center space-x-5">
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 hidden sm:block">
              Workspace Active
            </span>
            
            {/* Notification Bell UI */}
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 rounded-full transition-colors focus:outline-none"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden z-50 origin-top-right animate-in fade-in slide-in-from-top-2">
                  <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
                    <div className="flex gap-2">
                      {unreadCount > 0 && (
                        <button onClick={markAllAsRead} className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold transition-colors">
                          Mark read
                        </button>
                      )}
                      {notifications.length > 0 && (
                        <button onClick={clearAllNotifications} className="text-xs text-rose-500 hover:text-rose-700 font-semibold transition-colors">
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map(note => (
                        <div 
                          key={note._id} 
                          onClick={() => toggleNotificationRead(note._id)}
                          className={`p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors ${!note.isRead ? 'bg-indigo-50/30' : ''}`}
                        >
                          <p className={`text-sm leading-snug ${!note.isRead ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>{note.message}</p>
                          <p className="text-xs text-slate-400 mt-1.5 font-medium">{new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-slate-500 text-sm">
                        You're all caught up!
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto relative z-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;