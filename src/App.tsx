import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { stopAllNarratorAudio } from './components/CokiNarratorBar';
import { stopChampionAnthem } from './utils/soundEffects';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { InteractiveCourt } from './components/InteractiveCourt';
import { Navbar } from './components/Navbar';
import { QuizSection } from './components/QuizSection';
import { StemLabSection } from './components/StemLabSection';
import { TechniqueGallery } from './components/TechniqueGallery';
import { TujuanSection } from './components/TujuanSection';
import { Volleyball3DStudio } from './components/Volleyball3DStudio';
import type { SectionId, TechniqueId } from './data/volleyballData';
import {
  calculateLearningProgress,
  type LearningProgressState,
} from './utils/volleyballLogic';

const STORAGE_KEY = 'volilab8_progress_v1';

const DEFAULT_PROGRESS: LearningProgressState = {
  inspectedZones: ['pos1'],
  viewedTechniques3D: [],
  bestQuizScore: null,
};

function loadInitialProgress(): LearningProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    return {
      inspectedZones: Array.isArray(parsed.inspectedZones)
        ? parsed.inspectedZones
        : ['pos1'],
      viewedTechniques3D: Array.isArray(parsed.viewedTechniques3D)
        ? (parsed.viewedTechniques3D as TechniqueId[])
        : [],
      bestQuizScore:
        typeof parsed.bestQuizScore === 'number' ? parsed.bestQuizScore : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function getInitialSection(): SectionId {
  const params = new URLSearchParams(window.location.search);
  const sec = params.get('section');
  if (
    sec === 'beranda' ||
    sec === 'tujuan' ||
    sec === 'materi' ||
    sec === 'stem' ||
    sec === 'animasi3d' ||
    sec === 'evaluasi'
  ) {
    return sec;
  }
  if (params.get('autostart') === '1') {
    return 'animasi3d';
  }
  return 'beranda';
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>(getInitialSection);
  const [selectedTech3D, setSelectedTech3D] = useState<TechniqueId>('passing-bawah');
  const [progressState, setProgressState] = useState<LearningProgressState>(
    loadInitialProgress
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progressState));
    } catch {
      // Ignore storage quota errors
    }
  }, [progressState]);

  const progressSummary = calculateLearningProgress(progressState);

  const handleNavigate = (section: SectionId) => {
    stopAllNarratorAudio();
    stopChampionAnthem();
    setActiveSection(section);
    if (section === 'animasi3d') {
      setProgressState((prev) =>
        prev.viewedTechniques3D.includes(selectedTech3D)
          ? prev
          : {
              ...prev,
              viewedTechniques3D: [...prev.viewedTechniques3D, selectedTech3D],
            }
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectZone = (zoneId: string) => {
    setProgressState((prev) =>
      prev.inspectedZones.includes(zoneId)
        ? prev
        : { ...prev, inspectedZones: [...prev.inspectedZones, zoneId] }
    );
  };

  const handleSelectTech3D = (techId: TechniqueId) => {
    setSelectedTech3D(techId);
    setProgressState((prev) =>
      prev.viewedTechniques3D.includes(techId)
        ? prev
        : { ...prev, viewedTechniques3D: [...prev.viewedTechniques3D, techId] }
    );
  };

  const handleOpenIn3D = (techId: TechniqueId) => {
    stopAllNarratorAudio();
    stopChampionAnthem();
    handleSelectTech3D(techId);
    setActiveSection('animasi3d');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizComplete = (scorePercent: number) => {
    setProgressState((prev) => ({
      ...prev,
      bestQuizScore:
        prev.bestQuizScore === null
          ? scorePercent
          : Math.max(prev.bestQuizScore, scorePercent),
    }));
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        progressPercent={progressSummary.percent}
      />

      <main className="flex-1">
        {activeSection === 'beranda' && (
          <HeroSection
            onNavigate={handleNavigate}
            progressPercent={progressSummary.percent}
            completedSteps={progressSummary.completedSteps}
            totalSteps={progressSummary.totalSteps}
          />
        )}

        {activeSection === 'tujuan' && (
          <TujuanSection
            onNavigate={handleNavigate}
            onOpenIn3D={handleOpenIn3D}
            progressPercent={progressSummary.percent}
          />
        )}

        {activeSection === 'materi' && (
          <section aria-label="Materi Permainan Bola Voli" className="py-10">
            <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
              <InteractiveCourt
                inspectedZones={progressState.inspectedZones}
                onInspectZone={handleInspectZone}
              />
              <TechniqueGallery onOpenIn3D={handleOpenIn3D} />

              <div className="flex items-center justify-between border-t border-slate-200 pt-6">
                <button
                  type="button"
                  onClick={() => handleNavigate('tujuan')}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Kembali ke Tujuan
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('stem')}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Lanjut ke Lab STEM
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'stem' && (
          <StemLabSection
            onNavigate={handleNavigate}
            onOpenIn3D={handleOpenIn3D}
          />
        )}

        {activeSection === 'animasi3d' && (
          <div>
            <Volleyball3DStudio
              selectedTechnique={selectedTech3D}
              onSelectTechnique={handleSelectTech3D}
            />
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pb-10 sm:px-6 lg:px-8">
              <button
                type="button"
                onClick={() => handleNavigate('materi')}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Kembali ke Materi
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('evaluasi')}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700"
              >
                Lanjut ke Evaluasi Kuis
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {activeSection === 'evaluasi' && (
          <QuizSection
            bestScore={progressState.bestQuizScore}
            onQuizComplete={handleQuizComplete}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
