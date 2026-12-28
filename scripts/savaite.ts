/**
 * Savininko savaitė be programavimo (ATNAUJINIMAS.md):
 *   npm run savaite            – patikrina visas nuorodas ir sukuria savaite.html: ką peržiūrėti akimis
 *   npm run savaite -- baigta  – paima iš puslapio išsaugotą savininko-pataisos.csv, patikrina, įrašo ir surenka programą
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import type { Priemone } from '../src/tipai';
import { dataZodziais, vilniausData } from '../src/variklis/datos';
import { eurai } from '../src/variklis/formatai';
import { csv } from '../src/variklis/klientai';
import type { Patikra } from '../src/variklis/patikra';
import { savaitesEile, skaitykCsv, skaitykSavininko, STULPELIAI } from '../src/variklis/savininkas';

// DIENA=2027-01-11 – tik bandymui: pažiūrėti, kaip atrodys kita savaitė.
const siandien = process.env.DIENA ?? vilniausData(new Date()); const NAMU = 'data/savininko-pataisos.csv'; const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const leisk = (a: string[], env: Record<string, string> = {}) => { const r = spawnSync(npm, ['run', '-s', ...a], { encoding: 'utf8', env: { ...process.env, ...env }, maxBuffer: 64e6, shell: process.platform === 'win32' }); return { ok: r.status === 0, t: `${r.stdout ?? ''}${r.stderr ?? ''}` }; };
const stabdyk = (t: string): never => { console.error(`\n✗ ${t}`); process.exit(1); };
const priemones = () => JSON.parse(readFileSync('data/priemones.json', 'utf8')) as Priemone[];

if (process.argv[2] === 'baigta') {
  const aplankai = [homedir(), ...['Downloads', 'Atsisiuntimai', 'Desktop', 'Darbalaukis'].map((x) => join(homedir(), x)), '.'];
  const rasti = process.argv[3] ? [resolve(process.argv[3])] : aplankai.filter(existsSync).flatMap((a) => readdirSync(a).filter((f) => /^savininko-pataisos.*\.csv$/.test(f)).map((f) => join(a, f))).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  const naujas = rasti[0]; if (!naujas || !existsSync(naujas)) stabdyk('Neradau failo savininko-pataisos.csv. Atverkite savaite.html, paspauskite „Išsaugoti“ ir bandykite dar kartą.\n  Jei failas kitur, nurodykite kelią: npm run savaite -- baigta "C:\\kelias\\savininko-pataisos.csv"');
  const sk = skaitykSavininko(skaitykCsv(readFileSync(naujas!, 'utf8')), siandien); if (sk.klaidos.length) stabdyk(`${naujas}:\n${sk.klaidos.map((k) => `  ${k}`).join('\n')}\nPataisykite ir kartokite. Programa nepakeista.`);
  if (!sk.eilutes.length) stabdyk(`Faile ${naujas} nėra nė vieno įrašo. Programa nepakeista.`);
  const sena = existsSync(NAMU) ? readFileSync(NAMU, 'utf8') : null; const m = new Map<string, string[]>();
  for (const x of [...(sena ? skaitykSavininko(skaitykCsv(sena), siandien).eilutes : []), ...sk.eilutes]) m.set(`${x.id}|${x.kas}`, STULPELIAI.map((k) => x[k]));
  writeFileSync(NAMU, csv([[...STULPELIAI], ...m.values()]));
  const senos = readFileSync('data/priemones.json', 'utf8'); const atsatyk = () => { writeFileSync('data/priemones.json', senos); if (sena !== null) writeFileSync(NAMU, sena); else writeFileSync(NAMU, csv([[...STULPELIAI]])); };
  const d = leisk(['duomenys']); if (!d.ok) { atsatyk(); stabdyk(`${d.t.trim().split('\n').slice(-8).join('\n')}\nPrograma nepakeista.`); }
  for (const e of d.t.split('\n')) if (e.startsWith('~ savininko')) console.log(e.replace('~ savininko patikra: ', '✓ '));
  for (const env of [{}, { VIENAS: '1' }] as Record<string, string>[]) { const s = leisk(['build'], env); if (!s.ok) { atsatyk(); stabdyk(`Programos surinkti nepavyko, duomenys grąžinti į buvusius. Parodykite programuotojui:\n${s.t.slice(-1500)}`); } }
  console.log(`\nBaigta. Peržiūrėta įrašų: ${new Set(sk.eilutes.map((x) => x.id)).size}. Nauja programa:\n  dist – svetainei\n  dist-vienas/index.html – vienas failas, atidaromas be interneto\nPažiūrėkite, ar pakeitimai matomi. Tada įkelkite kaip visada.`);
  process.exit(0);
}

console.log('Tikrinu visas nuorodas. Užtrunka apie 3 minutes, galite atsitraukti.');
const n = process.argv[2] === 'be-patikros' ? { t: '' } : leisk(['nuorodos']); if (n.t && !/Įrašyta į data\/patikra\.json/.test(n.t)) stabdyk(`Patikra nepavyko. Ar yra internetas?\n${n.t.slice(-600)}`);
const x = JSON.parse(readFileSync('data/patikra.json', 'utf8')) as Patikra; const visos = priemones(); const eile = savaitesEile(visos, (id) => x.priemones[id]?.b, siandien);
const h = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); const D = (t: string | null) => (t ? dataZodziais(t) : 'nežinoma');
const sutampa = Object.values(x.priemones).filter((y) => y.b === 'sutampa').length;
const eil = ({ p, kodel }: (typeof eile)[number], i: number) => {
  const c = (l: string) => p.irodymai?.find((y) => y.laukas === l); const url = c('terminas')?.url ?? c('suma')?.url ?? p.saltiniai.find((s) => s.oficialus)?.url ?? p.saltiniai[0]?.url ?? '';
  const r = (v: string, t: string) => `<label class="r"><input type="radio" name="${h(p.id)}" value="${v}"> ${t}</label>`;
  return `<li data-id="${h(p.id)}" data-url="${h(url)}"><h2>${i + 1}. ${h(p.pavadinimas)}</h2><p class="kas">${h(p.skelbia)}</p><p class="kodel">${h(kodel)}</p>
<p><a href="${h(url)}" target="_blank" rel="noreferrer noopener">Atverti šaltinį</a></p>
<table><tr><th>Pradžia</th><td>${h(D(p.terminas.nuo))}</td></tr><tr><th>Pabaiga</th><td>${h(D(p.terminas.iki))}</td></tr><tr><th>Didžiausia suma</th><td>${p.suma.max === null ? 'nenurodyta' : h(eurai(p.suma.max))}</td></tr></table>
${p.irodymai?.length ? `<p class="ieskok">Šaltinyje ieškokite: ${p.irodymai.map((y) => `<q>${h(y.citata)}</q>`).join(' ir ')}</p>` : ''}
<fieldset><legend>Ką matote šaltinyje?</legend>${r('galioja', 'Viskas taip pat')}${r('keitesi', 'Pasikeitė data ar suma')}${r('uzdaryta', 'Kvietimas uždarytas')}${r('', 'Neatsivėrė, paliksiu kitai savaitei')}
<div class="nauja" hidden><p>Pildykite tik tai, kas pasikeitė.</p><label>Nauja pradžia <input type="date" data-k="nuo"></label><label>Nauja pabaiga <input type="date" data-k="iki"></label><label>Nauja didžiausia suma, € <input inputmode="decimal" data-k="suma"></label><label>Nukopijuokite sakinį, kuriame tai parašyta <textarea rows="2" data-k="sakinys"></textarea></label></div></fieldset></li>`;
};
writeFileSync('savaite.html', `<!doctype html><html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Savaitės patikra ${siandien}</title><style>
body{font:17px/1.5 system-ui,sans-serif;max-width:44rem;margin:0 auto;padding:1rem;color:#1c2b22;background:#fff}h1{font-size:1.6rem}h2{font-size:1.15rem;margin:0}ol{list-style:none;padding:0}li{border-top:2px solid #1c2b22;padding:1rem 0}p{margin:.4rem 0}.kas{color:#4a5a50}.kodel{font-weight:600}th{text-align:left;padding-right:1rem;font-weight:400;color:#4a5a50}q{background:#fff3c4}
a{color:#0b5a3a;display:inline-block;padding:.6rem 0;font-weight:600}fieldset{border:0;padding:0;margin:.6rem 0 0}legend{font-weight:600}.r,.nauja label{display:block;padding:.55rem 0}input[type=radio]{width:1.2rem;height:1.2rem;vertical-align:-.15rem}.nauja input,textarea{display:block;font:inherit;width:100%;max-width:26rem;padding:.55rem;box-sizing:border-box;border:1px solid #4a5a50}
button{font:inherit;font-weight:700;padding:.8rem 1.2rem;background:#0b5a3a;color:#fff;border:0;cursor:pointer}.apacia{position:sticky;bottom:0;background:#fff;border-top:2px solid #1c2b22;padding:.8rem 0}code{background:#eef2ee;padding:.1rem .3rem}[role=alert]{color:#a02412;font-weight:600}</style></head><body>
<h1>Savaitės patikra, ${h(dataZodziais(siandien))}</h1><p>Kompiuteris peržiūrėjo ${Object.keys(x.priemones).length} įrašus: ${sutampa} šaltinyje sutampa. Akimis reikia peržiūrėti ${eile.length}. ${eile.length ? 'Svarbiausi viršuje, maždaug po pusantros minutės kiekvienam. Kiti ateis kitą savaitę.' : 'Šią savaitę nieko daryti nereikia.'}</p>
<ol>${eile.map(eil).join('\n')}</ol><div class="apacia"><p id="kiek" role="status"></p><p role="alert" id="kl"></p><button type="button" id="ok">Išsaugoti</button><p id="toliau" hidden>Failas <code>savininko-pataisos.csv</code> atsidūrė atsisiuntimuose. Juodame lange parašykite <code>npm run savaite -- baigta</code></p></div>
<script>
const D='${siandien}',R='savaite-'+D,li=[...document.querySelectorAll('li')],q=(e,k)=>e.querySelector('[data-k='+k+']');
const buk=()=>{let n=0;const s={};for(const e of li){const r=e.querySelector('input[type=radio]:checked');if(r)n++;e.querySelector('.nauja').hidden=r?.value!=='keitesi';s[e.dataset.id]={r:r?.value,l:['nuo','iki','suma','sakinys'].map(k=>q(e,k).value)}}document.getElementById('kiek').textContent='Atsakyta '+n+' iš '+li.length;try{localStorage.setItem(R,JSON.stringify(s))}catch{}};
try{const s=JSON.parse(localStorage.getItem(R)||'{}');for(const e of li){const x=s[e.dataset.id];if(!x)continue;for(const r of e.querySelectorAll('input[type=radio]'))r.checked=r.value===x.r;['nuo','iki','suma','sakinys'].forEach((k,i)=>q(e,k).value=x.l[i])}}catch{}
document.addEventListener('input',buk);document.addEventListener('change',buk);buk();
document.getElementById('ok').onclick=()=>{const kl=document.getElementById('kl');kl.textContent='';const eil=[${JSON.stringify([...STULPELIAI])}];for(const e of li){const r=e.querySelector('input[type=radio]:checked')?.value;if(!r)continue;const id=e.dataset.id,u=e.dataset.url;if(r!=='keitesi'){eil.push([id,r,'','',u,D]);continue}
const sak=q(e,'sakinys').value.trim(),k=['nuo','iki','suma'].filter(x=>q(e,x).value.trim());if(!k.length||!sak){kl.textContent=e.querySelector('h2').textContent+': '+(k.length?'nukopijuokite sakinį iš šaltinio.':'įrašykite naują datą arba sumą.');e.scrollIntoView();return}for(const x of k)eil.push([id,x,q(e,x).value.trim(),sak,u,D])}
if(eil.length<2){kl.textContent='Dar nepažymėjote nė vieno įrašo.';return}const l=t=>{t=String(t).replace(/\\s+/g,' ');return /[";]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\\ufeff'+eil.map(x=>x.map(l).join(';')).join('\\r\\n')+'\\r\\n'],{type:'text/csv'}));a.download='savininko-pataisos.csv';a.click();document.getElementById('toliau').hidden=false};
</script></body></html>`);
console.log(`\nSutampa: ${sutampa}. Peržiūrėti akimis: ${eile.length}.\nAtverkite failą savaite.html (dukart spustelėkite): ${resolve('savaite.html')}`);
for (const { p, kodel } of eile) console.log(`  • ${p.pavadinimas}: ${kodel}`);
