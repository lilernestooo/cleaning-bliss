import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const OrderTrash = () => {
    const [trashedOrders, setTrashedOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchTrashed();
    }, []);

    const fetchTrashed = async () => {
        try {
            const res = await api.get('/admin/orders/trashed');
            setTrashedOrders(res.data);
        } catch (err) {
            setError('Failed to load trashed orders.');
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (id) => {
        try {
            await api.post(`/admin/orders/${id}/restore`);
            setTrashedOrders(trashedOrders.filter(o => o.id !== id));
            setSuccess('Order restored and moved back to Pending!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to restore order.');
        }
    };

    const handleForceDelete = async (id) => {
        if (!window.confirm('Are you sure you want to permanently delete this order? This cannot be undone.')) return;
        try {
            await api.delete(`/admin/orders/${id}/force-delete`);
            setTrashedOrders(trashedOrders.filter(o => o.id !== id));
            setSuccess('Order permanently deleted.');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to permanently delete order.');
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-PH', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    };

    return (
        <div>
            {/* HEADER */}
            <div className="p-6 border-b border-slate-200 bg-white mb-6">
                <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                    Order <span className="text-red-600 italic">Trash</span>
                </h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    Restore or permanently delete trashed orders
                </p>
            </div>

            <div className="px-6">
                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 text-sm">
                        {success}
                    </div>
                )}

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400 animate-pulse">
                            Loading Trash...
                        </p>
                    </div>
                ) : trashedOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200">
                        <svg className="w-12 h-12 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                            Trash is empty
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {trashedOrders.map((order) => (
                            <div key={order.id} className="bg-white border-2 border-red-100 p-6 hover:border-red-300 transition-all">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                                    {/* Order Info */}
                                    <div className="flex-grow">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                Order #{String(order.id).padStart(4, '0')}
                                            </span>
                                            <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 border bg-red-50 text-red-600 border-red-200">
                                                Trashed
                                            </span>
                                        </div>
                                        <p className="font-black uppercase text-sm tracking-wider text-slate-900 mb-1">
                                            {order.user?.name || 'Customer'}
                                        </p>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                                            🧺 {order.service?.name || 'Service'}
                                        </p>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                                            📍 {order.address}
                                        </p>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                                            📅 {formatDate(order.scheduled_date)}
                                        </p>
                                        <p className="text-[10px] text-red-400 uppercase tracking-widest mt-1">
                                            🗑 Deleted: {formatDate(order.deleted_at)}
                                        </p>
                                    </div>

                                    {/* Price + Actions */}
                                    <div className="flex flex-col items-end gap-3">
                                        <p className="text-2xl font-black text-slate-900">
                                            ₱{Number(order.total_price).toFixed(2)}
                                        </p>
                                        <div className="flex gap-2">
                                            {/* Restore Button */}
                                            <button
                                                onClick={() => handleRestore(order.id)}
                                                className="px-4 py-2 bg-sky-600 text-white text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors flex items-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                </svg>
                                                Restore
                                            </button>

                                            {/* Permanent Delete Button */}
                                            <button
                                                onClick={() => handleForceDelete(order.id)}
                                                className="px-4 py-2 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest hover:bg-red-800 transition-colors flex items-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                Delete Forever
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderTrash;