import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { SectionId } from '../data/volleyballData';

interface NavbarProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  progressPercent: number;
}

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tujuan', label: 'Tujuan' },
  { id: 'materi', label: 'Materi' },
  { id: 'stem', label: 'STEM Voli' },
  { id: 'animasi3d', label: 'Animasi 3D' },
  { id: 'evaluasi', label: 'Evaluasi' },
];

export function Navbar({ activeSection, onNavigate, progressPercent }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (section: SectionId) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95">
      {/* Slim top-right developer attribution strip on narrow mobile screens */}
      <div className="border-b border-slate-100 bg-slate-50 px-4 py-1 text-right sm:hidden">
        <p className="text-[10px] font-bold text-slate-900 truncate">
          by MOHAMMAD RIFQI ZAHID FATHONI, S.Pd ·{' '}
          <span className="text-blue-700">SMPN 3 BALUNG</span>
        </p>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => handleSelect('beranda')}
          className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        >
          VoliLab 8
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'text-blue-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-700 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Top-right Developer Credit & School + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block text-right leading-tight">
            <p className="text-xs font-bold tracking-tight text-slate-900 whitespace-nowrap">
              by MOHAMMAD RIFQI ZAHID FATHONI, S.Pd
            </p>
            <p className="text-[11px] font-semibold text-blue-700 whitespace-nowrap">
              SMPN 3 BALUNG · Progres {progressPercent}%
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi Seluler"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex min-h-11 items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="text-xs text-blue-700">Aktif</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
