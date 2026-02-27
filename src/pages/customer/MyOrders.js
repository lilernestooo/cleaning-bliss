import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../../services/api';

const MyOrders = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await orderService.getAll();
                setOrders(res.data);
            } catch (err) {
                setError('Failed to load orders. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Pending':
                return 'bg-amber-100 text-amber-700 border-amber-300';
            case 'Washing':
                return 'bg-sky-100 text-sky-700 border-sky-300';
            case 'Folding':
                return 'bg-violet-100 text-violet-700 border-violet-300';
            case 'Ready':
                return 'bg-green-100 text-green-700 border-green-300';
            default:
                return 'bg-slate-100 text-slate-500 border-slate-300';
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div>
            <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-1">
                My Order <span className="text-sky-600 italic">History</span>
            </h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">
                All your past and current bookings
            </p>

            {error && (
                <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 text-sm">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 animate-pulse">
                        Loading Orders...
                    </p>
                </div>
            ) : orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200">
                    <svg className="w-12 h-12 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">No orders yet</p>
                    <button
                        onClick={() => navigate('/customer/book')}
                        className="bg-sky-600 text-white px-8 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors"
                    >
                        Book Your First Service
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <div
                            key={order.id}
                            className="border-2 border-slate-200 bg-white p-6 hover:border-slate-900 transition-all group"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                {/* Order Info */}
                                <div className="flex-grow">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            Order #{String(order.id).padStart(4, '0')}
                                        </span>
                                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 border ${getStatusStyle(order.status)}`}>
                                            {order.status || 'Processing'}
                                        </span>
                                    </div>
                                    <p className="font-black uppercase text-sm tracking-wider text-slate-900 mb-1">
                                        {order.service?.name || 'Service'}
                                    </p>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                                        📍 {order.address}
                                    </p>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                                        📅 {formatDate(order.scheduled_date)}
                                    </p>
                                    {order.notes && (
                                        <p className="text-[10px] text-slate-400 mt-1 italic">
                                            📝 {order.notes}
                                        </p>
                                    )}
                                </div>

                                {/* Price */}
                                <div className="text-right">
                                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-1">Total</p>
                                    <p className="text-2xl font-black text-slate-900">
                                        ₱{Number(order.total_price).toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Book Another */}
            {orders.length > 0 && (
                <div className="mt-8 text-center">
                    <button
                        onClick={() => navigate('/customer/book')}
                        className="bg-sky-600 text-white px-10 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors shadow-md"
                    >
                        + Book Another Service
                    </button>
                </div>
            )}
        </div>
    );
};

export default MyOrders;