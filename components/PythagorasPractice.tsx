import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Shuffle,
  LayoutGrid,
  Lightbulb,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  GripHorizontal,
} from 'lucide-react';
import { PRACTICE_PROBLEMS, SIDE_COLORS, shuffleArray } from '../constants';
import { Problem, Side } from '../types';
import { getStepHint } from '../services/geminiService';
import { audioService } from '../services/audioService';
import TriangleVisualizer from './TriangleVisualizer';
import ProblemCatalogModal from './ProblemCatalogModal';

interface PythagorasPracticeProps {
  onProblemChange?: () => void;
  projectorMode?: boolean;
}

interface PlacedChip {
  letter: Side;
  value: string;
}

const STORAGE_KEY = 'pitagoras_practice_completed_v2';

const BLOCK_STYLES: Record<Side | 'unknown', { bg: string; border: string; text: string; shadow: string }> = {
  a: {
    bg: 'bg-red-600',
    border: 'border-red-800',
    text: 'text-white',
    shadow: 'shadow-[0_4px_0_#991b1b]',
  },
  b: {
    bg: 'bg-blue-600',
    border: 'border-blue-800',
    text: 'text-white',
    shadow: 'shadow-[0_4px_0_#1e40af]',
  },
  c: {
    bg: 'bg-emerald-600',
    border: 'border-emerald-800',
    text: 'text-white',
    shadow: 'shadow-[0_4px_0_#065f46]',
  },
  unknown: {
    bg: 'bg-amber-400',
    border: 'border-amber-600',
    text: 'text-slate-950',
    shadow: 'shadow-[0_4px_0_#b45309]',
  },
};

