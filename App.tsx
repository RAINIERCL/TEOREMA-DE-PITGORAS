import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Maximize2,
  Minimize2,
  PenTool,
  ZoomIn,
  ZoomOut,
  ExternalLink,
} from 'lucide-react';
import PythagorasPractice from './components/PythagorasPractice';
import PythagorasQuiz from './components/PythagorasQuiz';
import {
  PlumonesCanvas,
  PlumonesToolbar,
  PlumonTool,
  MarkerColor,
  TipSize,
  InkStroke,
} from './components/PlumonesOverlay';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'practice' | 'quiz'>('practice');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);

  // Plumones disponibles en todo momento
  const [plumonesOpen, setPlumonesOpen] = useState(false);
  const [tool, setTool] = useState<PlumonTool>('pen');
  const [color, setColor] = useState<MarkerColor>('#dc2626');
  const [tipSize, setTipSize] = useState<TipSize>('medium');
  const [strokes, setStrokes] = useState<InkStroke[]>([]);

  const documentRootRef = useRef<HTMLDivElement | null>(null);
  const [scaledSize, setScaledSize] = useState<{ w: number; h: number } | undefined>(undefined);

  const clearStrokes = useCallback(() => {
    setStrokes([]);
  }, []);

  // Track native browser fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Sync scaled outer box height & width when zoom != 100%
  useEffect(() => {
    const el = documentRootRef.current;
    if (!el || zoom === 1) {
      setScaledSize(undefined);
      return;
    }
    const updateSize = () => {
      setScaledSize({
        w: Math.ceil(el.offsetWidth * zoom),
        h: Math.ceil(el.offsetHeight * zoom),
      });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [zoom, activeTab]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        setIsFullscreen(true);
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
        setIsFullscreen(false);
      }
    } catch {
      // Fallback visual expansion in sandboxed iframes
      setIsFullscreen(prev => !prev);
    }
  };

  const handleTabChange = (tab: 'practice' | 'quiz') => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    clearStrokes();
  };

  const handleTogglePlumones = () => {
    setPlumonesOpen(prev => {
      const next = !prev;
      setTool(next ? 'pen' : 'select');
      return next;
    });
  };

  const handleClosePlumones = () => {
    setPlumonesOpen(false);
    setTool('select');
  };

  const handleAddStroke = useCallback((stroke: InkStroke) => {
    setStrokes(prev => [...prev, stroke]);
  }, []);

  const handleUndo = useCallback(() => {
    setStrokes(prev => prev.slice(0, -1));
  }, []);

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div className="min-h-screen drafting-grid text-slate-900 pt-16">
      {/* SINGLE UNIFIED FIXED HEADER: Tabs + Always-Available Yellow Plumones + Zoom + ONE Fullscreen Button */}
      <header className="fixed top-0 inset-x-0 z-[60] h-16 bg-slate-900 text-white border-b border-slate-700 shadow-lg">
        <div className="h-full max-w-[1600px] mx-auto px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 overflow-x-auto">
          {/* Left: Brand & Interactive Tabs */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden lg:inline text-base font-extrabold tracking-tight text-white whitespace-nowrap">
              Pitágoras Lab
            </span>
            <nav className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700 gap-1">
              <button
                type="button"
                onClick={() => handleTabChange('practice')}
                className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  activeTab === 'practice'
                    ? 'bg-white text-slate-900'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Práctica (36)
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('quiz')}
                className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  activeTab === 'quiz'
                    ? 'bg-white text-slate-900'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Examen (50)
              </button>
              <a
                href="https://www.youtube.com/watch?v=FCu2ZfF6oZA"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-bold text-slate-300 hover:text-white transition-colors whitespace-nowrap"
              >
                <span>Guía</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </nav>
          </div>

          {/* Center: Always-available Prominent Yellow "Plumones" Button */}
          <button
            type="button"
            onClick={handleTogglePlumones}
            className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all border-2 ${
              plumonesOpen
                ? 'bg-yellow-300 text-slate-950 border-yellow-400 ring-4 ring-yellow-300/60 shadow-[0_0_20px_rgba(253,224,71,0.55)]'
                : 'bg-yellow-400 text-slate-950 border-yellow-200 ring-2 ring-yellow-400/80 hover:bg-yellow-300 shadow-[0_0_14px_rgba(250,204,21,0.45)]'
            }`}
            aria-pressed={plumonesOpen}
            title="Activar o desactivar la barra flotante de anotaciones Plumones"
          >
            <PenTool className="w-4 h-4 shrink-0" />
            <span>Plumones</span>
            {strokes.length > 0 && (
              <span className="font-mono text-xs tabular-nums bg-slate-950/15 px-1.5 py-0.5 rounded">
                {strokes.length}
              </span>
            )}
          </button>

          {/* Right: Zoom Controls + SINGLE Fullscreen Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setZoom(z => Math.max(0.85, Number((z - 0.1).toFixed(2))))}
                className="p-1.5 rounded text-slate-200 hover:bg-slate-700 transition-colors"
                title="Reducir zoom"
                aria-label="Reducir zoom"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono font-bold text-slate-200 px-1.5 tabular-nums min-w-[44px] text-center">
                {zoomPercent}%
              </span>
              <button
                type="button"
                onClick={() => setZoom(z => Math.min(1.3, Number((z + 0.1).toFixed(2))))}
                className="p-1.5 rounded text-slate-200 hover:bg-slate-700 transition-colors"
                title="Aumentar zoom"
                aria-label="Aumentar zoom"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm font-bold text-white whitespace-nowrap transition-colors shrink-0"
              title={isFullscreen ? 'Salir de pantalla completa' : 'Ampliar a pantalla completa'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{isFullscreen ? 'Salir' : 'Pantalla completa'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main
        className={`mx-auto px-4 sm:px-6 py-6 ${
          zoom !== 1 ? 'w-full overflow-x-auto' : isFullscreen ? 'max-w-[1520px]' : 'max-w-7xl'
        }`}
      >
        <div
          style={
            scaledSize
              ? {
                  width: `${scaledSize.w}px`,
                  minHeight: `${scaledSize.h}px`,
                  margin: '0 auto',
                }
              : undefined
          }
          className="relative w-full"
        >
          {/* Document-anchored zoomed container holding BOTH content AND Plumones canvas */}
          <div
            ref={documentRootRef}
            data-ink-root="true"
            className="relative"
            style={
              zoom !== 1
                ? {
                    width: `${Math.min(1280, Math.max(960, typeof window !== 'undefined' ? window.innerWidth - 48 : 1180))}px`,
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top left',
                  }
                : { width: '100%' }
            }
          >
            {activeTab === 'practice' ? (
              <PythagorasPractice
                projectorMode={isFullscreen}
                onProblemChange={clearStrokes}
              />
            ) : (
              <PythagorasQuiz
                projectorMode={isFullscreen}
                onProblemChange={clearStrokes}
                onFinish={() => handleTabChange('practice')}
              />
            )}

            {/* Document-anchored Plumones Canvas (ALWAYS mounted so strokes persist when toggling Seleccionar) */}
            <PlumonesCanvas
              active={true}
              tool={plumonesOpen ? tool : 'select'}
              color={color}
              tipSize={tipSize}
              strokes={strokes}
              onAddStroke={handleAddStroke}
              containerRef={documentRootRef}
            />
          </div>
        </div>
      </main>

      {!isFullscreen && (
        <footer className="mt-8 py-5 border-t border-slate-200 text-center text-xs text-slate-500">
          Pitágoras Lab · Práctica guiada y examen interactivo para aula
        </footer>
      )}

      {/* Draggable / Collapsible / Closable Floating "Plumones" Toolbar */}
      <PlumonesToolbar
        open={plumonesOpen}
        tool={tool}
        color={color}
        tipSize={tipSize}
        canUndo={strokes.length > 0}
        strokeCount={strokes.length}
        onToolChange={setTool}
        onColorChange={setColor}
        onTipSizeChange={setTipSize}
        onUndo={handleUndo}
        onClear={clearStrokes}
        onClose={handleClosePlumones}
      />
    </div>
  );
};

export default App;
