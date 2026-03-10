import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatBubble from '../components/ChatBubble';
import { authService, orderService } from '../services/api';

import img1 from '../assets/img1.png';
import img2 from '../assets/img2.png';
import img3 from '../assets/img3.png';
import img5 from '../assets/img5.png';
import mascot from '../assets/mascot.png';

// SVG Icons
const Icons = {
    home:       'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
    book:       'M12 4v16m8-8H4',
    orders:     'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    calculator: 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z',
    clock:      'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    location:   'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z',
    star:       'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
    users:      'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
    bolt:       'M13 10V3L4 14h7v7l9-11h-7z',
    check:      'M5 13l4 4L19 7',
    washer:     'M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18',
    chat:       'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
    sparkle:    'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
    close:      'M6 18L18 6M6 6l12 12',
};

const Icon = ({ path, className = 'w-5 h-5', filled = false }) => (
    <svg className={className} fill={filled ? 'currentColor' : 'none'} stroke={filled ? 'none' : 'currentColor'} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path} />
    </svg>
);

// Mascot messages pool
const mascotMessages = [
    { text: "Hey there! 👋 Welcome to CleaningBliss! I'm Bubbles, your laundry buddy!", sub: "Tap me anytime for tips!" },
    { text: "Did you know? You earn loyalty points every time your order is completed! 🌟", sub: "Points = Discounts!" },
    { text: "Fresh clothes, fresh start! 👕 Book a service and let us handle the rest!", sub: "We'll make it sparkle ✨" },
    { text: "Vroom vroom! 🛒 Your laundry is in good hands with our professional team!", sub: "San Fernando's #1 Laundry" },
    { text: "Pro tip: Book before 10AM for same-day service! ⚡", sub: "Get it back by 6PM today!" },
    { text: "Our Regular Wash starts at just ₱50/kg! 💧 Quality clean, affordable price!", sub: "Book a service now →" },
    { text: "Need Handwash for delicate fabrics? We've got you covered! 🫧", sub: "Zero machine damage guaranteed!" },
    { text: "Check your order progress anytime in the tracker above! 📍", sub: "We keep you updated!" },
];

