import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Shuffle,
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { QUIZ_PROBLEMS, SIDE_COLORS, shuffleArray } from '../constants';
import { QuizQuestion, Side } from '../types';
import { audioService } from '../services/audioService';
import TriangleVisualizer from './TriangleVisualizer';
import ProblemCatalogModal from './ProblemCatalogModal';

interface QuizProps {
  onFinish: () => void;
  onProblemChange?: () => void;
  projectorMode?: boolean;
}

const buildQuizSet = (): QuizQuestion[] => {
  return shuffleArray(QUIZ_PROBLEMS).map(problem => {
    const correct = problem.triple[problem.targetSide];
    const options = new Set<number>([correct]);

    // Add realistic nearby distractors
    const candidates = [
      correct + 1,
      correct - 1,
      correct + 2,
      correct - 2,
      correct + 3,
      correct - 3,
      correct + 4,
      correct - 4,
      correct + 5,
      correct - 5,
      problem.targetSide === 'c'
        ? problem.triple.a + problem.triple.b
        : Math.abs(problem.triple.c - problem.triple[problem.targetSide === 'a' ? 'b' : 'a']),
    ].filter(n => n > 0 && n !== correct);

    for (const c of shuffleArray(candidates)) {
      if (options.size >= 4) break;
      options.add(c);
    }

    let step = 6;
    while (options.size < 4) {
      options.add(correct + step);
      step += 1;
    }

    return {
      ...problem,
      options: Array.from(options).sort((a, b) => a - b),
      correctAnswer: correct,
    };
  });
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const PythagorasQuiz: React.FC<QuizProps> = ({
  onFinish,
  onProblemChange,
  projectorMode = false,
}) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildQuizSet());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResult, setShowResult] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);

  const currentQuestion = questions[currentIndex];
  const selectedOption = answers[currentQuestion.id] ?? null;
  const isAnswered = selectedOption !== null;
  const isCorrectSelection = selectedOption === currentQuestion.correctAnswer;

  const answeredIds = useMemo(() => new Set(Object.keys(answers)), [answers]);
  const totalCorrect = useMemo(
    () => questions.filter(q => answers[q.id] === q.correctAnswer).length,
    [questions, answers]
  );

  useEffect(() => {
    onProblemChange?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, showResult, questions]);

  useEffect(() => {
    if (showResult) {
      audioService.playFanfare();
    }
  }, [showResult]);

  const handleSelect = (option: number) => {
    if (isAnswered) return;
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: option }));
    if (option === currentQuestion.correctAnswer) {
      audioService.playSuccess();
    } else {
      audioService.playError();
    }
  };

  const handleRestart = () => {
    audioService.playClick();
    setQuestions(buildQuizSet());
    setAnswers({});
    setCurrentIndex(0);
    setShowResult(false);
  };

  const goNext = () => {
    audioService.playClick();
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setShowResult(true);
    }
  };

  const goPrev = () => {
    audioService.playClick();
    setCurrentIndex(prev => Math.max(0, prev - 1));
  };

  const breakdownBySide = useMemo(() => {
    const stats: Record<Side, { correct: number; total: number }> = {
      a: { correct: 0, total: 0 },
      b: { correct: 0, total: 0 },
      c: { correct: 0, total: 0 },
    };
    questions.forEach(q => {
      stats[q.targetSide].total += 1;
      if (answers[q.id] === q.correctAnswer) {
        stats[q.targetSide].correct += 1;
      }
    });
    return stats;
  }, [questions, answers]);

  if (showResult) {
    const pct = Math.round((totalCorrect / questions.length) * 100);
    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6 animate-fadeInUp">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Resultado del examen
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {totalCorrect} de {questions.length} respuestas correctas
            </p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center">
          <p className="text-5xl font-extrabold font-mono text-slate-900 tabular-nums">
            {pct}%
          </p>
          <p className="text-sm font-medium text-slate-600 mt-2">
            {pct >= 90
              ? 'Dominio sobresaliente del Teorema de Pitágoras.'
              : pct >= 70
              ? 'Buen desempeño. Repasa los ejercicios pendientes para afianzar.'
              : 'Te recomendamos practicar algunos ejercicios guiados y volver a intentarlo.'}
          </p>
        </div>

        {/* Breakdown by side */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(['a', 'b', 'c'] as const).map(side => {
            const s = breakdownBySide[side];
            const info = SIDE_COLORS[side];
            return (
              <div
                key={side}
                className="p-4 rounded-xl border border-slate-200 bg-white text-center"
              >
                <p className={`text-xs font-bold ${info.textClass}`}>{info.name}</p>
                <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums mt-1">
                  {s.correct}/{s.total}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={handleRestart}
            className="flex-1 py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Repetir examen (mezclado)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioService.playClick();
              onFinish();
            }}
            className="flex-1 py-3 px-5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-sm transition-colors"
          >
            Volver a Práctica
          </button>
        </div>
      </div>
    );
  }

  const { triple, targetSide, unit } = currentQuestion;
  const sideInfo = SIDE_COLORS[targetSide];
  const a2 = triple.a * triple.a;
  const b2 = triple.b * triple.b;
  const c2 = triple.c * triple.c;
  const resultSq = targetSide === 'c' ? a2 + b2 : targetSide === 'a' ? c2 - b2 : c2 - a2;
  const progressPct = Math.round((answeredIds.size / questions.length) * 100);

  const workedFormula =
    targetSide === 'c'
      ? `${triple.a}² + ${triple.b}² = c²  →  ${a2} + ${b2} = ${resultSq}  →  c = √${resultSq} = ${triple.c} ${unit}`
      : targetSide === 'a'
      ? `a² = ${triple.c}² − ${triple.b}²  →  ${c2} − ${b2} = ${resultSq}  →  a = √${resultSq} = ${triple.a} ${unit}`
      : `b² = ${triple.c}² − ${triple.a}²  →  ${c2} − ${a2} = ${resultSq}  →  b = √${resultSq} = ${triple.b} ${unit}`;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="font-mono font-bold text-slate-900 tabular-nums">
            Pregunta {currentIndex + 1} / {questions.length}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className={`font-semibold ${sideInfo.textClass}`}>
            Buscar {sideInfo.name.toLowerCase()}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="tabular-nums text-slate-500">
            Aciertos: {totalCorrect} / {answeredIds.size} ({progressPct}% avance)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex === 0}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Anterior</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="hidden sm:inline">
              {currentIndex === questions.length - 1 ? 'Resultados' : 'Siguiente'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCatalogOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Catálogo (50)</span>
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            title="Reiniciar y mezclar las 50 preguntas"
          >
            <Shuffle className="w-4 h-4" />
            <span>Nuevo orden</span>
          </button>
        </div>
      </div>

      {/* Slim progress bar */}
      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Two-Zone Classroom Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Problem + Scene Diagram */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm space-y-5">
          <div className="space-y-2">
            <h2 className={`font-bold text-slate-900 leading-tight ${projectorMode ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'}`}>
              {currentQuestion.title}
            </h2>
            <p className={`text-slate-700 leading-relaxed ${projectorMode ? 'text-lg md:text-xl' : 'text-base md:text-lg'}`}>
              {currentQuestion.scenario}
            </p>
          </div>
          <TriangleVisualizer problem={currentQuestion} revealAnswer={isAnswered} />
        </section>

        {/* Right Zone: Multiple Choice Options + Immediate Explanation */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Elige la respuesta correcta</h3>
            <span className="text-xs font-mono text-slate-500">En {unit}</span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {currentQuestion.options.map((opt, idx) => {
              const isCorrect = opt === currentQuestion.correctAnswer;
              const isSelected = opt === selectedOption;

              let btnStyle =
                'bg-slate-50 border-slate-200 text-slate-900 hover:bg-blue-50 hover:border-blue-400';
              if (isAnswered) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500';
                } else if (isSelected) {
                  btnStyle = 'bg-red-50 border-red-500 text-red-950 ring-1 ring-red-500';
                } else {
                  btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-65';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelect(opt)}
                  disabled={isAnswered}
                  className={`w-full px-4 py-4 rounded-xl border-2 transition-all flex items-center justify-between gap-3 text-left ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-sm font-bold shrink-0 ${
                        isAnswered && isCorrect
                          ? 'bg-emerald-600 text-white'
                          : isAnswered && isSelected
                          ? 'bg-red-600 text-white'
                          : 'bg-white border border-slate-300 text-slate-700'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="font-mono font-extrabold tabular-nums text-2xl sm:text-3xl">
                      {opt} {unit}
                    </span>
                  </div>

                  {isAnswered && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                      Correcta
                    </span>
                  )}
                  {isAnswered && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 shrink-0">
                      <XCircle className="w-5 h-5" />
                      Incorrecta
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="space-y-3 animate-fadeInUp">
              <div
                className={`p-4 rounded-xl border-2 space-y-2 ${
                  isCorrectSelection
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-red-50 border-red-300 text-red-950'
                }`}
              >
                <p className="font-extrabold text-base sm:text-lg">
                  {isCorrectSelection
                    ? '¡Respuesta correcta!'
                    : `La respuesta correcta es ${currentQuestion.correctAnswer} ${unit}.`}
                </p>
                <p className="font-mono text-base sm:text-lg font-bold leading-relaxed text-slate-900 break-words tabular-nums">
                  {workedFormula}
                </p>
              </div>

              <button
                type="button"
                onClick={goNext}
                className="w-full py-3.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm md:text-base inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {currentIndex === questions.length - 1
                    ? 'Ver resultado final'
                    : 'Siguiente pregunta'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {answeredIds.size === questions.length && !showResult && (
            <button
              type="button"
              onClick={() => setShowResult(true)}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors"
            >
              Ver reporte final ({totalCorrect}/{questions.length})
            </button>
          )}
        </section>
      </div>

      {/* Catalog Modal (always above Plumones canvas) */}
      <ProblemCatalogModal
        open={catalogOpen}
        title="Catálogo de Examen (50 problemas)"
        problems={questions}
        currentProblemId={currentQuestion.id}
        completedIds={answeredIds}
        onSelect={idx => setCurrentIndex(idx)}
        onClose={() => setCatalogOpen(false)}
      />
    </div>
  );
};

export default PythagorasQuiz;