const PythagorasPractice: React.FC<PythagorasPracticeProps> = ({
  onProblemChange,
  projectorMode = false,
}) => {
  const [problems, setProblems] = useState<Problem[]>(() => shuffleArray(PRACTICE_PROBLEMS));
  const [problemIndex, setProblemIndex] = useState(0);
  const [catalogOpen, setCatalogOpen] = useState(false);

  const [completedIds, setCompletedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as string[]);
    } catch {
      // Ignore storage errors
    }
    return new Set();
  });

  // 0=sustitución, 1=cuadrados, 2=propiedad uniforme o suma, 3=simplificar, 4=raíz, 5=listo
  const [step, setStep] = useState(0);
  const [slots, setSlots] = useState<{ v1: PlacedChip | null; v2: PlacedChip | null; v3: PlacedChip | null }>({
    v1: null,
    v2: null,
    v3: null,
  });

  // Pointer-based Scratch-style drag state (works seamlessly on mouse, touch, and stylus!)
  const slotRefs = useRef<Record<'v1' | 'v2' | 'v3', HTMLDivElement | null>>({
    v1: null,
    v2: null,
    v3: null,
  });
  const [dragging, setDragging] = useState<{
    letter: Side;
    value: string;
    x: number;
    y: number;
    fromSlot?: 'v1' | 'v2' | 'v3';
    moved: boolean;
    startX: number;
    startY: number;
  } | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<'v1' | 'v2' | 'v3' | null>(null);

  const [feedback, setFeedback] = useState<{
    message: string;
    type: 'info' | 'success' | 'error' | 'hint';
  }>({
    message: 'Observa el dibujo, identifica cada valor y arrastra los bloques a la fórmula a² + b² = c².',
    type: 'info',
  });
  const [isShaking, setIsShaking] = useState(false);

  const currentProblem = problems[problemIndex];
  const { triple, targetSide, unit, labelA, labelB, labelC } = currentProblem;
  const a2 = triple.a * triple.a;
  const b2 = triple.b * triple.b;
  const c2 = triple.c * triple.c;
  const knownVal = targetSide === 'a' ? b2 : a2;
  const resultSquared = targetSide === 'c' ? a2 + b2 : targetSide === 'a' ? c2 - b2 : c2 - a2;
  const answer = triple[targetSide];

  // Blocks are SHUFFLED randomly per problem with NO letter/name/color spoilers!
  const chips = useMemo(() => {
    return shuffleArray([
      {
        letter: 'a' as const,
        value: targetSide === 'a' ? 'x' : String(triple.a),
      },
      {
        letter: 'b' as const,
        value: targetSide === 'b' ? 'x' : String(triple.b),
      },
      {
        letter: 'c' as const,
        value: targetSide === 'c' ? 'x' : String(triple.c),
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentProblem.id, triple.a, triple.b, triple.c, targetSide]);

  const placedLetters = useMemo(() => {
    const s = new Set<Side>();
    if (slots.v1) s.add(slots.v1.letter);
    if (slots.v2) s.add(slots.v2.letter);
    if (slots.v3) s.add(slots.v3.letter);
    return s;
  }, [slots]);

  const resetProgress = () => {
    setStep(0);
    setSlots({ v1: null, v2: null, v3: null });
    setDragging(null);
    setHoveredSlot(null);
    setFeedback({
      message: 'Observa el dibujo, identifica cada valor y arrastra los bloques a la fórmula a² + b² = c².',
      type: 'info',
    });
  };

  useEffect(() => {
    resetProgress();
    onProblemChange?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problemIndex, problems]);

  const findSlotUnderPointer = (clientX: number, clientY: number): 'v1' | 'v2' | 'v3' | null => {
    const keys: ('v1' | 'v2' | 'v3')[] = ['v1', 'v2', 'v3'];
    for (const k of keys) {
      const el = slotRefs.current[k];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      // Generous hit-padding for touch/classroom whiteboards
      if (clientX >= r.left - 18 && clientX <= r.right + 18 && clientY >= r.top - 18 && clientY <= r.bottom + 18) {
        return k;
      }
    }
    return null;
  };

  // Global pointer listeners while dragging a block (NO auto-place on click from tray!)
  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: PointerEvent) => {
      e.preventDefault();
      const moved = dragging.moved || Math.hypot(e.clientX - dragging.startX, e.clientY - dragging.startY) > 6;
      setHoveredSlot(findSlotUnderPointer(e.clientX, e.clientY));
      setDragging(prev => (prev ? { ...prev, x: e.clientX, y: e.clientY, moved } : null));
    };

    const handleUp = (e: PointerEvent) => {
      const targetSlot = findSlotUnderPointer(e.clientX, e.clientY);
      const chip: PlacedChip = { letter: dragging.letter, value: dragging.value };

      if (!dragging.moved) {
        // Clicking a placed block returns it to the tray; clicking a tray block does NOT auto-place it
        if (dragging.fromSlot) {
          audioService.playClick();
          setSlots(prev => ({ ...prev, [dragging.fromSlot!]: null }));
        } else {
          setFeedback({
            message: 'Arrastra el bloque y suéltalo en el hueco que tú elijas de la fórmula.',
            type: 'info',
          });
        }
      } else if (targetSlot) {
        audioService.playClick();
        setSlots(prev => {
          const next = { ...prev };
          // Remove from any previous slot holding this letter
          (['v1', 'v2', 'v3'] as const).forEach(k => {
            if (next[k]?.letter === chip.letter) next[k] = null;
          });
          // Swap if dragged from another slot onto an occupied slot
          if (dragging.fromSlot && next[targetSlot] && next[targetSlot]!.letter !== chip.letter) {
            next[dragging.fromSlot] = next[targetSlot];
          }
          next[targetSlot] = chip;
          return next;
        });
      } else if (dragging.fromSlot) {
        // Dropped outside equation -> return block to tray!
        audioService.playClick();
        setSlots(prev => ({ ...prev, [dragging.fromSlot!]: null }));
      }

      setDragging(null);
      setHoveredSlot(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: false });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [dragging]);

  const startBlockDrag = (
    e: React.PointerEvent,
    letter: Side,
    value: string,
    fromSlot?: 'v1' | 'v2' | 'v3'
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    setDragging({
      letter,
      value,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      fromSlot,
    });
  };

  const saveCompleted = (id: string) => {
    setCompletedIds(prev => {
      const next = new Set(prev);
      next.add(id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const isEquationFilled = slots.v1 !== null && slots.v2 !== null && slots.v3 !== null;

  const checkSubstitution = () => {
    if (!slots.v1 || !slots.v2 || !slots.v3) return;
    const leg1 = targetSide === 'a' ? 'x' : String(triple.a);
    const leg2 = targetSide === 'b' ? 'x' : String(triple.b);
    const hyp = targetSide === 'c' ? 'x' : String(triple.c);

    const legsMatch =
      (slots.v1.value === leg1 && slots.v2.value === leg2) ||
      (slots.v1.value === leg2 && slots.v2.value === leg1);
    const isCorrect = legsMatch && slots.v3.value === hyp;

    if (isCorrect) {
      audioService.playSuccess();
      setStep(1);
      setFeedback({
        message: 'Excelente. Ahora eleva cada número al cuadrado.',
        type: 'success',
      });
    } else {
      audioService.playError();
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 360);
      setFeedback({
        message: 'Revisa los bloques: los catetos forman el ángulo de 90° y la hipotenusa c va después del signo igual.',
        type: 'error',
      });
    }
  };

  const handlePrimaryAction = () => {
    if (step === 0) {
      checkSubstitution();
      return;
    }
    if (step === 1) {
      audioService.playSuccess();
      setStep(2);
      setFeedback({
        message:
          targetSide === 'c'
            ? 'Potencias listas. Ahora suma los dos resultados.'
            : 'Potencias listas. Aplica la propiedad uniforme para despejar x².',
        type: 'success',
      });
      return;
    }
    if (step === 2) {
      if (targetSide === 'c') {
        audioService.playSuccess();
        setStep(4);
        setFeedback({
          message: `Suma lista: x² = ${resultSquared}. Calcula la raíz cuadrada.`,
          type: 'success',
        });
      } else {
        audioService.playUniform();
        setStep(3);
        setFeedback({
          message: `Restamos ${knownVal} en ambos lados para dejar sola a x².`,
          type: 'success',
        });
      }
      return;
    }
    if (step === 3) {
      audioService.playSuccess();
      setStep(4);
      setFeedback({
        message: `Resta lista: x² = ${resultSquared}. Calcula la raíz cuadrada.`,
        type: 'success',
      });
      return;
    }
    if (step === 4) {
      audioService.playFanfare();
      setStep(5);
      saveCompleted(currentProblem.id);
      setFeedback({
        message: `Correcto. La respuesta es ${answer} ${unit}.`,
        type: 'success',
      });
      return;
    }
    if (step === 5) {
      goNext();
    }
  };

  const handleHint = () => {
    audioService.playClick();
    setFeedback({
      message: getStepHint(step, targetSide, labelA, labelB, labelC),
      type: 'hint',
    });
  };

  const goPrev = () => {
    audioService.playClick();
    setProblemIndex(prev => (prev - 1 + problems.length) % problems.length);
  };

  const goNext = () => {
    audioService.playClick();
    setProblemIndex(prev => (prev + 1) % problems.length);
  };

  const handleShuffle = () => {
    audioService.playClick();
    setProblems(shuffleArray(PRACTICE_PROBLEMS));
    setProblemIndex(0);
  };

  const sideInfo = SIDE_COLORS[targetSide];
  const isCompleted = completedIds.has(currentProblem.id) || step === 5;
  const subFirst = slots.v1?.value ?? (targetSide === 'a' ? 'x' : String(triple.a));
  const subSecond = slots.v2?.value ?? (targetSide === 'b' ? 'x' : String(triple.b));
  const subThird = slots.v3?.value ?? (targetSide === 'c' ? 'x' : String(triple.c));

  const sqFirst = subFirst === 'x' ? 'x²' : String(Number(subFirst) ** 2);
  const sqSecond = subSecond === 'x' ? 'x²' : String(Number(subSecond) ** 2);
  const sqThird = subThird === 'x' ? 'x²' : String(Number(subThird) ** 2);

  const primaryLabel =
    step === 0
      ? 'Comprobar ecuación'
      : step === 1
      ? 'Siguiente: Calcular potencias'
      : step === 2 && targetSide !== 'c'
      ? 'Siguiente: Propiedad uniforme'
      : step === 2 || step === 3
      ? 'Siguiente: Simplificar'
      : step === 4
      ? 'Siguiente: Calcular raíz √'
      : 'Siguiente ejercicio';

  const progressPct = Math.round((completedIds.size / problems.length) * 100);

  return (
    <div className="space-y-5">
      {/* Compact Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="font-mono font-bold text-slate-900 tabular-nums">
            Ejercicio {problemIndex + 1} / {problems.length}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className={`font-bold ${sideInfo.textClass}`}>
            Buscar {sideInfo.name.toLowerCase()}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="tabular-nums text-slate-500">
            {completedIds.size}/{problems.length} resueltos ({progressPct}%)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Anterior</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="hidden sm:inline">Siguiente</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCatalogOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Catálogo (36)</span>
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-4 h-4" />
            <span>Mezclar</span>
          </button>
        </div>
      </div>

      {/* Main Two-Zone Classroom Stage */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-start ${isShaking ? 'animate-shake' : ''}`}>
        {/* Left Zone: Problem + Rich Full-Color Illustration */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <h2 className={`font-extrabold text-slate-900 leading-tight ${projectorMode ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'}`}>
                {currentProblem.title}
              </h2>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 whitespace-nowrap shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                  Resuelto
                </span>
              )}
            </div>
            <p className={`text-slate-700 leading-relaxed font-medium ${projectorMode ? 'text-lg md:text-xl' : 'text-base md:text-lg'}`}>
              {currentProblem.scenario}
            </p>
          </div>

          <TriangleVisualizer problem={currentProblem} revealAnswer={step === 5} />

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-4 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-1.5 rounded-full bg-red-600" />
                Cateto a
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-1.5 rounded-full bg-blue-600" />
                Cateto b
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-1.5 rounded-full bg-emerald-600" />
                Hipotenusa c
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-1.5 rounded-full border-t-2 border-dashed border-amber-500" />
                Incógnita
              </span>
            </div>
            <span className="font-mono font-bold text-slate-500">Unidades: {unit}</span>
          </div>
        </section>

        {/* Right Zone: Scratch-Style Drag Blocks + HUGE Step-by-Step Math */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {step === 0 ? 'Arma la ecuación' : 'Procedimiento paso a paso'}
              </h3>
              <p className="text-xs font-medium text-slate-500">Paso {Math.min(step + 1, 5)} de 5</p>
            </div>
            <div className="font-mono text-base sm:text-lg font-extrabold text-slate-900 bg-slate-100 border border-slate-200 px-3.5 py-1.5 rounded-xl tabular-nums">
              a² + b² = c²
            </div>
          </div>

          {/* Feedback banner */}
          <div
            className={`px-4 py-3 rounded-xl border text-sm sm:text-base font-medium leading-snug flex items-start gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : feedback.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : feedback.type === 'hint'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            ) : feedback.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
            ) : (
              <Lightbulb className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            )}
            <span className="flex-1">{feedback.message}</span>
          </div>

          {/* Step 0: Scratch-Style Interlocking Drag-and-Drop Blocks */}
          {step === 0 ? (
            <div className="space-y-6">
              {/* Equation Board with Magnetic Slots */}
              <div className="bg-slate-100 border-2 border-slate-200 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-center gap-2 sm:gap-3">
                  {(['v1', 'v2', 'v3'] as const).map((slotKey, i) => {
                    const placed = slots[slotKey];
                    const isHovered = hoveredSlot === slotKey;
                    const styleKey = placed
                      ? placed.value === 'x'
                        ? 'unknown'
                        : placed.letter
                      : null;
                    const bStyle = styleKey ? BLOCK_STYLES[styleKey] : null;
                    const placeholder = i === 0 ? 'a' : i === 1 ? 'b' : 'c';
                    const roleText = i < 2 ? 'Cateto' : 'Hipotenusa';

                    return (
                      <React.Fragment key={slotKey}>
                        <div className="flex flex-col items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-600">
                            {roleText}
                          </span>
                          <div
                            ref={el => {
                              slotRefs.current[slotKey] = el;
                            }}
                            onPointerDown={e => {
                              if (!placed) return;
                              startBlockDrag(e, placed.letter, placed.value, slotKey);
                            }}
                            style={{ touchAction: 'none' }}
                            className={`relative w-24 sm:w-28 h-24 rounded-2xl flex flex-col items-center justify-center transition-all select-none ${
                              placed && bStyle
                                ? `${bStyle.bg} ${bStyle.text} ${bStyle.shadow} border-2 ${bStyle.border} cursor-grab active:cursor-grabbing`
                                : isHovered
                                ? 'bg-blue-100 border-4 border-dashed border-blue-500 scale-105'
                                : 'bg-white border-4 border-dashed border-slate-300'
                            }`}
                            title={placed ? 'Arrastra para mover o haz clic para quitar' : `Suelta aquí el bloque de ${roleText}`}
                          >
                            {/* Scratch-style interlocking top notch */}
                            <div
                              className={`absolute -top-1.5 left-5 w-7 h-2 rounded-full ${
                                placed && bStyle ? 'bg-white/35' : 'bg-slate-200'
                              }`}
                            />
                            <span
                              className={`font-mono text-3xl sm:text-4xl font-extrabold tabular-nums leading-none ${
                                placed ? '' : 'text-slate-300'
                              }`}
                            >
                              {placed ? placed.value : placeholder}
                              <sup className="text-lg ml-0.5">2</sup>
                            </span>
                          </div>
                        </div>
                        {i < 2 && (
                          <span className="font-mono text-3xl sm:text-4xl font-extrabold text-slate-600 mt-5 select-none">
                            {i === 0 ? '+' : '='}
                          </span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Shuffled Colored Scratch Block Tray (NO labels, DRAG ONLY!) */}
              <div className="space-y-2.5">
                <p className="text-xs sm:text-sm font-semibold text-slate-600 text-center">
                  Arrastra cada bloque hacia el hueco correcto en la fórmula:
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {chips.map(chip => {
                    const isPlaced = placedLetters.has(chip.letter);
                    const bStyle = BLOCK_STYLES[chip.value === 'x' ? 'unknown' : chip.letter];
                    return (
                      <div
                        key={chip.letter}
                        role="button"
                        aria-disabled={isPlaced}
                        tabIndex={isPlaced ? -1 : 0}
                        onPointerDown={e => {
                          if (isPlaced) return;
                          startBlockDrag(e, chip.letter, chip.value);
                        }}
                        style={{ touchAction: 'none' }}
                        className={`relative px-2 py-5 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 select-none ${
                          isPlaced
                            ? 'bg-slate-100 border-dashed border-slate-300 text-slate-300 cursor-default shadow-none'
                            : `${bStyle.bg} ${bStyle.border} ${bStyle.text} ${bStyle.shadow} cursor-grab active:cursor-grabbing hover:-translate-y-0.5`
                        }`}
                      >
                        {!isPlaced && (
                          <div className="absolute -top-1.5 left-5 w-7 h-2 rounded-full bg-white/35" />
                        )}
                        <span className="font-mono text-3xl sm:text-4xl font-extrabold tabular-nums leading-none">
                          {chip.value}
                        </span>
                        {!isPlaced && <GripHorizontal className="w-4 h-4 opacity-55 mt-0.5" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* HUGE, crystal-clear equation progression for classroom projection */
            <div className="space-y-3 font-mono tabular-nums">
              <div className="px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-200 animate-fadeInUp text-center space-y-1">
                <span className="font-sans text-xs font-bold text-slate-500 block uppercase tracking-wide">
                  1. Sustitución
                </span>
                <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                  {subFirst}² + {subSecond}² = {subThird}²
                </div>
              </div>

              {step >= 2 && (
                <div className="px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-200 animate-fadeInUp text-center space-y-1">
                  <span className="font-sans text-xs font-bold text-slate-500 block uppercase tracking-wide">
                    2. Potencias al cuadrado
                  </span>
                  <div className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                    {sqFirst} + {sqSecond} = {sqThird}
                  </div>
                </div>
              )}

              {step >= 3 && targetSide !== 'c' && (
                <div className="px-4 py-4 rounded-2xl bg-amber-50 border-2 border-amber-300 animate-fadeInUp text-center space-y-2">
                  <span className="font-sans text-xs font-bold text-amber-900 block uppercase tracking-wide">
                    3. Propiedad uniforme (restar {knownVal} en ambos lados)
                  </span>
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                    <span>x² + {knownVal}</span>
                    <span className="text-red-700 bg-red-100 border border-red-300 px-2 py-0.5 rounded-lg">
                      − {knownVal}
                    </span>
                    <span>=</span>
                    <span>{c2}</span>
                    <span className="text-red-700 bg-red-100 border border-red-300 px-2 py-0.5 rounded-lg">
                      − {knownVal}
                    </span>
                  </div>
                </div>
              )}

              {step >= 4 && (
                <div className="px-5 py-4 rounded-2xl bg-blue-50 border-2 border-blue-300 animate-fadeInUp text-center space-y-1">
                  <span className="font-sans text-xs font-bold text-blue-800 block uppercase tracking-wide">
                    {targetSide === 'c' ? '3. Suma' : '4. Simplificación'}
                  </span>
                  <div className="text-3xl sm:text-5xl font-extrabold text-blue-900 leading-tight">
                    x² = {resultSquared}
                  </div>
                </div>
              )}

              {step >= 5 && (
                <div className="px-5 py-5 rounded-2xl bg-emerald-600 text-white shadow-md animate-popIn flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
                  <div className="font-sans">
                    <span className="text-xs font-bold text-emerald-100 block uppercase tracking-wide">
                      Resultado final
                    </span>
                    <span className="font-mono text-lg sm:text-xl font-bold text-emerald-50">
                      x = √{resultSquared}
                    </span>
                  </div>
                  <span className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums">
                    {answer} {unit}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Primary Action & Utilities */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handlePrimaryAction}
              disabled={step === 0 && !isEquationFilled}
              className={`w-full py-4 px-5 rounded-xl font-extrabold text-base sm:text-lg transition-all inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99] shadow-sm ${
                step === 5
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              {step < 5 ? (
                <button
                  type="button"
                  onClick={handleHint}
                  className="py-2.5 px-3 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>Ver pista</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCatalogOpen(true)}
                  className="py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Ver catálogo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  audioService.playClick();
                  resetProgress();
                }}
                className="py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reiniciar</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Floating Colored Block Ghost while dragging */}
      {dragging && (
        <div
          className={`fixed z-[70] pointer-events-none px-7 py-4 rounded-2xl border-2 flex items-center justify-center shadow-2xl scale-105 ${
            BLOCK_STYLES[dragging.value === 'x' ? 'unknown' : dragging.letter].bg
          } ${BLOCK_STYLES[dragging.value === 'x' ? 'unknown' : dragging.letter].border} ${
            BLOCK_STYLES[dragging.value === 'x' ? 'unknown' : dragging.letter].text
          }`}
          style={{
            left: `${dragging.x}px`,
            top: `${dragging.y}px`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <span className="font-mono text-4xl font-extrabold tabular-nums leading-none">
            {dragging.value}
          </span>
        </div>
      )}

      {/* Catalog Modal (always above Plumones canvas) */}
      <ProblemCatalogModal
        open={catalogOpen}
        title="Catálogo de Práctica (36 problemas)"
        problems={problems}
        currentProblemId={currentProblem.id}
        completedIds={completedIds}
        onSelect={idx => setProblemIndex(idx)}
        onClose={() => setCatalogOpen(false)}
      />
    </div>
  );
};

export default PythagorasPractice;
