/** Bendras dokumento pavidalas: iš jo piešiama peržiūra, .docx ir PDF. */
export type Blokas =
  | { t: 'h'; tekstas: string }
  | { t: 'p'; tekstas: string }
  /** Vieta, kurią žmogus dar turi užpildyti. */
  | { t: 'truksta'; tekstas: string }
  | { t: 'sarasas'; eilutes: string[] }
  | { t: 'lentele'; antraste: string[]; eilutes: string[][]; suma?: string[]; /** Stulpeliai, lygiuojami dešinėje. */ desineje: number[]; plociai?: number[] };
export interface Dokumentas0 { pavadinimas: string; paantraste: string[]; blokai: Blokas[]; porasta?: string }

export function tekstu(b: Blokas[]): string {
  return b.map((x) => (x.t === 'sarasas' ? x.eilutes.map((e) => `– ${e}`).join('\n') : x.t === 'lentele' ? [x.antraste, ...x.eilutes, ...(x.suma ? [x.suma] : [])].map((e) => e.join('\t')).join('\n') : x.t === 'truksta' ? `[PAPILDYTI: ${x.tekstas}]` : x.tekstas)).join('\n\n');
}
