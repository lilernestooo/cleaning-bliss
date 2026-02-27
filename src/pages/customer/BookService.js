import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { servicesService, orderService } from '../../services/api';

const BookService = () => {
    const navigate = useNavigate();

    const [services, setServices] = useState([]);
    const [selectedService, setSelectedService] = useState(null);
    const [weight, setWeight] = useState('');
    const [formData, setFormData] = useState({
        address: '',
        scheduled_date: '',
        notes: '',
    });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const res = await servicesService.getAll();
                setServices(res.data);
            } catch (err) {
                setError('Failed to load services. Please try again.');
            } finally {
                setFetching(false);
            }
        };
        fetchServices();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const totalPrice = selectedService && weight
        ? (selectedService.price_per_kg * parseFloat(weight)).toFixed(2)
        : null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedService) {
            setError('Please select a service first.');
            return;
        }
        if (!weight || parseFloat(weight) <= 0) {
            setError('Please enter a valid weight.');
            return;
        }

        setError('');
        setLoading(true);

        try {
            await orderService.create({
                service_id:     selectedService.id,
                address:        formData.address,
                scheduled_date: formData.scheduled_date,
                total_price:    totalPrice,
                notes:          formData.notes,
            });

            setSuccess('Your booking has been placed successfully!');
            setTimeout(() => navigate('/customer/my-orders'), 2000);
        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors)[0][0]);
            } else {
                setError('Failed to place order. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-1">
                Book a <span className="text-sky-600 italic">Service</span>
            </h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">
                Select a service and schedule your pickup
            </p>

            {error && (
                <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 text-sm">
                    {error}
                </div>
            )}

            {success && (
                <div className="mb-6 p-3 bg-green-50 border border-green-200 text-green-600 text-sm">
                    {success}
                </div>
            )}

            {/* SERVICE SELECTION */}
            <div className="mb-8">
                <label className="block text-xs font-black uppercase text-slate-500 mb-3 tracking-widest">
                    Select Service
                </label>
                {fetching ? (
                    <p className="text-xs text-slate-400 uppercase tracking-widest animate-pulse">Loading services...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {services.map((service) => (
                            <button
                                key={service.id}
                                type="button"
                                onClick={() => setSelectedService(service)}
                                className={`text-left p-5 border-2 transition-all
                                    ${selectedService?.id === service.id
                                        ? 'border-slate-900 bg-slate-900 text-white shadow-[4px_4px_0px_0px_rgba(14,165,233,1)]'
                                        : 'border-slate-200 bg-white text-slate-900 hover:border-slate-900'}`}
                            >
                                <p className="font-black uppercase text-xs tracking-widest mb-1">{service.name}</p>
                                <p className={`text-[10px] mb-3 ${selectedService?.id === service.id ? 'text-slate-300' : 'text-slate-400'}`}>
                                    {service.description}
                                </p>
                                <div className="flex justify-between items-center">
                                    <span className="font-black text-sm">₱{Number(service.price_per_kg).toFixed(2)}/kg</span>
                                    <span className={`text-[10px] uppercase tracking-widest ${selectedService?.id === service.id ? 'text-sky-400' : 'text-slate-400'}`}>
                                        {service.duration}
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* BOOKING FORM */}
            <form onSubmit={handleSubmit} className="space-y-6">

                {/* WEIGHT INPUT */}
                <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1 tracking-widest">
                        Weight (kg)
                    </label>
                    <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        required
                        placeholder="e.g. 3.5"
                        className="w-full px-4 py-3 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all text-sm"
                    />
                </div>

                <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1 tracking-widest">
                        Pickup Address
                    </label>
                    <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        placeholder="Enter your full address"
                        className="w-full px-4 py-3 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all text-sm"
                    />
                </div>

                <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1 tracking-widest">
                        Scheduled Date & Time
                    </label>
                    <input
                        type="datetime-local"
                        name="scheduled_date"
                        value={formData.scheduled_date}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all text-sm"
                    />
                </div>

                <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1 tracking-widest">
                        Special Instructions (Optional)
                    </label>
                    <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows={3}
                        placeholder="e.g. Handle with care, separate colors..."
                        className="w-full px-4 py-3 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all text-sm resize-none"
                    />
                </div>

                {/* ORDER SUMMARY */}
                {selectedService && totalPrice && (
                    <div className="p-5 bg-slate-900 border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(14,165,233,1)]">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Order Summary</p>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-bold uppercase text-slate-300">{selectedService.name}</span>
                            <span className="text-[10px] text-slate-400">₱{Number(selectedService.price_per_kg).toFixed(2)}/kg × {weight}kg</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-white/10 pt-2">
                            <span className="text-xs font-black uppercase text-white">Total</span>
                            <span className="font-black text-white text-xl">₱{totalPrice}</span>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading || !selectedService || !totalPrice}
                    className="w-full bg-sky-600 text-white py-4 font-black uppercase tracking-widest hover:bg-slate-900 transition-colors shadow-md disabled:opacity-50 text-xs"
                >
                    {loading ? 'Placing Order...' : 'Confirm Booking'}
                </button>
            </form>
        </div>
    );
};

export default BookService;