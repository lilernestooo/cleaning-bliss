import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { servicesService } from '../../services/api';

const PriceCalculator = () => {
    const navigate = useNavigate();

    const [services, setServices] = useState([]);
    const [selectedService, setSelectedService] = useState(null);
    const [weight, setWeight] = useState('');
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const res = await servicesService.getAll();
                setServices(res.data);
            } catch (err) {
                setError('Failed to load services.');
            } finally {
                setFetching(false);
            }
        };
        fetchServices();
    }, []);

    const totalPrice = selectedService && weight
        ? (selectedService.price_per_kg * parseFloat(weight)).toFixed(2)
        : null;

    return (
        <div>
            <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-1">
                Price <span className="text-sky-600 italic">Calculator</span>
            </h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">
                Estimate your laundry cost before booking
            </p>

            {error && (
                <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 text-sm">
                    {error}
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

            {/* WEIGHT INPUT */}
            <div className="mb-8">
                <label className="block text-xs font-black uppercase text-slate-500 mb-1 tracking-widest">
                    Enter Weight (kg)
                </label>
                <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="e.g. 3.5"
                    className="w-full px-4 py-3 border border-slate-300 rounded-none focus:border-sky-500 outline-none transition-all text-sm"
                />
            </div>

            {/* RESULT */}
            {totalPrice && (
                <div className="p-8 bg-slate-900 border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(14,165,233,1)] mb-8">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Estimated Total</p>
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="text-4xl font-black text-white">₱{totalPrice}</p>
                            <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                                {weight}kg × ₱{Number(selectedService.price_per_kg).toFixed(2)}/kg — {selectedService.name}
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/customer/book')}
                            className="bg-sky-600 text-white px-6 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-slate-900 transition-colors"
                        >
                            Book Now
                        </button>
                    </div>
                </div>
            )}

            {/* PRICING TABLE */}
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">All Service Rates</p>
                <div className="border-2 border-slate-200 overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-900 text-white">
                                <th className="text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest">Service</th>
                                <th className="text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest">Duration</th>
                                <th className="text-right px-4 py-3 text-[10px] font-black uppercase tracking-widest">Rate/kg</th>
                            </tr>
                        </thead>
                        <tbody>
                            {services.map((service, index) => (
                                <tr
                                    key={service.id}
                                    className={`border-t border-slate-100 cursor-pointer transition-colors
                                        ${selectedService?.id === service.id ? 'bg-sky-50' : index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
                                        hover:bg-sky-50`}
                                    onClick={() => setSelectedService(service)}
                                >
                                    <td className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-900">{service.name}</td>
                                    <td className="px-4 py-3 text-[10px] text-slate-400 uppercase tracking-widest">{service.duration}</td>
                                    <td className="px-4 py-3 text-right font-black text-slate-900">₱{Number(service.price_per_kg).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PriceCalculator;