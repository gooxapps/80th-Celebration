import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#050e1f] text-slate-300 pt-14 pb-10 border-t border-amber-400/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/10">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#f3d37a] mb-3">
              Mum E. O. Dada
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Celebrating eighty glorious years of grace, wisdom, generosity, and enduring love.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#d4af37] mb-3">
              Celebration Details
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>Saturday, 26th December, 2026 · 12:00 Noon</li>
              <li>NUT Events Hall, Off Town Planning, Ring Road, Ibadan</li>
              <li className="text-slate-400">
                Dress Code: White attire with any shade of blue gele or cap
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#d4af37] mb-3">
              RSVP & Enquiries
            </h4>
            <div className="space-y-2 text-sm">
              <p>
                <a href="tel:08038008700" className="text-[#f3d37a] hover:underline">
                  08038008700
                </a>
              </p>
              <p>
                <a href="tel:08038186010" className="text-[#f3d37a] hover:underline">
                  08038186010
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© 2026 80th Birthday Celebration of Mum E. O. Dada.</p>
          <p>Ibadan, Nigeria</p>
        </div>
      </div>
    </footer>
  );
};
