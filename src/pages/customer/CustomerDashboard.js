import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, orderService } from '../../services/api';
import api from '../../services/api';

const slides = [
    {
        id: 1, type: 'promo', badge: '🔥 Limited Offer', title: 'First Wash', highlight: 'FREE!',
        subtitle: 'Book your first service and get it on us. No strings attached.', cta: 'Claim Now',
        bg: 'from-slate-900 via-sky-950 to-slate-900', accent: 'text-sky-400', border: 'border-sky-500',
        dot: 'bg-sky-500', glow: 'rgba(14,165,233,0.3)',
    },
    {
        id: 2, type: 'promo', badge: '⭐ Loyalty Reward', title: 'Earn Points', highlight: 'Every Wash!',
        subtitle: 'Get loyalty points for every order. Redeem for discounts and freebies.', cta: 'View My Points',
        bg: 'from-slate-900 via-amber-950 to-slate-900', accent: 'text-amber-400', border: 'border-amber-500',
        dot: 'bg-amber-500', glow: 'rgba(245,158,11,0.3)',
    },
    {
        id: 3, type: 'service', badge: '👕 Regular Wash', title: 'Everyday', highlight: '₱50/kg',
        subtitle: 'Standard washing and drying for your everyday clothes. Fast and reliable.', cta: 'Book Now',
        bg: 'from-sky-950 via-slate-900 to-sky-950', accent: 'text-sky-300', border: 'border-sky-400',
        dot: 'bg-sky-400', glow: 'rgba(56,189,248,0.3)',
    },
    {
        id: 4, type: 'service', badge: '✨ Handwash Premium', title: 'Delicate', highlight: 'Fabric Care',
        subtitle: 'Gentle handwash for silk, satin, and delicate garments. Zero machine stress.', cta: 'Book Now',
        bg: 'from-slate-900 via-indigo-950 to-slate-900', accent: 'text-indigo-300', border: 'border-indigo-400',
        dot: 'bg-indigo-400', glow: 'rgba(99,102,241,0.3)',
    },
    {
        id: 5, type: 'promo', badge: '📱 Real-time Tracking', title: 'Track Your', highlight: 'Progress!',
        subtitle: 'Monitor your laundry from wash to fold in real-time. We\'ll notify you the moment it\'s ready.',
        cta: 'View Progress', bg: 'from-slate-900 via-sky-900 to-slate-900', accent: 'text-sky-200',
        border: 'border-sky-300', dot: 'bg-sky-300', glow: 'rgba(14,165,233,0.2)',
    },
];

const Carousel = ({ navigate }) => {
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);
    const next = useCallback(() => setCurrent(c => (c + 1) % slides.length), []);
    const prev = () => setCurrent(c => (c - 1 + slides.length) % slides.length);
    useEffect(() => {
        if (paused) return;
        const timer = setInterval(next, 4000);
        return () => clearInterval(timer);
    }, [paused, next]);
    const slide = slides[current];
    return (
        <div className="relative overflow-hidden border-2 border-sky-600/40 shadow-[6px_6px_0px_0px_rgba(14,165,233,0.4)]"
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <div className={`bg-gradient-to-br ${slide.bg} px-6 py-8 md:px-14 md:py-12 transition-all duration-700 relative overflow-hidden min-h-[200px] md:min-h-[240px]`}>
                <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-sky-600/10 blur-2xl"></div>
                <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-sky-500/10 blur-2xl"></div>
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-sky-500 to-transparent opacity-60"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex-grow">
                        <div className={`inline-flex items-center gap-2 border ${slide.border} bg-white/5 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-white/80 mb-4`}>
                            {slide.badge}
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white leading-none mb-1">{slide.title}</h2>
                        <h2 className={`text-3xl md:text-5xl font-black uppercase tracking-tighter leading-none mb-5 ${slide.accent}`}
                            style={{textShadow: `0 0 30px ${slide.glow}`}}>{slide.highlight}</h2>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider leading-relaxed max-w-sm">{slide.subtitle}</p>
                    </div>
                    <div className="flex-shrink-0 flex flex-col gap-3">
                        <button onClick={() => navigate('/customer/book')}
                            className={`border-2 ${slide.border} text-white px-8 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-sky-600 hover:border-sky-600 transition-all whitespace-nowrap shadow-[4px_4px_0px_0px_rgba(14,165,233,0.3)]`}>
                            {slide.cta} →
                        </button>
                        <p className={`text-[9px] font-black uppercase tracking-widest text-center ${slide.accent} opacity-60`}>CleaningBliss</p>
                    </div>
                </div>
            </div>
            <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-slate-900/70 border border-sky-600/40 hover:bg-sky-600 text-white flex items-center justify-center transition-all z-20">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-slate-900/70 border border-sky-600/40 hover:bg-sky-600 text-white flex items-center justify-center transition-all z-20">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
                {slides.map((s, i) => (
                    <button key={i} onClick={() => setCurrent(i)}
                        className={`transition-all duration-300 rounded-full ${i === current ? 'w-6 h-2 bg-sky-500' : 'w-2 h-2 bg-white/20 hover:bg-sky-500/50'}`} />
                ))}
            </div>
            <div className="absolute top-3 right-3 bg-slate-900/70 border border-sky-600/30 text-sky-400 text-[9px] font-black uppercase tracking-widest px-2 py-1 z-20">
                {current + 1} / {slides.length}
            </div>
        </div>
    );
};