const MascotBubble = ({ userName }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [msgIndex, setMsgIndex] = useState(0);
    const [hasGreeted, setHasGreeted] = useState(false);
    const [bounce, setBounce] = useState(false);
    const timeoutRef = useRef(null);

    // Auto-greet after 2 seconds on first load
    useEffect(() => {
        const greetTimer = setTimeout(() => {
            if (!hasGreeted) {
                setIsOpen(true);
                setHasGreeted(true);
                // Custom welcome message
                setMsgIndex(-1);
            }
        }, 2000);
        return () => clearTimeout(greetTimer);
    }, []);

    // Auto-close after 6 seconds
    useEffect(() => {
        if (isOpen) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => setIsOpen(false), 6000);
        }
        return () => clearTimeout(timeoutRef.current);
    }, [isOpen, msgIndex]);

    // Idle bounce every 5 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            if (!isOpen) {
                setBounce(true);
                setTimeout(() => setBounce(false), 800);
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [isOpen]);

    const handleTap = () => {
        if (isOpen) {
            // Cycle to next message
            setMsgIndex(i => (i + 1) % mascotMessages.length);
        } else {
            setIsOpen(true);
            setMsgIndex(prev => (prev + 1) % mascotMessages.length);
        }
    };

    const currentMsg = msgIndex === -1
        ? { text: `Welcome back, ${userName || 'friend'}! 👋 I'm Bubbles, your laundry buddy!`, sub: "Tap me for tips & tricks!" }
        : mascotMessages[msgIndex];

    return (
        <div className="fixed bottom-28 left-6 z-50 flex flex-col items-start gap-2">

            {/* Speech Bubble */}
            {isOpen && (
                <div className="relative mb-1 animate-fade-in">
                    {/* Bubble container */}
                    <div className="bg-white border-2 border-sky-500 shadow-[4px_4px_0px_0px_rgba(14,165,233,0.5)] max-w-[220px] p-4 relative">
                        {/* Close button */}
                        <button
                            onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
                            className="absolute top-2 right-2 text-slate-400 hover:text-slate-700 transition-colors"
                        >
                            <Icon path={Icons.close} className="w-3 h-3" />
                        </button>

                        {/* Top accent */}
                        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-sky-600 via-sky-400 to-sky-600"></div>

                        <p className="text-[11px] font-black text-slate-900 leading-relaxed pr-4 mb-1">
                            {currentMsg.text}
                        </p>
                        <p className="text-[9px] font-bold uppercase tracking-widest text-sky-500">
                            {currentMsg.sub}
                        </p>

                        {/* Tap hint */}
                        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                            <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold">Tap for more tips</p>
                            <div className="flex gap-1">
                                {mascotMessages.map((_, i) => (
                                    <div key={i} className={`w-1 h-1 rounded-full transition-all ${i === (msgIndex < 0 ? 0 : msgIndex % mascotMessages.length) ? 'bg-sky-500 w-3' : 'bg-slate-200'}`}></div>
                                ))}
                            </div>
                        </div>

                        {/* Pointer triangle pointing down-left toward mascot */}
                        <div className="absolute -bottom-3 left-6 w-0 h-0"
                            style={{
                                borderLeft: '8px solid transparent',
                                borderRight: '8px solid transparent',
                                borderTop: '12px solid #0ea5e9',
                            }}
                        ></div>
                        <div className="absolute -bottom-2 left-7 w-0 h-0"
                            style={{
                                borderLeft: '6px solid transparent',
                                borderRight: '6px solid transparent',
                                borderTop: '10px solid white',
                            }}
                        ></div>
                    </div>
                </div>
            )}

            {/* Mascot Image */}
            <button
                onClick={handleTap}
                className="relative group focus:outline-none"
                style={{
                    animation: bounce ? 'mascotBounce 0.4s ease-in-out' : 'mascotFloat 3s ease-in-out infinite',
                }}
            >
                {/* Glow ring when open */}
                {isOpen && (
                    <div className="absolute inset-0 rounded-full bg-sky-400/20 blur-xl scale-150 animate-pulse"></div>
                )}

                <img
                    src={mascot}
                    alt="Bubbles the Mascot"
                    className="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-2xl group-hover:scale-110 transition-transform duration-300 relative z-10"
                    style={{ filter: 'drop-shadow(0 8px 24px rgba(14,165,233,0.4))' }}
                />

                {/* Tap hint badge when closed */}
                {!isOpen && (
                    <div className="absolute -top-1 -right-1 bg-sky-600 border-2 border-white text-white text-[8px] font-black uppercase px-1.5 py-0.5 animate-pulse z-20">
                        Hi!
                    </div>
                )}
            </button>

            {/* Inject keyframes */}
            <style>{`
                @keyframes mascotFloat {
                    0%, 100% { transform: translateY(0px) rotate(-2deg); }
                    50%       { transform: translateY(-12px) rotate(2deg); }
                }
                @keyframes mascotBounce {
                    0%, 100% { transform: scale(1); }
                    30%      { transform: scale(1.2) rotate(-5deg); }
                    60%      { transform: scale(0.95) rotate(3deg); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(8px) scale(0.95); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in {
                    animation: fadeIn 0.25s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

const CustomerLayout = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const [user, setUser] = useState(null);
    const [latestOrder, setLatestOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    const steps = [
        { label: 'Pending',   icon: Icons.clock },
        { label: 'Washing',   icon: Icons.washer },
        { label: 'Folding',   icon: Icons.sparkle },
        { label: 'Ready',     icon: Icons.star },
        { label: 'Completed', icon: Icons.check },
    ];

    const menuItems = [
        { name: 'Account Overview', path: '/customer/home',       icon: Icons.home },
        { name: 'Book a Service',   path: '/customer/book',       icon: Icons.book },
        { name: 'My Order History', path: '/customer/my-orders',  icon: Icons.orders },
        { name: 'Price Calculator', path: '/customer/calculator', icon: Icons.calculator },
        { name: 'My Vouchers', path: '/customer/vouchers', icon: '🎟️' }
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const userRes = await authService.getUser();
                setUser(userRes.data);
                const ordersRes = await orderService.getAll();
                if (ordersRes.data.length > 0) {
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
    const currentStepIndex = steps.findIndex(s => s.label === orderStatus);

    const getStepStyle = (index) => {
        if (!orderStatus) return { box: 'bg-white border-slate-200 text-slate-300', label: 'text-white', icon: 'text-slate-300' };
        const isActive = currentStepIndex >= index;
        const isCompleted = orderStatus === 'Completed';
        if (isCompleted) return {
            box: 'bg-emerald-600 border-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]',
            label: 'text-emerald-400', icon: 'text-white',
        };
        return {
            box: isActive ? 'bg-emerald-700 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-white border-slate-200 text-slate-300',
            label: isActive ? 'text-emerald-400' : 'text-white',
            icon: isActive ? 'text-white' : 'text-slate-300',
        };
    };

    const getLineStyle = (index) => {
        if (!orderStatus) return '0%';
        if (orderStatus === 'Completed') return '100%';
        return currentStepIndex > index ? '100%' : '0%';
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-r from-[#051b2e] via-[#082f49] to-[#051b2e] font-sans selection:bg-sky-500 selection:text-white">
            <Navbar />

            {/* QUICK INFO TICKER */}
            <div className="bg-gradient-to-r from-slate-900 via-sky-900 to-slate-900 text-white py-2.5 border-b-2 border-sky-600/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center text-[9px] font-black uppercase tracking-[0.3em]">
                    <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-pulse"></span>
                        <p>Next Pickup Window: Tomorrow 8:00 AM — 10:00 AM</p>
                    </div>
                    <div className="hidden md:flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-sky-300">
                            <Icon path={Icons.star} className="w-3 h-3" filled />
                            <span>{loading ? '...' : user?.loyalty_points >= 200 ? 'Gold Member' : 'Silver Member'}</span>
                        </div>
                        <span className="bg-sky-600 border border-sky-400 text-white px-3 py-0.5 tracking-normal font-black flex items-center gap-1">
                            <Icon path={Icons.sparkle} className="w-3 h-3" />
                            {loading ? '...' : user?.loyalty_points || 0} PTS
                        </span>
                    </div>
                </div>
            </div>

            <main className="flex-grow">

                {/* ORDER TRACKER */}
                <section className="relative overflow-hidden py-10 px-4"
                    style={{background: 'linear-gradient(135deg, #0f172a 0%, #0c4a6e 50%, #0f172a 100%)'}}>
                    <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(16,185,129,0.1) 40px, rgba(16,185,129,0.1) 41px), repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(16,185,129,0.1) 40px, rgba(16,185,129,0.1) 41px)'}}></div>
                    <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full -mr-40 -mt-40 blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-60 h-60 bg-emerald-600/10 rounded-full -ml-30 -mb-30 blur-3xl"></div>
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-sky-500/50 to-transparent"></div>

                    <div className="max-w-7xl mx-auto relative z-10">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-10">
                            <div className="md:w-1/4">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-1 h-10 bg-gradient-to-b from-sky-400 to-sky-600"></div>
                                    <div>
                                        <p className="text-[9px] font-black uppercase tracking-widest text-sky-400 mb-0.5">Live Tracking</p>
                                        <h3 className="text-xl font-black uppercase tracking-tighter text-white leading-none">
                                            Current <span className="text-sky-400 italic">Progress</span>
                                        </h3>
                                    </div>
                                </div>
                                {latestOrder ? (
                                    <div className="ml-3 pl-3 border-l border-sky-600/40">
                                        <div className="flex items-center gap-1.5 mb-1">
                                            <Icon path={Icons.orders} className="w-3 h-3 text-sky-400" />
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                Order #{String(latestOrder.id).padStart(4, '0')}
                                            </p>
                                        </div>
                                        <p className="text-[11px] font-black text-sky-300 uppercase tracking-wide">{latestOrder.service?.name}</p>
                                        {orderStatus === 'Completed' && (
                                            <div className="flex items-center gap-1 mt-1">
                                                <Icon path={Icons.check} className="w-3 h-3 text-emerald-400" />
                                                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">All done!</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="ml-3 pl-3 border-l border-sky-600/20">
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">No active order</p>
                                        <button onClick={() => navigate('/customer/book')} className="mt-2 text-[9px] font-black uppercase tracking-widest text-sky-400 hover:text-sky-300 transition-colors flex items-center gap-1">
                                            <Icon path={Icons.book} className="w-3 h-3" /> Book now
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-grow max-w-3xl items-center relative pb-8">
                                {steps.map((step, index) => {
                                    const style = getStepStyle(index);
                                    return (
                                        <React.Fragment key={step.label}>
                                            <div className="flex flex-col items-center relative z-10">
                                                <div className={`w-11 h-11 md:w-14 md:h-14 flex items-center justify-center border-2 font-black transition-all duration-700 ${style.box}`}>
                                                    <Icon path={step.icon} className={`w-5 h-5 md:w-6 md:h-6 ${style.icon}`} />
                                                </div>
                                                <span className={`absolute -bottom-7 text-[8px] md:text-[9px] font-black uppercase tracking-tighter whitespace-nowrap transition-all duration-700 ${style.label}`}>
                                                    {step.label}
                                                </span>
                                            </div>
                                            {index !== steps.length - 1 && (
                                                <div className="flex-grow h-0.5 mx-[-2px] bg-slate-300/30 relative overflow-hidden">
                                                    <div className={`absolute inset-0 transition-all duration-1000 ease-in-out ${currentStepIndex > index ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' : 'bg-gradient-to-r from-white to-white'}`} style={{ width: getLineStyle(index) }}></div>
                                                </div>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent"></div>
                </section>

                {/* PHOTO SHOWCASE */}
                <section className="bg-gradient-to-b from-slate-900 to-sky-950 py-16 px-4 overflow-hidden relative">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-px bg-gradient-to-r from-transparent via-sky-500 to-transparent"></div>
                    <div className="absolute top-0 left-1/4 w-64 h-64 bg-sky-600/5 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-sky-600/5 rounded-full blur-3xl"></div>
                    <div className="max-w-7xl mx-auto relative z-10">
                        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="h-px w-8 bg-sky-500"></span>
                                    <div className="flex items-center gap-1.5">
                                        <Icon path={Icons.location} className="w-3 h-3 text-sky-500" />
                                        <p className="text-[10px] font-black text-sky-500 uppercase tracking-[0.4em]">City of San Fernando, Pampanga</p>
                                    </div>
                                </div>
                                <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white leading-none">
                                    Our <span className="text-sky-500 italic">Shop</span>
                                </h2>
                            </div>
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest max-w-xs leading-relaxed border-l-2 border-sky-600/40 pl-4">
                                A clean, modern laundry experience right in the heart of Pampanga.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 h-auto md:h-[500px]">
                            <div className="col-span-2 row-span-2 relative group overflow-hidden border-2 border-sky-600/20 hover:border-sky-500 transition-all duration-500 shadow-[4px_4px_0px_0px_rgba(14,165,233,0.2)] hover:shadow-[8px_8px_0px_0px_rgba(14,165,233,0.4)]">
                                <img src={img5} alt="Exterior" className="w-full h-full object-cover min-h-[220px] group-hover:scale-105 transition-transform duration-700" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/95 via-slate-900/20 to-transparent"></div>
                                <div className="absolute top-4 left-4 bg-sky-600 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 border border-sky-400/50 flex items-center gap-1.5">
                                    <Icon path={Icons.location} className="w-3 h-3" /> Our Branch
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-sky-600/20">
                                    <h3 className="text-white font-black uppercase text-lg tracking-tighter leading-none mb-1">CleaningBliss</h3>
                                    <p className="text-sky-400 text-[10px] font-black uppercase tracking-widest">Laundry • Dry Cleaning • Service</p>
                                    <p className="text-slate-500 text-[10px] uppercase tracking-widest mt-1">San Fernando, Pampanga</p>
                                </div>
                            </div>
                            <div className="col-span-2 row-span-1 relative group overflow-hidden border-2 border-sky-600/20 hover:border-sky-500 transition-all duration-500 hover:shadow-[4px_4px_0px_0px_rgba(14,165,233,0.4)]">
                                <img src={img3} alt="Counter" className="w-full h-full object-cover min-h-[150px] group-hover:scale-105 transition-transform duration-700" />
                                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/20 to-transparent"></div>
                                <div className="absolute top-3 left-3 bg-slate-900/80 border border-sky-500/40 text-sky-400 text-[9px] font-black uppercase tracking-widest px-3 py-1 flex items-center gap-1.5">
                                    <Icon path={Icons.washer} className="w-3 h-3" /> Drop-off Counter
                                </div>
                                <div className="absolute bottom-3 left-3">
                                    <p className="text-white font-black uppercase text-sm tracking-tighter">Fast & Easy Drop-off</p>
                                    <p className="text-sky-300 text-[9px] uppercase tracking-widest">No waiting, just drop and go</p>
                                </div>
                            </div>
                            <div className="col-span-1 row-span-1 relative group overflow-hidden border-2 border-sky-600/20 hover:border-sky-400 transition-all duration-500 hover:shadow-[4px_4px_0px_0px_rgba(14,165,233,0.4)]">
                                <img src={img1} alt="Full Service" className="w-full h-full object-cover min-h-[150px] group-hover:scale-105 transition-transform duration-700" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent"></div>
                                <div className="absolute bottom-2 left-2 right-2">
                                    <p className="text-white font-black uppercase text-xs tracking-tighter leading-tight">Full Staff Service</p>
                                    <p className="text-sky-400 text-[9px] font-black uppercase tracking-widest flex items-center gap-1"><Icon path={Icons.users} className="w-3 h-3" /> Professional Team</p>
                                </div>
                            </div>
                            <div className="col-span-1 row-span-1 relative group overflow-hidden border-2 border-sky-600/20 hover:border-sky-400 transition-all duration-500 hover:shadow-[4px_4px_0px_0px_rgba(14,165,233,0.4)]">
                                <img src={img2} alt="Busy Day" className="w-full h-full object-cover min-h-[150px] group-hover:scale-105 transition-transform duration-700" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent"></div>
                                <div className="absolute bottom-2 left-2 right-2">
                                    <p className="text-white font-black uppercase text-xs tracking-tighter leading-tight">Always Busy</p>
                                    <p className="text-sky-400 text-[9px] font-black uppercase tracking-widest flex items-center gap-1"><Icon path={Icons.users} className="w-3 h-3" /> Trusted by many</p>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                            {[
                                { value: '500+', label: 'Happy Customers', icon: Icons.users },
                                { value: '5.0',  label: 'Average Rating',  icon: Icons.star },
                                { value: '2-3h', label: 'Avg Turnaround',  icon: Icons.bolt },
                                { value: '100%', label: 'Satisfaction',    icon: Icons.check },
                            ].map((stat, i) => (
                                <div key={i} className="bg-sky-600/10 border border-sky-600/30 p-4 text-center hover:bg-sky-600/20 hover:border-sky-500 transition-all group">
                                    <div className="flex justify-center mb-2">
                                        <Icon path={stat.icon} className="w-5 h-5 text-sky-500 group-hover:text-sky-300 transition-colors" filled={stat.icon === Icons.star} />
                                    </div>
                                    <p className="text-2xl font-black text-sky-400 group-hover:text-sky-300 transition-colors">{stat.value}</p>
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mt-1">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-96 h-px bg-gradient-to-r from-transparent via-sky-500 to-transparent"></div>
                </section>

                {/* MAIN CONTENT */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="flex flex-col lg:flex-row gap-12">
                        <aside className="w-full lg:w-72 space-y-6">
                            <nav className="space-y-2">
                                {menuItems.map((item) => {
                                    const isCurrent = location.pathname === item.path;
                                    return (
                                        <button key={item.name} onClick={() => navigate(item.path)}
                                            className={`w-full flex items-center gap-4 px-6 py-4 text-[11px] font-black uppercase tracking-widest border-2 transition-all
                                            ${isCurrent
                                                ? 'bg-slate-900 border-slate-900 text-white shadow-[5px_5px_0px_0px_rgba(14,165,233,1)]'
                                                : 'bg-white border-slate-200 text-slate-500 hover:border-sky-400 hover:text-sky-600 hover:shadow-[5px_5px_0px_0px_rgba(14,165,233,0.2)]'}`}
                                        >
                                            <Icon path={item.icon} className={`w-5 h-5 ${isCurrent ? 'text-sky-400' : 'text-current'}`} />
                                            {item.name}
                                        </button>
                                    );
                                })}
                            </nav>
                            <div className="p-6 bg-gradient-to-br from-slate-900 to-sky-950 border-2 border-sky-600/40 relative overflow-hidden group shadow-[6px_6px_0px_0px_rgba(14,165,233,0.3)]">
                                <div className="absolute top-0 right-0 w-20 h-20 bg-sky-500/10 rounded-full -mr-10 -mt-10 blur-xl"></div>
                                <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-sky-600/10 rounded-full blur-lg"></div>
                                <div className="flex items-center gap-2 mb-3 relative z-10">
                                    <Icon path={Icons.sparkle} className="w-4 h-4 text-sky-500" />
                                    <p className="text-[9px] font-black uppercase tracking-widest text-sky-500">Featured</p>
                                </div>
                                <h4 className="text-white font-black uppercase text-sm tracking-tighter leading-none mb-3 relative z-10 italic">Premium Care</h4>
                                <p className="text-slate-400 text-[10px] font-bold uppercase leading-tight mb-5 relative z-10">
                                    Delicate fabrics? Our <span className="text-sky-400 underline">Handwash service</span> ensures zero machine damage.
                                </p>
                                <button onClick={() => navigate('/customer/book')} className="w-full bg-sky-600 text-white py-3 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-slate-900 transition-colors relative z-10 border border-sky-500 shadow-[3px_3px_0px_0px_rgba(14,165,233,0.3)] flex items-center justify-center gap-2">
                                    <Icon path={Icons.sparkle} className="w-4 h-4" /> Upgrade Now
                                </button>
                            </div>
                        </aside>
                        <div className="flex-grow">
                            <div className="bg-white border-2 border-sky-200 p-6 md:p-10 min-h-[600px] shadow-[10px_10px_0px_0px_rgba(14,165,233,0.4)] relative overflow-hidden hover:shadow-[10px_10px_0px_0px_rgba(14,165,233,0.6)] transition-shadow">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-600 via-sky-400 to-sky-600"></div>
                                <div className="absolute top-0 right-0 w-40 h-40 bg-sky-50 rounded-bl-full -mr-20 -mt-20 z-0"></div>
                                <div className="relative z-10">{children}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* FLOATING MASCOT */}
            <MascotBubble userName={user?.name?.split(' ')[0]} />

           <ChatBubble user={user} />

            <Footer />
        </div>
    );
};

export default CustomerLayout;