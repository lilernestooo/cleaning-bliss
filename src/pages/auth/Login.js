import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/logo.png';
import loginbg1 from '../../assets/founder.png';
import loginbg2 from '../../assets/staffs.png';
import loginbg3 from '../../assets/staffs&costumers.png';
import { authService } from '../../services/api';

const bgImages = [loginbg1, loginbg2, loginbg3];

const bgCaptions = [
{
        tag: 'Meet The Founders',
        icon: 'Briefcase', // Represents leadership and business vision
        title: 'Our Vision &',
        highlight: 'Mission.',
        subtitle: 'Driven by a passion to redefine the laundry industry and provide premium service to our community.',
    },
    {
        tag: 'Our Staff',
        icon: 'Sparkles', // Represents passion and cleanliness
        title: 'Trained &',
        highlight: 'Passionate.',
        subtitle: 'Every garment is handled with love and professionalism by our expert staff.',
    },
    {
        tag: 'Happy Customers',
        icon: 'Heart', // Represents the "Love" highlight
        title: 'Service You',
        highlight: 'Love.',
        subtitle: 'Thousands of satisfied customers trust CleaningBliss for their laundry needs.',
    },
];

const Login = () => {
    const location  = useLocation();
    const [formData, setFormData]   = useState({ email: '', password: '' });
    const [error, setError]         = useState('');
    const [success, setSuccess]     = useState('');
    const [loading, setLoading]     = useState(false);
    const [currentBg, setCurrentBg] = useState(0);
    const [fading, setFading]       = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        if (params.get('registered')) {
            setSuccess('Registration successful! Please log in to continue.');
        }
    }, [location]);

    const goTo = useCallback((index) => {
        setFading(true);
        setTimeout(() => { setCurrentBg(index); setFading(false); }, 600);
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            goTo((currentBg + 1) % bgImages.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [currentBg, goTo]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            const response = await authService.login(formData);
            const { token, user, role } = response.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('role', role || 'customer');
            if (role === 'admin' || role === 'staff') {
                window.location.href = '/admin/dashboard';
            } else {
                window.location.href = '/customer/home';
            }
        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors)[0][0]);
            } else {
                setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const caption = bgCaptions[currentBg];

    return (
        <div className="min-h-screen flex">

            {/* ════════════════════════════════════════════════════
                LEFT — Joyful Photo Carousel
            ════════════════════════════════════════════════════ */}
            <div className="hidden lg:flex lg:w-3/5 relative overflow-hidden">

                {/* ── Images with crossfade ───────────────────── */}
                {bgImages.map((img, i) => (
                    <div
                        key={i}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                            backgroundImage: `url(${img})`,
                            opacity:   i === currentBg ? (fading ? 0 : 1) : 0,
                            transform: i === currentBg ? 'scale(1.03)' : 'scale(1)',
                            transition: 'opacity 0.8s ease, transform 6s ease',
                        }}
                    />
                ))}

                {/* ── Gradient overlays ───────────────────────── */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-slate-900/30" />
                <div className="absolute inset-0 bg-gradient-to-r from-sky-900/10 to-transparent" />

                {/* ── Shimmer sweep effect ─────────────────────── */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div style={{animation: 'shimmerSweep 7s ease-in-out infinite'}}>
                        <div className="absolute top-0 bottom-0 w-40 bg-gradient-to-r from-transparent via-white/8 to-transparent skew-x-12" style={{left:'-20%'}} />
                    </div>
                </div>

                {/* ── Floating sparkles ────────────────────────── */}
                {[
                    { size:'w-1.5 h-1.5', top:'12%', left:'18%', delay:'0s',   dur:'3.5s' },
                    { size:'w-1 h-1',     top:'28%', left:'65%', delay:'1s',   dur:'4s'   },
                    { size:'w-2 h-2',     top:'50%', left:'30%', delay:'2s',   dur:'3s'   },
                    { size:'w-1 h-1',     top:'68%', left:'78%', delay:'0.5s', dur:'4.5s' },
                    { size:'w-1.5 h-1.5', top:'22%', left:'82%', delay:'1.8s', dur:'3.2s' },
                    { size:'w-1 h-1',     top:'42%', left:'12%', delay:'2.5s', dur:'5s'   },
                ].map((s, i) => (
                    <div key={i}
                        className={`absolute ${s.size} bg-white rounded-full pointer-events-none z-10`}
                        style={{
                            top: s.top, left: s.left,
                            animation: `floatSparkle ${s.dur} ease-in-out ${s.delay} infinite`,
                            boxShadow: '0 0 8px 3px rgba(255,255,255,0.7)',
                        }}
                    />
                ))}

                {/* ── Pulsing edge glow ────────────────────────── */}
                <div className="absolute inset-0 pointer-events-none z-10"
                    style={{
                        boxShadow: 'inset 0 0 80px rgba(14,165,233,0.12)',
                        animation: 'edgeGlow 3s ease-in-out infinite alternate',
                    }}
                />

                {/* ── Top brand ────────────────────────────────── */}
                <div className="absolute top-8 left-8 z-20 flex items-center gap-3">
                    <div className="relative">
                        <div className="absolute -inset-1 bg-sky-400/30 rounded-full blur-sm"></div>
                        <img src={logo} alt="CleaningBliss" className="relative h-10 w-auto object-contain drop-shadow-lg" />
                    </div>
                    <div>
                        <p className="text-white font-black text-lg uppercase tracking-widest leading-none drop-shadow-lg">
                            Cleaning<span className="text-sky-400">Bliss</span>
                        </p>
                        <p className="text-white/60 text-[9px] font-bold uppercase tracking-[0.3em]">Laundry · Dry Cleaning · Service</p>
                    </div>
                </div>

                {/* ── Caption bottom ───────────────────────────── */}
                <div className="absolute bottom-0 left-0 right-0 z-20 p-10">

                    {/* Animated caption */}
                    <div key={currentBg} style={{animation: 'captionFadeUp 0.7s ease-out forwards'}}>

                        {/* Tag badge */}
                        <div className="inline-flex items-center gap-2 bg-sky-500/25 border border-sky-400/40 backdrop-blur-sm px-3 py-1.5 mb-4">
                            <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-pulse"></span>
                            <span className="text-sky-300 text-[9px] font-black uppercase tracking-widest">
                                {caption.tag}
                            </span>
                        </div>

                        {/* Title */}
                        <h2 className="text-5xl font-black text-white uppercase tracking-tighter leading-none mb-1 drop-shadow-lg">
                            {caption.title}
                        </h2>
                        <h2 className="text-5xl font-black uppercase tracking-tighter leading-none mb-4 drop-shadow-lg"
                            style={{
                                background: 'linear-gradient(90deg, #38bdf8, #7dd3fc, #bae6fd)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>
                            {caption.highlight}
                        </h2>
                        <p className="text-white/65 text-xs font-bold uppercase tracking-wider leading-relaxed max-w-sm">
                            {caption.subtitle}
                        </p>
                    </div>

                    {/* Dots + counter */}
                    <div className="flex items-center gap-3 mt-6">
                        {bgImages.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => goTo(i)}
                                className={`transition-all duration-400 rounded-full ${
                                    i === currentBg
                                        ? 'w-8 h-2.5 bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]'
                                        : 'w-2.5 h-2.5 bg-white/30 hover:bg-white/60'
                                }`}
                            />
                        ))}
                        <span className="text-white/35 text-[9px] font-black uppercase tracking-widest ml-1">
                            {currentBg + 1} / {bgImages.length}
                        </span>
                    </div>
                </div>

                {/* ── Separator line ───────────────────────────── */}
                <div className="absolute right-0 top-0 bottom-0 w-px bg-slate-200 z-20" />
            </div>

            {/* ════════════════════════════════════════════════════
                RIGHT — Login Form (clean white)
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

                {/* Form centered */}
                <div className="flex-grow flex flex-col justify-center px-8 md:px-12 lg:px-14 py-12">

                    {/* Header */}
                    <div className="mb-10">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="w-2 h-2 bg-sky-500 rounded-full animate-pulse"></span>
                            <p className="text-[10px] font-black uppercase tracking-widest text-sky-500">
                                Welcome Back!
                            </p>
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-2">
                            Sign In
                        </h1>
                        <p className="text-slate-400 text-[11px] font-bold uppercase tracking-widest">
                            Enter your credentials to continue
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                            <div className="h-0.5 w-12 bg-sky-500"></div>
                            <div className="h-0.5 w-4 bg-sky-200"></div>
                            <div className="h-0.5 w-2 bg-sky-100"></div>
                        </div>
                    </div>

                    {/* Success */}
                    {success && (
                        <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 flex items-start gap-3">
                            <svg className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                            </svg>
                            <p className="text-emerald-700 text-[11px] font-bold uppercase tracking-widest leading-relaxed">{success}</p>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 flex items-start gap-3">
                            <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-700 text-[11px] font-bold uppercase tracking-widest leading-relaxed">{error}</p>
                        </div>
                    )}

                    {/* Form */}
                    <form className="space-y-5" onSubmit={handleLogin}>

                        {/* Email */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
                                Email Address
                            </label>
                            <div className="relative group">
                                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-sky-500 transition-colors duration-200"
                                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <input
                                    required type="email" name="email"
                                    value={formData.email} onChange={handleChange}
                                    placeholder="your@email.com"
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-300 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm font-medium rounded-none"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
                                Password
                            </label>
                            <div className="relative group">
                                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-sky-500 transition-colors duration-200"
                                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                <input
                                    required type="password" name="password"
                                    value={formData.password} onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-300 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition-all text-sm font-medium rounded-none"
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="pt-2">
                            <button
                                type="submit" disabled={loading}
                                className="w-full relative bg-sky-600 text-white py-4 font-black text-[11px] uppercase tracking-widest hover:bg-sky-500 active:bg-sky-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group shadow-[0_4px_16px_rgba(14,165,233,0.35)] hover:shadow-[0_6px_24px_rgba(14,165,233,0.5)]"
                            >
                                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                <span className="relative flex items-center justify-center gap-2">
                                    {loading ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Logging in...
                                        </>
                                    ) : (
                                        <>
                                            Enter System
                                            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                            </svg>
                                        </>
                                    )}
                                </span>
                            </button>
                        </div>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6">
                        <div className="flex-grow h-px bg-slate-100"></div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">CleaningBliss</span>
                        <div className="flex-grow h-px bg-slate-100"></div>
                    </div>

                    {/* Register link */}
                    <div className="text-center">
                        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">
                            Need an account?{' '}
                            <Link to="/register" className="text-sky-600 hover:text-sky-500 transition-colors font-black underline underline-offset-2">
                                Register Here
                            </Link>
                        </p>
                    </div>

                    {/* Footer */}
                    <div className="mt-8 text-center">
                        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-300">
                            © 2025 CleaningBliss · San Fernando, Pampanga
                        </p>
                    </div>

                </div>
            </div>

            <style>{`
                @keyframes captionFadeUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes shimmerSweep {
                    0%   { transform: translateX(-100%); opacity: 0; }
                    20%  { opacity: 1; }
                    80%  { opacity: 1; }
                    100% { transform: translateX(900%);  opacity: 0; }
                }
                @keyframes edgeGlow {
                    0%   { box-shadow: inset 0 0 40px rgba(14,165,233,0.08); }
                    100% { box-shadow: inset 0 0 80px rgba(14,165,233,0.22); }
                }
                @keyframes floatSparkle {
                    0%   { opacity: 0;   transform: translateY(0)    scale(0.5); }
                    30%  { opacity: 1;   transform: translateY(-8px)  scale(1);   }
                    70%  { opacity: 0.7; transform: translateY(-18px) scale(0.8); }
                    100% { opacity: 0;   transform: translateY(-28px) scale(0.3); }
                }
            `}</style>
        </div>
    );
};

export default Login;