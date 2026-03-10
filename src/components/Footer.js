import React from 'react';
import { 
  Sparkles, 
  MapPin, 
  Phone, 
  Mail, 
  Facebook, 
  ChevronRight, 
  Clock, 
  ShieldCheck, 
  CircleDot 
} from 'lucide-react';
import logo from '../assets/logo.png';

const Footer = () => {
  return (
    <footer className="relative bg-[#051b2e] border-t border-sky-500/30 overflow-hidden text-slate-300">
      
      {/* --- BUBBLE EFFECT LAYER --- */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="bubble absolute bg-sky-400/40 rounded-full blur-[1px]"
            style={{
              width: `${Math.random() * 30 + 10}px`,
              height: `${Math.random() * 30 + 10}px`,
              left: `${Math.random() * 100}%`,
              bottom: '-60px',
              animation: `floatUp ${Math.random() * 6 + 6}s infinite ease-in`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* --- TOP CTA BANNER --- */}
      <div className="relative z-10 bg-gradient-to-r from-sky-600 via-sky-500 to-sky-700 py-5 px-4 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
              <Sparkles className="text-white w-5 h-5 animate-pulse" />
            </div>
            <p className="font-black uppercase tracking-[0.25em] text-xs md:text-sm text-white drop-shadow-md">
              Freshness is just a click away. Book your service today!
            </p>
          </div>
          <a
            href="/customer/book"
            className="group relative bg-[#051b2e] text-white px-10 py-3 text-[11px] font-black uppercase tracking-[0.2em] transition-all hover:shadow-[0_0_20px_rgba(56,189,248,0.4)] overflow-hidden rounded-md border border-white/10"
          >
            <span className="relative z-10 flex items-center gap-2">
              Book Now <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="absolute inset-0 bg-sky-500 -translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
          </a>
        </div>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">

          {/* COLUMN 1: BRAND STORY */}
          <div className="space-y-8">
            <div className="space-y-4">
              <img src={logo} alt="CleaningBliss" className="h-14 object-contain brightness-0 invert drop-shadow-[0_0_10px_rgba(56,189,248,0.6)]" />
              <p className="text-[12px] font-medium leading-relaxed tracking-wide text-slate-400">
                Your premier laundry destination in <span className="text-sky-400 font-bold">San Fernando, Pampanga</span>. 
                Experience the perfect blend of high-tech cleaning and artisanal care.
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <a href="#" className="w-10 h-10 bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all duration-300 rounded-lg group">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="mailto:ernestlazatin69@gmail.com" className="w-10 h-10 bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-300 rounded-lg group">
                <Mail className="w-5 h-5" />
              </a>
              <a href="tel:+639354681910" className="w-10 h-10 bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all duration-300 rounded-lg group">
                <Phone className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* COLUMN 2: QUICK LINKS */}
          <div className="lg:pl-8 space-y-7">
            <h4 className="text-white font-black uppercase tracking-[0.3em] text-[11px] flex items-center gap-3">
              <CircleDot className="w-3 h-3 text-sky-500" /> Navigation
            </h4>
            <ul className="space-y-4">
              {['Book a Service', 'My Orders', 'Price Calculator', 'Account Overview'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-slate-400 text-[11px] font-bold uppercase tracking-widest hover:text-sky-400 transition-all flex items-center gap-2 group">
                    <span className="w-0 h-[1.5px] bg-sky-500 group-hover:w-4 transition-all duration-300"></span>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 3: SERVICES */}
          <div className="space-y-7">
            <h4 className="text-white font-black uppercase tracking-[0.3em] text-[11px] flex items-center gap-3">
              <ShieldCheck className="w-3 h-3 text-emerald-500" /> Specialties
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {['Regular Wash', 'Deep Clean', 'Dry Cleaning', 'Premium Handwash'].map((service) => (
                <div key={service} className="group cursor-default p-3 bg-white/[0.03] border border-white/5 rounded-md hover:bg-white/[0.07] hover:border-sky-500/30 transition-all">
                  <span className="text-slate-400 group-hover:text-sky-300 text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-between">
                    {service}
                    <div className="w-1 h-1 bg-white/20 rounded-full group-hover:bg-sky-500"></div>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* COLUMN 4: HUB INFO */}
          <div className="space-y-7">
            <h4 className="text-white font-black uppercase tracking-[0.3em] text-[11px] flex items-center gap-3">
              <Clock className="w-3 h-3 text-red-500" /> Hub Location
            </h4>
            <div className="space-y-6">
              <div className="flex gap-4 group">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-500 group-hover:scale-110 transition-transform">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-sky-500 uppercase tracking-widest mb-1">San Fernando</p>
                  <p className="text-slate-400 text-[11px] font-bold uppercase leading-relaxed">Pampanga, PH</p>
                </div>
              </div>
              <div className="flex gap-4 group">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Call / Viber</p>
                  <p className="text-slate-400 text-[11px] font-bold uppercase">+63 935 468 1910</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* --- FOOTER BOTTOM BAR --- */}
      <div className="relative z-10 border-t border-white/5 bg-black/30 backdrop-blur-md py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.25em]">
              © {new Date().getFullYear()} <span className="text-sky-500/70 text-[11px]">CleaningBliss</span> Laundry Systems
            </p>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Shop Status: Open</span>
            </div>
          </div>
          <div className="flex gap-8">
            {['Privacy', 'Terms', 'Support'].map((item) => (
              <a key={item} href="#" className="text-slate-500 text-[10px] font-black uppercase tracking-widest hover:text-sky-400 transition-colors">
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0) scale(1); opacity: 0; }
          20% { opacity: 1; }
          100% { transform: translateY(-800px) scale(1.5); opacity: 0; }
        }
      `}</style>
    </footer>
  );
};

export default Footer;