import type { VarValue } from '@/core/steps';
import InfoList from './InfoList';

/** Props de `VariablesPanel`. */
export interface VariablesPanelProps {
  /** Variables del paso actual. */
  vars: Readonly<Record<string, VarValue>> | undefined;
}

/** Valores de las variables relevantes en el paso actual (REQ-2.5). */
export default function VariablesPanel({ vars }: VariablesPanelProps) {
  return <InfoList title="Variables" values={vars} empty="Ninguna en este paso." />;
}
