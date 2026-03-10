import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../../services/api';

const ORDER_STATUS = {
    Pending:   'Pending',
    Washing:   'Washing',
    Folding:   'Folding',
    Ready:     'Ready',
    Completed: 'Completed',
};

const getColumnStyle = (statusKey) => {
    switch (statusKey) {
        case 'Pending':   return { header: 'border-amber-500',   card: 'border-l-amber-500' };
        case 'Washing':   return { header: 'border-sky-500',     card: 'border-l-sky-500' };
        case 'Folding':   return { header: 'border-violet-500',  card: 'border-l-violet-500' };
        case 'Ready':     return { header: 'border-emerald-500', card: 'border-l-emerald-500' };
        case 'Completed': return { header: 'border-green-600',   card: 'border-l-green-600' };
        default:          return { header: 'border-slate-300',   card: 'border-l-slate-400' };
    }
};

const statusEmoji = {
    Pending:   '🧺',
    Washing:   '🫧',
    Folding:   '✨',
    Ready:     '🎉',
    Completed: '🌟',
};

const OrderKanban = () => {
    const [orders, setOrders]   = useState([]);
    const [loading, setLoading] = useState(true);
    const [enabled, setEnabled] = useState(false);
    const [error, setError]     = useState('');
    const [emailSent, setEmailSent] = useState(null); // toast notification

    // React Strict Mode Fix for DnD
    useEffect(() => {
        const animation = requestAnimationFrame(() => setEnabled(true));
        return () => { cancelAnimationFrame(animation); setEnabled(false); };
    }, []);

    // Fetch all orders
    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await api.get('/admin/orders');
                setOrders(res.data);
            } catch (err) {
                setError('Failed to load orders.');
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    // Show email toast then hide after 4s
    const showEmailToast = (customerName, status) => {
        setEmailSent({ customerName, status });
        setTimeout(() => setEmailSent(null), 4000);
    };

    const onDragEnd = async (result) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;

        // DELETE: dropped into trash — soft delete via admin route
        if (destination.droppableId === 'DELETE') {
            try {
                await api.delete(`/admin/orders/${draggableId}/delete`);
                setOrders(prev => prev.filter(o => String(o.id) !== draggableId));
            } catch (err) {
                setError('Failed to delete order.');
            }
            return;
        }

        if (destination.droppableId === source.droppableId && destination.index === source.index) return;

        const newStatus  = destination.droppableId;
        const prevOrders = [...orders];

        // Optimistically update UI
        setOrders(prev => prev.map(o =>
            String(o.id) === draggableId ? { ...o, status: newStatus } : o
        ));

        // ── Call the new status endpoint which triggers email ───
        try {
            const res = await api.patch(`/admin/orders/${draggableId}/status`, { status: newStatus });
            const updatedOrder = res.data;

            // Update order in state with fresh data from server
            setOrders(prev => prev.map(o =>
                String(o.id) === draggableId ? updatedOrder : o
            ));

            // Show email sent toast
            showEmailToast(updatedOrder.user?.name || 'Customer', newStatus);

        } catch (err) {
            setError('Failed to update order status.');
            setOrders(prevOrders); // revert on failure
        }
    };

    const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-PH', {
        month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });

    if (!enabled || loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading Kanban...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">

            {/* HEADER */}
            <div className="p-6 border-b border-slate-200 bg-white">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                            Laundry <span className="text-sky-600 italic">Workflow</span>
                        </h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                            Drag and drop to update order status · Email sent automatically
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 bg-sky-50 border border-sky-200 px-3 py-1.5">
                            <svg className="w-3 h-3 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span className="text-[9px] font-black uppercase tracking-widest text-sky-600">Auto Email On</span>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-100 px-3 py-1.5">
                            {orders.length} orders
                        </span>
                    </div>
                </div>

                {error && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-bold flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {error}
                    </div>
                )}
            </div>

            {/* EMAIL SENT TOAST */}
            {emailSent && (
                <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 border-2 border-emerald-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] flex items-center gap-3"
                    style={{animation: 'slideInRight 0.3s ease-out forwards'}}>
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest">Email Sent! {statusEmoji[emailSent.status]}</p>
                        <p className="text-[9px] font-bold opacity-80 uppercase tracking-widest">
                            {emailSent.customerName} notified — {emailSent.status}
                        </p>
                    </div>
                </div>
            )}

            <DragDropContext onDragEnd={onDragEnd}>
                <div className="flex-grow p-6 flex flex-col overflow-hidden">

                    {/* TRASH ZONE */}
                    <div className="mb-6 flex justify-end">
                        <Droppable droppableId="DELETE">
                            {(provided, snapshot) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className={`px-10 py-4 border-2 border-dashed flex items-center gap-3 transition-all
                                        ${snapshot.isDraggingOver
                                            ? 'bg-red-600 border-red-700 text-white scale-105'
                                            : 'bg-white border-slate-300 text-slate-400'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    <span className="text-xs font-black uppercase tracking-widest">Drop to Delete</span>
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </div>

                    {/* KANBAN COLUMNS */}
                    <div className="flex gap-6 overflow-x-auto pb-4 items-start">
                        {Object.keys(ORDER_STATUS).map((statusKey) => {
                            const colStyle  = getColumnStyle(statusKey);
                            const colOrders = orders.filter(o => o.status === statusKey);

                            return (
                                <div key={statusKey} className="flex flex-col bg-slate-100 border border-slate-200 w-80 min-w-[300px]">

                                    {/* Column Header */}
                                    <div className={`p-4 border-b-2 flex items-center justify-between bg-white ${colStyle.header}`}>
                                        <div className="flex items-center gap-2">
                                            <span className="text-base">{statusEmoji[statusKey]}</span>
                                            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-700">
                                                {ORDER_STATUS[statusKey]}
                                            </h2>
                                        </div>
                                        <span className="bg-slate-900 text-white px-2 py-0.5 text-[10px] font-bold">
                                            {colOrders.length}
                                        </span>
                                    </div>

                                    {/* Droppable Area */}
                                    <Droppable droppableId={statusKey}>
                                        {(provided, snapshot) => (
                                            <div
                                                {...provided.droppableProps}
                                                ref={provided.innerRef}
                                                className={`p-4 flex-grow space-y-4 transition-colors min-h-[450px] overflow-y-auto
                                                    ${snapshot.isDraggingOver ? 'bg-sky-50' : ''}`}
                                            >
                                                {colOrders.map((order, index) => (
                                                    <Draggable key={String(order.id)} draggableId={String(order.id)} index={index}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                className={`bg-white p-4 border border-slate-200 shadow-sm border-l-4 ${colStyle.card}
                                                                    ${snapshot.isDragging ? 'shadow-2xl border-sky-500 rotate-1' : 'hover:border-sky-400'}
                                                                    transition-all`}
                                                            >
                                                                {/* Order ID + Date */}
                                                                <div className="flex justify-between items-start mb-2">
                                                                    <span className="text-[10px] font-black text-sky-600 uppercase">
                                                                        #{String(order.id).padStart(4, '0')}
                                                                    </span>
                                                                    <span className="text-[9px] font-bold text-slate-400 uppercase">
                                                                        {formatDate(order.scheduled_date)}
                                                                    </span>
                                                                </div>

                                                                {/* Customer Name */}
                                                                <div className="text-sm font-black text-slate-900 uppercase tracking-tight mb-1">
                                                                    {order.user?.name || 'Customer'}
                                                                </div>

                                                                {/* Service */}
                                                                <div className="text-[10px] font-bold text-slate-400 uppercase mb-3">
                                                                    {order.service?.name || 'Service'}
                                                                </div>

                                                                {/* Footer */}
                                                                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                                                                    <span className="text-[10px] font-bold text-slate-400 uppercase truncate max-w-[120px]">
                                                                        📍 {order.address}
                                                                    </span>
                                                                    <span className="font-black text-slate-900 text-sm">
                                                                        ₱{Number(order.total_price).toLocaleString()}
                                                                    </span>
                                                                </div>

                                                                {/* Email badge */}
                                                                <div className="mt-2 flex items-center gap-1 opacity-40">
                                                                    <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                                    </svg>
                                                                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                                                                        {order.user?.email}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))}
                                                {provided.placeholder}

                                                {colOrders.length === 0 && (
                                                    <div className="flex items-center justify-center h-20 border-2 border-dashed border-slate-200">
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                                                            No orders
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </Droppable>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </DragDropContext>

            <style>{`
                @keyframes slideInRight {
                    from { opacity: 0; transform: translateX(20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
            `}</style>
        </div>
    );
};

export default OrderKanban;