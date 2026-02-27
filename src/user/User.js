import React, { useState, useEffect } from 'react';
import api from '../services/api';

const User = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [search, setSearch] = useState('');

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        role: 'customer',
        loyalty_points: 0,
        password: '',
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/users');
            setUsers(res.data);
        } catch (err) {
            setError('Failed to load users.');
        } finally {
            setLoading(false);
        }
    };

    const openAddModal = () => {
        setEditingUser(null);
        setFormData({ name: '', email: '', phone: '', role: 'customer', loyalty_points: 0, password: '' });
        setShowModal(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setFormData({
            name:           user.name,
            email:          user.email,
            phone:          user.phone || '',
            role:           user.role,
            loyalty_points: user.loyalty_points,
            password:       '',
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingUser(null);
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
            const payload = { ...formData };
            if (!payload.password) delete payload.password;

            if (editingUser) {
                await api.put(`/users/${editingUser.id}`, payload);
                setSuccess('User updated successfully!');
            } else {
                await api.post('/users', payload);
                setSuccess('User created successfully!');
            }
            closeModal();
            fetchUsers();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors)[0][0]);
            } else {
                setError('Failed to save user.');
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await api.delete(`/users/${id}`);
            setUsers(users.filter(u => u.id !== id));
            setSuccess('User deleted successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to delete user.');
        }
    };

    const getRoleBadge = (role) => {
        switch (role) {
            case 'admin':    return 'bg-red-100 text-red-700 border-red-300';
            case 'staff':    return 'bg-violet-100 text-violet-700 border-violet-300';
            case 'customer': return 'bg-sky-100 text-sky-700 border-sky-300';
            default:         return 'bg-slate-100 text-slate-500 border-slate-300';
        }
    };

    const getInitials = (name) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        user.role.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            {/* HEADER */}
            <div className="p-6 border-b border-slate-200 bg-white mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                            Manage <span className="text-sky-600 italic">Users</span>
                        </h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                            All registered users in the system
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, email, or role..."
                            className="px-4 py-2 border border-slate-300 focus:border-sky-500 outline-none text-sm w-full md:w-64"
                        />
                        <button
                            onClick={openAddModal}
                            className="bg-sky-600 text-white px-6 py-2 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors whitespace-nowrap"
                        >
                            + Add User
                        </button>
                    </div>
                </div>
            </div>

            <div className="px-6">
                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm">{error}</div>
                )}
                {success && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 text-sm">{success}</div>
                )}

                {/* STATS ROW */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-white border-2 border-slate-200 p-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Users</p>
                        <p className="text-3xl font-black text-slate-900">{users.length}</p>
                    </div>
                    <div className="bg-white border-2 border-sky-200 p-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-sky-400 mb-1">Customers</p>
                        <p className="text-3xl font-black text-sky-600">{users.filter(u => u.role === 'customer').length}</p>
                    </div>
                    <div className="bg-white border-2 border-violet-200 p-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-violet-400 mb-1">Staff & Admin</p>
                        <p className="text-3xl font-black text-violet-600">{users.filter(u => u.role !== 'customer').length}</p>
                    </div>
                </div>

                {/* USERS TABLE */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400 animate-pulse">Loading Users...</p>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="flex items-center justify-center py-20 border-2 border-dashed border-slate-200">
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">No users found.</p>
                    </div>
                ) : (
                    <div className="border-2 border-slate-200 overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-slate-900 text-white">
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">#</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">User</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">Email</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">Phone</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">Role</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">Loyalty Pts</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest">Joined</th>
                                    <th className="text-right px-6 py-4 text-[10px] font-black uppercase tracking-widest">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user, index) => (
                                    <tr key={user.id} className={`border-t border-slate-100 hover:bg-slate-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                                        <td className="px-6 py-4 text-[10px] font-black text-slate-400">
                                            {String(user.id).padStart(2, '0')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-sky-600 text-white flex items-center justify-center text-[10px] font-black">
                                                    {getInitials(user.name)}
                                                </div>
                                                <span className="font-black uppercase text-xs tracking-wide text-slate-900">{user.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-slate-500">{user.email}</td>
                                        <td className="px-6 py-4 text-xs text-slate-500">{user.phone || '—'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 border ${getRoleBadge(user.role)}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-black text-amber-600 text-sm">{user.loyalty_points} pts</td>
                                        <td className="px-6 py-4 text-[10px] text-slate-400 uppercase tracking-widest">
                                            {new Date(user.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openEditModal(user)}
                                                    className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-sky-600 transition-colors"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(user.id)}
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
                                {editingUser ? 'Edit User' : 'Add New User'}
                            </h2>
                            <button onClick={closeModal} className="text-slate-400 hover:text-white transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && (
                                <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm">{error}</div>
                            )}

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. Juan Dela Cruz"
                                    className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. juan@email.com"
                                    className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Phone</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="e.g. 09123456789"
                                        className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Role</label>
                                    <select
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm bg-white"
                                    >
                                        <option value="customer">Customer</option>
                                        <option value="staff">Staff</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Loyalty Points</label>
                                <input
                                    type="number"
                                    name="loyalty_points"
                                    value={formData.loyalty_points}
                                    onChange={handleChange}
                                    min="0"
                                    className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">
                                    {editingUser ? 'New Password (leave blank to keep current)' : 'Password'}
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required={!editingUser}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 border border-slate-300 focus:border-sky-500 outline-none text-sm"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 bg-sky-600 text-white py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : editingUser ? 'Update User' : 'Create User'}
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

export default User;