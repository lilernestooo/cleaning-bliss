import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/CleaningBliss.png';
import { authService } from '../../services/api';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Send registration data to the backend
      await authService.register(formData);
      
      /** * NOTE: We removed the localStorage.setItem lines. 
       * This ensures the user is NOT authenticated yet.
       */

      // 2. Redirect to Login page using window.location.href 
      // This clears any stale state and forces the user to log in manually.
      window.location.href = '/login?registered=true';
      
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        // Show first validation error from Laravel
        const firstError = Object.values(errors)[0][0];
        setError(firstError);
      } else {
        setError(err.response?.data?.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-0">
      <div className="max-w-2xl w-full bg-white shadow-2xl p-10 border border-slate-200 rounded-none">
        <div className="flex flex-col md:flex-row items-center justify-between mb-10 border-b border-slate-100 pb-6">
          <img src={logo} alt="CleaningBliss" className="h-16 object-contain mb-4 md:mb-0" />
          <h2 className="text-xl font-bold text-slate-900 uppercase tracking-widest">Create Account</h2>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Phone</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Confirm Password</label>
            <input
              type="password"
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div className="md:col-span-2 mt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 text-white py-4 rounded-none font-bold uppercase tracking-widest hover:bg-sky-700 active:bg-sky-800 transition-colors shadow-md disabled:opacity-50"
            >
              {loading ? 'Registering...' : 'Confirm Registration'}
            </button>
          </div>
        </form>

        <p className="mt-8 text-center text-sm text-slate-500">
          Already a member?{' '}
          <Link to="/login" className="text-sky-600 font-bold hover:text-sky-800 transition-colors">Log In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;