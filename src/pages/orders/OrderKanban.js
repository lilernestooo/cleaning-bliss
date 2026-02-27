import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../../services/api';

const ORDER_STATUS = {
    Pending: 'Pending',
    Washing: 'Washing',
    Folding: 'Folding',
    Ready:   'Ready',
    Completed: 'Completed',
};

const getColumnStyle = (statusKey) => {
    switch (statusKey) {
        case 'Pending': return { header: 'border-amber-500',  card: 'border-l-amber-500' };
        case 'Washing': return { header: 'border-sky-500',    card: 'border-l-sky-500' };
        case 'Folding': return { header: 'border-violet-500', card: 'border-l-violet-500' };
        case 'Ready':   return { header: 'border-emerald-500',card: 'border-l-emerald-500' };
        case 'Completed': return { header: 'border-green-600', card: 'border-l-green-600' };
        default:        return { header: 'border-slate-300',  card: 'border-l-slate-400' };
    }
};

const OrderKanban = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [enabled, setEnabled] = useState(false);
    const [error, setError] = useState('');

    // React Strict Mode Fix for DnD
    useEffect(() => {
        const animation = requestAnimationFrame(() => setEnabled(true));
        return () => {
            cancelAnimationFrame(animation);
            setEnabled(false);
        };
    }, []);

    // Fetch all orders from backend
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

    const onDragEnd = async (result) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;

        // DELETE: dropped into trash
        if (destination.droppableId === 'DELETE') {
            try {
                await api.delete(`/orders/${draggableId}`);
                setOrders(orders.filter(order => String(order.id) !== draggableId));
            } catch (err) {
                setError('Failed to delete order.');
            }
            return;
        }

        if (destination.droppableId === source.droppableId && destination.index === source.index) return;

        // UPDATE STATUS: moved to a different column
        const newStatus = destination.droppableId;

        // Optimistically update UI
        setOrders(orders.map(order =>
            String(order.id) === draggableId ? { ...order, status: newStatus } : order
        ));

        // Persist to backend
        try {
            await api.put(`/orders/${draggableId}`, { status: newStatus });
        } catch (err) {
            setError('Failed to update order status.');
            // Revert on failure
            setOrders(orders);
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-PH', {
            month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    };

    if (!enabled || loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 animate-pulse">
                    Loading Kanban...
                </p>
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
                            Drag and drop to update order status
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Total: {orders.length} orders
                        </span>
                    </div>
                </div>

                {error && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 text-red-600 text-xs">
                        {error}
                    </div>
                )}
            </div>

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
                            const colStyle = getColumnStyle(statusKey);
                            const colOrders = orders.filter(o => o.status === statusKey);

                            return (
                                <div key={statusKey} className="flex flex-col bg-slate-100 border border-slate-200 w-80 min-w-[300px]">

                                    {/* Column Header */}
                                    <div className={`p-4 border-b-2 flex items-center justify-between bg-white ${colStyle.header}`}>
                                        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-700">
                                            {ORDER_STATUS[statusKey]}
                                        </h2>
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
                                                                {/* Order ID */}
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
        </div>
    );
};

export default OrderKanban;