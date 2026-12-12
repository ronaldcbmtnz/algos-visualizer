/** Medidas del experimento de Miller-Rabin, sin React para poder probarlas. */
import { randomInt, type Random } from '@/lib/random';
import { isPrimeByTrial, millerRabin } from './algorithm';
import { countDivisions } from './naive';

export interface Measurement {
  n: number;
  method: 'miller-rabin' | 'trial';
}

/** Primo al azar de exactamente `bits` bits: el peor caso de los dos métodos. */
export function randomPrime(bits: number, random: Random): number {
  for (;;) {
    const n = randomInt(random, 2 ** (bits - 2), 2 ** (bits - 1) - 1) * 2 + 1;
    if (isPrimeByTrial(n)) return n;
  }
}

/** Operaciones de cada método: multiplicaciones modulares de una base, o divisiones. */
export function measure({ n, method }: Measurement): number {
  return method === 'trial' ? countDivisions(n) : millerRabin({ n, bases: [2] }).multiplications;
}
