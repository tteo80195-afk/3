/** Teksto tvarkymas: rašybos smulkmenos ir užpildantys žodžiai. Minties nekeičiame. */

const L = '(?<![\\p{L}\\p{N}])'; const R = '(?![\\p{L}\\p{N}])';
const zodis = (t: string) => new RegExp(`${L}(?:${t})${R}`, 'giu');

export function tvarkyk(t: string): string {
  let s = t.replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
  if (!s) return '';
  // Kalbos užpildai, be kurių sakinys lieka toks pat.
  s = s.replace(new RegExp(`${L}(?:nu|na|žodžiu|trumpai tariant|kaip sakant)${R},?\\s*`, 'giu'), '');
  // „Tipo“ – užpildas tik sakinio pradžioje ar tarp kablelių; „C tipo laikiklis“ turi likti.
  s = s.replace(/(^|[.!?]\s+|\n)tipo,?\s+/giu, '$1').replace(/,\s*tipo,\s*/giu, ', ');
  s = s.replace(zodis('nusipirkti|nupirkti'), 'įsigyti').replace(zodis('nusipirksiu|nupirksiu'), 'įsigysiu').replace(zodis('nusipirksime|nupirksime|nupirksim'), 'įsigysime');
  s = s.replace(/(\d)\s*(?:eurų|eurus|eurai|euro|euras|eur|EUR)(?![\p{L}])/gu, '$1 €').replace(/(\d)\s*(?:procentų|procentus|procentai|procentais|proc\.?)(?![\p{L}])/gu, '$1 %');
  s = s.replace(/(?<![\d.,\u00a0])(\d{4,})(?=\s*€)/g, (n) => Number(n).toLocaleString('lt-LT').replace(/\s/g, '\u00a0')).replace(/(\d) (\d{3}) ?€/g, '$1\u00a0$2\u00a0€').replace(/(\d) ?€/g, '$1\u00a0€').replace(/(\d) ?%/g, '$1\u00a0%');
  s = s.replace(/"([^"\n]+)"/g, '„$1“').replace(/(\S) - (?=\S)/g, '$1 – ');
  s = s.replace(/ +([,.;:!?])/g, '$1').replace(/([,;!?])(?=\p{L})/gu, '$1 ').replace(/\.(?=\p{Lu}\p{Ll})/gu, '. ').replace(/([.,!?])\1+(?!\.)/g, '$1').replace(/ {2,}/g, ' ');
  return s.split('\n').map((e) => e.trim()).filter(Boolean).map((e) => {
    const x = e.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (visas, pries: string, r: string, vieta: number) => (/(?:^|[\s(])(?:t|y|pvz|r|m|d|val|vnt|mėn|kt|proc|tūkst|mln|str|psl|nr|g|dr)\.\s+$/iu.test(e.slice(0, vieta + pries.length)) ? visas : pries + r.toUpperCase()));
    return /[.!?:…]$/.test(x) ? x : `${x.replace(/[,;–-]+$/, '')}.`;
  }).join('\n');
}

const TUSTI = ['geriau', 'kokybiškiau', 'kokybiškas', 'kokybiška', 'modernus', 'moderni', 'modernią', 'inovatyvus', 'inovatyvi', 'inovatyvų', 'įvairūs', 'įvairių', 'įvairias', 'ir panašiai', 'ir t\\. ?t\\.', 'ir pan\\.', 'didelė paklausa', 'labai reikalinga', 'labai reikia', 'konkurencingas', 'konkurencingi', 'optimizuoti', 'efektyviau'];
/** Žodžiai, kurie vertintojui nieko nepasako be skaičiaus. */
export function tustiZodziai(t: string): string[] {
  return TUSTI.flatMap((z) => t.match(zodis(z)) ?? []).map((x) => x.toLowerCase()).filter((x, i, a) => a.indexOf(x) === i);
}
export const turiSkaiciu = (t: string) => /\d/.test(t);
