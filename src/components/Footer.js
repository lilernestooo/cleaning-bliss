import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex justify-center md:justify-start mb-4 md:mb-0">
            <span className="text-sm text-slate-500 font-semibold tracking-wider uppercase">
              &copy; {new Date().getFullYear()} CleaningBliss Laundry Systems.
            </span>
          </div>
          <div className="flex justify-center space-x-6 md:order-2 text-xs font-bold text-slate-400 tracking-widest uppercase">
            <a href="#" className="hover:text-sky-600 transition-colors">Support</a>
            <a href="#" className="hover:text-sky-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-sky-600 transition-colors">Privacy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;