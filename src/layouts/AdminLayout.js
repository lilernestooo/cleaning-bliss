import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { authService } from '../services/api';
import api from '../services/api';
import logo from '../assets/CleaningBliss.png';
import NotificationBell from '../components/NotificationBell';

const AdminLayout = ({ children }) => {
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = localStorage.getItem('role') || 'admin';

  const [unreadMessages, setUnreadMessages] = useState(0);

  const getInitials = (name) => {
    if (!name) return 'A';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (err) {}
    finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('role');
      window.location.href = '/login';
    }
  };

  // ── Poll unread message count every 10s ──────────────────────
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.get('/admin/messages/unread');
        setUnreadMessages(res.data.count);
      } catch (_) {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 10000);
    return () => clearInterval(interval);
  }, []);

  const navigation = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { name: 'Orders',    path: '/admin/orders',    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
    { name: 'Services',  path: '/admin/services',  icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547' },
    { name: 'Trash',     path: '/admin/trash',     icon: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' },
    { name: 'Users',     path: '/admin/users',     icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    { name: 'Messages',  path: '/admin/messages',  icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z', badge: unreadMessages },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* SIDEBAR */}
      <aside className="w-64 bg-white text-black hidden md:flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <img src={logo} alt="CleaningBliss" className="h-10 object-contain" />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">Admin Panel</p>
        </div>

        {/* Navigation */}
        <nav className="flex-grow mt-4 px-4 space-y-2">
          {navigation.map((item) => {
            const isCurrent = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 text-[11px] font-black uppercase tracking-widest transition-all
                  ${isCurrent
                    ? 'bg-sky-600 text-white shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
                </svg>
                <span className="flex-grow">{item.name}</span>

                {/* Unread badge */}
                {item.badge > 0 && (
                  <span className={`text-[9px] font-black min-w-[20px] h-5 flex items-center justify-center px-1.5 animate-pulse
                    ${isCurrent ? 'bg-white text-sky-600' : 'bg-red-500 text-white'}`}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Info + Logout */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-sky-600 text-white flex items-center justify-center font-black text-sm">
              {getInitials(user.name)}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black uppercase tracking-wide text-slate-900 truncate max-w-[120px]">
                {user.name || 'Admin'}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-slate-400">
                {role === 'admin' ? 'Administrator' : 'Staff'}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-[11px] font-black uppercase tracking-widest text-slate-400 hover:bg-red-600 hover:text-white transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
          <div className="flex items-center gap-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              {navigation.find(n => n.path === location.pathname)?.name || 'Dashboard'}
            </p>
            {/* Show unread badge in header too when on other pages */}
            {unreadMessages > 0 && location.pathname !== '/admin/messages' && (
              <Link to="/admin/messages" className="flex items-center gap-1.5 bg-red-500 text-white text-[9px] font-black uppercase tracking-widest px-2 py-1 animate-pulse hover:bg-red-600 transition-colors">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                {unreadMessages} new {unreadMessages === 1 ? 'message' : 'messages'}
              </Link>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <NotificationBell />
            <div className="w-px h-8 bg-slate-200"></div>
            <div className="flex flex-col text-right">
              <span className="text-sm font-black text-slate-900 uppercase tracking-wide">{user.name || 'Admin'}</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest">{role === 'admin' ? 'Administrator' : 'Staff'}</span>
            </div>
            <div className="w-10 h-10 bg-sky-600 text-white flex items-center justify-center font-black text-sm">
              {getInitials(user.name)}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;