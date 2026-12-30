export type Side = 'a' | 'b' | 'c';

export type Unit = 'm' | 'cm' | 'km' | 'pulg' | 'pies';

export type SceneKind =
  | 'ladder'
  | 'fire-ladder'
  | 'tree-shadow'
  | 'lamp-shadow'
  | 'flagpole'
  | 'ramp'
  | 'skate-ramp'
  | 'kite'
  | 'antenna'
  | 'tv-screen'
  | 'monitor'
  | 'tablet'
  | 'soccer-field'
  | 'park-path'
  | 'sailboat'
  | 'lighthouse'
  | 'roof'
  | 'zipline'
  | 'drone'
  | 'bridge'
  | 'crane'
  | 'slide'
  | 'pool-slide'
  | 'solar-panel'
  | 'cable-car'
  | 'airplane'
  | 'tent'
  | 'billiard'
  | 'goalpost'
  | 'cyclist-hill'
  | 'gate-brace'
  | 'shelf-brace'
  | 'box-diagonal'
  | 'tower-laser'
  | 'golf-flag'
  | 'basketball'
  | 'window-rope'
  | 'water-tower'
  | 'ferris-cable'
  | 'sign-shadow';

export interface PythagoreanTriple {
  a: number;
  b: number;
  c: number;
}

export interface Problem {
  id: string;
  number: number;
  mode: 'practice' | 'quiz';
  title: string;
  scenario: string;
  triple: PythagoreanTriple;
  targetSide: Side;
  unit: Unit;
  labelA: string;
  labelB: string;
  labelC: string;
  scene: SceneKind;
}

export interface QuizQuestion extends Problem {
  options: number[];
  correctAnswer: number;
}