// ── Voucher Card Component ────────────────────────────────────────────────────
const VoucherPlatform = ({ user, navigate }) => {
    const [vouchers, setVouchers]     = useState([]);
    const [claiming, setClaiming]     = useState(false);
    const [error, setError]           = useState('');
    const [copied, setCopied]         = useState(null);
    const [showPopup, setShowPopup]   = useState(false);
    const [newVoucher, setNewVoucher] = useState(null);
    const [localPoints, setLocalPoints] = useState(user?.loyalty_points ?? 0);

    useEffect(() => {
        setLocalPoints(user?.loyalty_points ?? 0);
    }, [user]);

    useEffect(() => {
    const fetchVouchers = async () => {
        try {
            // Update this to use the full path if your api.js doesn't include it
            const res = await api.get('/vouchers'); 
            setVouchers(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Voucher fetch error:", err);
        }
    };
    fetchVouchers();
}, [localPoints]); // Added localPoints so it refreshes after you claim

    const activeVouchers = vouchers.filter(v => v.status === 'active');
    const points         = localPoints;
    const progress       = Math.min((points / 100) * 100, 100);
    const canClaim       = points >= 100 && activeVouchers.length < 3;

    const handleClaim = async () => {
    setError('');
    setClaiming(true);
    try {
        const res = await api.post('/vouchers/claim');
        
        // We use 'remaining_points' because that's what our VoucherController returns 
        setNewVoucher(res.data.voucher);
        setLocalPoints(res.data.remaining_points); 
        
        setShowPopup(true);
        
        // Refresh the list immediately
        const vRes = await api.get('/vouchers');
        setVouchers(vRes.data);
    } catch (err) {
        // Use .message because we updated the Controller to return 'message'
        setError(err.response?.data?.message || 'Failed to claim voucher.');
    } finally { 
        setClaiming(false); 
    }
};

    const handleCopy = (code) => {
        navigator.clipboard.writeText(code);
        setCopied(code);
        setTimeout(() => setCopied(null), 2000);
    };

    const formatExpiry = (dateStr) => {
        const diff = Math.floor((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
        if (diff < 0)   return 'Expired';
        if (diff === 0) return 'Expires today!';
        if (diff === 1) return 'Expires tomorrow';
        return `${diff}d left`;
    };

    return (
        <>
            {/* ── VOUCHER CLAIMED POPUP ─────────────────────────── */}
            {showPopup && newVoucher && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
                    style={{animation: 'fadeIn 0.2s ease-out'}}>
                    <div className="bg-white w-full max-w-sm border-4 border-sky-600 shadow-[12px_12px_0px_0px_rgba(14,165,233,0.4)]"
                        style={{animation: 'popIn 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards'}}>
                        <div className="bg-gradient-to-r from-slate-900 to-sky-900 px-6 py-6 text-center relative overflow-hidden">
                            <div className="absolute inset-0 opacity-10"
                                style={{backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)', backgroundSize: '24px 24px'}}></div>
                            <div className="text-5xl mb-2" style={{animation: 'voucherBounce 0.6s ease infinite alternate'}}>🎟️</div>
                            <h2 className="text-white font-black text-lg uppercase tracking-widest">Voucher Claimed!</h2>
                            <p className="text-sky-300 text-[10px] font-bold uppercase tracking-widest mt-1">20% off your next order</p>
                        </div>
                        <div className="p-6">
                            <div className="bg-sky-50 border-2 border-dashed border-sky-400 p-4 text-center mb-4">
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Your Voucher Code</p>
                                <p className="text-2xl font-black text-slate-900 tracking-widest mb-3">{newVoucher.code}</p>
                                <button onClick={() => handleCopy(newVoucher.code)}
                                    className="bg-sky-600 text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all border-2 border-sky-500">
                                    {copied === newVoucher.code ? '✓ Copied!' : 'Copy Code'}
                                </button>
                            </div>
                            <div className="space-y-1.5 mb-5 text-[10px] font-black uppercase tracking-widest">
                                <div className="flex justify-between"><span className="text-slate-400">Discount</span><span className="text-emerald-600">20% Off</span></div>
                                <div className="flex justify-between"><span className="text-slate-400">Valid for</span><span className="text-slate-900">7 Days</span></div>
                                <div className="flex justify-between"><span className="text-slate-400">Points used</span><span className="text-red-500">-100 pts</span></div>
                                <div className="flex justify-between"><span className="text-slate-400">Remaining</span><span className="text-sky-600">{points} pts</span></div>
                            </div>
                            <button onClick={() => setShowPopup(false)}
                                className="w-full bg-sky-600 text-white py-3 font-black text-[11px] uppercase tracking-widest hover:bg-slate-900 transition-all border-2 border-sky-500 shadow-[4px_4px_0px_0px_rgba(14,165,233,0.4)]">
                                Awesome, Got It! 🎉
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── VOUCHER SECTION CARD ──────────────────────────── */}
            <div className="border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-white overflow-hidden">

                {/* Header */}
                <div className="bg-gradient-to-r from-slate-900 to-amber-900 px-5 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🎟️</span>
                        <div>
                            <p className="text-white font-black text-sm uppercase tracking-widest leading-none">My Vouchers</p>
                            <p className="text-amber-300 text-[9px] font-bold uppercase tracking-widest mt-0.5">100 pts = 20% off voucher</p>
                        </div>
                    </div>
                    <button onClick={() => navigate('/customer/vouchers')}
                        className="text-[9px] font-black uppercase tracking-widest text-amber-300 hover:text-white transition-colors border border-amber-600/40 px-3 py-1.5 hover:bg-amber-600/30">
                        View All →
                    </button>
                </div>

                <div className="p-5">
                    {/* Points progress */}
                    <div className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2">
                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Loyalty Points</span>
                                {points >= 100 && (
                                    <span className="bg-emerald-500 text-white text-[8px] font-black uppercase tracking-widest px-2 py-0.5 animate-pulse">
                                        Ready!
                                    </span>
                                )}
                            </div>
                            <span className="text-lg font-black text-amber-600">{points} <span className="text-[10px] text-slate-400">/ 100</span></span>
                        </div>
                        <div className="h-3 bg-slate-100 border border-slate-200 overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-700 relative"
                                style={{width: `${progress}%`}}>
                                {progress > 10 && (
                                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                                )}
                            </div>
                        </div>
                        <div className="flex justify-between mt-1">
                            <p className="text-[8px] font-bold uppercase tracking-widest text-slate-400">0 pts</p>
                            <p className="text-[8px] font-bold uppercase tracking-widest text-amber-500">
                                {canClaim ? '🎉 Claim now!' : `${Math.max(0, 100 - points)} pts to go`}
                            </p>
                            <p className="text-[8px] font-bold uppercase tracking-widest text-slate-400">100 pts</p>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 px-3 py-2 mb-3">
                            <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">{error}</p>
                        </div>
                    )}

                    {/* Active vouchers preview */}
                    {activeVouchers.length > 0 && (
                        <div className="mb-4 space-y-2">
                            {activeVouchers.slice(0, 2).map(v => (
                                <div key={v.id} className="bg-white border-2 border-amber-200 flex items-center justify-between px-3 py-2.5 relative overflow-hidden">
                                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-400"></div>
                                    <div className="pl-3">
                                        <p className="text-sm font-black text-slate-900 tracking-widest">{v.code}</p>
                                        <p className="text-[9px] font-bold text-amber-600 uppercase tracking-widest">
                                            20% Off · ⏰ {formatExpiry(v.expires_at)}
                                        </p>
                                    </div>
                                    <button onClick={() => handleCopy(v.code)}
                                        className="bg-amber-500 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 hover:bg-slate-900 transition-all flex-shrink-0">
                                        {copied === v.code ? '✓' : 'Copy'}
                                    </button>
                                </div>
                            ))}
                            {activeVouchers.length > 2 && (
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 text-center">
                                    +{activeVouchers.length - 2} more voucher{activeVouchers.length - 2 > 1 ? 's' : ''} →{' '}
                                    <button onClick={() => navigate('/customer/vouchers')} className="text-amber-600 hover:underline">View all</button>
                                </p>
                            )}
                        </div>
                    )}

                    {/* No vouchers empty state */}
                    {activeVouchers.length === 0 && (
                        <div className="text-center py-4 mb-4 border-2 border-dashed border-amber-200 bg-amber-50/50">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">No active vouchers</p>
                            <p className="text-[9px] text-slate-300 font-bold uppercase tracking-widest mt-0.5">Earn points to claim one!</p>
                        </div>
                    )}

                    {/* Claim button */}
                    <button onClick={handleClaim} disabled={!canClaim || claiming}
                        className={`w-full py-3 font-black text-[10px] uppercase tracking-widest transition-all border-2
                            ${canClaim
                                ? 'bg-amber-500 text-white border-amber-400 hover:bg-slate-900 hover:border-slate-900 shadow-[4px_4px_0px_0px_rgba(245,158,11,0.4)] active:shadow-none active:translate-x-0.5 active:translate-y-0.5'
                                : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            }`}>
                        {claiming ? (
                            <span className="flex items-center justify-center gap-2">
                                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Claiming...
                            </span>
                        ) : activeVouchers.length >= 3
                            ? '🎟️ Max 3 Vouchers — Use one first!'
                            : !canClaim
                            ? `🔒 Need ${Math.max(0, 100 - points)} More Points`
                            : '🎟️ Claim 20% Off Voucher'
                        }
                    </button>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes popIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
                @keyframes voucherBounce { from { transform: translateY(0); } to { transform: translateY(-8px); } }
            `}</style>
        </>
    );
};

const CustomerDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser]         = useState(null);
    const [orders, setOrders]     = useState([]);
    const [loading, setLoading]   = useState(true);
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
                const unnotified = ordersRes.data.find(o => o.status === 'Completed' && !o.notified);
                if (unnotified) setReadyPopup(unnotified);
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
            } finally { setLoading(false); }
        };
        fetchData();
    }, []);

    const dismissPopup = async () => {
        try { await api.patch(`/orders/${readyPopup.id}/notified`); }
        catch (_) {}
        finally { setReadyPopup(null); }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Pending':   return 'bg-amber-50 text-amber-700 border-amber-300';
            case 'Washing':   return 'bg-sky-50 text-sky-700 border-sky-300';
            case 'Folding':   return 'bg-indigo-50 text-indigo-700 border-indigo-300';
            case 'Ready':     return 'bg-sky-100 text-sky-800 border-sky-400';
            case 'Completed': return 'bg-slate-100 text-slate-600 border-slate-300';
            default:          return 'bg-slate-100 text-slate-500 border-slate-300';
        }
    };

    const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-PH', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });

    const activeOrders    = orders.filter(o => o.status !== 'Completed');
    const completedOrders = orders.filter(o => o.status === 'Completed');

    if (loading) return (
        <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading Dashboard...</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-8">

            {/* COMPLETED ORDER POPUP */}
            {readyPopup && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-md border-2 border-sky-600 shadow-[12px_12px_0px_0px_rgba(14,165,233,0.5)] text-center overflow-hidden">
                        <div className="bg-gradient-to-br from-sky-600 to-sky-800 py-8 px-10 relative overflow-hidden">
                            <div className="absolute -top-6 -left-6 w-24 h-24 bg-sky-400/20 rounded-full blur-xl"></div>
                            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-sky-900/40 rounded-full blur-xl"></div>
                            <div className="text-5xl mb-3 relative z-10">🎉</div>
                            <h2 className="text-2xl font-black uppercase tracking-tighter text-white relative z-10 leading-none">Laundry<br/>Complete!</h2>
                        </div>
                        <div className="p-8">
                            <p className="text-[10px] font-black uppercase tracking-widest text-sky-600 mb-1">
                                Order #{String(readyPopup.id).padStart(4, '0')} — {readyPopup.service?.name}
                            </p>
                            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                                Thank you for choosing <span className="font-black text-sky-600">CleaningBliss</span>! Your laundry has been completed. 👕✨
                            </p>
                            <div className="bg-sky-50 border-2 border-sky-200 p-4 mb-6 shadow-[4px_4px_0px_0px_rgba(14,165,233,0.3)]">
                                <p className="text-[10px] font-black uppercase tracking-widest text-sky-600 mb-1">🌟 Loyalty Points Earned</p>
                                <p className="text-4xl font-black text-sky-600">+{Math.floor(readyPopup.total_price / 10)} PTS</p>
                                <p className="text-[10px] text-sky-400 uppercase tracking-widest mt-1">Added to your account!</p>
                            </div>
                            <button onClick={dismissPopup}
                                className="w-full bg-sky-600 text-white py-4 font-black uppercase tracking-widest text-xs hover:bg-slate-900 transition-colors shadow-[4px_4px_0px_0px_rgba(14,165,233,0.4)]">
                                Got it, Thank you! 🙌
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CAROUSEL */}
            <Carousel navigate={navigate} />

            {/* WELCOME HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b-2 border-sky-100">
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-sky-500 mb-1">👋 Good day!</p>
                    <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 leading-none">
                        Welcome back, <span className="text-sky-600 italic">{user?.name?.split(' ')[0] || 'Customer'}</span>
                    </h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Here's your laundry overview</p>
                </div>
                <button onClick={() => navigate('/customer/book')}
                    className="bg-sky-600 text-white px-8 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors shadow-[4px_4px_0px_0px_rgba(14,165,233,0.4)] hover:shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
                    + Book a Service
                </button>
            </div>

            {/* STATS ROW */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="border-2 border-slate-200 p-5 bg-white hover:border-sky-300 hover:shadow-[4px_4px_0px_0px_rgba(14,165,233,0.2)] transition-all">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Orders</p>
                    <p className="text-3xl font-black text-slate-900">{orders.length}</p>
                    <div className="mt-2 h-1 bg-slate-100"><div className="h-full bg-slate-300" style={{width:'100%'}}></div></div>
                </div>
                <div className="border-2 border-sky-200 p-5 bg-sky-50 hover:border-sky-400 hover:shadow-[4px_4px_0px_0px_rgba(14,165,233,0.3)] transition-all">
                    <p className="text-[10px] font-black uppercase tracking-widest text-sky-500 mb-1">Active Orders</p>
                    <p className="text-3xl font-black text-sky-600">{activeOrders.length}</p>
                    <div className="mt-2 h-1 bg-sky-100">
                        <div className="h-full bg-sky-400 transition-all" style={{width: orders.length ? `${(activeOrders.length/orders.length)*100}%` : '0%'}}></div>
                    </div>
                </div>
                <div className="border-2 border-amber-300 p-5 bg-amber-50 col-span-2 md:col-span-1 hover:shadow-[4px_4px_0px_0px_rgba(245,158,11,0.3)] transition-all cursor-pointer"
                    onClick={() => navigate('/customer/vouchers')}>
                    <p className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-1">🌟 Loyalty Points</p>
                    <p className="text-3xl font-black text-amber-600">{user?.loyalty_points || 0} <span className="text-sm text-amber-400">PTS</span></p>
                    <div className="mt-2 h-1 bg-amber-100">
                        <div className="h-full bg-amber-400" style={{width: `${Math.min((user?.loyalty_points || 0), 100)}%`}}></div>
                    </div>
                    <p className="text-[8px] font-bold uppercase tracking-widest text-amber-400 mt-1">
                        {(user?.loyalty_points || 0) >= 100 ? '🎟️ Tap to claim voucher!' : `${Math.max(0, 100 - (user?.loyalty_points || 0))} pts to voucher`}
                    </p>
                </div>
            </div>

            {/* 🎟️ VOUCHER PLATFORM */}
            <VoucherPlatform user={user} navigate={navigate} />

            {/* ACTIVE ORDERS */}
            <div>
                <div className="flex items-center gap-3 mb-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Active Orders</p>
                    <div className="flex-grow h-px bg-sky-100"></div>
                    {activeOrders.length > 0 && (
                        <span className="bg-sky-600 text-white text-[9px] font-black px-2 py-0.5 uppercase tracking-widest">
                            {activeOrders.length} active
                        </span>
                    )}
                </div>
                {activeOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-14 border-2 border-dashed border-sky-200 bg-sky-50/50">
                        <div className="text-4xl mb-3">🧺</div>
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">No Active Orders Found.</p>
                        <button onClick={() => navigate('/customer/book')}
                            className="bg-sky-600 text-white px-8 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors shadow-[4px_4px_0px_0px_rgba(14,165,233,0.4)]">
                            Book Your First Service
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {activeOrders.map((order) => (
                            <div key={order.id} className="border-2 border-slate-200 p-5 bg-white hover:border-sky-400 hover:shadow-[4px_4px_0px_0px_rgba(14,165,233,0.2)] transition-all group">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-sky-600">
                                                #{String(order.id).padStart(4, '0')}
                                            </span>
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 border ${getStatusStyle(order.status)}`}>
                                                {order.status || 'Processing'}
                                            </span>
                                        </div>
                                        <p className="font-black uppercase text-sm tracking-wider text-slate-900 group-hover:text-sky-700 transition-colors">
                                            {order.service?.name || 'Service'}
                                        </p>
                                        <div className="flex flex-col gap-0.5 mt-1">
                                            <p className="text-[10px] text-slate-400 uppercase tracking-widest">📅 {formatDate(order.scheduled_date)}</p>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-widest">📍 {order.address}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[9px] font-bold uppercase text-slate-400 tracking-widest mb-1">Total</p>
                                        <p className="text-2xl font-black text-slate-900">₱{Number(order.total_price).toFixed(2)}</p>
                                        <p className="text-[9px] text-sky-500 font-black uppercase tracking-widest mt-1">
                                            +{Math.floor(order.total_price / 10)} pts on complete
                                        </p>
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
                    <div className="flex items-center gap-3 mb-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Completed Orders</p>
                        <div className="flex-grow h-px bg-slate-100"></div>
                        <span className="bg-slate-200 text-slate-600 text-[9px] font-black px-2 py-0.5 uppercase tracking-widest">
                            {completedOrders.length} done
                        </span>
                    </div>
                    <div className="space-y-3">
                        {completedOrders.map((order) => (
                            <div key={order.id} className="border-2 border-sky-100 p-5 bg-gradient-to-r from-sky-50 to-white flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-sky-300 transition-all">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            #{String(order.id).padStart(4, '0')}
                                        </span>
                                        <span className="text-[9px] font-black uppercase tracking-widest px-2 py-1 border bg-sky-100 text-sky-700 border-sky-300">
                                            ✅ Completed
                                        </span>
                                    </div>
                                    <p className="font-black uppercase text-sm tracking-wider text-slate-600">{order.service?.name || 'Service'}</p>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">📅 {formatDate(order.scheduled_date)}</p>
                                    <p className="text-[10px] text-sky-500 font-black uppercase tracking-widest mt-1">
                                        🌟 +{Math.floor(order.total_price / 10)} pts earned
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[9px] font-bold uppercase text-slate-400 tracking-widest mb-1">Total</p>
                                    <p className="text-xl font-black text-slate-500">₱{Number(order.total_price).toFixed(2)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerDashboard;