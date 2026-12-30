import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  MousePointer2,
  Highlighter,
  Eraser,
  Undo2,
  Trash2,
  GripVertical,
  Minus,
  X,
  PenTool,
} from 'lucide-react';

export type PlumonTool = 'select' | 'pen' | 'highlighter' | 'eraser';
export type MarkerColor = '#15803d' | '#dc2626' | '#1d4ed8' | '#0f172a';
export type TipSize = 'fine' | 'medium' | 'thick';

export interface InkPoint {
  x: number;
  y: number;
}

export interface InkStroke {
  id: number;
  tool: 'pen' | 'highlighter' | 'eraser';
  color: string;
  width: number;
  points: InkPoint[];
}

export const MARKER_COLORS: { hex: MarkerColor; label: string }[] = [
  { hex: '#15803d', label: 'Verde' },
  { hex: '#dc2626', label: 'Rojo' },
  { hex: '#1d4ed8', label: 'Azul' },
  { hex: '#0f172a', label: 'Negro' },
];

export const TIP_SIZES: {
  id: TipSize;
  label: string;
  dot: number;
  pen: number;
  highlighter: number;
  eraser: number;
}[] = [
  { id: 'fine', label: 'Fina', dot: 6, pen: 2.5, highlighter: 16, eraser: 18 },
  { id: 'medium', label: 'Media', dot: 10, pen: 5, highlighter: 26, eraser: 32 },
  { id: 'thick', label: 'Gruesa', dot: 15, pen: 9, highlighter: 40, eraser: 52 },
];

export const getStrokeWidth = (tool: PlumonTool, tipSize: TipSize): number => {
  const cfg = TIP_SIZES.find(t => t.id === tipSize) ?? TIP_SIZES[1];
  if (tool === 'highlighter') return cfg.highlighter;
  if (tool === 'eraser') return cfg.eraser;
  return cfg.pen;
};

/** Build a smooth quadratic-Bézier continuous path from pointer samples. */
const traceSmoothPath = (ctx: CanvasRenderingContext2D, points: InkPoint[]) => {
  if (points.length === 0) return;
  ctx.beginPath();
  if (points.length === 1) {
    // Dot tap
    ctx.moveTo(points[0].x, points[0].y);
    ctx.lineTo(points[0].x + 0.01, points[0].y + 0.01);
    return;
  }
  ctx.moveTo(points[0].x, points[0].y);
  if (points.length === 2) {
    ctx.lineTo(points[1].x, points[1].y);
    return;
  }
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
};

interface PlumonesCanvasProps {
  active: boolean;
  tool: PlumonTool;
  color: MarkerColor;
  tipSize: TipSize;
  strokes: InkStroke[];
  onAddStroke: (stroke: InkStroke) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Document-anchored HTML5 Canvas overlay.
 * Must be placed inside the zoomed content container (`position: relative`)
 * so ink scrolls and zooms in exact lockstep with diagrams and text.
 */
export const PlumonesCanvas: React.FC<PlumonesCanvasProps> = ({
  active,
  tool,
  color,
  tipSize,
  strokes,
  onAddStroke,
  containerRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<InkStroke | null>(null);
  const isDrawingRef = useRef(false);
  const logicalSizeRef = useRef<{ w: number; h: number }>({ w: 1, h: 1 });
  const renderScaleRef = useRef<number>(1);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  const isInteractive = active && tool !== 'select';

  const getScratchCanvas = useCallback((wPx: number, hPx: number) => {
    if (!scratchCanvasRef.current) {
      scratchCanvasRef.current = document.createElement('canvas');
    }
    const sc = scratchCanvasRef.current;
    if (sc.width !== wPx || sc.height !== hPx) {
      sc.width = wPx;
      sc.height = hPx;
    }
    return sc;
  }, []);

  const renderAll = useCallback(
    (extraStroke?: InkStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const scale = renderScaleRef.current;
      const wPx = canvas.width;
      const hPx = canvas.height;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, wPx, hPx);
      ctx.restore();

      const drawStroke = (s: InkStroke) => {
        if (s.points.length === 0) return;

        if (s.tool === 'highlighter') {
          // Render entire continuous path OPAQUE on scratch canvas first,
          // then composite ONCE onto main canvas -> mathematically uniform opacity,
          // zero dark overlapping spots wherever the stroke crosses itself!
          const sc = getScratchCanvas(wPx, hPx);
          const sctx = sc.getContext('2d');
          if (!sctx) return;

          sctx.save();
          sctx.setTransform(1, 0, 0, 1, 0, 0);
          sctx.clearRect(0, 0, wPx, hPx);
          sctx.scale(scale, scale);
          sctx.lineCap = 'round';
          sctx.lineJoin = 'round';
          sctx.strokeStyle = '#facc15';
          sctx.lineWidth = s.width;
          traceSmoothPath(sctx, s.points);
          sctx.stroke();
          sctx.restore();

          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalCompositeOperation = 'multiply';
          ctx.globalAlpha = 0.42;
          ctx.drawImage(sc, 0, 0);
          ctx.restore();
          return;
        }

        ctx.save();
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = s.width;

        if (s.tool === 'eraser') {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.strokeStyle = 'rgba(0,0,0,1)';
        } else {
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = s.color;
        }

        traceSmoothPath(ctx, s.points);
        ctx.stroke();
        ctx.restore();
      };

      for (let i = 0; i < strokes.length; i++) {
        drawStroke(strokes[i]);
      }
      if (extraStroke) {
        drawStroke(extraStroke);
      }
    },
    [strokes, getScratchCanvas]
  );

  // Sync canvas resolution with container's logical (unzoomed) dimensions
  const syncCanvasSize = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const w = Math.max(1, Math.round(container.offsetWidth));
    const h = Math.max(1, Math.round(container.scrollHeight || container.offsetHeight));

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Guard against browser max canvas dimensions (~8192px)
    const maxDim = 4096;
    const scale = Math.min(dpr, maxDim / Math.max(w, h));
    const pxW = Math.max(1, Math.round(w * scale));
    const pxH = Math.max(1, Math.round(h * scale));

    logicalSizeRef.current = { w, h };
    renderScaleRef.current = scale;

    if (canvas.width !== pxW || canvas.height !== pxH) {
      canvas.width = pxW;
      canvas.height = pxH;
    }
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    renderAll(activeStrokeRef.current);
  }, [containerRef, renderAll]);

  useEffect(() => {
    syncCanvasSize();
    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => {
      syncCanvasSize();
    });
    ro.observe(container);
    window.addEventListener('resize', syncCanvasSize);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [containerRef, syncCanvasSize]);

  useEffect(() => {
    renderAll(activeStrokeRef.current);
  }, [strokes, renderAll]);

  // Convert any viewport pointer coordinate to logical unzoomed document coords
  // Works accurately regardless of scroll position, CSS zoom, or transform: scale(...)
  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>): InkPoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const { w, h } = logicalSizeRef.current;
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * w;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * h;
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isInteractive) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    e.preventDefault();
    e.stopPropagation();

    const canvas = canvasRef.current;
    if (canvas) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unsupported
      }
    }

    const pt = getPoint(e);
    setCursorPos(pt);
    isDrawingRef.current = true;
    activeStrokeRef.current = {
      id: Date.now() + Math.random(),
      tool: tool === 'eraser' ? 'eraser' : tool === 'highlighter' ? 'highlighter' : 'pen',
      color: tool === 'highlighter' ? '#facc15' : color,
      width: getStrokeWidth(tool, tipSize),
      points: [pt],
    };
    renderAll(activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isInteractive) return;
    const pt = getPoint(e);
    setCursorPos(pt);

    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    e.preventDefault();

    const pts = activeStrokeRef.current.points;
    const last = pts[pts.length - 1];
    // Filter tiny sub-pixel jitter for silky smooth curves
    if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 1.5) {
      pts.push(pt);
      renderAll(activeStrokeRef.current);
    }
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    const canvas = canvasRef.current;
    if (canvas) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;

    if (finished && finished.points.length > 0) {
      onAddStroke(finished);
    } else {
      renderAll(null);
    }
  };

  const eraserSize = getStrokeWidth('eraser', tipSize);
  const showEraserRing = isInteractive && tool === 'eraser' && cursorPos !== null;

  return (
    <>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
        onPointerLeave={() => {
          setCursorPos(null);
        }}
        className={`absolute top-0 left-0 z-[35] ${
          isInteractive
            ? tool === 'eraser'
              ? 'pointer-events-auto cursor-none'
              : 'pointer-events-auto cursor-crosshair'
            : 'pointer-events-none'
        }`}
        style={{
          touchAction: isInteractive ? 'none' : 'auto',
          display: active ? 'block' : 'none',
        }}
        aria-label="Lienzo de anotaciones Plumones"
      />
      {showEraserRing && (
        <div
          className="absolute z-[36] pointer-events-none rounded-full border-2 border-slate-700 bg-white/50 shadow-sm"
          style={{
            width: `${eraserSize}px`,
            height: `${eraserSize}px`,
            left: `${cursorPos.x - eraserSize / 2}px`,
            top: `${cursorPos.y - eraserSize / 2}px`,
          }}
        />
      )}
    </>
  );
};

interface PlumonesToolbarProps {
  open: boolean;
  tool: PlumonTool;
  color: MarkerColor;
  tipSize: TipSize;
  canUndo: boolean;
  strokeCount: number;
  onToolChange: (tool: PlumonTool) => void;
  onColorChange: (color: MarkerColor) => void;
  onTipSizeChange: (size: TipSize) => void;
  onUndo: () => void;
  onClear: () => void;
  onClose: () => void;
}

/**
 * Draggable, collapsible, closable floating annotation bar ("Plumones").
 * Fixed to the viewport so it never drifts under projector zoom or page scroll.
 */
export const PlumonesToolbar: React.FC<PlumonesToolbarProps> = ({
  open,
  tool,
  color,
  tipSize,
  canUndo,
  strokeCount,
  onToolChange,
  onColorChange,
  onTipSizeChange,
  onUndo,
  onClear,
  onClose,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    const startX = typeof window !== 'undefined' ? Math.max(16, Math.round((window.innerWidth - 620) / 2)) : 40;
    return { x: startX, y: 84 };
  });

  const barRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    moved: boolean;
  }>({ active: false, pointerId: -1, offsetX: 0, offsetY: 0, moved: false });

  const clampPos = useCallback((x: number, y: number) => {
    const el = barRef.current;
    const width = el?.offsetWidth ?? (collapsed ? 140 : 620);
    const height = el?.offsetHeight ?? 56;
    const maxX = Math.max(8, window.innerWidth - width - 8);
    const maxY = Math.max(8, window.innerHeight - height - 8);
    return {
      x: Math.min(Math.max(8, x), maxX),
      y: Math.min(Math.max(64, y), maxY),
    };
  }, [collapsed]);

  useEffect(() => {
    if (!open) return;
    const onResize = () => {
      setPos(prev => clampPos(prev.x, prev.y));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [open, collapsed, clampPos]);

  if (!open) return null;

  const handleDragStart = (e: React.PointerEvent<HTMLElement>) => {
    e.preventDefault();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      offsetX: e.clientX - pos.x,
      offsetY: e.clientY - pos.y,
      moved: false,
    };
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleDragMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    e.preventDefault();
    const nx = e.clientX - dragRef.current.offsetX;
    const ny = e.clientY - dragRef.current.offsetY;
    if (Math.hypot(nx - pos.x, ny - pos.y) > 3) {
      dragRef.current.moved = true;
    }
    setPos(clampPos(nx, ny));
  };

  const handleDragEnd = (e: React.PointerEvent<HTMLElement>, isCompactBtn = false) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    if (isCompactBtn && !wasMoved) {
      setCollapsed(false);
    }
  };

  if (collapsed) {
    return (
      <div
        ref={barRef}
        style={{ left: `${pos.x}px`, top: `${pos.y}px`, touchAction: 'none' }}
        className="fixed z-[55] select-none"
      >
        <button
          type="button"
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={e => handleDragEnd(e, true)}
          onPointerCancel={e => handleDragEnd(e, false)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-bold text-sm border-2 border-amber-500 ring-2 ring-yellow-300/60 shadow-xl cursor-grab active:cursor-grabbing whitespace-nowrap"
          title="Abrir barra Plumones (arrastra para mover)"
        >
          <GripVertical className="w-4 h-4 text-amber-800 shrink-0" />
          <PenTool className="w-4 h-4 shrink-0" />
          <span>Plumones</span>
          {strokeCount > 0 && (
            <span className="ml-0.5 text-xs font-mono tabular-nums text-amber-900">
              ({strokeCount})
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      ref={barRef}
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      className="fixed z-[55] max-w-[calc(100vw-16px)] bg-white/95 backdrop-blur-md border-2 border-yellow-400 rounded-2xl shadow-2xl px-2 py-2 flex flex-wrap items-center gap-1.5 select-none"
      role="toolbar"
      aria-label="Barra flotante de anotaciones Plumones"
    >
      {/* Agarradera para arrastrar */}
      <button
        type="button"
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={e => handleDragEnd(e, false)}
        onPointerCancel={e => handleDragEnd(e, false)}
        style={{ touchAction: 'none' }}
        className="flex items-center gap-1 px-2 py-2 rounded-xl bg-yellow-200 hover:bg-yellow-300 text-slate-900 cursor-grab active:cursor-grabbing shrink-0"
        title="Arrastrar barra Plumones"
        aria-label="Arrastrar barra Plumones"
      >
        <GripVertical className="w-4 h-4" />
        <span className="text-xs font-bold whitespace-nowrap">Plumones</span>
      </button>

      <div className="w-px h-7 bg-slate-200 mx-0.5 hidden sm:block" />

      {/* Botón Seleccionar (interactuar sin perder trazos) */}
      <button
        type="button"
        onClick={() => onToolChange('select')}
        className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
          tool === 'select'
            ? 'bg-slate-900 text-white border-slate-900'
            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
        }`}
        title="Seleccionar: interactúa con la app sin perder tus trazos"
      >
        <MousePointer2 className="w-4 h-4" />
        <span className="hidden md:inline">Seleccionar</span>
      </button>

      {/* 4 colores clásicos de plumón */}
      <div className="flex items-center gap-1 px-1" role="group" aria-label="Colores de plumón">
        {MARKER_COLORS.map(c => {
          const isSelected = tool === 'pen' && color === c.hex;
          return (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                onColorChange(c.hex);
                onToolChange('pen');
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform shrink-0 ${
                isSelected ? 'ring-2 ring-offset-2 ring-slate-900 scale-105' : 'hover:scale-105'
              }`}
              title={`Plumón ${c.label}`}
              aria-label={`Plumón ${c.label}`}
              aria-pressed={isSelected}
            >
              <span
                className="w-6 h-6 rounded-full border border-black/15 shadow-inner"
                style={{ backgroundColor: c.hex }}
              />
            </button>
          );
        })}
      </div>

      {/* Marcatextos amarillo translúcido */}
      <button
        type="button"
        onClick={() => onToolChange('highlighter')}
        className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
          tool === 'highlighter'
            ? 'bg-yellow-300 text-slate-950 border-amber-500 ring-2 ring-yellow-300'
            : 'bg-yellow-50 text-amber-900 border-yellow-300 hover:bg-yellow-100'
        }`}
        title="Marcatextos amarillo translúcido"
        aria-pressed={tool === 'highlighter'}
      >
        <Highlighter className="w-4 h-4" />
        <span className="hidden lg:inline">Marcatextos</span>
      </button>

      <div className="w-px h-7 bg-slate-200 mx-0.5 hidden sm:block" />

      {/* 3 grosores de punta */}
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl" role="group" aria-label="Grosor de punta">
        {TIP_SIZES.map(t => {
          const isSelected = tipSize === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTipSizeChange(t.id)}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                isSelected ? 'bg-white shadow-sm ring-1 ring-slate-300' : 'hover:bg-white/60'
              }`}
              title={`Punta ${t.label}`}
              aria-label={`Punta ${t.label}`}
              aria-pressed={isSelected}
            >
              <span
                className="rounded-full"
                style={{
                  width: `${t.dot}px`,
                  height: `${t.dot}px`,
                  backgroundColor:
                    tool === 'highlighter' ? '#eab308' : tool === 'eraser' ? '#64748b' : color,
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Goma */}
      <button
        type="button"
        onClick={() => onToolChange('eraser')}
        className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
          tool === 'eraser'
            ? 'bg-slate-800 text-white border-slate-900'
            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
        }`}
        title="Goma (borra solo tinta)"
        aria-label="Goma"
        aria-pressed={tool === 'eraser'}
      >
        <Eraser className="w-4 h-4" />
      </button>

      {/* Deshacer */}
      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        className="p-2 rounded-xl text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed shrink-0"
        title="Deshacer último trazo"
        aria-label="Deshacer último trazo"
      >
        <Undo2 className="w-4 h-4" />
      </button>

      {/* Borrar todo */}
      <button
        type="button"
        onClick={onClear}
        disabled={!canUndo}
        className="p-2 rounded-xl text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 disabled:opacity-35 disabled:cursor-not-allowed shrink-0"
        title="Borrar todos los trazos"
        aria-label="Borrar todos los trazos"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      <div className="w-px h-7 bg-slate-200 mx-0.5" />

      {/* Plegar */}
      <button
        type="button"
        onClick={() => setCollapsed(true)}
        className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 shrink-0"
        title="Plegar barra Plumones"
        aria-label="Plegar barra Plumones"
      >
        <Minus className="w-4 h-4" />
      </button>

      {/* Cerrar (regresa a Seleccionar) */}
      <button
        type="button"
        onClick={onClose}
        className="p-2 rounded-xl text-slate-600 hover:bg-red-50 hover:text-red-700 shrink-0"
        title="Cerrar barra Plumones y volver a Seleccionar"
        aria-label="Cerrar barra Plumones"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
