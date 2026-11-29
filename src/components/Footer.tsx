import type { SectionId } from '../data/volleyballData';

interface FooterProps {
  onNavigate: (section: SectionId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-base font-bold text-slate-900">VoliLab 8</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Media Pembelajaran Interaktif PJOK Kelas VIII · Materi Permainan Bola Voli
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tujuan')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            Tujuan Pembelajaran
          </button>
          <button
            type="button"
            onClick={() => onNavigate('materi')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            Materi &amp; Lapangan
          </button>
          <button
            type="button"
            onClick={() => onNavigate('stem')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            STEM Voli
          </button>
          <button
            type="button"
            onClick={() => onNavigate('animasi3d')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            Studio Animasi 3D
          </button>
          <button
            type="button"
            onClick={() => onNavigate('evaluasi')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            Kuis Evaluasi
          </button>
        </div>
      </div>
    </footer>
  );
}
