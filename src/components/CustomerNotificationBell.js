// src/components/CustomerNotificationBell.js
// Add to Navbar.js or CustomerLayout ticker bar:
//   import CustomerNotificationBell from './CustomerNotificationBell';
//   <CustomerNotificationBell />

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const timeAgo = (dateStr) => {
    const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
    if (diff < 60)    return `${diff}s ago`;
    if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
};

const typeConfig = {
    new_order:         { icon: '🧺', color: 'border-l-sky-500',    bg: 'bg-sky-50'    },
    status_changed:    { icon: '📋', color: 'border-l-violet-500', bg: 'bg-violet-50' },
    points_earned:     { icon: '🌟', color: 'border-l-amber-500',  bg: 'bg-amber-50'  },
    voucher_available: { icon: '🎟️', color: 'border-l-emerald-500',bg: 'bg-emerald-50'},
    announcement:      { icon: '📢', color: 'border-l-rose-500',   bg: 'bg-rose-50'   },
};

const CustomerNotificationBell = () => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen]               = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unread, setUnread]               = useState(0);
    const [loading, setLoading]             = useState(false);
    const dropdownRef = useRef(null);
    const pollRef     = useRef(null);

    // ── fetch unread count ───────────────────────────────────────
    const fetchUnread = useCallback(async () => {
        try {
            const res = await api.get('/customer/notifications/unread');
            setUnread(res.data.count);
        } catch (_) {}
    }, []);

    // ── fetch all notifications ──────────────────────────────────
    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/customer/notifications');
            setNotifications(res.data);
            setUnread(res.data.filter(n => !n.read).length);
        } catch (_) {}
        finally { setLoading(false); }
    }, []);

    // ── poll unread every 8s ─────────────────────────────────────
    useEffect(() => {
        fetchUnread();
        pollRef.current = setInterval(fetchUnread, 8000);
        return () => clearInterval(pollRef.current);
    }, [fetchUnread]);

    // ── open dropdown ────────────────────────────────────────────
    const openDropdown = async () => {
        setIsOpen(true);
        await fetchNotifications();
    };

    // ── close on outside click ───────────────────────────────────
    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // ── mark single as read ──────────────────────────────────────
    const markRead = async (id) => {
        try {
            await api.patch(`/customer/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
            setUnread(prev => Math.max(0, prev - 1));
        } catch (_) {}
    };

    // ── handle click → navigate ──────────────────────────────────
    const handleClick = async (notif) => {
        if (!notif.read) await markRead(notif.id);
        if (notif.reference_type === 'order')        navigate('/customer/my-orders');
        if (notif.type === 'voucher_available')       navigate('/customer/vouchers');
        if (notif.type === 'voucher_earned')          navigate('/customer/vouchers');
        setIsOpen(false);
    };

    const unreadNotifs = notifications.filter(n => !n.read);
    const readNotifs   = notifications.filter(n => n.read);

    return (
        <div className="relative" ref={dropdownRef}>

            {/* ── BELL BUTTON ─────────────────────────────────── */}
            <button
                onClick={() => isOpen ? setIsOpen(false) : openDropdown()}
                className="relative p-2.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-xl transition-all duration-300"
            >
                <svg className={`w-6 h-6 transition-all ${unread > 0 ? 'text-sky-600' : ''}`}
                    style={{ animation: unread > 0 ? 'bellRing 1.5s ease-in-out infinite' : 'none' }}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>

                {/* Unread badge */}
                {unread > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[9px] text-white items-center justify-center font-bold border border-white">
                            {unread > 9 ? '9+' : unread}
                        </span>
                    </span>
                )}
            </button>

            {/* ── DROPDOWN ────────────────────────────────────── */}
            {isOpen && (
                <div
                    className="absolute right-0 top-10 w-80 md:w-96 bg-white border-2 border-sky-200 shadow-[8px_8px_0px_0px_rgba(14,165,233,0.3)] z-50 flex flex-col"
                    style={{ maxHeight: '480px', animation: 'notifSlideDown 0.2s ease-out forwards' }}
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-slate-900 to-sky-900 px-4 py-3 flex items-center justify-between flex-shrink-0">
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                            <h3 className="text-white font-black text-[11px] uppercase tracking-widest">My Notifications</h3>
                            {unread > 0 && (
                                <span className="bg-red-500 text-white text-[8px] font-black px-1.5 py-0.5">{unread} new</span>
                            )}
                        </div>
                        {unread > 0 && (
                            <button
                                onClick={async () => {
                                    await api.patch('/customer/notifications/read-all');
                                    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                                    setUnread(0);
                                }}
                                className="text-[9px] font-black uppercase tracking-widest text-sky-400 hover:text-white transition-colors"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>
                    <div className="h-0.5 bg-gradient-to-r from-sky-600 via-sky-400 to-sky-600 flex-shrink-0"></div>

                    {/* List */}
                    <div className="flex-grow overflow-y-auto">
                        {loading ? (
                            <div className="flex items-center justify-center py-10">
                                <div className="w-6 h-6 border-2 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 gap-3">
                                <div className="w-14 h-14 bg-sky-50 border-2 border-sky-100 flex items-center justify-center text-3xl">🔔</div>
                                <div className="text-center">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">No notifications yet</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">We'll notify you when something happens!</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Unread */}
                                {unreadNotifs.length > 0 && (
                                    <div>
                                        <div className="px-4 py-2 bg-sky-50 border-b border-sky-100">
                                            <p className="text-[8px] font-black uppercase tracking-widest text-sky-500">New</p>
                                        </div>
                                        {unreadNotifs.map(notif => {
                                            const cfg = typeConfig[notif.type] || typeConfig.announcement;
                                            return (
                                                <div
                                                    key={notif.id}
                                                    className={`flex items-start gap-3 px-4 py-3 border-b border-sky-50 cursor-pointer hover:brightness-95 transition-all border-l-4 ${cfg.color} ${cfg.bg}`}
                                                    onClick={() => handleClick(notif)}
                                                >
                                                    <span className="text-xl flex-shrink-0 mt-0.5">{cfg.icon}</span>
                                                    <div className="flex-grow min-w-0">
                                                        <p className="text-[11px] font-black text-slate-900 leading-tight mb-0.5">{notif.title}</p>
                                                        <p className="text-[10px] text-slate-600 font-bold leading-relaxed">{notif.body}</p>
                                                        <p className="text-[8px] font-bold uppercase tracking-widest text-slate-400 mt-1">{timeAgo(notif.created_at)}</p>
                                                    </div>
                                                    <button
                                                        onClick={e => { e.stopPropagation(); markRead(notif.id); }}
                                                        className="flex-shrink-0 text-sky-400 hover:text-sky-600 transition-colors mt-1"
                                                        title="Mark as read"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Read */}
                                {readNotifs.length > 0 && (
                                    <div>
                                        <div className="px-4 py-2 bg-slate-50 border-b border-slate-100">
                                            <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">Earlier</p>
                                        </div>
                                        {readNotifs.map(notif => {
                                            const cfg = typeConfig[notif.type] || typeConfig.announcement;
                                            return (
                                                <div
                                                    key={notif.id}
                                                    className="flex items-start gap-3 px-4 py-3 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-all opacity-50"
                                                    onClick={() => handleClick(notif)}
                                                >
                                                    <span className="text-base flex-shrink-0 mt-0.5">{cfg.icon}</span>
                                                    <div className="flex-grow min-w-0">
                                                        <p className="text-[11px] font-black text-slate-700 leading-tight mb-0.5">{notif.title}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold leading-relaxed">{notif.body}</p>
                                                        <p className="text-[8px] font-bold uppercase tracking-widest text-slate-300 mt-1">{timeAgo(notif.created_at)}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                        <div className="bg-slate-900 border-t-2 border-sky-600/30 px-4 py-2 flex-shrink-0 text-center">
                            <p className="text-[8px] font-black uppercase tracking-widest text-slate-500">
                                CleaningBliss · San Fernando, Pampanga
                            </p>
                        </div>
                    )}
                </div>
            )}

            <style>{`
                @keyframes bellRing {
                    0%, 100% { transform: rotate(0deg); }
                    10%, 30% { transform: rotate(-12deg); }
                    20%, 40% { transform: rotate(12deg); }
                    50%      { transform: rotate(0deg); }
                }
                @keyframes notifSlideDown {
                    from { opacity: 0; transform: translateY(-8px) scale(0.98); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
};

export default CustomerNotificationBell;