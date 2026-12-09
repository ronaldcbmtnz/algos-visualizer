import InfoList from './InfoList';

/** Props de `Counters`. */
export interface CountersProps {
  /** Contadores de operaciones acumulados hasta el paso actual. */
  counters: Readonly<Record<string, number>> | undefined;
}

/** Contadores de operaciones acumulados hasta el paso actual (REQ-2.5). */
export default function Counters({ counters }: CountersProps) {
  return <InfoList title="Contadores" values={counters} empty="Todavía ninguno." />;
}
