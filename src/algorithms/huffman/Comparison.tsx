import Compare, { type CompareSide } from '@/components/content/Compare';
import { generateSteps, type CodeTreeState, type HuffmanInput } from './algorithm';
import { huffmanInput } from './input';
import { generateNaiveSteps } from './naive';
import Visualizer from './Visualizer';

const HUFFMAN: CompareSide<HuffmanInput, CodeTreeState> = {
  label: 'Huffman: de abajo arriba',
  generate: generateSteps,
  Visualizer,
};
const SHANNON_FANO: CompareSide<HuffmanInput, CodeTreeState> = {
  label: 'Shannon-Fano: de arriba abajo',
  generate: generateNaiveSteps,
  Visualizer,
};

/**
 * Isla de la comparación: Huffman frente a Shannon-Fano con el mismo texto. Los dos son voraces y
 * dan códigos de prefijo, pero solo Huffman garantiza el mínimo de bits: con «ferrocarril»,
 * 31 frente a 32.
 */
export default function Comparison() {
  return (
    <Compare
      label="Códigos de prefijo: Huffman frente a Shannon-Fano"
      input={huffmanInput}
      left={HUFFMAN}
      right={SHANNON_FANO}
    />
  );
}
