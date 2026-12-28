import { useState } from 'preact/hooks';
import type { Dokumentas0 } from '../variklis/dokumentas';
import { atsisiusti, failoVardas } from './bendri';

/** Mygtukai „.docx“ ir „PDF“. Klaida parodoma, o ne nutylima. */
export function Atsisiuntimas({ d }: { d: () => Dokumentas0 }) {
  const [vyksta, setVyksta] = useState<'docx' | 'pdf' | null>(null);
  const [zinute, setZinute] = useState('');
  const daryk = async (kas: 'docx' | 'pdf') => {
    setVyksta(kas); setZinute('');
    try {
      const x = d(); const m = await import('../variklis/eksportas');
      atsisiusti(kas === 'docx' ? await m.iDocx(x) : await m.iPdf(x), `${failoVardas(x.pavadinimas)}.${kas}`);
      setZinute('Failas atsisiųstas.');
    } catch (e) { setZinute(`Failo sukurti nepavyko (${e instanceof Error ? e.message : 'nežinoma klaida'}). Pabandykite dar kartą arba nukopijuokite tekstą.`); }
    setVyksta(null);
  };
  return (
    <>
      <p class="mygtukai">
        <button type="button" class="mygtukas" disabled={!!vyksta} onClick={() => daryk('docx')}>{vyksta === 'docx' ? 'Rengiama…' : 'Atsisiųsti Word (.docx)'}</button>
        <button type="button" class="mygtukas antras" disabled={!!vyksta} onClick={() => daryk('pdf')}>{vyksta === 'pdf' ? 'Rengiama…' : 'Atsisiųsti PDF'}</button>
      </p>
      <p role="status">{zinute}</p>
    </>
  );
}
