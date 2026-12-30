import React from 'react';
import { Problem } from '../types';
import { SIDE_COLORS } from '../constants';

interface TriangleVisualizerProps {
  problem: Problem;
  revealAnswer?: boolean;
}

const formatVal = (val: number, unit: string, isUnknown: boolean, reveal: boolean) => {
  if (isUnknown && !reveal) return `? ${unit}`;
  return `${val} ${unit}`;
};

interface SceneProps {
  id: string;
  scene: Problem['scene'];
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const SkyGroundBackdrop: React.FC<{ id: string; y0: number; mode?: 'day' | 'sea' | 'room' | 'grass' | 'sunset' | 'court' }> = ({
  id,
  y0,
  mode = 'day',
}) => {
  if (mode === 'room') {
    return (
      <g>
        <rect x="0" y="0" width="500" height={y0 + 18} fill={`url(#wall-${id})`} />
        <rect x="0" y={y0 + 18} width="500" height={330 - y0} fill="#e2d5c3" />
        <line x1="0" y1={y0 + 18} x2="500" y2={y0 + 18} stroke="#b8a890" strokeWidth="2.5" />
        {/* subtle wall wainscoting */}
        <rect x="0" y={y0 - 20} width="500" height="38" fill="#efe9df" opacity="0.55" />
      </g>
    );
  }
  if (mode === 'sea') {
    return (
      <g>
        <rect x="0" y="0" width="500" height={y0} fill={`url(#sky-${id})`} />
        <rect x="0" y={y0} width="500" height={330 - y0} fill={`url(#sea-${id})`} />
        <circle cx="430" cy="52" r="24" fill="#fde047" opacity="0.95" />
        <path
          d={`M 0 ${y0 + 1} Q 25 ${y0 - 6} 50 ${y0 + 1} T 100 ${y0 + 1} T 150 ${y0 + 1} T 200 ${y0 + 1} T 250 ${y0 + 1} T 300 ${y0 + 1} T 350 ${y0 + 1} T 400 ${y0 + 1} T 450 ${y0 + 1} T 500 ${y0 + 1}`}
          fill="none"
          stroke="#e0f2fe"
          strokeWidth="3"
        />
        <path
          d={`M 18 ${y0 + 22} Q 48 ${y0 + 16} 78 ${y0 + 22} M 210 ${y0 + 30} Q 250 ${y0 + 24} 290 ${y0 + 30} M 380 ${y0 + 20} Q 415 ${y0 + 14} 450 ${y0 + 20}`}
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (mode === 'grass') {
    return (
      <g>
        <rect x="0" y="0" width="500" height="330" fill="#d9f99d" />
        {/* mowed stripes */}
        {Array.from({ length: 10 }).map((_, i) => (
          <rect
            key={i}
            x={i * 52}
            y="0"
            width="26"
            height="330"
            fill="#bef264"
            opacity="0.45"
          />
        ))}
      </g>
    );
  }
  if (mode === 'court') {
    return (
      <g>
        <rect x="0" y="0" width="500" height={y0} fill="#fef3c7" />
        <rect x="0" y={y0} width="500" height={330 - y0} fill="#d97706" opacity="0.28" />
        <line x1="0" y1={y0} x2="500" y2={y0} stroke="#b45309" strokeWidth="2.5" />
      </g>
    );
  }
  return (
    <g>
      <rect x="0" y="0" width="500" height={y0} fill={`url(#sky-${id})`} />
      {/* Soft clouds */}
      <g fill="#ffffff" opacity="0.88">
        <ellipse cx="96" cy="54" rx="28" ry="12" />
        <ellipse cx="118" cy="46" rx="22" ry="13" />
        <ellipse cx="138" cy="56" rx="20" ry="10" />
        <ellipse cx="388" cy="68" rx="30" ry="12" />
        <ellipse cx="412" cy="59" rx="22" ry="14" />
        <ellipse cx="432" cy="69" rx="18" ry="9" />
      </g>
      {/* Distant hills */}
      <path d={`M 0 ${y0} Q 95 ${y0 - 46} 210 ${y0} Z`} fill="#86efac" opacity="0.45" />
      <path d={`M 260 ${y0} Q 385 ${y0 - 52} 500 ${y0} Z`} fill="#86efac" opacity="0.4" />
      {/* Ground */}
      <rect x="0" y={y0} width="500" height={330 - y0} fill="#86efac" />
      <rect x="0" y={y0} width="500" height="8" fill="#4ade80" />
      <line x1="0" y1={y0} x2="500" y2={y0} stroke="#16a34a" strokeWidth="2" />
    </g>
  );
};

const SceneIllustration: React.FC<SceneProps> = ({ id, scene, x0, y0, x1, y1, x2, y2 }) => {
  const w = x2 - x0;
  const h = y0 - y1;

  switch (scene) {
    case 'tv-screen':
    case 'monitor': {
      const isTV = scene === 'tv-screen';
      const pad = 11;
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0 + 18} mode="room" />
          {/* Wooden cabinet / desk underneath */}
          <rect x={x0 - 42} y={y0 + 26} width={w + 84} height="40" rx="4" fill="#92400e" />
          <rect x={x0 - 48} y={y0 + 22} width={w + 96} height="9" rx="3" fill="#b45309" />
          <line x1={(x0 + x2) / 2} y1={y0 + 31} x2={(x0 + x2) / 2} y2={y0 + 66} stroke="#78350f" strokeWidth="2" />
          <circle cx={(x0 + x2) / 2 - 12} cy={y0 + 48} r="3" fill="#fcd34d" />
          <circle cx={(x0 + x2) / 2 + 12} cy={y0 + 48} r="3" fill="#fcd34d" />
          {/* Stand */}
          {isTV ? (
            <g>
              <line x1={x0 + w * 0.24} y1={y0 + pad} x2={x0 + w * 0.16} y2={y0 + 24} stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
              <line x1={x0 + w * 0.76} y1={y0 + pad} x2={x0 + w * 0.84} y2={y0 + 24} stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <rect x={(x0 + x2) / 2 - 14} y={y0 + pad - 2} width="28" height="16" fill="#475569" />
              <rect x={(x0 + x2) / 2 - 42} y={y0 + 20} width="84" height="7" rx="3.5" fill="#334155" />
            </g>
          )}
          {/* TV / Monitor Outer Bezel */}
          <rect x={x0 - pad} y={y1 - pad} width={w + pad * 2} height={h + pad * 2} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="2.5" />
          {/* Screen Wallpaper inside */}
          <rect x={x0} y={y1} width={w} height={h} rx="3" fill={`url(#screen-${id})`} />
          {/* Cute mountain + sun scene on the TV screen */}
          <circle cx={x0 + w * 0.76} cy={y1 + h * 0.28} r={Math.min(w, h) * 0.11} fill="#fde047" />
          <polygon points={`${x0},${y0} ${x0 + w * 0.34},${y1 + h * 0.42} ${x0 + w * 0.65},${y0}`} fill="#0284c7" opacity="0.55" />
          <polygon points={`${x0 + w * 0.38},${y0} ${x0 + w * 0.72},${y1 + h * 0.35} ${x2},${y0}`} fill="#0369a1" opacity="0.65" />
          {/* Diagonal glass glare */}
          <polygon points={`${x0 + 8},${y1} ${x0 + 48},${y1} ${x0 + 18},${y0} ${x0},${y0}`} fill="#ffffff" opacity="0.16" />
          {/* Power LED */}
          <circle cx={x2 - 6} cy={y0 + 6} r="2.2" fill="#22c55e" />
        </g>
      );
    }

    case 'tablet': {
      const pad = 16;
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0 + 26} mode="room" />
          {/* Desk */}
          <rect x="0" y={y0 + 24} width="500" height="80" fill="#e5d3b3" />
          {/* Tablet body */}
          <rect x={x0 - pad - 4} y={y1 - pad} width={w + pad * 2 + 12} height={h + pad * 2} rx="22" fill="#1e293b" stroke="#475569" strokeWidth="2.5" />
          {/* Camera dot & Home button */}
          <circle cx={x0 - 10} cy={(y1 + y0) / 2} r="3" fill="#64748b" />
          <circle cx={x2 + 11} cy={(y1 + y0) / 2} r="6.5" fill="none" stroke="#64748b" strokeWidth="1.8" />
          {/* Vibrant Screen */}
          <rect x={x0} y={y1} width={w} height={h} rx="6" fill={`url(#screen-${id})`} />
          {/* App icons grid on screen */}
          {[0, 1, 2, 3].map(i => (
            <rect key={i} x={x0 + 14 + i * 28} y={y1 + 14} width="18" height="18" rx="5" fill={['#f97316', '#22c55e', '#facc15', '#ec4899'][i]} opacity="0.88" />
          ))}
          <polygon points={`${x0 + 14},${y1} ${x0 + 54},${y1} ${x0 + 22},${y0} ${x0},${y0}`} fill="#ffffff" opacity="0.16" />
        </g>
      );
    }

    case 'ladder':
    case 'fire-ladder':
    case 'window-rope': {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * 6.5;
      const ny = (dx / len) * 6.5;
      const isRope = scene === 'window-rope';
      const isFire = scene === 'fire-ladder';
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="day" />
          {/* Brick Building Wall */}
          <rect x={x0 - 108} y={y1 - 36} width="108" height={h + 36} fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
          <rect x={x0 - 114} y={y1 - 44} width="120" height="10" rx="2" fill="#94a3b8" />
          {/* Brick texture lines */}
          {Array.from({ length: 7 }).map((_, r) => (
            <g key={r} stroke="#94a3b8" strokeWidth="1" opacity="0.55">
              <line x1={x0 - 108} y1={y1 - 20 + r * 26} x2={x0} y2={y1 - 20 + r * 26} />
              <line x1={x0 - 72 + (r % 2) * 18} y1={y1 - 20 + r * 26} x2={x0 - 72 + (r % 2) * 18} y2={y1 + 6 + r * 26} />
              <line x1={x0 - 36 + (r % 2) * 18} y1={y1 - 20 + r * 26} x2={x0 - 36 + (r % 2) * 18} y2={y1 + 6 + r * 26} />
            </g>
          ))}
          {/* Windows */}
          {[0, 1].map(row => (
            <g key={row}>
              <rect x={x0 - 88} y={y1 + 2 + row * 56} width="32" height="36" rx="3" fill={isFire && row === 0 ? '#fde68a' : '#7dd3fc'} stroke="#475569" strokeWidth="2" />
              <line x1={x0 - 72} y1={y1 + 2 + row * 56} x2={x0 - 72} y2={y1 + 38 + row * 56} stroke="#475569" strokeWidth="1.5" />
              <rect x={x0 - 42} y={y1 + 2 + row * 56} width="32" height="36" rx="3" fill={isFire && row === 0 ? '#fef08a' : '#7dd3fc'} stroke="#475569" strokeWidth="2" />
              <line x1={x0 - 26} y1={y1 + 2 + row * 56} x2={x0 - 26} y2={y1 + 38 + row * 56} stroke="#475569" strokeWidth="1.5" />
            </g>
          ))}
          {/* Firetruck */}
          {isFire && (
            <g>
              <rect x={x2 - 2} y={y0 - 34} width="76" height="28" rx="5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
              <rect x={x2 + 46} y={y0 - 42} width="26" height="20" rx="3" fill="#bae6fd" stroke="#7f1d1d" strokeWidth="1.5" />
              <rect x={x2 + 6} y={y0 - 39} width="12" height="6" rx="2" fill="#38bdf8" />
              <circle cx={x2 + 16} cy={y0 - 5} r="8" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
              <circle cx={x2 + 56} cy={y0 - 5} r="8" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
            </g>
          )}
          {/* Wooden/Metal Ladder Rails & Rungs */}
          {!isRope && (
            <g>
              <line x1={x1 - nx} y1={y1 - ny} x2={x2 - nx} y2={y2 - ny} stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" opacity="0.6" />
              <line x1={x1 + nx} y1={y1 + ny} x2={x2 + nx} y2={y2 + ny} stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" opacity="0.6" />
              {Array.from({ length: 8 }).map((_, i) => {
                const t = (i + 1) / 9;
                const rx = x1 + dx * t;
                const ry = y1 + dy * t;
                return (
                  <line key={i} x1={rx - nx} y1={ry - ny} x2={rx + nx} y2={ry + ny} stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
                );
              })}
            </g>
          )}
          {/* Anchor peg for rope */}
          {isRope && <circle cx={x2} cy={y2} r="6" fill="#334155" />}
        </g>
      );
    }

    case 'tree-shadow': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="day" />
          {/* Radiant Sun behind tree */}
          <circle cx="88" cy="54" r="24" fill="#facc15" />
          <circle cx="88" cy="54" r="32" fill="#fde047" opacity="0.35" />
          {/* Ground Shadow strip */}
          <ellipse cx={(x0 + x2) / 2} cy={y0 + 3} rx={w / 2 + 4} ry="7" fill="#15803d" opacity="0.35" />
          {/* Detailed Pine Tree */}
          <rect x={x0 - 11} y={y0 - h * 0.28} width="22" height={h * 0.28} fill="#78350f" rx="2" />
          <polygon points={`${x0},${y1 + h * 0.24} ${x0 - 44},${y0 - h * 0.18} ${x0 + 44},${y0 - h * 0.18}`} fill="#15803d" />
          <polygon points={`${x0},${y1 + h * 0.08} ${x0 - 36},${y1 + h * 0.56} ${x0 + 36},${y1 + h * 0.56}`} fill="#16a34a" />
          <polygon points={`${x0},${y1 - 8} ${x0 - 26},${y1 + h * 0.34} ${x0 + 26},${y1 + h * 0.34}`} fill="#22c55e" />
        </g>
      );
    }

    case 'lamp-shadow':
    case 'sign-shadow': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="day" />
          <circle cx="86" cy="52" r="22" fill="#facc15" />
          <circle cx="86" cy="52" r="30" fill="#fde047" opacity="0.35" />
          {/* Cast shadow */}
          <rect x={x0} y={y0 - 2} width={w} height="9" rx="4" fill="#15803d" opacity="0.32" />
          {/* Pole */}
          <rect x={x0 - 5} y={y1 + 10} width="10" height={h - 10} fill="#475569" />
          <rect x={x0 - 12} y={y0 - 8} width="24" height="10" rx="2" fill="#334155" />
          {scene === 'lamp-shadow' ? (
            <g>
              <polygon points={`${x0},${y1} ${x0 - 18},${y1 + 18} ${x0 + 18},${y1 + 18}`} fill="#1e293b" />
              <circle cx={x0} cy={y1 + 10} r="13" fill="#fef08a" stroke="#eab308" strokeWidth="2.5" />
              <polygon points={`${x0 - 10},${y1 + 18} ${x0 + 10},${y1 + 18} ${x0 + 55},${y0} ${x0 - 40},${y0}`} fill="#fef08a" opacity="0.2" />
            </g>
          ) : (
            <g>
              <polygon points={`${x0},${y1 - 10} ${x0 - 28},${y1 + 36} ${x0 + 28},${y1 + 36}`} fill="#facc15" stroke="#b45309" strokeWidth="3.5" strokeLinejoin="round" />
              <text x={x0} y={y1 + 29} textAnchor="middle" fill="#0f172a" style={{ fontSize: '20px', fontWeight: 900 }}>!</text>
            </g>
          )}
        </g>
      );
    }

    case 'soccer-field': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="grass" />
          {/* Crisp green pitch */}
          <rect x={x0} y={y1} width={w} height={h} rx="4" fill="#16a34a" stroke="#ffffff" strokeWidth="3.5" />
          {/* Stripes */}
          {[0, 1, 2, 3, 4].map(i => (
            <rect key={i} x={x0 + (w / 5) * i} y={y1} width={w / 10} height={h} fill="#15803d" opacity="0.4" />
          ))}
          {/* Center line & circle */}
          <line x1={x0 + w / 2} y1={y1} x2={x0 + w / 2} y2={y0} stroke="#ffffff" strokeWidth="2.5" />
          <circle cx={x0 + w / 2} cy={y1 + h / 2} r={Math.min(w, h) * 0.23} fill="none" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx={x0 + w / 2} cy={y1 + h / 2} r="3" fill="#ffffff" />
          {/* Penalty boxes */}
          <rect x={x0} y={y1 + h * 0.26} width={w * 0.14} height={h * 0.48} fill="none" stroke="#ffffff" strokeWidth="2" />
          <rect x={x2 - w * 0.14} y={y1 + h * 0.26} width={w * 0.14} height={h * 0.48} fill="none" stroke="#ffffff" strokeWidth="2" />
        </g>
      );
    }

    case 'park-path': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="grass" />
          <rect x={x0} y={y1} width={w} height={h} rx="8" fill="#86efac" stroke="#15803d" strokeWidth="3" />
          {/* Winding garden shrubs & fountain */}
          <circle cx={x0 + 28} cy={y1 + 28} r="16" fill="#16a34a" />
          <circle cx={x0 + 50} cy={y1 + 22} r="12" fill="#22c55e" />
          <circle cx={x2 - 32} cy={y0 - 28} r="18" fill="#15803d" />
          <circle cx={x2 - 58} cy={y0 - 22} r="13" fill="#22c55e" />
          {/* Fountain circle */}
          <circle cx={x0 + w * 0.3} cy={y0 - h * 0.25} r="14" fill="#38bdf8" stroke="#94a3b8" strokeWidth="3" />
          {/* Sandy diagonal shortcut path */}
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fde68a" strokeWidth="14" strokeLinecap="round" opacity="0.85" />
        </g>
      );
    }

    case 'billiard': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0 + 18} mode="room" />
          {/* Wooden table rail */}
          <rect x={x0 - 15} y={y1 - 15} width={w + 30} height={h + 30} rx="14" fill="#78350f" stroke="#451a03" strokeWidth="3" />
          {/* Green felt */}
          <rect x={x0} y={y1} width={w} height={h} rx="4" fill="#15803d" />
          {/* Pockets */}
          {[
            [x0, y1], [x2, y1], [x0, y0], [x2, y0], [(x0 + x2) / 2, y1], [(x0 + x2) / 2, y0],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="7.5" fill="#0f172a" />
          ))}
          {/* Cue ball & colorful balls */}
          <circle cx={x1 + 14} cy={y1 + 14} r="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx={x2 - 22} cy={y2 - 22} r="7" fill="#ef4444" />
          <circle cx={x2 - 40} cy={y2 - 20} r="7" fill="#eab308" />
          <circle cx={x0 + w * 0.6} cy={y1 + h * 0.35} r="7" fill="#2563eb" />
          <circle cx={x0 + w * 0.32} cy={y1 + h * 0.7} r="7" fill="#0f172a" />
        </g>
      );
    }

    case 'box-diagonal':
    case 'gate-brace': {
      const isGate = scene === 'gate-brace';
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0 + 12} mode={isGate ? 'day' : 'room'} />
          <rect x={x0} y={y1} width={w} height={h} rx="4" fill={isGate ? '#d97706' : '#f59e0b'} stroke="#78350f" strokeWidth="3" />
          {/* Wood slats or cardboard tape */}
          {isGate
            ? [1, 2, 3, 4].map(i => (
                <line key={i} x1={x0 + (w / 5) * i} y1={y1} x2={x0 + (w / 5) * i} y2={y0} stroke="#92400e" strokeWidth="2" opacity="0.6" />
              ))
            : (
              <g>
                <rect x={x0} y={(y1 + y0) / 2 - 9} width={w} height="18" fill="#fef3c7" opacity="0.82" />
                <line x1={x0} y1={(y1 + y0) / 2} x2={x2} y2={(y1 + y0) / 2} stroke="#b45309" strokeWidth="1.5" />
              </g>
            )}
          {/* Hinges for gate */}
          {isGate && (
            <g fill="#1e293b">
              <rect x={x0 - 8} y={y1 + 16} width="12" height="10" rx="2" />
              <rect x={x0 - 8} y={y0 - 26} width="12" height="10" rx="2" />
            </g>
          )}
        </g>
      );
    }

    case 'sailboat': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="sea" />
          {/* Wooden Hull */}
          <path
            d={`M ${x0 - 36} ${y0 - 12} L ${x2 + 26} ${y0 - 12} L ${x2 + 4} ${y0 + 18} L ${x0 - 16} ${y0 + 18} Z`}
            fill="#92400e"
            stroke="#451a03"
            strokeWidth="2"
          />
          <rect x={x0 - 28} y={y0 - 6} width={w + 48} height="6" fill="#facc15" opacity="0.85" />
          {/* Mast */}
          <rect x={x0 - 4} y={y1 - 8} width="8" height={h + 4} fill="#78350f" />
          {/* Big Main White/Red Striped Sail */}
          <polygon points={`${x1},${y1} ${x0 + 4},${y0 - 12} ${x2},${y0 - 12}`} fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <polygon points={`${x1 + 2},${y1 + h * 0.45} ${x0 + 4},${y1 + h * 0.45} ${x0 + 4},${y1 + h * 0.62} ${x1 + w * 0.62},${y1 + h * 0.62}`} fill="#ef4444" opacity="0.8" />
          {/* Small Pennant */}
          <polygon points={`${x1},${y1 - 8} ${x1 + 24},${y1 - 2} ${x1},${y1 + 4}`} fill="#dc2626" />
        </g>
      );
    }

    case 'lighthouse': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="sea" />
          {/* Rocky island */}
          <ellipse cx={x0} cy={y0 + 4} rx="42" ry="14" fill="#64748b" />
          {/* Light beam */}
          <polygon points={`${x1},${y1 + 4} ${x2 + 12},${y2 - 22} ${x2 + 12},${y2 + 6}`} fill="#fde047" opacity="0.34" />
          {/* Striped Lighthouse Tower */}
          <polygon points={`${x0 - 24},${y0} ${x0 - 15},${y1 + 14} ${x0 + 15},${y1 + 14} ${x0 + 24},${y0}`} fill="#ffffff" stroke="#475569" strokeWidth="2" />
          <polygon points={`${x0 - 20},${y0 - h * 0.25} ${x0 - 18},${y0 - h * 0.45} ${x0 + 18},${y0 - h * 0.45} ${x0 + 20},${y0 - h * 0.25}`} fill="#dc2626" />
          <polygon points={`${x0 - 17},${y0 - h * 0.62} ${x0 - 15},${y0 - h * 0.8} ${x0 + 15},${y0 - h * 0.8} ${x0 + 17},${y0 - h * 0.62}`} fill="#dc2626" />
          {/* Lantern Dome */}
          <rect x={x0 - 14} y={y1 - 4} width="28" height="18" rx="2" fill="#fef08a" stroke="#475569" strokeWidth="2" />
          <path d={`M ${x0 - 18} ${y1 - 4} Q ${x0} ${y1 - 24} ${x0 + 18} ${y1 - 4} Z`} fill="#dc2626" />
          {/* Little buoy or boat at x2 */}
          <path d={`M ${x2 - 14} ${y0 - 4} L ${x2 + 16} ${y0 - 4} L ${x2 + 10} ${y0 + 7} L ${x2 - 8} ${y0 + 7} Z`} fill="#0284c7" />
        </g>
      );
    }

    case 'kite': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="day" />
          {/* Person holding string at x2,y2 */}
          <circle cx={x2 + 10} cy={y0 - 30} r="7" fill="#fed7aa" stroke="#92400e" strokeWidth="1.2" />
          <rect x={x2 + 4} y={y0 - 23} width="12" height="16" rx="4" fill="#2563eb" />
          <line x1={x2 + 7} y1={y0 - 7} x2={x2 + 5} y2={y0} stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
          <line x1={x2 + 13} y1={y0 - 7} x2={x2 + 15} y2={y0} stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
          {/* Colorful Diamond Kite at x1,y1 */}
          <g>
            <polygon points={`${x1},${y1 - 28} ${x1 + 22},${y1} ${x1},${y1 + 28} ${x1 - 22},${y1}`} fill="#f97316" stroke="#9a3412" strokeWidth="2" />
            <polygon points={`${x1},${y1 - 28} ${x1 + 22},${y1} ${x1},${y1}`} fill="#facc15" />
            <polygon points={`${x1},${y1} ${x1 - 22},${y1} ${x1},${y1 + 28}`} fill="#ec4899" />
            <line x1={x1} y1={y1 - 28} x2={x1} y2={y1 + 28} stroke="#7c2d12" strokeWidth="1.5" />
            <line x1={x1 - 22} y1={y1} x2={x1 + 22} y2={y1} stroke="#7c2d12" strokeWidth="1.5" />
            {/* Flowing tail with bows */}
            <path d={`M ${x1} ${y1 + 28} Q ${x1 - 24} ${y1 + 42} ${x1 - 6} ${y1 + 58} T ${x1 - 18} ${y1 + 78}`} fill="none" stroke="#9a3412" strokeWidth="2" />
            <circle cx={x1 - 14} cy={y1 + 40} r="4.5" fill="#facc15" />
            <circle cx={x1 - 8} cy={y1 + 56} r="4.5" fill="#22c55e" />
          </g>
        </g>
      );
    }

    case 'drone': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="day" />
          {/* Building silhouette on right */}
          <rect x={x2 - 22} y={y0 - 46} width="54" height="46" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="1.8" />
          <rect x={x2 - 12} y={y0 - 36} width="12" height="12" fill="#bae6fd" />
          <rect x={x2 + 10} y={y0 - 36} width="12" height="12" fill="#bae6fd" />
          {/* Quadcopter Drone at x1,y1 */}
          <g>
            <line x1={x1 - 30} y1={y1 - 8} x2={x1 + 30} y2={y1 - 8} stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
            <rect x={x1 - 18} y={y1 - 12} width="36" height="14" rx="7" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
            <ellipse cx={x1 - 26} cy={y1 - 16} rx="14" ry="3.5" fill="#38bdf8" opacity="0.8" />
            <ellipse cx={x1 + 26} cy={y1 - 16} rx="14" ry="3.5" fill="#38bdf8" opacity="0.8" />
            <circle cx={x1} cy={y1 - 5} r="4.5" fill="#22d3ee" />
          </g>
        </g>
      );
    }

    case 'airplane': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="day" />
          {/* Runway strip */}
          <rect x={x2 - 44} y={y0 - 4} width="110" height="10" rx="2" fill="#334155" />
          <line x1={x2 - 36} y1={y0 + 1} x2={x2 + 56} y2={y0 + 1} stroke="#f8fafc" strokeWidth="2" strokeDasharray="8 6" />
          {/* Airplane at x1,y1 */}
          <g transform={`translate(${x1}, ${y1 - 10}) rotate(-18)`}>
            <ellipse cx="0" cy="0" rx="30" ry="7.5" fill="#ffffff" stroke="#334155" strokeWidth="2" />
            <polygon points="-14,-4 -26,-16 -16,-16 -2,-4" fill="#dc2626" />
            <polygon points="-4,2 10,-14 18,-14 8,2" fill="#2563eb" />
            <circle cx="16" cy="-1" r="2.2" fill="#38bdf8" />
            <circle cx="8" cy="-1" r="1.8" fill="#38bdf8" />
            <circle cx="0" cy="-1" r="1.8" fill="#38bdf8" />
          </g>
        </g>
      );
    }

    case 'basketball': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="court" />
          {/* Pole & Backboard */}
          <rect x={x0 - 14} y={y1 - 10} width="8" height={h + 10} fill="#475569" />
          <rect x={x0 - 8} y={y1 - 24} width="12" height="44" rx="2" fill="#ffffff" stroke="#334155" strokeWidth="2" />
          <line x1={x0 + 4} y1={y1 + 2} x2={x0 + 26} y2={y1 + 2} stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />
          {/* Net */}
          <path d={`M ${x0 + 6} ${y1 + 2} L ${x0 + 10} ${y1 + 18} L ${x0 + 22} ${y1 + 18} L ${x0 + 25} ${y1 + 2}`} fill="none" stroke="#94a3b8" strokeWidth="1.5" />
          {/* Basketball at x2,y2 */}
          <g>
            <circle cx={x2} cy={y2 - 12} r="13" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
            <path d={`M ${x2 - 12} ${y2 - 12} Q ${x2} ${y2 - 20} ${x2 + 12} ${y2 - 12}`} fill="none" stroke="#7c2d12" strokeWidth="1.4" />
            <line x1={x2} y1={y2 - 25} x2={x2} y2={y2 + 1} stroke="#7c2d12" strokeWidth="1.4" />
          </g>
        </g>
      );
    }

    case 'roof':
    case 'tent': {
      const isRoof = scene === 'roof';
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="day" />
          {isRoof && (
            <rect x={x0 - w} y={y0} width={w * 2} height="48" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
          )}
          {/* Symmetrical Triangle Roof / Tent */}
          <polygon
            points={`${x0 - w},${y0} ${x1},${y1} ${x2},${y2}`}
            fill={isRoof ? '#dc2626' : '#f59e0b'}
            stroke={isRoof ? '#7f1d1d' : '#92400e'}
            strokeWidth="2.5"
            opacity="0.82"
          />
          {!isRoof && (
            <polygon points={`${x0},${y0} ${x1},${y1 + h * 0.25} ${x0 + 22},${y0}`} fill="#78350f" opacity="0.65" />
          )}
          {isRoof && (
            <rect x={x0 - 22} y={y0 + 14} width="26" height="34" fill="#92400e" rx="2" />
          )}
        </g>
      );
    }

    case 'ramp':
    case 'skate-ramp':
    case 'slide':
    case 'pool-slide':
    case 'cyclist-hill':
    case 'solar-panel': {
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode="day" />
          {scene === 'pool-slide' && (
            <rect x={x2 - 28} y={y0} width="128" height="38" rx="6" fill="#0ea5e9" opacity="0.78" />
          )}
          <polygon
            points={`${x0},${y0} ${x1},${y1} ${x2},${y2}`}
            fill={
              scene === 'pool-slide'
                ? '#38bdf8'
                : scene === 'solar-panel'
                ? '#1d4ed8'
                : scene === 'cyclist-hill'
                ? '#65a30d'
                : '#fbbf24'
            }
            opacity={scene === 'solar-panel' ? 0.35 : 0.45}
          />
          {scene === 'solar-panel' && (
            <g stroke="#1e3a8a" strokeWidth="2.5">
              <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="7" strokeLinecap="round" />
              {[0.25, 0.5, 0.75].map(t => (
                <circle key={t} cx={x1 + w * t} cy={y1 + h * t} r="3.5" fill="#93c5fd" />
              ))}
            </g>
          )}
          {scene === 'skate-ramp' && (
            <g transform={`translate(${(x1 + x2) / 2 - 14}, ${(y1 + y2) / 2 - 18}) rotate(${Math.round(Math.atan2(h, w) * (180 / Math.PI))})`}>
              <rect x="-14" y="0" width="28" height="5" rx="2" fill="#ef4444" />
              <circle cx="-8" cy="7" r="3" fill="#0f172a" />
              <circle cx="8" cy="7" r="3" fill="#0f172a" />
            </g>
          )}
          {scene === 'cyclist-hill' && (
            <g transform={`translate(${(x1 + x2) / 2 - 12}, ${(y1 + y2) / 2 - 18}) rotate(${Math.round(Math.atan2(h, w) * (180 / Math.PI))})`}>
              <circle cx="-10" cy="6" r="7" fill="none" stroke="#0f172a" strokeWidth="2.5" />
              <circle cx="12" cy="6" r="7" fill="none" stroke="#0f172a" strokeWidth="2.5" />
              <path d="M -10 6 L 0 -4 L 12 6 M 0 -4 L 6 -10" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}
          {(scene === 'slide' || scene === 'pool-slide') && (
            <g stroke="#334155" strokeWidth="3.5">
              <line x1={x0 - 12} y1={y0} x2={x0 - 12} y2={y1} />
              {[0.2, 0.4, 0.6, 0.8].map(t => (
                <line key={t} x1={x0 - 14} y1={y0 - h * t} x2={x0} y2={y0 - h * t} />
              ))}
            </g>
          )}
        </g>
      );
    }

    default: {
      // Rich industrial / park / tower scenes
      return (
        <g>
          <SkyGroundBackdrop id={id} y0={y0} mode={scene === 'shelf-brace' ? 'room' : 'day'} />
          {/* Left vertical structure matching scene */}
          <rect x={x0 - 7} y={y1} width="14" height={h} fill="#64748b" opacity="0.82" rx="2" />
          {scene === 'water-tower' && (
            <g>
              <rect x={x0 - 30} y={y1 - 24} width="60" height="36" rx="8" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.5" />
              <polygon points={`${x0 - 34},${y1 - 22} ${x0},${y1 - 40} ${x0 + 34},${y1 - 22}`} fill="#0369a1" />
            </g>
          )}
          {(scene === 'flagpole' || scene === 'golf-flag') && (
            <g>
              <polygon points={`${x1},${y1 - 6} ${x1 + 42},${y1 + 6} ${x1},${y1 + 18}`} fill="#dc2626" />
              {scene === 'golf-flag' && <ellipse cx={x0} cy={y0 + 3} rx="22" ry="6" fill="#0f172a" opacity="0.4" />}
            </g>
          )}
          {scene === 'antenna' && (
            <g stroke="#0284c7" strokeWidth="2.5" fill="none">
              <circle cx={x1} cy={y1} r="6" fill="#ef4444" stroke="#7f1d1d" />
              <path d={`M ${x1 - 14} ${y1 - 8} A 16 16 0 0 1 ${x1 + 14} ${y1 - 8}`} />
              <path d={`M ${x1 - 24} ${y1 - 16} A 28 28 0 0 1 ${x1 + 24} ${y1 - 16}`} />
            </g>
          )}
          {scene === 'crane' && (
            <g>
              <rect x={x0 - 20} y={y1 - 10} width="120" height="14" rx="2" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
              <rect x={x0 + 68} y={y1 + 4} width="22" height="22" rx="2" fill="#dc2626" />
            </g>
          )}
          {scene === 'ferris-cable' && (
            <g>
              <circle cx={x0} cy={y1} r="36" fill="none" stroke="#475569" strokeWidth="4" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
                const rad = (deg * Math.PI) / 180;
                const gx = x0 + Math.cos(rad) * 36;
                const gy = y1 + Math.sin(rad) * 36;
                return (
                  <g key={deg}>
                    <line x1={x0} y1={y1} x2={gx} y2={gy} stroke="#94a3b8" strokeWidth="1.5" />
                    <circle cx={gx} cy={gy} r="5.5" fill="#f43f5e" />
                  </g>
                );
              })}
            </g>
          )}
          {scene === 'zipline' && (
            <g>
              <rect x={x2 - 8} y={y0 - 30} width="16" height="30" fill="#78350f" rx="2" />
              <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2 - 4} r="7" fill="#facc15" stroke="#854d0e" strokeWidth="2" />
            </g>
          )}
          {scene === 'cable-car' && (
            <g>
              <rect x={(x1 + x2) / 2 - 18} y={(y1 + y2) / 2 + 4} width="36" height="24" rx="5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
              <rect x={(x1 + x2) / 2 - 13} y={(y1 + y2) / 2 + 9} width="26" height="10" rx="2" fill="#bae6fd" />
            </g>
          )}
          {scene === 'shelf-brace' && (
            <g>
              <rect x={x0 - 24} y={y1 - 14} width="18" height={h + 26} fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
              <rect x={x0 - 12} y={y0} width={w + 32} height="13" fill="#b45309" rx="2" />
            </g>
          )}
          {scene === 'bridge' && (
            <rect x={x0 - 28} y={y0} width={w + 64} height="14" fill="#334155" rx="2" />
          )}
          {scene === 'goalpost' && (
            <g>
              <line x1={x0} y1={y1} x2={x2} y2={y2} stroke="#ffffff" strokeWidth="5" />
              <polygon points={`${x0},${y0} ${x1},${y1} ${x2},${y2}`} fill="#ffffff" opacity="0.35" />
            </g>
          )}
          {scene === 'tower-laser' && (
            <circle cx={x2} cy={y2} r="8" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
          )}
        </g>
      );
    }
  }
};

