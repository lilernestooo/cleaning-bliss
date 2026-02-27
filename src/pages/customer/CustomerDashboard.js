import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, orderService } from '../../services/api';
import api from '../../services/api';

const CustomerDashboard = () => {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [readyPopup, setReadyPopup] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [userRes, ordersRes] = await Promise.all([
                    authService.getUser(),
                    orderService.getAll(),
                ]);
                setUser(userRes.data);
                setOrders(ordersRes.data);

                // Check for any Completed orders not yet notified
                const unnotified = ordersRes.data.find(
                    o => o.status === 'Completed' && !o.notified
                );
                if (unnotified) {
                    setReadyPopup(unnotified);
                }
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const dismissPopup = async () => {
        try {
            await api.patch(`/orders/${readyPopup.id}/notified`);
        } catch (err) {
            // fail silently
        } finally {
            setReadyPopup(null);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Pending':   return 'bg-amber-100 text-amber-700 border-amber-300';
            case 'Washing':   return 'bg-sky-100 text-sky-700 border-sky-300';
            case 'Folding':   return 'bg-violet-100 text-violet-700 border-violet-300';
            case 'Ready':     return 'bg-green-100 text-green-700 border-green-300';
            case 'Completed': return 'bg-slate-100 text-slate-700 border-slate-300';
            default:          return 'bg-slate-100 text-slate-500 border-slate-300';
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-PH', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    };

    const activeOrders = orders.filter(o => o.status !== 'Completed');
    const completedOrders = orders.filter(o => o.status === 'Completed');

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 animate-pulse">
                    Loading Dashboard...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-10">

            {/* COMPLETED POPUP */}
            {readyPopup && (
                <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-md border-4 border-green-500 shadow-[12px_12px_0px_0px_rgba(34,197,94,1)] text-center overflow-hidden">
                        
                        {/* Green top banner */}
                        <div className="bg-green-500 py-6 px-10 relative overflow-hidden">
                            <div className="absolute -top-4 -left-4 w-16 h-16 bg-green-400 rounded-full opacity-50"></div>
                            <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-green-600 rounded-full opacity-50"></div>
                            <div className="absolute top-2 right-8 w-8 h-8 bg-green-300 rounded-full opacity-40"></div>
                            <div className="text-6xl mb-2 relative z-10">🎉</div>
                            <h2 className="text-2xl font-black uppercase tracking-tighter text-white relative z-10">
                                Laundry Complete!
                            </h2>
                        </div>

                        {/* Body */}
                        <div className="p-8">
                            <div className="flex items-center justify-center gap-2 mb-4">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{animationDelay:'0.1s'}}></span>
                                <span className="w-2 h-2 bg-green-300 rounded-full animate-bounce" style={{animationDelay:'0.2s'}}></span>
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-green-600 mb-1">
                                Order #{String(readyPopup.id).padStart(4, '0')} — {readyPopup.service?.name}
                            </p>
                            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                                Thank you for choosing{' '}
                                <span className="font-black text-sky-600">CleaningBliss</span>!
                                Your laundry has been completed and picked up.
                                We hope to see you again soon! 👕✨
                            </p>

                            {/* Points Earned */}
                            <div className="bg-green-50 border-2 border-green-400 p-4 mb-6 shadow-[4px_4px_0px_0px_rgba(34,197,94,1)]">
                                <p className="text-[10px] font-black uppercase tracking-widest text-green-600 mb-1">
                                    🌟 Loyalty Points Earned
                                </p>
                                <p className="text-4xl font-black text-green-600">
                                    +{Math.floor(readyPopup.total_price / 10)} PTS
                                </p>
                                <p className="text-[10px] text-green-500 uppercase tracking-widest mt-1">
                                    Added to your account!
                                </p>
                            </div>

                            <div className="flex items-center gap-2 mb-6">
                                <div className="flex-grow h-px bg-green-200"></div>
                                <span className="text-green-400 text-xs">★ ★ ★</span>
                                <div className="flex-grow h-px bg-green-200"></div>
                            </div>

                            <button
                                onClick={dismissPopup}
                                className="w-full bg-green-500 text-white py-4 font-black uppercase tracking-widest text-xs hover:bg-green-700 transition-colors shadow-[4px_4px_0px_0px_rgba(21,128,61,1)] active:shadow-none active:translate-x-1 active:translate-y-1"
                            >
                                Got it, Thank you! 🙌
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* WELCOME HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 leading-none">
                        Welcome back, <span className="text-sky-600 italic">{user?.name?.split(' ')[0] || 'Customer'}</span>
                    </h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                        Here's your laundry overview
                    </p>
                </div>
                <button
                    onClick={() => navigate('/customer/book')}
                    className="bg-sky-600 text-white px-8 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors shadow-md"
                >
                    + Book a Service
                </button>
            </div>

            {/* STATS ROW */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="border-2 border-slate-200 p-5 bg-white">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Orders</p>
                    <p className="text-3xl font-black text-slate-900">{orders.length}</p>
                </div>
                <div className="border-2 border-slate-200 p-5 bg-white">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Active Orders</p>
                    <p className="text-3xl font-black text-sky-600">{activeOrders.length}</p>
                </div>
                <div className="border-2 border-amber-300 p-5 bg-amber-50 col-span-2 md:col-span-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-1">Loyalty Points</p>
                    <p className="text-3xl font-black text-amber-600">{user?.loyalty_points || 0} PTS</p>
                </div>
            </div>

            {/* ACTIVE ORDERS */}
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Active Orders</p>
                {activeOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-200">
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">No Active Orders Found.</p>
                        <button
                            onClick={() => navigate('/customer/book')}
                            className="bg-sky-600 text-white px-8 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors"
                        >
                            Book Your First Service
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {activeOrders.map((order) => (
                            <div key={order.id} className="border-2 border-slate-200 p-5 bg-white hover:border-slate-900 transition-all">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                Order #{String(order.id).padStart(4, '0')}
                                            </span>
                                            <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 border ${getStatusStyle(order.status)}`}>
                                                {order.status || 'Processing'}
                                            </span>
                                        </div>
                                        <p className="font-black uppercase text-sm tracking-wider text-slate-900">
                                            {order.service?.name || 'Service'}
                                        </p>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                                            📅 {formatDate(order.scheduled_date)}
                                        </p>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                                            📍 {order.address}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-1">Total</p>
                                        <p className="text-2xl font-black text-slate-900">₱{Number(order.total_price).toFixed(2)}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* COMPLETED ORDERS */}
            {completedOrders.length > 0 && (
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Completed Orders</p>
                    <div className="space-y-3">
                        {completedOrders.map((order) => (
                            <div key={order.id} className="border-2 border-green-100 p-5 bg-green-50 flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            Order #{String(order.id).padStart(4, '0')}
                                        </span>
                                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 border bg-green-100 text-green-700 border-green-300">
                                            ✅ Completed
                                        </span>
                                    </div>
                                    <p className="font-black uppercase text-sm tracking-wider text-slate-600">
                                        {order.service?.name || 'Service'}
                                    </p>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                                        📅 {formatDate(order.scheduled_date)}
                                    </p>
                                    <p className="text-[10px] text-green-500 uppercase tracking-widest mt-1">
                                        🌟 +{Math.floor(order.total_price / 10)} pts earned
                                    </p>
                                </div>
                                <p className="text-xl font-black text-slate-500">₱{Number(order.total_price).toFixed(2)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerDashboard;