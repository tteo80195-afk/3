/** Datos Vilniaus laiku, nepriklausomai nuo įrenginio laiko juostos. */

const dalys = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Vilnius', hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
});

function vilniuje(d: Date): Record<string, number> {
  return Object.fromEntries(dalys.formatToParts(d).filter((p) => p.type !== 'literal').map((p) => [p.type, Number(p.value)]));
}

export const DATOS_FORMA = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;

/** Ar tekstas yra tikra data (2027-02-30 – ne). */
export function arData(t: string): boolean {
  if (!DATOS_FORMA.test(t)) return false;
  const d = new Date(`${t.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== t.slice(0, 10)) return false;
  if (t.length === 10) return true;
  return Number(t.slice(11, 13)) < 24 && Number(t.slice(14, 16)) < 60;
}

/** „2027-02-01“ arba „2027-02-01T17:00“ Vilniaus laiku → tikslus momentas. */
export function momentas(t: string, beLaiko: 'pradzia' | 'pabaiga' = 'pabaiga'): Date {
  const [data, laikas] = t.split('T') as [string, string?];
  const [m, men, d] = data.split('-').map(Number) as [number, number, number];
  const [h, min, s] = laikas ? [...laikas.split(':').map(Number), 0] as [number, number, number]
    : beLaiko === 'pabaiga' ? [23, 59, 59] : [0, 0, 0];
  const norimas = Date.UTC(m, men - 1, d, h, min, s);
  let spejimas = norimas;
  // Du žingsniai užtenka net per laiko persukimą.
  for (let i = 0; i < 2; i++) {
    const v = vilniuje(new Date(spejimas));
    const gauta = Date.UTC(v.year!, v.month! - 1, v.day!, v.hour!, v.minute!, v.second!);
    spejimas += norimas - gauta;
  }
  return new Date(spejimas);
}

/** Šiandienos (ar kito momento) kalendorinė data Vilniuje, YYYY-MM-DD. */
export function vilniausData(d: Date): string {
  const v = vilniuje(d);
  return `${v.year}-${String(v.month).padStart(2, '0')}-${String(v.day).padStart(2, '0')}`;
}

export function pridetiDienu(data: string, n: number): string {
  const d = new Date(`${data.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Po n mėnesių ta pati diena; jei tokios nėra (sausio 31 + 1 mėn.), paskutinė mėnesio diena. */
export function pridetiMenesiu(data: string, n: number): string {
  const [m, men, d] = data.split('-').map(Number) as [number, number, number];
  const paskutine = new Date(Date.UTC(m, men - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(m, men - 1 + n, Math.min(d, paskutine))).toISOString().slice(0, 10);
}

export const MENESIAI_KILM = ['sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio', 'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio'];
export const MENESIAI = ['sausis', 'vasaris', 'kovas', 'balandis', 'gegužė', 'birželis', 'liepa', 'rugpjūtis', 'rugsėjis', 'spalis', 'lapkritis', 'gruodis'];

/** „2027 m. gegužę“ – kada. */
export const MENESIAI_KADA = ['sausį', 'vasarį', 'kovą', 'balandį', 'gegužę', 'birželį', 'liepą', 'rugpjūtį', 'rugsėjį', 'spalį', 'lapkritį', 'gruodį'];
export function dataZodziais(t: string, suMetais = true): string {
  const [m, men, d] = t.slice(0, 10).split('-').map(Number) as [number, number, number];
  const laikas = t.length > 10 ? `, ${t.slice(11)} val.` : '';
  return `${suMetais ? `${m}\u00a0m. ` : ''}${MENESIAI_KILM[men - 1]} ${d}\u00a0d.${laikas}`;
}

/** Lietuviška daugiskaita: 1 diena, 2 dienos, 10 dienų. */
export function kiek(n: number, viena: string, kelios: string, daug: string): string {
  const a = Math.abs(n) % 100;
  const v = a % 10;
  const z = v === 0 || (a > 10 && a < 20) ? daug : v === 1 ? viena : kelios;
  return `${n} ${z}`;
}
export const dienu = (n: number) => kiek(n, 'diena', 'dienos', 'dienų');
export const valandu = (n: number) => kiek(n, 'valanda', 'valandos', 'valandų');
/** Kiek laiko laukti: „4 mėnesius“, „12 mėnesių“. */
export const menesius = (n: number) => kiek(n, 'mėnesį', 'mėnesius', 'mėnesių');
export const menesiu = (n: number) => kiek(n, 'mėnuo', 'mėnesiai', 'mėnesių');
