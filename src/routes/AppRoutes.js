import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';

// Layouts
import AdminLayout from '../layouts/AdminLayout';
import CustomerLayout from '../layouts/CustomerLayout';

// Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Dashboard from '../pages/dashboard/Dashboard';
import OrderKanban from '../pages/orders/OrderKanban';
import Service from '../pages/services/Service';
import OrderTrash from '../pages/orders/Orderstrash';
import User from '../user/User';
import AdminMessages from '../pages/messages/AdminMessages';

// Customer Pages
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import BookService from '../pages/customer/BookService';
import MyOrders from '../pages/customer/MyOrders';
import PriceCalculator from '../pages/customer/PriceCalculator';
import MyVouchers from '../pages/customer/MyVouchers';

const AppRoutes = () => {
  const location = useLocation();
  
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [userRole, setUserRole] = useState(localStorage.getItem('role'));

  useEffect(() => {
    setToken(localStorage.getItem('token'));
    setUserRole(localStorage.getItem('role'));
  }, [location]);

  const isAuthenticated = !!token;
  const isAdmin    = userRole === 'admin' || userRole === 'staff';
  const isCustomer = userRole === 'customer';

  return (
    <Routes>

      {/* --- PUBLIC ROUTES --- */}
      <Route
        path="/login"
        element={!isAuthenticated ? <Login /> : <Navigate to={isAdmin ? "/admin" : "/customer"} replace />}
      />
      <Route path="/register" element={<Register />} />

      {/* --- ADMIN ROUTES --- */}
      <Route
        path="/admin/*"
        element={
          isAuthenticated && isAdmin ? (
            <AdminLayout>
              <Routes>
                <Route index             element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard"  element={<Dashboard />} />
                <Route path="orders"     element={<OrderKanban />} />
                <Route path="services"   element={<Service />} />
                <Route path="trash"      element={<OrderTrash />} />
                <Route path="users"      element={<User />} />
                <Route path="messages"   element={<AdminMessages />} />
                <Route path="*"          element={<Navigate to="dashboard" replace />} />
              </Routes>
            </AdminLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* --- CUSTOMER ROUTES --- */}
      <Route
        path="/customer/*"
        element={
          isAuthenticated && isCustomer ? (
            <CustomerLayout>
              <Routes>
                <Route index               element={<Navigate to="home" replace />} />
                <Route path="home"         element={<CustomerDashboard />} />
                <Route path="book"         element={<BookService />} />
                <Route path="my-orders"    element={<MyOrders />} />
                <Route path="calculator"   element={<PriceCalculator />} />
                <Route path="vouchers"     element={<MyVouchers />} />
                <Route path="*"            element={<Navigate to="home" replace />} />
              </Routes>
            </CustomerLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* --- ROOT REDIRECT --- */}
      <Route
        path="/"
        element={
          <Navigate to={isAuthenticated ? (isAdmin ? "/admin" : "/customer") : "/login"} replace />
        }
      />

      {/* --- 404 --- */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-10">
          <div className="bg-white p-12 border-4 border-slate-900 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] text-center max-w-md">
            <h1 className="text-7xl font-black text-slate-900 mb-2 tracking-tighter">404</h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8 leading-loose italic">
              System Error: Coordinate Not Found
            </p>
            <Link
              to="/login"
              className="inline-block bg-sky-600 text-white px-10 py-4 font-black uppercase text-xs tracking-[0.2em] hover:bg-slate-900 transition-all active:translate-x-1 active:translate-y-1 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]"
            >
              Return to System
            </Link>
          </div>
        </div>
      } />

    </Routes>
  );
};

export default AppRoutes;