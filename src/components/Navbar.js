import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { authService } from '../services/api';
import CustomerNotificationBell from './CustomerNotificationBell';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = localStorage.getItem('role') || 'customer';

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (err) {}
    finally {
      localStorage.clear();
      navigate('/login');
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">

          {/* LEFT SIDE: Brand Identity */}
          <div className="flex items-center">
            <Link
              to={role === 'admin' ? '/admin/dashboard' : '/customer/home'}
              className="flex items-center gap-3 group transition-transform active:scale-95"
            >
              <div className="relative">
                <img src={logo} alt="Logo" className="h-12 w-auto object-contain drop-shadow-md" />
                <div className="absolute -inset-1 bg-sky-400/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
              <div className="flex flex-col">
                <h3 className="text-xl font-black uppercase tracking-tighter text-slate-800 leading-none">
                  Cleaning <span className="text-sky-500 italic">Bliss</span>
                </h3>
                <span className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase">Laundry Service</span>
              </div>
            </Link>
          </div>

          {/* RIGHT SIDE: Interactions */}
          <div className="flex items-center space-x-2 sm:space-x-4">

            {/* 🔔 Notification Bell — Customer or Admin */}
            {role === 'customer' || role === 'admin' || role === 'staff' ? (
              <div className="relative">
                {role === 'customer' ? (
                  <CustomerNotificationBell />
                ) : (
                  <NotificationBell />
                )}
              </div>
            ) : null}

            {/* Profile Section */}
            <div className="flex items-center gap-4 pl-4 border-l border-slate-100">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-bold text-slate-800">{user.name || 'User'}</span>
                <span className={`text-[10px] font-bold uppercase tracking-widest ${role === 'admin' ? 'text-amber-500' : 'text-sky-500'}`}>
                  {role === 'admin' ? 'Manager' : 'Customer'}
                </span>
              </div>

              {/* Avatar */}
              <div className="w-11 h-11 bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center font-bold rounded-2xl shadow-lg shadow-sky-200 border-2 border-white ring-1 ring-slate-100 transition-transform hover:rotate-3">
                {getInitials(user.name)}
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="group flex items-center justify-center w-10 h-10 rounded-xl bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all border border-transparent hover:border-red-100"
                title="Logout"
              >
                <svg className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;