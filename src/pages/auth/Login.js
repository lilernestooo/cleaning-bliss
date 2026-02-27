import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/CleaningBliss.png';
import { authService } from '../../services/api';

const Login = () => {
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(''); // New state for success messages
  const [loading, setLoading] = useState(false);

  // Check if user just registered
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('registered')) {
      setSuccess('Registration successful! Please log in to continue.');
    }
  }, [location]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(''); // Clear success message on login attempt
    setLoading(true);

    try {
      const response = await authService.login(formData);
      const { token, user, role } = response.data;

      // Save token, user and role to localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('role', role || 'customer');

      // Redirect based on role using window.location.href to refresh AppRoutes state
      if (role === 'admin' || role === 'staff') {
        window.location.href = '/admin/dashboard';
      } else {
        window.location.href = '/customer/home';
      }
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors)[0][0];
        setError(firstError);
      } else {
        setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-0">
      <div className="max-w-md w-full bg-white shadow-2xl p-10 border border-slate-200 rounded-none">
        <div className="text-center mb-8">
          <img src={logo} alt="CleaningBliss Logo" className="h-24 mx-auto mb-4 object-contain" />
          <h1 className="text-2xl font-bold text-slate-900 uppercase tracking-widest">Login</h1>
        </div>

        {/* Success Message Alert */}
        {success && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 text-sm text-center font-medium">
            {success}
          </div>
        )}

        {/* Error Message Alert */}
        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 text-sm text-center">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Email Address</label>
            <input
              required
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition-all"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Password</label>
            <input
              required
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-600 text-white py-4 rounded-none font-bold uppercase tracking-widest hover:bg-sky-700 active:bg-sky-800 transition-colors shadow-md disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Enter System'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-sm text-slate-500">
            Need an account?{' '}
            <Link to="/register" className="text-sky-600 font-bold hover:text-sky-800 transition-colors">Register Here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;