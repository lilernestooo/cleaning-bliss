import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/CleaningBliss.png';
import { authService } from '../services/api';

const Navbar = () => {
  const navigate = useNavigate();

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = localStorage.getItem('role') || 'customer';

  // Get initials from name
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      // Continue logout even if API fails
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('role');
      navigate('/login');
    }
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">

          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to={role === 'admin' ? '/admin/dashboard' : '/customer/home'} className="flex items-center gap-3">
              <img src={logo} alt="CleaningBliss" className="h-10 w-auto object-contain" />
              <span className="font-bold text-xl text-slate-900 uppercase tracking-widest hidden sm:block">
                CleaningBliss
              </span>
            </Link>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">

            {/* Notification Button */}
            <button className="p-2 text-slate-400 hover:text-sky-600 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>

            {/* User Profile and Logout */}
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <div className="flex flex-col text-right hidden sm:flex">
                <span className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  {user.name || 'User'}
                </span>
                <span className="text-xs text-slate-500 uppercase tracking-widest">
                  {role === 'admin' ? 'Manager' : 'Customer'}
                </span>
              </div>

              {/* Avatar with initials */}
              <div className="w-10 h-10 bg-sky-600 text-white flex items-center justify-center font-bold text-sm rounded-none shadow-md">
                {getInitials(user.name)}
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="ml-2 p-2 bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600 border border-slate-200 rounded-none transition-all"
                title="Logout"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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