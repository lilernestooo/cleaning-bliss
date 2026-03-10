import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.png';
import registerbg from '../../assets/registerbg.png';
import { authService } from '../../services/api';

const Register = () => {
    const navigate  = useNavigate();
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', password: '', password_confirmation: '',
    });
    const [error, setError]     = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await authService.register(formData);
            window.location.href = '/login?registered=true';
        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors)[0][0]);
            } else {
                setError(err.response?.data?.message || 'Registration failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">

            {/* ════════════════════════════════════════════════════
                LEFT — Photo Panel
            ════════════════════════════════════════════════════ */}
           <div className="hidden lg:flex lg:w-3/5 relative overflow-hidden flex-col justify-between">

                {/* ── EFFECT 1: Ken Burns slow zoom ───────────────── */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url(${registerbg})`,
                        animation: 'kenBurns 14s ease-in-out infinite alternate',
                    }}
                />

                {/* Light dark overlay for bottom readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                {/* ── EFFECT 2: Shimmer light sweep ───────────────── */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute inset-0"
                        style={{animation: 'shimmerSweep 5s ease-in-out infinite'}}
                    >
                        <div className="absolute top-0 bottom-0 w-32 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12"
                            style={{left: '-10%'}} />
                    </div>
                </div>

                {/* ── EFFECT 3: Pulsing edge glow ─────────────────── */}
                <div className="absolute inset-0 pointer-events-none"
                    style={{
                        boxShadow: 'inset 0 0 60px rgba(14,165,233,0.15)',
                        animation: 'edgeGlow 3s ease-in-out infinite alternate',
                    }}
                />

                {/* ── EFFECT 4: Floating sparkles ──────────────────── */}
                {[
                    { size: 'w-1.5 h-1.5', top: '15%', left: '20%', delay: '0s',   duration: '3.5s' },
                    { size: 'w-1 h-1',     top: '30%', left: '60%', delay: '0.8s', duration: '4s'   },
                    { size: 'w-2 h-2',     top: '55%', left: '35%', delay: '1.5s', duration: '3s'   },
                    { size: 'w-1 h-1',     top: '70%', left: '75%', delay: '0.3s', duration: '4.5s' },
                    { size: 'w-1.5 h-1.5', top: '20%', left: '80%', delay: '2s',   duration: '3.2s' },
                    { size: 'w-1 h-1',     top: '45%', left: '15%', delay: '1s',   duration: '5s'   },
                    { size: 'w-2 h-2',     top: '80%', left: '50%', delay: '2.5s', duration: '3.8s' },
                    { size: 'w-1 h-1',     top: '10%', left: '45%', delay: '0.5s', duration: '4.2s' },
                ].map((s, i) => (
                    <div
                        key={i}
                        className={`absolute ${s.size} bg-white rounded-full pointer-events-none`}
                        style={{
                            top: s.top, left: s.left,
                            animation: `floatSparkle ${s.duration} ease-in-out ${s.delay} infinite`,
                            boxShadow: '0 0 6px 2px rgba(255,255,255,0.8)',
                        }}
                    />
                ))}

                {/* Right edge — clean separator line */}
                <div className="absolute right-0 top-0 bottom-0 w-px bg-slate-200" />

                {/* Bottom arrow pointing right */}
                <div className="relative z-10 mt-auto px-10 pb-10">
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col gap-1">
                            <p className="text-white font-black text-sm uppercase tracking-widest drop-shadow-lg">
                                Create your free account
                            </p>
                            <p className="text-white/60 text-[9px] font-bold uppercase tracking-widest drop-shadow-lg">
                                Takes less than a minute →
                            </p>
                        </div>

                        {/* Animated bouncing arrows */}
                        <div className="flex items-center gap-1 ml-2">
                            {[0, 1, 2].map(i => (
                                <svg
                                    key={i}
                                    className="w-6 h-6 text-sky-400 drop-shadow-lg"
                                    style={{animation: `arrowBounce 1s ease-in-out ${i * 0.2}s infinite`}}
                                    fill="none" stroke="currentColor" viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                                </svg>
                            ))}
                        </div>
                    </div>

                    {/* Dashed arrow line */}
                    <div className="mt-4 flex items-center gap-2">
                        <div className="flex-grow border-t-2 border-dashed border-white/30"></div>
                        <div className="w-3 h-3 border-t-2 border-r-2 border-white/50 rotate-45 -mr-1"></div>
                    </div>
                </div>
            </div>

            {/* ════════════════════════════════════════════════════
                RIGHT — Register Form
            ════════════════════════════════════════════════════ */}
            <div className="w-full lg:w-2/5 flex flex-col bg-white">

                {/* Mobile logo */}
                <div className="lg:hidden flex items-center justify-center gap-3 pt-10 pb-2">
                    <img src={logo} alt="CleaningBliss" className="h-12 w-auto object-contain" />
                    <div>
                        <p className="text-slate-900 font-black text-xl uppercase tracking-widest leading-none">
                            Cleaning<span className="text-sky-600">Bliss</span>
                        </p>
                        <p className="text-slate-400 text-[9px] font-bold uppercase tracking-[0.3em]">Laundry Service</p>
                    </div>
                </div>

                {/* Form area */}
                <div className="flex-grow flex flex-col justify-center px-8 md:px-12 lg:px-14 py-10">

                    {/* Heading */}
                    <div className="mb-8">
                        <p className="text-[10px] font-black uppercase tracking-widest text-sky-500 mb-2">
                            Get Started — It's Free
                        </p>
                        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-2">
                            Create Account
                        </h2>
                        <p className="text-slate-400 text-[11px] font-bold uppercase tracking-widest">
                            Fill in your details below to join
                        </p>
                        <div className="mt-4 h-0.5 w-12 bg-sky-500"></div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 flex items-start gap-3">
                            <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-600 text-[11px] font-bold uppercase tracking-widest leading-relaxed">{error}</p>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Full Name */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                                Full Name
                            </label>
                            <div className="relative group">
                                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-sky-500 transition-colors"
                                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <input
                                    type="text" name="name" value={formData.name}
                                    onChange={handleChange} required placeholder="Juan dela Cruz"
                                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 text-slate-900 placeholder-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm font-medium rounded-none"
                                />
                            </div>
                        </div>

                        {/* Email + Phone row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                                    Email Address
                                </label>
                                <div className="relative group">
                                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-sky-500 transition-colors"
                                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    <input
                                        type="email" name="email" value={formData.email}
                                        onChange={handleChange} required placeholder="you@email.com"
                                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 text-slate-900 placeholder-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm font-medium rounded-none"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                                    Phone Number
                                </label>
                                <div className="relative group">
                                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-sky-500 transition-colors"
                                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                    <input
                                        type="text" name="phone" value={formData.phone}
                                        onChange={handleChange} required placeholder="09XX XXX XXXX"
                                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 text-slate-900 placeholder-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm font-medium rounded-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Password + Confirm row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                                    Password
                                </label>
                                <div className="relative group">
                                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-sky-500 transition-colors"
                                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                    <input
                                        type="password" name="password" value={formData.password}
                                        onChange={handleChange} required placeholder="••••••••"
                                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 text-slate-900 placeholder-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm font-medium rounded-none"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                                    Confirm Password
                                </label>
                                <div className="relative group">
                                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-sky-500 transition-colors"
                                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                    <input
                                        type="password" name="password_confirmation" value={formData.password_confirmation}
                                        onChange={handleChange} required placeholder="••••••••"
                                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 text-slate-900 placeholder-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm font-medium rounded-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Terms note */}
                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-300 pt-1">
                            By registering, you agree to our terms of service and privacy policy.
                        </p>

                        {/* Submit */}
                        <div className="pt-1">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full relative bg-sky-600 text-white py-4 font-black text-[11px] uppercase tracking-widest hover:bg-sky-700 active:bg-sky-800 transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group"
                            >
                                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                <span className="relative flex items-center justify-center gap-2">
                                    {loading ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Creating Account...
                                        </>
                                    ) : (
                                        <>
                                            Create My Account
                                            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                            </svg>
                                        </>
                                    )}
                                </span>
                            </button>
                        </div>
                    </form>

                    {/* Login link */}
                    <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">
                            Already a member?{' '}
                            <Link to="/login" className="text-sky-600 hover:text-sky-700 transition-colors font-black">
                                Log In Here
                            </Link>
                        </p>
                    </div>

                    {/* Footer */}
                    <div className="mt-4 text-center">
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-300">
                            © 2025 CleaningBliss · San Fernando, Pampanga
                        </p>
                    </div>

                </div>
            </div>

            <style>{`
                @keyframes arrowBounce {
                    0%, 100% { opacity: 0.3; transform: translateX(0); }
                    50%      { opacity: 1;   transform: translateX(6px); }
                }
                @keyframes kenBurns {
                    0%   { transform: scale(1)    translateX(0)    translateY(0); }
                    50%  { transform: scale(1.06) translateX(-1%)  translateY(-1%); }
                    100% { transform: scale(1.04) translateX(1%)   translateY(0.5%); }
                }
                @keyframes shimmerSweep {
                    0%   { transform: translateX(-100%); opacity: 0; }
                    30%  { opacity: 1; }
                    70%  { opacity: 1; }
                    100% { transform: translateX(800%);  opacity: 0; }
                }
                @keyframes edgeGlow {
                    0%   { box-shadow: inset 0 0 40px rgba(14,165,233,0.1); }
                    100% { box-shadow: inset 0 0 80px rgba(14,165,233,0.3); }
                }
                @keyframes floatSparkle {
                    0%   { opacity: 0;   transform: translateY(0)    scale(0.5); }
                    30%  { opacity: 1;   transform: translateY(-8px)  scale(1); }
                    70%  { opacity: 0.8; transform: translateY(-16px) scale(0.8); }
                    100% { opacity: 0;   transform: translateY(-24px) scale(0.3); }
                }
            `}</style>
        </div>
    );
};

export default Register;