import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const Service = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price_per_kg: '',
        duration: '',
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            const res = await api.get('/services');
            setServices(res.data);
        } catch (err) {
            setError('Failed to load services.');
        } finally {
            setLoading(false);
        }
    };

    const openAddModal = () => {
        setEditingService(null);
        setFormData({ name: '', description: '', price_per_kg: '', duration: '' });
        setShowModal(true);
    };

    const openEditModal = (service) => {
        setEditingService(service);
        setFormData({
            name:         service.name,
            description:  service.description || '',
            price_per_kg: service.price_per_kg,
            duration:     service.duration || '',
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingService(null);
        setError('');
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            if (editingService) {
                await api.put(`/services/${editingService.id}`, formData);
                setSuccess('Service updated successfully!');
            } else {
                await api.post('/services', formData);
                setSuccess('Service added successfully!');
            }
            closeModal();
            fetchServices();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors)[0][0]);
            } else {
                setError('Failed to save service.');
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this service?')) return;
        try {
            await api.delete(`/services/${id}`);
            setServices(services.filter(s => s.id !== id));
            setSuccess('Service deleted successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to delete service.');
        }
    };

    return (
        <div>
            {/* HEADER */}
            <div className="p-6 border-b border-slate-200 bg-white mb-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                            Manage <span className="text-sky-600 italic">Services</span>
                        </h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                            Add, edit, or remove laundry services
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-sky-600 text-white px-6 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors"
                    >
                        + Add Service
                    </button>
                </div>
            </div>

            <div className="px-6">
                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm">{error}</div>
                )}
                {success && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 text-sm">{success}</div>
                )}

                {/* SERVICES TABLE */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400 animate-pulse">Loading Services...</p>
                    </div>
                ) : services.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200">
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">No services found.</p>
                        <button
                            onClick={openAddModal}
                            className="bg-sky-600 text-white px-6 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors"
                        >
                            + Add First Service
                        </button>
                    </div>
                ) : (
                    <div className="border-2 border-slate-200 overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-slate-900 text-white">
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">#</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">Service Name</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">Description</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">Price/kg</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">Duration</th>
                                    <th className="text-right px-6 py-4 text-[10px] font-black uppercase tracking-widest">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {services.map((service, index) => (
                                    <tr key={service.id} className={`border-t border-slate-100 hover:bg-slate-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                                        <td className="px-6 py-4 text-[10px] font-black text-slate-400">{String(service.id).padStart(2, '0')}</td>
                                        <td className="px-6 py-4 font-black uppercase text-sm tracking-wide text-slate-900">{service.name}</td>
                                        <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">{service.description || '—'}</td>
                                        <td className="px-6 py-4 font-black text-sky-600">₱{Number(service.price_per_kg).toFixed(2)}</td>
                                        <td className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">{service.duration || '—'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openEditModal(service)}
                                                    className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-sky-600 transition-colors"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(service.id)}
                                                    className="px-4 py-2 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest hover:bg-red-800 transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ADD/EDIT MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(14,165,233,1)]">
                        {/* Modal Header */}
                        <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
                            <h2 className="text-sm font-black uppercase tracking-widest text-white">
                                {editingService ? 'Edit Service' : 'Add New Service'}
                            </h2>
                            <button onClick={closeModal} className="text-slate-400 hover:text-white transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            {error && (
                                <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm">{error}</div>
                            )}

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Service Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. Regular Wash"
                                    className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={2}
                                    placeholder="Short description of the service..."
                                    className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Price per kg (₱)</label>
                                    <input
                                        type="number"
                                        name="price_per_kg"
                                        value={formData.price_per_kg}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                        step="0.01"
                                        placeholder="e.g. 50.00"
                                        className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Duration</label>
                                    <input
                                        type="text"
                                        name="duration"
                                        value={formData.duration}
                                        onChange={handleChange}
                                        placeholder="e.g. 2-3 hours"
                                        className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 bg-sky-600 text-white py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : editingService ? 'Update Service' : 'Add Service'}
                                </button>
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 bg-slate-100 text-slate-700 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Service;