// src/components/ChatBubble.js
// Drop this import into CustomerLayout.js:
//   import ChatBubble from '../components/ChatBubble';
// Then replace the Help Bubble button with:
//   <ChatBubble user={user} />

import React, { useState, useEffect, useRef, useCallback } from 'react';
import api from '../services/api';

const AUTO_REPLY = "Hi! Thanks for reaching out to CleaningBliss 💧 Our team will get back to you shortly. In the meantime, feel free to browse our services!";

const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
};

const formatDay = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
};

const groupByDay = (messages) => {
    const groups = {};
    messages.forEach(msg => {
        const day = formatDay(msg.created_at);
        if (!groups[day]) groups[day] = [];
        groups[day].push(msg);
    });
    return groups;
};

const ChatBubble = ({ user }) => {
    const [isOpen, setIsOpen]         = useState(false);
    const [messages, setMessages]     = useState([]);
    const [input, setInput]           = useState('');
    const [sending, setSending]       = useState(false);
    const [unread, setUnread]         = useState(0);
    const [adminOnline, setAdminOnline] = useState(false);
    const [loading, setLoading]       = useState(false);
    const [autoReplied, setAutoReplied] = useState(false);
    const bottomRef = useRef(null);
    const pollRef   = useRef(null);

    // ── fetch messages ──────────────────────────────────────────
    const fetchMessages = useCallback(async () => {
        try {
            const res = await api.get('/messages');
            setMessages(res.data);
        } catch (_) {}
    }, []);

    // ── fetch unread count (for badge) ──────────────────────────
    const fetchUnread = useCallback(async () => {
        try {
            const res = await api.get('/messages/unread');
            setUnread(res.data.count);
        } catch (_) {}
    }, []);

    // ── fetch admin online status ───────────────────────────────
    const fetchAdminStatus = useCallback(async () => {
        try {
            const res = await api.get('/messages/admin-status');
            setAdminOnline(res.data.online);
        } catch (_) {}
    }, []);

    // ── open chat: load messages, clear unread ───────────────────
    const openChat = async () => {
        setIsOpen(true);
        setUnread(0);
        setLoading(true);
        await fetchMessages();
        await fetchAdminStatus();
        setLoading(false);
    };

    // ── poll every 5s when open ──────────────────────────────────
    useEffect(() => {
        if (isOpen) {
            pollRef.current = setInterval(() => {
                fetchMessages();
                fetchAdminStatus();
            }, 5000);
        } else {
            clearInterval(pollRef.current);
        }
        return () => clearInterval(pollRef.current);
    }, [isOpen, fetchMessages, fetchAdminStatus]);

    // ── poll unread badge every 10s when closed ──────────────────
    useEffect(() => {
        if (!isOpen) {
            fetchUnread();
            const t = setInterval(fetchUnread, 10000);
            return () => clearInterval(t);
        }
    }, [isOpen, fetchUnread]);

    // ── scroll to bottom on new messages ────────────────────────
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    // ── send message ─────────────────────────────────────────────
    const sendMessage = async (e) => {
        e?.preventDefault();
        if (!input.trim() || sending) return;
        setSending(true);
        try {
            const res = await api.post('/messages', { body: input.trim() });
            setMessages(prev => [...prev, res.data]);
            setInput('');

            // Auto-reply if admin offline and first message
            if (!adminOnline && !autoReplied) {
                setAutoReplied(true);
                setTimeout(async () => {
                    await fetchMessages();
                }, 1500);
            }
        } catch (_) {}
        finally { setSending(false); }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const grouped = groupByDay(messages);

    return (
        <>
            {/* ── CHAT WINDOW ─────────────────────────────────── */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-80 md:w-96 flex flex-col"
                    style={{
                        height: '480px',
                        filter: 'drop-shadow(0 20px 40px rgba(14,165,233,0.3))',
                        animation: 'chatSlideUp 0.25s ease-out forwards',
                    }}
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-slate-900 to-sky-900 border-2 border-sky-600/60 border-b-0 px-4 py-3 flex items-center justify-between flex-shrink-0">
                        <div className="flex items-center gap-3">
                            {/* Avatar */}
                            <div className="relative">
                                <div className="w-9 h-9 bg-sky-600 border-2 border-sky-400 flex items-center justify-center text-white font-black text-xs">
                                    CB
                                </div>
                                <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${adminOnline ? 'bg-emerald-400' : 'bg-slate-500'}`}></span>
                            </div>
                            <div>
                                <p className="text-white font-black text-[11px] uppercase tracking-widest leading-none">CleaningBliss</p>
                                <p className={`text-[9px] font-bold uppercase tracking-widest mt-0.5 ${adminOnline ? 'text-emerald-400' : 'text-slate-400'}`}>
                                    {adminOnline ? '● Online — replies instantly' : '○ Offline — will reply soon'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-slate-400 hover:text-white transition-colors p-1"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Top accent line */}
                    <div className="h-0.5 bg-gradient-to-r from-sky-600 via-sky-400 to-sky-600 flex-shrink-0"></div>

                    {/* Messages area */}
                    <div className="flex-grow overflow-y-auto bg-sky-50/80 border-x-2 border-sky-600/60 px-3 py-3 space-y-1"
                        style={{backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(14,165,233,0.05) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(14,165,233,0.05) 0%, transparent 50%)'}}>

                        {loading ? (
                            <div className="flex items-center justify-center h-full">
                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-6 h-6 border-2 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Loading...</p>
                                </div>
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center gap-3 py-8">
                                <div className="w-16 h-16 bg-sky-100 border-2 border-sky-200 flex items-center justify-center">
                                    <svg className="w-8 h-8 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-700 mb-1">Start a Conversation</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide leading-relaxed">
                                        Have a question or concern?<br/>We're here to help!
                                    </p>
                                </div>
                                {!adminOnline && (
                                    <div className="bg-amber-50 border border-amber-200 px-3 py-2 text-center">
                                        <p className="text-[9px] font-black uppercase tracking-widest text-amber-600">Admin is currently offline</p>
                                        <p className="text-[9px] text-amber-500 uppercase mt-0.5">You'll get an auto-reply + response soon</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            Object.entries(grouped).map(([day, dayMsgs]) => (
                                <div key={day}>
                                    {/* Day separator */}
                                    <div className="flex items-center gap-2 my-3">
                                        <div className="flex-grow h-px bg-sky-200"></div>
                                        <span className="text-[8px] font-black uppercase tracking-widest text-sky-400 bg-sky-100 px-2 py-0.5">{day}</span>
                                        <div className="flex-grow h-px bg-sky-200"></div>
                                    </div>

                                    {dayMsgs.map((msg) => (
                                        <div key={msg.id} className={`flex mb-2 ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}>
                                            {/* Admin avatar */}
                                            {msg.sender === 'admin' && (
                                                <div className="w-6 h-6 bg-sky-600 border border-sky-400 flex items-center justify-center text-white font-black text-[7px] mr-2 flex-shrink-0 mt-1">CB</div>
                                            )}

                                            <div className={`max-w-[75%] flex flex-col gap-0.5 ${msg.sender === 'customer' ? 'items-end' : 'items-start'}`}>
                                                <div className={`px-3 py-2 text-[11px] font-bold leading-relaxed border-2
                                                    ${msg.sender === 'customer'
                                                        ? 'bg-sky-600 text-white border-sky-500 shadow-[2px_2px_0px_0px_rgba(14,165,233,0.3)]'
                                                        : 'bg-white text-slate-800 border-sky-200 shadow-[2px_2px_0px_0px_rgba(14,165,233,0.15)]'
                                                    }`}
                                                >
                                                    {msg.body}
                                                </div>
                                                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest px-1">
                                                    {formatTime(msg.created_at)}
                                                    {msg.sender === 'customer' && (
                                                        <span className="ml-1 text-sky-400">{msg.read ? '✓✓' : '✓'}</span>
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ))
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Offline banner */}
                    {!adminOnline && messages.length > 0 && (
                        <div className="bg-amber-50 border-x-2 border-amber-200 px-3 py-1.5 flex items-center gap-2 flex-shrink-0">
                            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full flex-shrink-0"></span>
                            <p className="text-[9px] font-black uppercase tracking-widest text-amber-600">Admin offline — you'll get a reply soon</p>
                        </div>
                    )}

                    {/* Input area */}
                    <div className="bg-white border-2 border-sky-600/60 border-t border-sky-200 px-3 py-3 flex items-end gap-2 flex-shrink-0">
                        <textarea
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type your message..."
                            rows={1}
                            className="flex-grow resize-none text-[11px] font-bold text-slate-800 placeholder-slate-400 border-2 border-sky-200 focus:border-sky-500 focus:outline-none px-3 py-2 bg-sky-50/50 leading-relaxed"
                            style={{maxHeight: '80px', overflowY: 'auto'}}
                        />
                        <button
                            onClick={sendMessage}
                            disabled={!input.trim() || sending}
                            className="bg-sky-600 text-white p-2.5 border-2 border-sky-500 hover:bg-slate-900 hover:border-slate-900 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 shadow-[2px_2px_0px_0px_rgba(14,165,233,0.4)]"
                        >
                            {sending ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {/* Footer */}
                    <div className="bg-slate-900 border-2 border-sky-600/60 border-t-0 px-3 py-1.5 text-center flex-shrink-0">
                        <p className="text-[8px] font-black uppercase tracking-widest text-slate-500">
                            CleaningBliss Support · San Fernando, Pampanga
                        </p>
                    </div>
                </div>
            )}

            {/* ── FLOATING BUTTON ──────────────────────────────── */}
            <button
                onClick={() => isOpen ? setIsOpen(false) : openChat()}
                className="fixed bottom-8 right-8 bg-sky-600 text-white shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-900 hover:shadow-[6px_6px_0px_0px_rgba(14,165,233,0.5)] transition-all z-50 group border-2 border-sky-500 hover:border-sky-400"
                style={{ padding: '20px' }}
            >
                <div className="flex items-center gap-3">
                    <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 text-[10px] font-black uppercase tracking-widest whitespace-nowrap">
                        {isOpen ? 'Close Chat' : 'Admin Chat'}
                    </span>
                    {isOpen ? (
                        <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    ) : (
                        <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                    )}
                </div>

                {/* Unread badge */}
                {!isOpen && unread > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 border-2 border-white text-white text-[9px] font-black min-w-[20px] h-5 flex items-center justify-center px-1 animate-pulse">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </button>

            <style>{`
                @keyframes chatSlideUp {
                    from { opacity: 0; transform: translateY(20px) scale(0.97); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </>
    );
};

export default ChatBubble;