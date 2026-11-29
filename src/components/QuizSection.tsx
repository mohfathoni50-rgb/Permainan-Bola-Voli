import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle, Award } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/volleyballData';
import { calculateQuizResult } from '../utils/volleyballLogic';

interface QuizSectionProps {
  bestScore: number | null;
  onQuizComplete: (scorePercent: number) => void;
}

export function QuizSection({ bestScore, onQuizComplete }: QuizSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const selectedOption = answers[currentQuestion.id];
  const hasAnsweredCurrent = typeof selectedOption === 'number';
  const result = calculateQuizResult(answers, QUIZ_QUESTIONS);

  const handleSelectOption = (optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
  };

  const handleFinish = () => {
    setSubmitted(true);
    const final = calculateQuizResult(answers, QUIZ_QUESTIONS);
    onQuizComplete(final.scorePercent);
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIndex(0);
    setSubmitted(false);
  };

  return (
    <section aria-labelledby="quiz-heading" className="py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">Evaluasi Pembelajaran · Kelas VIII</p>
            <h2
              id="quiz-heading"
              className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl"
            >
              Kuis Interaktif Permainan Bola Voli
            </h2>
          </div>
          {bestScore !== null && (
            <div className="text-sm font-medium text-slate-600">
              Skor Terbaik Anda:{' '}
              <span className="font-mono font-bold text-blue-700 tabular-nums">{bestScore}%</span>
            </div>
          )}
        </div>

        {!submitted ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            {/* Question Progress Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="text-sm font-semibold text-slate-900">
                Soal{' '}
                <span className="font-mono tabular-nums">
                  {currentIndex + 1}/{QUIZ_QUESTIONS.length}
                </span>{' '}
                <span aria-hidden="true" className="mx-1.5 text-slate-300">
                  ·
                </span>
                <span className="font-normal text-slate-500">{currentQuestion.topic}</span>
              </div>
              <div className="text-xs font-medium text-slate-500 font-mono tabular-nums">
                Terjawab: {result.answeredCount}/{QUIZ_QUESTIONS.length}
              </div>
            </div>

            {/* Number Navigator Pills (functional button selector) */}
            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Nomor soal">
              {QUIZ_QUESTIONS.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isDone = typeof answers[q.id] === 'number';
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Buka soal nomor ${idx + 1}`}
                    className={`h-9 w-9 rounded-lg font-mono text-xs font-bold tabular-nums transition-colors ${
                      isCurrent
                        ? 'bg-blue-700 text-white'
                        : isDone
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Question Text */}
            <h3 className="mt-6 font-display text-lg font-bold text-slate-900 sm:text-xl leading-snug">
              {currentQuestion.question}
            </h3>

            {/* Options */}
            <div className="mt-5 space-y-2.5">
              {currentQuestion.options.map((option, idx) => {
                const letter = String.fromCharCode(65 + idx);
                const isPicked = selectedOption === idx;
                const isCorrect = currentQuestion.correctIndex === idx;

                let btnStyle =
                  'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50';
                if (hasAnsweredCurrent) {
                  if (isCorrect) {
                    btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                  } else if (isPicked) {
                    btnStyle = 'border-red-600 bg-red-50 text-red-950';
                  } else {
                    btnStyle = 'border-slate-200 bg-slate-50 text-slate-500';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${btnStyle}`}
                  >
                    <span className="flex items-start gap-3">
                      <span className="font-mono text-xs font-bold mt-0.5 shrink-0">
                        {letter}.
                      </span>
                      <span>{option}</span>
                    </span>
                    {hasAnsweredCurrent && isCorrect && (
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-emerald-700"
                        aria-label="Jawaban benar"
                      />
                    )}
                    {hasAnsweredCurrent && isPicked && !isCorrect && (
                      <XCircle
                        className="h-5 w-5 shrink-0 text-red-700"
                        aria-label="Jawaban kurang tepat"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Immediate Feedback & Explanation */}
            {hasAnsweredCurrent && (
              <div
                className={`mt-5 rounded-xl border p-4 text-sm ${
                  selectedOption === currentQuestion.correctIndex
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                    : 'border-amber-200 bg-amber-50/70 text-amber-950'
                }`}
              >
                <p className="font-bold">
                  {selectedOption === currentQuestion.correctIndex
                    ? 'Jawaban Benar!'
                    : 'Kurang Tepat — Mari Pelajari Pembahasannya'}
                </p>
                <p className="mt-1 leading-relaxed">{currentQuestion.explanation}</p>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="min-h-10 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
              >
                Sebelumnya
              </button>

              <div className="flex items-center gap-3">
                {currentIndex < QUIZ_QUESTIONS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIndex((prev) => Math.min(QUIZ_QUESTIONS.length - 1, prev + 1))
                    }
                    className="min-h-10 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    Soal Berikutnya
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="min-h-10 rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                  >
                    Selesai &amp; Lihat Nilai
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Quiz Results Summary */
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  <span>Hasil Evaluasi Belajar</span>
                </div>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                  Nilai Akhir: <span className="font-mono tabular-nums">{result.scorePercent}</span> / 100
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Predikat:{' '}
                  <span className="font-bold text-slate-900">{result.predicate}</span> ·{' '}
                  <span className="font-mono tabular-nums">
                    {result.correctCount} benar dari {result.totalQuestions} soal
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap hover:bg-blue-800"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Ulangi Kuis
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Ringkasan Pembahasan Soal
              </h4>
              {QUIZ_QUESTIONS.map((q, idx) => {
                const userPick = answers[q.id];
                const isCorrect = userPick === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 p-4 text-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold text-slate-900">
                        <span className="font-mono mr-1.5">{idx + 1}.</span>
                        {q.question}
                      </p>
                      <span
                        className={`shrink-0 font-xs font-semibold ${
                          isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isCorrect ? 'Benar' : 'Salah'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-slate-600">
                      Jawaban Benar:{' '}
                      <span className="font-semibold text-slate-900">
                        {q.options[q.correctIndex]}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
