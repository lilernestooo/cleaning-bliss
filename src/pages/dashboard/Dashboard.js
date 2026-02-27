import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const Dashboard = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [stats, setStats] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Walk-in modal state
    const [showWalkin, setShowWalkin] = useState(false);
    const [services, setServices] = useState([]);
    const [walkinForm, setWalkinForm] = useState({
        customer_name: '',
        customer_phone: '',
        service_id: '',
        weight: '',
        address: 'Walk-in',
        scheduled_date: '',
        notes: '',
    });
    const [walkinLoading, setWalkinLoading] = useState(false);
    const [walkinError, setWalkinError] = useState('');
    const [walkinSuccess, setWalkinSuccess] = useState('');

    // Live clock
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Fetch dashboard data
    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await api.get('/admin/dashboard');
                setStats(res.data.stats);
                setRecentOrders(res.data.recent_orders);
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    // Fetch services for walk-in modal
    const openWalkin = async () => {
        setWalkinForm({
            customer_name: '',
            customer_phone: '',
            service_id: '',
            weight: '',
            address: 'Walk-in',
            scheduled_date: '',
            notes: '',
        });
        setWalkinError('');
        setWalkinSuccess('');
        setShowWalkin(true);
        try {
            const res = await api.get('/services');
            setServices(res.data);
        } catch (err) {
            setWalkinError('Failed to load services.');
        }
    };

    const selectedService = services.find(s => s.id === parseInt(walkinForm.service_id));
    const walkinTotal = selectedService && walkinForm.weight
        ? (selectedService.price_per_kg * parseFloat(walkinForm.weight)).toFixed(2)
        : null;

    const handleWalkinChange = (e) => {
        setWalkinForm({ ...walkinForm, [e.target.name]: e.target.value });
    };

    const handleWalkinSubmit = async (e) => {
        e.preventDefault();
        if (!walkinTotal) { setWalkinError('Please select a service and enter weight.'); return; }
        setWalkinLoading(true);
        setWalkinError('');

        try {
            // Find or create a walk-in user
            const res = await api.post('/admin/walkin-order', {
                customer_name:  walkinForm.customer_name,
                customer_phone: walkinForm.customer_phone,
                service_id:     parseInt(walkinForm.service_id),
                total_price:    walkinTotal,
                address:        walkinForm.address,
                scheduled_date: walkinForm.scheduled_date,
                notes:          walkinForm.notes,
            });

            setWalkinSuccess(`Walk-in order #${String(res.data.order.id).padStart(4, '0')} created successfully!`);
            // Refresh dashboard
            const dash = await api.get('/admin/dashboard');
            setStats(dash.data.stats);
            setRecentOrders(dash.data.recent_orders);
            setTimeout(() => setShowWalkin(false), 2000);
        } catch (err) {
            const errors = err.response?.data?.errors;
            setWalkinError(errors ? Object.values(errors)[0][0] : 'Failed to create walk-in order.');
        } finally {
            setWalkinLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Pending':   return 'border-amber-500 text-amber-600 bg-amber-50';
            case 'Washing':   return 'border-sky-500 text-sky-600 bg-sky-50';
            case 'Folding':   return 'border-violet-500 text-violet-600 bg-violet-50';
            case 'Ready':     return 'border-emerald-500 text-emerald-600 bg-emerald-50';
            case 'Completed': return 'border-green-600 text-green-700 bg-green-50';
            default:          return 'border-slate-300 text-slate-500 bg-slate-50';
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-PH', {
            month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    };

    const statCards = stats ? [
        { label: 'Pending Orders',   value: stats.pending_orders,                          icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',                                                                                                                      color: 'border-amber-500',   text: 'text-amber-600' },
        { label: 'Washing Now',      value: stats.washing_orders,                          icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',                                                        color: 'border-sky-500',     text: 'text-sky-600' },
        { label: 'Ready for Pickup', value: stats.ready_orders,                            icon: 'M5 13l4 4L19 7',                                                                                                                                                      color: 'border-emerald-500', text: 'text-emerald-600' },
        { label: 'Total Revenue',    value: `₱${Number(stats.total_revenue).toLocaleString()}`, icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M12 16V15m0 1v1', color: 'border-indigo-600',  text: 'text-indigo-600' },
    ] : [];

    return (
        <div className="space-y-8">

            {/* WALK-IN MODAL */}
            {showWalkin && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(14,165,233,1)] max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="bg-slate-900 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
                            <div>
                                <h2 className="text-sm font-black uppercase tracking-widest text-white">Walk-in Order</h2>
                                <p className="text-[10px] text-slate-400 uppercase tracking-widest">Create order for walk-in customer</p>
                            </div>
                            <button onClick={() => setShowWalkin(false)} className="text-slate-400 hover:text-white transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleWalkinSubmit} className="p-6 space-y-4">
                            {walkinError && (
                                <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm">{walkinError}</div>
                            )}
                            {walkinSuccess && (
                                <div className="p-3 bg-green-50 border border-green-200 text-green-600 text-sm">{walkinSuccess}</div>
                            )}

                            {/* Customer Info */}
                            <div className="pb-3 border-b border-slate-100">
                                <p className="text-[10px] font-black uppercase tracking-widest text-sky-600 mb-3">Customer Info</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Full Name</label>
                                        <input
                                            type="text"
                                            name="customer_name"
                                            value={walkinForm.customer_name}
                                            onChange={handleWalkinChange}
                                            required
                                            placeholder="e.g. Juan Dela Cruz"
                                            className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Phone</label>
                                        <input
                                            type="text"
                                            name="customer_phone"
                                            value={walkinForm.customer_phone}
                                            onChange={handleWalkinChange}
                                            placeholder="e.g. 09123456789"
                                            className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Order Info */}
                            <div className="pb-3 border-b border-slate-100">
                                <p className="text-[10px] font-black uppercase tracking-widest text-sky-600 mb-3">Order Info</p>

                                <div className="mb-4">
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Service</label>
                                    <select
                                        name="service_id"
                                        value={walkinForm.service_id}
                                        onChange={handleWalkinChange}
                                        required
                                        className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm bg-white"
                                    >
                                        <option value="">-- Select a service --</option>
                                        {services.map(s => (
                                            <option key={s.id} value={s.id}>
                                                {s.name} — ₱{Number(s.price_per_kg).toFixed(2)}/kg
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Weight (kg)</label>
                                        <input
                                            type="number"
                                            name="weight"
                                            value={walkinForm.weight}
                                            onChange={handleWalkinChange}
                                            required
                                            min="0.1"
                                            step="0.1"
                                            placeholder="e.g. 3.5"
                                            className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Scheduled Date</label>
                                        <input
                                            type="datetime-local"
                                            name="scheduled_date"
                                            value={walkinForm.scheduled_date}
                                            onChange={handleWalkinChange}
                                            required
                                            className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Notes (Optional)</label>
                                <textarea
                                    name="notes"
                                    value={walkinForm.notes}
                                    onChange={handleWalkinChange}
                                    rows={2}
                                    placeholder="e.g. Handle with care..."
                                    className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm resize-none"
                                />
                            </div>

                            {/* Price Preview */}
                            {walkinTotal && (
                                <div className="bg-slate-900 p-4 shadow-[4px_4px_0px_0px_rgba(14,165,233,1)]">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            {selectedService?.name} × {walkinForm.weight}kg
                                        </span>
                                        <span className="text-[10px] text-slate-400">
                                            ₱{Number(selectedService?.price_per_kg).toFixed(2)}/kg
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center border-t border-white/10 pt-2">
                                        <span className="text-xs font-black uppercase text-white">Total</span>
                                        <span className="text-2xl font-black text-sky-400">₱{walkinTotal}</span>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={walkinLoading}
                                    className="flex-1 bg-sky-600 text-white py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors disabled:opacity-50"
                                >
                                    {walkinLoading ? 'Creating...' : '+ Create Walk-in Order'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowWalkin(false)}
                                    className="flex-1 bg-slate-100 text-slate-700 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* HERO SECTION */}
            <section className="bg-slate-900 text-white py-16 px-4 relative overflow-hidden">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center relative z-10">
                    <div className="text-center md:text-left mb-8 md:mb-0">
                        <div className="flex items-center gap-3 mb-4 justify-center md:justify-start">
                            <span className="h-px w-8 bg-sky-500"></span>
                            <p className="text-[10px] font-black text-sky-500 uppercase tracking-[0.4em]">Internal Management</p>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none">
                            Staff <span className="text-sky-500">Dashboard</span>
                        </h1>
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-4">
                            {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} |
                            <span className="text-white ml-2 italic">{currentTime.toLocaleTimeString()}</span>
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <button className="bg-transparent border-2 border-white text-white px-8 py-4 font-black uppercase text-xs tracking-[0.2em] hover:bg-white hover:text-slate-900 transition-all duration-300">
                            View Reports
                        </button>
                        <button
                            onClick={openWalkin}
                            className="bg-sky-600 border-2 border-sky-600 text-white px-8 py-4 font-black uppercase text-xs tracking-[0.2em] hover:bg-sky-700 transition-all shadow-[6px_6px_0px_0px_rgba(255,255,255,0.2)]"
                        >
                            + Walk-in Order
                        </button>
                    </div>
                </div>
                <div className="absolute -bottom-6 -right-10 text-8xl font-black text-white/5 select-none uppercase tracking-tighter">DASHBOARD</div>
            </section>

            {/* STATS SECTION */}
            <section className="max-w-7xl mx-auto px-4 -mt-10 relative z-20">
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1,2,3,4].map(i => (
                            <div key={i} className="bg-white border-b-4 border-slate-200 p-8 shadow-xl animate-pulse h-32" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {statCards.map((stat, index) => (
                            <div key={index} className="bg-white border-b-4 border-slate-900 p-8 shadow-xl group hover:-translate-y-2 transition-all duration-300">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
                                        <p className="text-4xl font-black text-slate-900 tracking-tighter">{stat.value}</p>
                                    </div>
                                    <div className={`p-3 border-2 ${stat.color} ${stat.text}`}>
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={stat.icon} />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* MAIN CONTENT */}
            <section className="max-w-7xl mx-auto px-4 py-20 grid grid-cols-1 lg:grid-cols-3 gap-12">

                {/* LIVE WORKFLOW TABLE */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="flex items-center gap-4">
                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic">Live Workflow</h2>
                        <div className="flex-grow h-px bg-slate-200"></div>
                    </div>
                    <div className="bg-white border-2 border-slate-200 overflow-hidden shadow-sm">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em]">
                                    <th className="px-6 py-5">Order</th>
                                    <th className="px-6 py-5">Customer / Service</th>
                                    <th className="px-6 py-5">Status</th>
                                    <th className="px-6 py-5 text-right">Date</th>
                                </tr>
                            </thead>
                            <tbody className="text-xs font-bold text-slate-700">
                                {loading ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-slate-400 uppercase tracking-widest text-[10px] animate-pulse">
                                            Loading orders...
                                        </td>
                                    </tr>
                                ) : recentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-slate-400 uppercase tracking-widest text-[10px]">
                                            No orders yet.
                                        </td>
                                    </tr>
                                ) : (
                                    recentOrders.map((order) => (
                                        <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-6 font-black text-sky-600 tracking-tighter">
                                                #{String(order.id).padStart(4, '0')}
                                            </td>
                                            <td className="px-6 py-6">
                                                <div className="flex flex-col">
                                                    <span className="text-slate-900 uppercase tracking-wide">{order.user?.name}</span>
                                                    <span className="text-[9px] font-black uppercase text-slate-400">{order.service?.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6">
                                                <span className={`px-3 py-1 text-[9px] font-black uppercase border-2 ${getStatusStyle(order.status)}`}>
                                                    {order.status || 'Processing'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-6 text-right font-black text-slate-400">
                                                {formatDate(order.scheduled_date)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* SIDEBAR WIDGETS */}
                <div className="space-y-8">
                    <div className="flex items-center gap-4">
                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic">Stats</h2>
                        <div className="flex-grow h-px bg-slate-200"></div>
                    </div>
                    <div className="bg-slate-900 p-8 border-l-8 border-sky-500 text-white shadow-2xl">
                        <h3 className="text-sky-500 font-black uppercase tracking-widest text-xs mb-6">System Overview</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-white/10 pb-3">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Customers</span>
                                <span className="text-xl font-black text-white">{loading ? '...' : stats?.total_customers}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-white/10 pb-3">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Orders</span>
                                <span className="text-xl font-black text-white">{loading ? '...' : stats?.total_orders}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Revenue</span>
                                <span className="text-xl font-black text-sky-400">₱{loading ? '...' : Number(stats?.total_revenue).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white border-2 border-slate-900 p-6 space-y-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Cleanliness Score</span>
                            <span className="text-xs font-black text-emerald-600 uppercase">98% Optimal</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Folding Accuracy</span>
                            <span className="text-xs font-black text-sky-600 uppercase">High Precision</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Quality Check</span>
                            <span className="text-xs font-black text-indigo-600 uppercase">Pass</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Dashboard;