// src/pages/customer/MyVouchers.js

import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';

const typeConfig = {
    new_order:      { icon: '🧺', color: 'border-l-sky-500',    bg: 'bg-sky-50'    },
    status_changed: { icon: '📋', color: 'border-l-violet-500', bg: 'bg-violet-50' },
    points_earned:  { icon: '🌟', color: 'border-l-amber-500',  bg: 'bg-amber-50'  },
    announcement:   { icon: '📢', color: 'border-l-emerald-500',bg: 'bg-emerald-50'},
};

const formatExpiry = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((d - now) / (1000 * 60 * 60 * 24));
    if (diff < 0)  return 'Expired';
    if (diff === 0) return 'Expires today!';
    if (diff === 1) return 'Expires tomorrow';
    return `Expires in ${diff} days`;
};

const statusStyle = {
    active:  { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-300', label: 'Active' },
    used:    { bg: 'bg-slate-100',   text: 'text-slate-500',   border: 'border-slate-300',   label: 'Used'   },
    expired: { bg: 'bg-red-100',     text: 'text-red-500',     border: 'border-red-300',     label: 'Expired'},
};

const MyVouchers = () => {
    const [vouchers, setVouchers]       = useState([]);
    const [user, setUser]               = useState({});
    const [loading, setLoading]         = useState(true);
    const [claiming, setClaiming]       = useState(false);
    const [error, setError]             = useState('');
    const [success, setSuccess]         = useState('');
    const [copied, setCopied]           = useState(null);
    const [showPopup, setShowPopup]     = useState(false);
    const [newVoucher, setNewVoucher]   = useState(null);

    const fetchData = useCallback(async () => {
        try {
            const [vRes, uRes] = await Promise.all([
                api.get('/vouchers'),
                api.get('/user'),
            ]);
            setVouchers(vRes.data);
            setUser(uRes.data);
        } catch (_) {}
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleClaim = async () => {
        setError('');
        setSuccess('');
        setClaiming(true);
        try {
            const res = await api.post('/vouchers/claim');
            setNewVoucher(res.data.voucher);
            setShowPopup(true);
            setUser(prev => ({ ...prev, loyalty_points: res.data.remaining_points }));
            await fetchData();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to claim voucher.');
        } finally { setClaiming(false); }
    };

    const handleCopy = (code) => {
        navigator.clipboard.writeText(code);
        setCopied(code);
        setTimeout(() => setCopied(null), 2000);
    };

    const points          = user.loyalty_points ?? 0;
    const progress        = Math.min((points / 100) * 100, 100);
    const canClaim        = points >= 100;
    const activeVouchers  = vouchers.filter(v => v.status === 'active');
    const pastVouchers    = vouchers.filter(v => v.status !== 'active');

    if (loading) return (
        <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="p-6 max-w-3xl mx-auto">

            {/* ── VOUCHER CLAIM POPUP ──────────────────────────── */}
            {showPopup && newVoucher && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
                    style={{animation: 'fadeIn 0.2s ease-out'}}>
                    <div className="bg-white w-full max-w-sm border-4 border-sky-600 shadow-[12px_12px_0px_0px_rgba(14,165,233,0.4)]"
                        style={{animation: 'popIn 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards'}}>

                        {/* Header */}
                        <div className="bg-gradient-to-r from-slate-900 to-sky-900 px-6 py-5 text-center relative overflow-hidden">
                            <div className="absolute inset-0 opacity-10"
                                style={{backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '30px 30px'}}></div>
                            <div className="text-5xl mb-2" style={{animation: 'bounce 0.6s ease infinite alternate'}}>🎟️</div>
                            <h2 className="text-white font-black text-lg uppercase tracking-widest leading-tight">Voucher Claimed!</h2>
                            <p className="text-sky-300 text-[10px] font-bold uppercase tracking-widest mt-1">20% off your next order</p>
                        </div>

                        <div className="p-6">
                            {/* Voucher code */}
                            <div className="bg-gradient-to-r from-sky-50 to-slate-50 border-2 border-dashed border-sky-400 p-4 text-center mb-4">
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Your Voucher Code</p>
                                <p className="text-3xl font-black text-slate-900 tracking-widest mb-3">{newVoucher.code}</p>
                                <button
                                    onClick={() => handleCopy(newVoucher.code)}
                                    className="bg-sky-600 text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all border-2 border-sky-500"
                                >
                                    {copied === newVoucher.code ? '✓ Copied!' : 'Copy Code'}
                                </button>
                            </div>

                            <div className="space-y-2 mb-5">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                    <span className="text-slate-500">Discount</span>
                                    <span className="text-emerald-600">20% Off</span>
                                </div>
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                    <span className="text-slate-500">Valid for</span>
                                    <span className="text-slate-900">7 Days</span>
                                </div>
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                    <span className="text-slate-500">Points used</span>
                                    <span className="text-red-500">-100 pts</span>
                                </div>
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                    <span className="text-slate-500">Remaining points</span>
                                    <span className="text-sky-600">{user.loyalty_points} pts</span>
                                </div>
                            </div>

                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest text-center mb-4">
                                Apply this code when booking your next laundry service!
                            </p>

                            <button
                                onClick={() => setShowPopup(false)}
                                className="w-full bg-sky-600 text-white py-3 font-black text-[11px] uppercase tracking-widest hover:bg-slate-900 transition-all border-2 border-sky-500 shadow-[4px_4px_0px_0px_rgba(14,165,233,0.4)]"
                            >
                                Awesome, Got It! 🎉
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── HEADER ──────────────────────────────────────── */}
            <div className="mb-6">
                <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                    My <span className="text-sky-600 italic">Vouchers</span>
                </h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    Earn 100 points → Claim a 20% off voucher
                </p>
            </div>

            {/* ── POINTS PROGRESS CARD ─────────────────────────── */}
            <div className="bg-gradient-to-br from-slate-900 to-sky-900 border-2 border-sky-600/50 p-6 mb-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-sky-400/10 rounded-full -translate-y-16 translate-x-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-sky-600/10 rounded-full translate-y-12 -translate-x-12"></div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-sky-400 mb-1">Loyalty Points</p>
                            <div className="flex items-end gap-2">
                                <span className="text-5xl font-black text-white leading-none">{points}</span>
                                <span className="text-sky-400 font-black text-sm uppercase tracking-widest mb-1">/ 100 pts</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-[9px] font-black uppercase tracking-widest text-sky-400 mb-1">Active Vouchers</p>
                            <span className="text-4xl font-black text-white">{activeVouchers.length}</span>
                            <span className="text-sky-400 font-black text-sm"> / 3</span>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mb-4">
                        <div className="h-3 bg-slate-700 border border-slate-600 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-sky-500 to-sky-300 transition-all duration-700"
                                style={{width: `${progress}%`}}
                            ></div>
                        </div>
                        <div className="flex justify-between mt-1">
                            <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">0 pts</p>
                            <p className="text-[8px] font-black uppercase tracking-widest text-sky-400">
                                {canClaim ? '🎉 Ready to claim!' : `${100 - points} pts to go`}
                            </p>
                            <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">100 pts</p>
                        </div>
                    </div>

                    {/* Error / Success */}
                    {error && (
                        <div className="bg-red-500/20 border border-red-400 px-4 py-2 mb-3">
                            <p className="text-[10px] font-black text-red-300 uppercase tracking-widest">{error}</p>
                        </div>
                    )}

                    {/* Claim button */}
                    <button
                        onClick={handleClaim}
                        disabled={!canClaim || claiming || activeVouchers.length >= 3}
                        className={`w-full py-3 font-black text-[11px] uppercase tracking-widest transition-all border-2
                            ${canClaim && activeVouchers.length < 3
                                ? 'bg-sky-500 text-white border-sky-400 hover:bg-white hover:text-slate-900 hover:border-white shadow-[4px_4px_0px_0px_rgba(14,165,233,0.5)]'
                                : 'bg-slate-700 text-slate-500 border-slate-600 cursor-not-allowed'
                            }`}
                    >
                        {claiming ? (
                            <span className="flex items-center justify-center gap-2">
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Claiming...
                            </span>
                        ) : activeVouchers.length >= 3 ? (
                            '🎟️ Max 3 Vouchers Reached'
                        ) : !canClaim ? (
                            `🔒 Need ${100 - points} More Points`
                        ) : (
                            '🎟️ Claim 20% Off Voucher — 100 pts'
                        )}
                    </button>
                </div>
            </div>

            {/* ── ACTIVE VOUCHERS ──────────────────────────────── */}
            {activeVouchers.length > 0 && (
                <div className="mb-6">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-3">Active Vouchers</p>
                    <div className="space-y-3">
                        {activeVouchers.map(v => (
                            <div key={v.id} className="bg-white border-2 border-sky-200 relative overflow-hidden">
                                {/* Ticket edge effect */}
                                <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b from-sky-500 to-sky-700"></div>
                                <div className="pl-6 pr-4 py-4 flex items-center justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xl">🎟️</span>
                                            <span className="text-lg font-black text-slate-900 tracking-widest">{v.code}</span>
                                        </div>
                                        <p className="text-[10px] font-black text-sky-600 uppercase tracking-widest">20% Off Next Order</p>
                                        <p className={`text-[9px] font-bold uppercase tracking-widest mt-0.5 ${
                                            formatExpiry(v.expires_at).includes('today') ? 'text-red-500 animate-pulse' : 'text-slate-400'
                                        }`}>
                                            ⏰ {formatExpiry(v.expires_at)}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className="bg-emerald-100 text-emerald-700 border border-emerald-300 text-[8px] font-black uppercase tracking-widest px-2 py-1">
                                            Active
                                        </span>
                                        <button
                                            onClick={() => handleCopy(v.code)}
                                            className="bg-sky-600 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 hover:bg-slate-900 transition-all border border-sky-500"
                                        >
                                            {copied === v.code ? '✓ Copied' : 'Copy'}
                                        </button>
                                    </div>
                                </div>
                                {/* Dashed divider like a real ticket */}
                                <div className="mx-4 border-t-2 border-dashed border-sky-100"></div>
                                <div className="px-6 py-2 bg-sky-50/50">
                                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">
                                        Apply code at checkout when booking your next laundry service
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── EMPTY STATE ──────────────────────────────────── */}
            {vouchers.length === 0 && (
                <div className="text-center py-12 bg-white border-2 border-dashed border-slate-200">
                    <div className="text-5xl mb-3">🎟️</div>
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-1">No Vouchers Yet</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Earn 100 points to claim your first voucher!</p>
                </div>
            )}

            {/* ── PAST VOUCHERS ────────────────────────────────── */}
            {pastVouchers.length > 0 && (
                <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-3">Past Vouchers</p>
                    <div className="space-y-2">
                        {pastVouchers.map(v => {
                            const s = statusStyle[v.status];
                            return (
                                <div key={v.id} className="bg-white border border-slate-200 opacity-60">
                                    <div className="px-4 py-3 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <span className="text-lg">🎟️</span>
                                            <div>
                                                <p className="text-sm font-black text-slate-500 tracking-widest">{v.code}</p>
                                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">20% Off</p>
                                            </div>
                                        </div>
                                        <span className={`${s.bg} ${s.text} border ${s.border} text-[8px] font-black uppercase tracking-widest px-2 py-1`}>
                                            {s.label}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes popIn {
                    from { opacity: 0; transform: scale(0.8); }
                    to   { opacity: 1; transform: scale(1); }
                }
                @keyframes bounce {
                    from { transform: translateY(0); }
                    to   { transform: translateY(-8px); }
                }
            `}</style>
        </div>
    );
};

export default MyVouchers;