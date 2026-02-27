import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { authService, orderService } from '../services/api';

const CustomerLayout = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const [user, setUser] = useState(null);
    const [latestOrder, setLatestOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    const steps = ["Pending", "Washing", "Folding", "Ready", "Completed"];

    const menuItems = [
        { name: 'Account Overview', path: '/customer/home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
        { name: 'Book a Service', path: '/customer/book', icon: 'M12 4v16m8-8H4' },
        { name: 'My Order History', path: '/customer/my-orders', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
        { name: 'Price Calculator', path: '/customer/calculator', icon: 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z' },
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const userRes = await authService.getUser();
                setUser(userRes.data);

                const ordersRes = await orderService.getAll();
                if (ordersRes.data.length > 0) {
                    // Get the most recent non-completed order first, else show latest
                    const active = ordersRes.data.find(o => o.status !== 'Completed');
                    setLatestOrder(active || ordersRes.data[0]);
                }
            } catch (err) {
                console.error('Failed to fetch customer data', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const orderStatus = latestOrder?.status || null;
    const currentStepIndex = steps.indexOf(orderStatus);

    const getStepStyle = (index) => {
        if (!orderStatus) return { box: 'bg-white border-slate-200 text-slate-300', label: 'text-slate-300' };
        const isActive = currentStepIndex >= index;
        const isCompleted = orderStatus === 'Completed';

        if (isCompleted) {
            return {
                box: 'bg-green-600 border-green-600 text-white shadow-[0_0_20px_rgba(34,197,94,0.4)]',
                label: 'text-green-600',
            };
        }
        return {
            box: isActive
                ? 'bg-slate-900 border-slate-900 text-white shadow-[0_0_20px_rgba(14,165,233,0.3)]'
                : 'bg-white border-slate-200 text-slate-300',
            label: isActive ? 'text-slate-900' : 'text-slate-300',
        };
    };

    const getLineStyle = (index) => {
        if (!orderStatus) return '0%';
        if (orderStatus === 'Completed') return '100%';
        return currentStepIndex > index ? '100%' : '0%';
    };

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-sky-500 selection:text-white">
            <Navbar />

            {/* QUICK INFO TICKER */}
            <div className="bg-sky-600 text-white py-2 overflow-hidden border-b-2 border-slate-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center text-[9px] font-black uppercase tracking-[0.3em]">
                    <p className="animate-pulse">Next Pickup Window: Tomorrow 8:00 AM — 10:00 AM</p>
                    <div className="hidden md:flex items-center gap-4">
                        <span className="text-sky-200">
                            Loyalty Status: {loading ? '...' : user?.loyalty_points >= 200 ? 'Gold Member' : 'Silver Member'}
                        </span>
                        <span className="bg-white text-sky-600 px-2 tracking-normal">
                            {loading ? '...' : user?.loyalty_points || 0} PTS
                        </span>
                    </div>
                </div>
            </div>

            <main className="flex-grow">
                {/* DYNAMIC ORDER TRACKER */}
                <section className="bg-white border-b-2 border-slate-200 py-10 px-4">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-10">
                            <div className="md:w-1/4">
                                <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 leading-none">
                                    Current <br/>
                                    <span className={`italic ${orderStatus === 'Completed' ? 'text-green-600' : 'text-sky-600'}`}>
                                        Progress
                                    </span>
                                </h3>
                                {latestOrder ? (
                                    <div className="mt-2">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            Order #{String(latestOrder.id).padStart(4, '0')}
                                        </p>
                                        {orderStatus === 'Completed' && (
                                            <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mt-1">
                                                ✅ Completed!
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">
                                        No active order
                                    </p>
                                )}
                            </div>

                            {/* STEPS */}
                            <div className="flex flex-grow max-w-3xl items-center relative">
                                {steps.map((step, index) => {
                                    const style = getStepStyle(index);
                                    return (
                                        <React.Fragment key={step}>
                                            <div className="flex flex-col items-center relative z-10">
                                                <div className={`w-12 h-12 flex items-center justify-center border-2 font-black text-xs transition-all duration-700 ${style.box}`}>
                                                    {orderStatus === 'Completed'
                                                        ? <span className="text-base">✓</span>
                                                        : `0${index + 1}`
                                                    }
                                                </div>
                                                <span className={`absolute -bottom-8 text-[10px] font-black uppercase tracking-tighter whitespace-nowrap transition-all duration-700 ${style.label}`}>
                                                    {step}
                                                </span>
                                            </div>
                                            {index !== steps.length - 1 && (
                                                <div className="flex-grow h-1 mx-[-2px] bg-slate-100 relative overflow-hidden">
                                                    <div
                                                        className={`absolute inset-0 transition-all duration-1000 ease-in-out ${orderStatus === 'Completed' ? 'bg-green-500' : 'bg-sky-500'}`}
                                                        style={{ width: getLineStyle(index) }}
                                                    ></div>
                                                </div>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="flex flex-col lg:flex-row gap-12">

                        {/* SIDEBAR NAVIGATION */}
                        <aside className="w-full lg:w-72 space-y-6">
                            <nav className="space-y-2">
                                {menuItems.map((item) => {
                                    const isCurrent = location.pathname === item.path;
                                    return (
                                        <button
                                            key={item.name}
                                            onClick={() => navigate(item.path)}
                                            className={`w-full flex items-center gap-4 px-6 py-4 text-[11px] font-black uppercase tracking-widest border-2 transition-all
                                            ${isCurrent
                                                ? 'bg-slate-900 border-slate-900 text-white shadow-[5px_5px_0px_0px_rgba(14,165,233,1)]'
                                                : 'bg-white border-slate-200 text-slate-500 hover:border-slate-900 hover:text-slate-900 hover:shadow-[5px_5px_0px_0px_rgba(226,232,240,1)]'}`}
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
                                            </svg>
                                            {item.name}
                                        </button>
                                    );
                                })}
                            </nav>

                            <div className="p-8 bg-amber-400 border-2 border-slate-900 relative overflow-hidden group shadow-[6px_6px_0px_0px_rgba(15,23,42,1)]">
                                <h4 className="text-slate-900 font-black uppercase text-sm tracking-tighter leading-none mb-3 relative z-10 italic">Premium Care</h4>
                                <p className="text-slate-900/80 text-[10px] font-bold uppercase leading-tight mb-5 relative z-10">
                                    Delicate fabrics? Our signature <span className="text-slate-900 underline">Handwash service</span> ensures zero machine damage.
                                </p>
                                <button
                                    onClick={() => navigate('/customer/book')}
                                    className="w-full bg-slate-900 text-white py-3 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-slate-900 transition-colors relative z-10"
                                >
                                    Upgrade Now
                                </button>
                                <div className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-125 transition-transform duration-700">
                                    <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                                    </svg>
                                </div>
                            </div>
                        </aside>

                        {/* MAIN CONTENT AREA */}
                        <div className="flex-grow">
                            <div className="bg-white border-2 border-slate-900 p-10 min-h-[600px] shadow-[10px_10px_0px_0px_rgba(14,165,233,1)] relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-full -mr-16 -mt-16 z-0"></div>
                                <div className="relative z-10">
                                    {children}
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </main>

            <button className="fixed bottom-8 right-8 bg-sky-600 text-white p-5 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-900 transition-all z-50 group">
                <div className="flex items-center gap-3">
                    <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 text-[10px] font-black uppercase tracking-widest">Help & Feedback</span>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                </div>
            </button>

            <Footer />
        </div>
    );
};

export default CustomerLayout;