const TriangleVisualizer: React.FC<TriangleVisualizerProps> = ({
  problem,
  revealAnswer = false,
}) => {
  const { triple, targetSide, unit, labelA, labelB, labelC, scene } = problem;

  // Proportional right triangle inside generous 500x330 canvas
  const maxW = 240;
  const maxH = 166;
  const minW = 128;
  const minH = 104;

  const ratio = triple.b / triple.a;
  let legW = maxW;
  let legH = maxW / ratio;
  if (legH > maxH) {
    legH = maxH;
    legW = maxH * ratio;
  }
  legW = Math.max(minW, Math.min(maxW, legW));
  legH = Math.max(minH, Math.min(maxH, legH));

  const x0 = Math.round((500 - legW) / 2 + 12);
  const y0 = 248;
  const x1 = x0;
  const y1 = Math.round(y0 - legH);
  const x2 = Math.round(x0 + legW);
  const y2 = y0;

  const isAUnknown = targetSide === 'a';
  const isBUnknown = targetSide === 'b';
  const isCUnknown = targetSide === 'c';

  const strokeA = isAUnknown && !revealAnswer ? SIDE_COLORS.unknown.hex : SIDE_COLORS.a.hex;
  const strokeB = isBUnknown && !revealAnswer ? SIDE_COLORS.unknown.hex : SIDE_COLORS.b.hex;
  const strokeC = isCUnknown && !revealAnswer ? SIDE_COLORS.unknown.hex : SIDE_COLORS.c.hex;

  const valA = formatVal(triple.a, unit, isAUnknown, revealAnswer);
  const valB = formatVal(triple.b, unit, isBUnknown, revealAnswer);
  const valC = formatVal(triple.c, unit, isCUnknown, revealAnswer);

  const midCx = (x1 + x2) / 2;
  const midCy = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = dy / len;
  const ny = -dx / len;

  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  const safeAX = clamp(x0 - 66, 62, 130);
  const safeAY = clamp((y0 + y1) / 2, 62, 206);
  const safeBX = clamp((x0 + x2) / 2, 120, 380);
  const safeBY = y0 + 44;
  const safeCX = clamp(midCx + nx * 54, 180, 424);
  const safeCY = clamp(midCy + ny * 34, 46, 178);

  return (
    <div className="relative w-full bg-white border-2 border-slate-200 rounded-2xl overflow-hidden select-none shadow-sm">
      <svg
        viewBox="0 0 500 330"
        className="w-full h-auto block"
        role="img"
        aria-label={`Ilustración de ${problem.title}: cateto a ${valA}, cateto b ${valB}, hipotenusa c ${valC}`}
      >
        <defs>
          <linearGradient id={`sky-${problem.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#f0f9ff" />
          </linearGradient>
          <linearGradient id={`sea-${problem.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
          <linearGradient id={`wall-${problem.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
          <linearGradient id={`screen-${problem.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>

        {/* Full-color illustrated real-world scene */}
        <SceneIllustration id={problem.id} scene={scene} x0={x0} y0={y0} x1={x1} y1={y1} x2={x2} y2={y2} />

        {/* Right angle square (90°) */}
        <path
          d={`M ${x0} ${y0 - 20} L ${x0 + 20} ${y0 - 20} L ${x0 + 20} ${y0}`}
          fill="rgba(255,255,255,0.65)"
          stroke="#0f172a"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx={x0 + 10} cy={y0 - 10} r="2.2" fill="#0f172a" />

        {/* High-contrast white halo underneath triangle sides for crystal-clear projection */}
        <polygon
          points={`${x0},${y0} ${x1},${y1} ${x2},${y2}`}
          fill="none"
          stroke="#ffffff"
          strokeWidth="10"
          strokeLinejoin="round"
          opacity="0.72"
        />

        {/* Side a */}
        <line
          x1={x0}
          y1={y0}
          x2={x1}
          y2={y1}
          stroke={strokeA}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray={isAUnknown && !revealAnswer ? '11 8' : undefined}
        />

        {/* Side b */}
        <line
          x1={x0}
          y1={y0}
          x2={x2}
          y2={y2}
          stroke={strokeB}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray={isBUnknown && !revealAnswer ? '11 8' : undefined}
        />

        {/* Side c */}
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={strokeC}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray={isCUnknown && !revealAnswer ? '11 8' : undefined}
        />

        {/* Bold Vertices */}
        <circle cx={x0} cy={y0} r="5.5" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
        <circle cx={x1} cy={y1} r="5.5" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
        <circle cx={x2} cy={y2} r="5.5" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />

        {/* Label A */}
        <g transform={`translate(${safeAX}, ${safeAY})`}>
          <rect
            x="-58"
            y="-25"
            width="116"
            height="48"
            rx="10"
            fill={isAUnknown && !revealAnswer ? '#fef3c7' : '#ffffff'}
            stroke={strokeA}
            strokeWidth={isAUnknown && !revealAnswer ? '3' : '2.2'}
          />
          <text
            x="0"
            y="-3"
            textAnchor="middle"
            fill={strokeA}
            style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '15.5px', fontWeight: 800 }}
          >
            a = {valA}
          </text>
          <text
            x="0"
            y="15"
            textAnchor="middle"
            fill="#334155"
            style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '11px', fontWeight: 700 }}
          >
            {labelA}
          </text>
        </g>

        {/* Label B */}
        <g transform={`translate(${safeBX}, ${safeBY})`}>
          <rect
            x="-60"
            y="-23"
            width="120"
            height="48"
            rx="10"
            fill={isBUnknown && !revealAnswer ? '#fef3c7' : '#ffffff'}
            stroke={strokeB}
            strokeWidth={isBUnknown && !revealAnswer ? '3' : '2.2'}
          />
          <text
            x="0"
            y="-1"
            textAnchor="middle"
            fill={strokeB}
            style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '15.5px', fontWeight: 800 }}
          >
            b = {valB}
          </text>
          <text
            x="0"
            y="17"
            textAnchor="middle"
            fill="#334155"
            style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '11px', fontWeight: 700 }}
          >
            {labelB}
          </text>
        </g>

        {/* Label C */}
        <g transform={`translate(${safeCX}, ${safeCY})`}>
          <rect
            x="-62"
            y="-25"
            width="124"
            height="48"
            rx="10"
            fill={isCUnknown && !revealAnswer ? '#fef3c7' : '#ffffff'}
            stroke={strokeC}
            strokeWidth={isCUnknown && !revealAnswer ? '3' : '2.2'}
          />
          <text
            x="0"
            y="-3"
            textAnchor="middle"
            fill={strokeC}
            style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '15.5px', fontWeight: 800 }}
          >
            c = {valC}
          </text>
          <text
            x="0"
            y="15"
            textAnchor="middle"
            fill="#334155"
            style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '11px', fontWeight: 700 }}
          >
            {labelC}
          </text>
        </g>

        {/* 90° indicator */}
        <text
          x={x0 + 26}
          y={y0 - 6}
          fill="#0f172a"
          stroke="#ffffff"
          strokeWidth="3"
          paintOrder="stroke"
          style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '11px', fontWeight: 800 }}
        >
          90°
        </text>
      </svg>
    </div>
  );
};

export default TriangleVisualizer;
