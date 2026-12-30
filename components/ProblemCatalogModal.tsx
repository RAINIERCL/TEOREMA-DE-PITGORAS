import React, { useMemo, useState } from 'react';
import { X, CheckCircle2, Circle } from 'lucide-react';
import { Problem, Side } from '../types';
import { SIDE_COLORS } from '../constants';

interface ProblemCatalogModalProps {
  open: boolean;
  title: string;
  problems: Problem[];
  currentProblemId: string;
  completedIds: Set<string>;
  onSelect: (index: number) => void;
  onClose: () => void;
}

const ProblemCatalogModal: React.FC<ProblemCatalogModalProps> = ({
  open,
  title,
  problems,
  currentProblemId,
  completedIds,
  onSelect,
  onClose,
}) => {
  const [filter, setFilter] = useState<'all' | Side>('all');

  const counts = useMemo(() => {
    return {
      all: problems.length,
      a: problems.filter(p => p.targetSide === 'a').length,
      b: problems.filter(p => p.targetSide === 'b').length,
      c: problems.filter(p => p.targetSide === 'c').length,
    };
  }, [problems]);

  const filtered = useMemo(() => {
    return problems
      .map((p, index) => ({ problem: p, index }))
      .filter(({ problem }) => (filter === 'all' ? true : problem.targetSide === filter));
  }, [problems, filter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-popIn"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">{title}</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {completedIds.size} de {problems.length} completados · {counts.a} cateto a · {counts.b} cateto b · {counts.c} hipotenusa c
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            aria-label="Cerrar catálogo"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter segmented controls */}
        <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center gap-2">
          {([
            { key: 'all', label: `Todos (${counts.all})` },
            { key: 'a', label: `Cateto a (${counts.a})` },
            { key: 'b', label: `Cateto b (${counts.b})` },
            { key: 'c', label: `Hipotenusa c (${counts.c})` },
          ] as const).map(item => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === item.key
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(({ problem, index }) => {
            const isCurrent = problem.id === currentProblemId;
            const isDone = completedIds.has(problem.id);
            const sideInfo = SIDE_COLORS[problem.targetSide];
            const knownText =
              problem.targetSide === 'a'
                ? `b=${problem.triple.b}, c=${problem.triple.c}`
                : problem.targetSide === 'b'
                ? `a=${problem.triple.a}, c=${problem.triple.c}`
                : `a=${problem.triple.a}, b=${problem.triple.b}`;

            return (
              <button
                key={problem.id}
                type="button"
                onClick={() => {
                  onSelect(index);
                  onClose();
                }}
                className={`text-left p-4 rounded-xl border transition-all flex flex-col gap-2 ${
                  isCurrent
                    ? 'bg-blue-50/70 border-blue-500 ring-1 ring-blue-500'
                    : isDone
                    ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400'
                    : 'bg-white border-slate-200 hover:border-slate-400 hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-slate-500 tabular-nums">
                    #{String(index + 1).padStart(2, '0')} ·{' '}
                    <span className={sideInfo.textClass}>Buscar {problem.targetSide}</span>
                  </span>
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                  )}
                </div>
                <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-1">
                  {problem.title}
                </p>
                <p className="text-xs font-mono text-slate-500 tabular-nums">
                  {knownText} {problem.unit}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProblemCatalogModal;
