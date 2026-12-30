import { Side } from '../types';

export const getStepHint = (step: number, target: Side, labelA: string, labelB: string, labelC: string): string => {
  if (step === 0) {
    if (target === 'c') {
      return `Coloca los catetos (${labelA} y ${labelB}) en a y b, y la incógnita x en la hipotenusa c.`;
    }
    if (target === 'a') {
      return `Como falta el cateto a (${labelA}), coloca x en a, el valor de ${labelB} en b y la hipotenusa (${labelC}) en c.`;
    }
    return `Como falta el cateto b (${labelB}), coloca ${labelA} en a, x en b y la hipotenusa (${labelC}) en c.`;
  }
  if (step === 1) {
    return 'Eleva cada número conocido al cuadrado multiplicándolo por sí mismo (por ejemplo, 6² = 6 × 6 = 36).';
  }
  if (step === 2) {
    if (target === 'c') {
      return 'La incógnita x² ya está despejada en un lado. Suma los dos cuadrados conocidos.';
    }
    return 'Usa la propiedad uniforme: resta el cuadrado conocido en ambos lados de la ecuación para dejar sola a x².';
  }
  if (step === 3) {
    return 'Realiza la resta indicada para obtener el valor exacto de x².';
  }
  return 'Calcula la raíz cuadrada del número obtenido para encontrar la longitud real del lado buscado.';
};

export const getAIHint = async (
  _scenario: string,
  step: number,
  target: Side,
  labels?: { a: string; b: string; c: string }
): Promise<string> => {
  return getStepHint(
    step,
    target,
    labels?.a ?? 'cateto a',
    labels?.b ?? 'cateto b',
    labels?.c ?? 'hipotenusa c'
  );
};
