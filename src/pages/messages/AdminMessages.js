// src/pages/admin/AdminMessages.js
// Add to your admin routes:
//   <Route path="/admin/messages" element={<AdminMessages />} />
// Add to AdminLayout sidebar:
//   { name: 'Messages', path: '/admin/messages', icon: 'chat' }

import React, { useState, useEffect, useRef, useCallback } from 'react';
import api from '../../services/api';

const formatTime = (dateStr) => new Date(dateStr).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
const formatDay  = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yest  = new Date(today); yest.setDate(yest.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yest.toDateString())  return 'Yesterday';
    return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
};
const groupByDay = (msgs) => {
    const g = {};
    msgs.forEach(m => { const d = formatDay(m.created_at); if (!g[d]) g[d] = []; g[d].push(m); });
    return g;
};

export default function AdminMessages() {
    const [conversations, setConversations] = useState([]);
    const [selected, setSelected]           = useState(null); // userId
    const [thread, setThread]               = useState([]);
    const [input, setInput]                 = useState('');
    const [sending, setSending]             = useState(false);
    const [loadingConvs, setLoadingConvs]   = useState(true);
    const [loadingThread, setLoadingThread] = useState(false);
    const [totalUnread, setTotalUnread]     = useState(0);
    const [search, setSearch]               = useState('');
    const bottomRef = useRef(null);
    const pollRef   = useRef(null);

    // ── fetch conversations list ────────────────────────────────
    const fetchConversations = useCallback(async () => {
        try {
            const res = await api.get('/admin/conversations');
            setConversations(res.data);
            const t = res.data.reduce((sum, c) => sum + c.unread, 0);
            setTotalUnread(t);
        } catch (_) {}
    }, []);

    // ── fetch thread for selected user ──────────────────────────
    const fetchThread = useCallback(async (userId) => {
        try {
            const res = await api.get(`/admin/conversations/${userId}`);
            setThread(res.data);
            // refresh conversations to clear unread
            fetchConversations();
        } catch (_) {}
    }, [fetchConversations]);

    // ── initial load + polling ───────────────────────────────────
    useEffect(() => {
        const load = async () => {
            setLoadingConvs(true);
            await fetchConversations();
            setLoadingConvs(false);
        };
        load();
        pollRef.current = setInterval(() => {
            fetchConversations();
            if (selected) fetchThread(selected);
        }, 5000);
        return () => clearInterval(pollRef.current);
    }, [fetchConversations, fetchThread, selected]);

    // ── open a conversation ──────────────────────────────────────
    const openThread = async (userId) => {
        setSelected(userId);
        setLoadingThread(true);
        await fetchThread(userId);
        setLoadingThread(false);
    };

    // ── scroll to bottom ─────────────────────────────────────────
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [thread]);

    // ── send reply ───────────────────────────────────────────────
    const sendReply = async (e) => {
        e?.preventDefault();
        if (!input.trim() || sending || !selected) return;
        setSending(true);
        try {
            const res = await api.post(`/admin/conversations/${selected}`, { body: input.trim() });
            setThread(prev => [...prev, res.data]);
            setInput('');
        } catch (_) {}
        finally { setSending(false); }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply(); }
    };

    const selectedUser = conversations.find(c => c.user_id === selected);
    const filtered = conversations.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );
    const grouped = groupByDay(thread);

    return (
        <div className="flex h-[calc(100vh-140px)] border-2 border-sky-200 shadow-[8px_8px_0px_0px_rgba(14,165,233,0.3)] bg-white overflow-hidden">

            {/* ── LEFT PANEL: Conversation list ────────────────── */}
            <div className="w-72 flex-shrink-0 flex flex-col border-r-2 border-sky-100 bg-sky-50/50">

                {/* Header */}
                <div className="bg-gradient-to-r from-slate-900 to-sky-900 px-4 py-4 flex-shrink-0">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-white font-black uppercase tracking-tighter text-sm">Messages</h2>
                        {totalUnread > 0 && (
                            <span className="bg-red-500 text-white text-[9px] font-black px-2 py-0.5 animate-pulse">
                                {totalUnread} unread
                            </span>
                        )}
                    </div>
                    {/* Search */}
                    <div className="relative">
                        <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search customers..."
                            className="w-full bg-white/10 border border-white/20 text-white placeholder-slate-400 text-[10px] font-bold uppercase tracking-widest pl-7 pr-3 py-2 focus:outline-none focus:border-sky-400"
                        />
                    </div>
                </div>
                <div className="h-0.5 bg-gradient-to-r from-sky-600 via-sky-400 to-sky-600 flex-shrink-0"></div>

                {/* List */}
                <div className="flex-grow overflow-y-auto">
                    {loadingConvs ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="w-6 h-6 border-2 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                            <div className="w-12 h-12 bg-sky-100 border-2 border-sky-200 flex items-center justify-center mb-3">
                                <svg className="w-6 h-6 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                </svg>
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">No messages yet</p>
                        </div>
                    ) : (
                        filtered.map(conv => (
                            <button
                                key={conv.user_id}
                                onClick={() => openThread(conv.user_id)}
                                className={`w-full text-left px-4 py-3 border-b border-sky-100 transition-all hover:bg-sky-100/70 ${selected === conv.user_id ? 'bg-sky-100 border-l-4 border-l-sky-600' : 'border-l-4 border-l-transparent'}`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        {/* Avatar */}
                                        <div className="w-8 h-8 bg-sky-600 border-2 border-sky-400 flex items-center justify-center text-white font-black text-[9px] flex-shrink-0">
                                            {conv.name.slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-black uppercase tracking-widest text-slate-900 truncate">{conv.name}</p>
                                            <p className="text-[9px] text-slate-400 font-bold truncate mt-0.5">
                                                {conv.last_message?.body?.slice(0, 30)}{conv.last_message?.body?.length > 30 ? '...' : ''}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                        {conv.last_message && (
                                            <p className="text-[8px] text-slate-400 font-bold whitespace-nowrap">
                                                {formatTime(conv.last_message.created_at)}
                                            </p>
                                        )}
                                        {conv.unread > 0 && (
                                            <span className="bg-sky-600 text-white text-[8px] font-black min-w-[18px] h-4 flex items-center justify-center px-1">
                                                {conv.unread}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* ── RIGHT PANEL: Thread ──────────────────────────── */}
            <div className="flex-grow flex flex-col min-w-0">

                {!selected ? (
                    // Empty state
                    <div className="flex-grow flex flex-col items-center justify-center gap-4 bg-sky-50/30">
                        <div className="w-20 h-20 bg-sky-100 border-2 border-sky-200 flex items-center justify-center">
                            <svg className="w-10 h-10 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                            </svg>
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-black uppercase tracking-tighter text-slate-700 mb-1">Select a Conversation</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Choose a customer from the left to start replying</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Thread Header */}
                        <div className="bg-white border-b-2 border-sky-100 px-5 py-3 flex items-center justify-between flex-shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-sky-600 border-2 border-sky-400 flex items-center justify-center text-white font-black text-xs">
                                    {selectedUser?.name.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-[12px] font-black uppercase tracking-widest text-slate-900">{selectedUser?.name}</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{selectedUser?.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-0.5 w-8 bg-sky-200"></div>
                                <span className="text-[9px] font-black uppercase tracking-widest text-sky-500">Customer Chat</span>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-grow overflow-y-auto px-5 py-4 bg-sky-50/30 space-y-1"
                            style={{backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(14,165,233,0.04) 0%, transparent 50%)'}}>
                            {loadingThread ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="w-6 h-6 border-2 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            ) : (
                                Object.entries(grouped).map(([day, dayMsgs]) => (
                                    <div key={day}>
                                        <div className="flex items-center gap-2 my-4">
                                            <div className="flex-grow h-px bg-sky-200"></div>
                                            <span className="text-[8px] font-black uppercase tracking-widest text-sky-400 bg-sky-100 px-2 py-0.5">{day}</span>
                                            <div className="flex-grow h-px bg-sky-200"></div>
                                        </div>
                                        {dayMsgs.map(msg => (
                                            <div key={msg.id} className={`flex mb-3 ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                                                {msg.sender === 'customer' && (
                                                    <div className="w-7 h-7 bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-600 font-black text-[8px] mr-2 flex-shrink-0 mt-1">
                                                        {selectedUser?.name.slice(0,2).toUpperCase()}
                                                    </div>
                                                )}
                                                <div className={`max-w-[70%] flex flex-col gap-0.5 ${msg.sender === 'admin' ? 'items-end' : 'items-start'}`}>
                                                    <span className={`text-[8px] font-black uppercase tracking-widest mb-0.5 ${msg.sender === 'admin' ? 'text-sky-500' : 'text-slate-400'}`}>
                                                        {msg.sender === 'admin' ? 'You (Admin)' : selectedUser?.name?.split(' ')[0]}
                                                    </span>
                                                    <div className={`px-3 py-2 text-[11px] font-bold leading-relaxed border-2
                                                        ${msg.sender === 'admin'
                                                            ? 'bg-sky-600 text-white border-sky-500 shadow-[2px_2px_0px_0px_rgba(14,165,233,0.3)]'
                                                            : 'bg-white text-slate-800 border-sky-200 shadow-[2px_2px_0px_0px_rgba(14,165,233,0.1)]'
                                                        }`}
                                                    >
                                                        {msg.body}
                                                    </div>
                                                    <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest px-1">
                                                        {formatTime(msg.created_at)}
                                                        {msg.sender === 'admin' && (
                                                            <span className="ml-1 text-sky-400">{msg.read ? ' ✓✓ Seen' : ' ✓ Sent'}</span>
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

                        {/* Reply input */}
                        <div className="bg-white border-t-2 border-sky-100 px-4 py-3 flex items-end gap-3 flex-shrink-0">
                            <textarea
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={`Reply to ${selectedUser?.name?.split(' ')[0]}...`}
                                rows={1}
                                className="flex-grow resize-none text-[11px] font-bold text-slate-800 placeholder-slate-400 border-2 border-sky-200 focus:border-sky-500 focus:outline-none px-3 py-2.5 bg-sky-50/50 leading-relaxed"
                                style={{maxHeight: '100px', overflowY: 'auto'}}
                            />
                            <button
                                onClick={sendReply}
                                disabled={!input.trim() || sending}
                                className="bg-sky-600 text-white px-5 py-2.5 border-2 border-sky-500 hover:bg-slate-900 hover:border-slate-900 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 shadow-[3px_3px_0px_0px_rgba(14,165,233,0.4)] text-[10px] font-black uppercase tracking-widest flex items-center gap-2"
                            >
                                {sending ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                        </svg>
                                        Send
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}