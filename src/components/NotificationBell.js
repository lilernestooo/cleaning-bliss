// src/components/NotificationBell.js
// Add to AdminLayout header:
//   import NotificationBell from '../components/NotificationBell';
//   <NotificationBell />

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
    new_order:     { icon: '🧺', color: 'border-l-sky-500',    bg: 'bg-sky-50',    badge: 'bg-sky-600'    },
    status_changed:{ icon: '📋', color: 'border-l-violet-500', bg: 'bg-violet-50', badge: 'bg-violet-600' },
    new_message:   { icon: '💬', color: 'border-l-emerald-500',bg: 'bg-emerald-50',badge: 'bg-emerald-600'},
    announcement:  { icon: '📢', color: 'border-l-amber-500',  bg: 'bg-amber-50',  badge: 'bg-amber-500'  },
};

const NotificationBell = () => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen]             = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unread, setUnread]             = useState(0);
    const [loading, setLoading]           = useState(false);
    const [announcing, setAnnouncing]     = useState(false);
    const [announceForm, setAnnounceForm] = useState({ title: '', body: '' });
    const [showAnnounce, setShowAnnounce] = useState(false);
    const dropdownRef = useRef(null);
    const pollRef     = useRef(null);

    // ── fetch unread count ───────────────────────────────────────
    const fetchUnread = useCallback(async () => {
        try {
            const res = await api.get('/admin/notifications/unread');
            setUnread(res.data.count);
        } catch (_) {}
    }, []);

    // ── fetch all notifications ──────────────────────────────────
    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/notifications');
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
                setShowAnnounce(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // ── mark single as read ──────────────────────────────────────
    const markRead = async (id) => {
        try {
            await api.patch(`/admin/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
            setUnread(prev => Math.max(0, prev - 1));
        } catch (_) {}
    };

    // ── navigate to reference ────────────────────────────────────
    const handleClick = async (notif) => {
        if (!notif.read) await markRead(notif.id);
        if (notif.reference_type === 'order')   navigate('/admin/orders');
        if (notif.reference_type === 'message') navigate('/admin/messages');
        setIsOpen(false);
    };

    // ── post announcement ────────────────────────────────────────
    const postAnnouncement = async () => {
        if (!announceForm.title.trim() || !announceForm.body.trim()) return;
        setAnnouncing(true);
        try {
            const res = await api.post('/admin/notifications/announce', announceForm);
            setNotifications(prev => [res.data, ...prev]);
            setUnread(prev => prev + 1);
            setAnnounceForm({ title: '', body: '' });
            setShowAnnounce(false);
        } catch (_) {}
        finally { setAnnouncing(false); }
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
                    style={{ animation: unread > 0 ? 'ring 1.5s ease-in-out infinite' : 'none' }}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>

                {/* Unread badge */}
                {unread > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[9px] text-white items-center justify-center font-bold border border-white">
                            {unread > 99 ? '99+' : unread}
                        </span>
                    </span>
                )}
            </button>

            {/* ── DROPDOWN ────────────────────────────────────── */}
            {isOpen && (
                <div
                    className="absolute right-0 top-12 w-96 bg-white border-2 border-sky-200 shadow-[8px_8px_0px_0px_rgba(14,165,233,0.3)] z-50 flex flex-col"
                    style={{ maxHeight: '520px', animation: 'notifSlideDown 0.2s ease-out forwards' }}
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-slate-900 to-sky-900 px-4 py-3 flex items-center justify-between flex-shrink-0">
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                            <h3 className="text-white font-black text-[11px] uppercase tracking-widest">Notifications</h3>
                            {unread > 0 && (
                                <span className="bg-red-500 text-white text-[8px] font-black px-1.5 py-0.5">{unread} new</span>
                            )}
                        </div>
                        <button
                            onClick={() => setShowAnnounce(!showAnnounce)}
                            className="text-sky-400 hover:text-white transition-colors"
                            title="Post Announcement"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                            </svg>
                        </button>
                    </div>
                    <div className="h-0.5 bg-gradient-to-r from-sky-600 via-sky-400 to-sky-600 flex-shrink-0"></div>

                    {/* Announce form */}
                    {showAnnounce && (
                        <div className="bg-amber-50 border-b-2 border-amber-200 p-4 flex-shrink-0">
                            <p className="text-[9px] font-black uppercase tracking-widest text-amber-600 mb-3">📢 Post Announcement</p>
                            <input
                                value={announceForm.title}
                                onChange={e => setAnnounceForm(p => ({ ...p, title: e.target.value }))}
                                placeholder="Title..."
                                className="w-full border-2 border-amber-200 px-3 py-2 text-[11px] font-bold mb-2 focus:outline-none focus:border-amber-400 bg-white"
                            />
                            <textarea
                                value={announceForm.body}
                                onChange={e => setAnnounceForm(p => ({ ...p, body: e.target.value }))}
                                placeholder="Announcement message..."
                                rows={2}
                                className="w-full border-2 border-amber-200 px-3 py-2 text-[11px] font-bold mb-2 focus:outline-none focus:border-amber-400 resize-none bg-white"
                            />
                            <button
                                onClick={postAnnouncement}
                                disabled={announcing}
                                className="w-full bg-amber-500 text-white py-2 text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 transition-colors disabled:opacity-50"
                            >
                                {announcing ? 'Posting...' : 'Post Announcement'}
                            </button>
                        </div>
                    )}

                    {/* Notifications list */}
                    <div className="flex-grow overflow-y-auto">
                        {loading ? (
                            <div className="flex items-center justify-center py-10">
                                <div className="w-6 h-6 border-2 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 gap-3">
                                <div className="w-14 h-14 bg-sky-50 border-2 border-sky-100 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-sky-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"
                                            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                    </svg>
                                </div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">All caught up!</p>
                            </div>
                        ) : (
                            <>
                                {/* Unread section */}
                                {unreadNotifs.length > 0 && (
                                    <div>
                                        <div className="px-4 py-2 bg-sky-50 border-b border-sky-100 flex items-center justify-between">
                                            <p className="text-[8px] font-black uppercase tracking-widest text-sky-500">New</p>
                                        </div>
                                        {unreadNotifs.map(notif => {
                                            const cfg = typeConfig[notif.type] || typeConfig.announcement;
                                            return (
                                                <div
                                                    key={notif.id}
                                                    className={`flex items-start gap-3 px-4 py-3 border-b border-sky-50 cursor-pointer hover:bg-sky-50/80 transition-all border-l-4 ${cfg.color} ${cfg.bg}`}
                                                    onClick={() => handleClick(notif)}
                                                >
                                                    <span className="text-lg flex-shrink-0 mt-0.5">{cfg.icon}</span>
                                                    <div className="flex-grow min-w-0">
                                                        <p className="text-[11px] font-black text-slate-900 leading-tight mb-0.5">{notif.title}</p>
                                                        <p className="text-[10px] text-slate-500 font-bold leading-relaxed truncate">{notif.body}</p>
                                                        <p className="text-[8px] font-bold uppercase tracking-widest text-slate-400 mt-1">{timeAgo(notif.created_at)}</p>
                                                    </div>
                                                    <button
                                                        onClick={e => { e.stopPropagation(); markRead(notif.id); }}
                                                        className="flex-shrink-0 text-sky-400 hover:text-sky-600 transition-colors mt-0.5"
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

                                {/* Read section */}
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
                                                    className="flex items-start gap-3 px-4 py-3 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-all opacity-60"
                                                    onClick={() => handleClick(notif)}
                                                >
                                                    <span className="text-base flex-shrink-0 mt-0.5">{cfg.icon}</span>
                                                    <div className="flex-grow min-w-0">
                                                        <p className="text-[11px] font-black text-slate-700 leading-tight mb-0.5">{notif.title}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold leading-relaxed truncate">{notif.body}</p>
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
                        <div className="bg-slate-50 border-t-2 border-slate-100 px-4 py-2 flex-shrink-0 text-center">
                            <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">
                                Showing last 30 notifications
                            </p>
                        </div>
                    )}
                </div>
            )}

            <style>{`
                @keyframes notifSlideDown {
                    from { opacity: 0; transform: translateY(-8px) scale(0.98); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes ring {
                    0%, 100% { transform: rotate(0deg); }
                    10%, 30% { transform: rotate(-10deg); }
                    20%, 40% { transform: rotate(10deg); }
                    50%      { transform: rotate(0deg); }
                }
            `}</style>
        </div>
    );
};

export default NotificationBell;