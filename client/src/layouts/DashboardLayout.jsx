import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Bug,
  ClipboardCheck,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const dropdownRef = useRef(null);
  const [notifications, setNotifications] = useState([]);

  // Close mobile sidebar automatically on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Fetch real notifications from backend
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axiosInstance.get('/notifications');
        setNotifications(res.data);
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllAsRead = async () => {
    try {
      await axiosInstance.put('/notifications/read-all');
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch (err) {
      toast.error('Failed to update notifications');
    }
  };

  const toggleNotificationRead = async (id) => {
    try {
      await axiosInstance.put(`/notifications/${id}/toggle`);
      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, isRead: !n.isRead } : n))
      );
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
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleHeaderSearch = (e) => {
    e.preventDefault();
    const trimmed = headerSearch.trim();
    if (trimmed) {
      navigate(`/bugs?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/bugs');
    }
  };

  const navClass = ({ isActive }) =>
    `flex items-center px-6 py-3 text-sm font-medium transition-all duration-200 border-l-4 ${
      isActive
        ? 'bg-slate-800/60 text-indigo-400 border-indigo-500'
        : 'text-slate-400 border-transparent hover:bg-slate-800/30 hover:text-slate-200'
    }`;

  const getPageTitle = () => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments[0] === 'projects' && segments[1]) return 'Project Details';
    const base = segments[0] || 'dashboard';
    return base.charAt(0).toUpperCase() + base.slice(1);
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans overflow-hidden">
      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      {/* Responsive Sidebar (Drawer on mobile, fixed column on desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-[#0f172a] shadow-xl border-r border-slate-800 transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-16 sm:h-20 px-6 border-b border-slate-800/60">
          <Link
            to="/dashboard"
            className="flex items-center hover:opacity-90 transition-opacity group"
          >
            <Bug className="w-7 h-7 text-indigo-500 mr-2.5 group-hover:text-indigo-400 transition-colors" />
            <h1 className="text-xl font-bold text-white tracking-wide">
              Bug<span className="text-indigo-500">Tracker</span>
            </h1>
          </Link>

          {/* Close button visible only on mobile/tablet */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg lg:hidden"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 space-y-1">
          <NavLink to="/dashboard" className={navClass}>
            <LayoutDashboard className="w-4 h-4 mr-3 shrink-0" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/projects" className={navClass}>
            <FolderKanban className="w-4 h-4 mr-3 shrink-0" />
            <span>Projects</span>
          </NavLink>
          <NavLink to="/bugs" className={navClass}>
            <Bug className="w-4 h-4 mr-3 shrink-0" />
            <span>Issues &amp; Bugs</span>
          </NavLink>
          <NavLink to="/testcases" className={navClass}>
            <ClipboardCheck className="w-4 h-4 mr-3 shrink-0" />
            <span>Test Cases</span>
          </NavLink>

          {user.role === 'Admin' && (
            <NavLink to="/users" className={navClass}>
              <Users className="w-4 h-4 mr-3 shrink-0" />
              <span>Users &amp; Roles</span>
            </NavLink>
          )}
        </nav>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-slate-800/60 bg-[#0f172a]">
          <Link
            to="/profile"
            className="flex items-center mb-3 p-2 rounded-lg hover:bg-slate-800/50 transition-colors group cursor-pointer"
          >
            <div className="h-9 w-9 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold shadow-inner shrink-0 border border-indigo-500/30">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="ml-3 truncate">
              <p className="text-sm font-medium text-slate-200 truncate group-hover:text-indigo-300 transition-colors">
                {user.name}
              </p>
              <p className="text-xs text-slate-500 truncate">{user.role}</p>
            </div>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper (min-w-0 prevents flex children from breaking mobile width) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 sm:h-20 bg-white border-b border-slate-200 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 z-20 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {/* Hamburger Menu Button (Mobile/Tablet only) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -ml-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="w-6 h-6" />
            </button>

            <h2 className="text-lg sm:text-xl font-bold text-slate-800 truncate">
              {getPageTitle()}
            </h2>
          </div>

          {/* Center/Left Quick Search */}
          <form
            onSubmit={handleHeaderSearch}
            className="hidden md:flex flex-1 max-w-sm mx-2 lg:mx-6 relative"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={headerSearch}
              onChange={(e) => setHeaderSearch(e.target.value)}
              placeholder="Search issues or projects..."
              aria-label="Search issues or projects"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </form>

          <div className="flex items-center space-x-2.5 sm:space-x-4 shrink-0">
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200/80 hidden xl:inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Workspace Active
            </span>

            <Link
              to="/bugs"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Report Bug</span>
            </Link>

            {/* Notification Bell UI */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 rounded-full transition-colors focus:outline-none"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-sm bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden z-50 origin-top-right">
                  <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
                    <div className="flex gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold transition-colors"
                        >
                          Mark read
                        </button>
                      )}
                      {notifications.length > 0 && (
                        <button
                          onClick={clearAllNotifications}
                          className="text-xs text-rose-500 hover:text-rose-700 font-semibold transition-colors"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((note) => (
                        <div
                          key={note._id}
                          onClick={() => toggleNotificationRead(note._id)}
                          className={`p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors ${
                            !note.isRead ? 'bg-indigo-50/30' : ''
                          }`}
                        >
                          <p
                            className={`text-sm leading-snug ${
                              !note.isRead ? 'font-semibold text-slate-800' : 'text-slate-600'
                            }`}
                          >
                            {note.message}
                          </p>
                          <p className="text-xs text-slate-400 mt-1.5 font-medium">
                            {new Date(note.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-slate-500 text-sm">
                        You&apos;re all caught up!
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Clickable User Avatar / Role Badge */}
            <Link
              to="/profile"
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-slate-200 bg-slate-50/80 hover:bg-slate-100 hover:border-slate-300 transition-colors"
              title="Open Profile"
            >
              <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                {user.profilePic && user.profilePic.startsWith('http') ? (
                  <img src={user.profilePic} alt={user.name || 'User'} className="w-full h-full object-cover" />
                ) : (
                  user.name ? user.name.charAt(0).toUpperCase() : 'U'
                )}
              </div>
              <div className="hidden sm:flex flex-col leading-none text-left">
                <span className="text-xs font-semibold text-slate-700 max-w-[96px] truncate">
                  {user.name || 'User'}
                </span>
                <span className="text-[10px] font-medium text-slate-500 mt-0.5">
                  {user.role || 'Member'}
                </span>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto relative z-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;