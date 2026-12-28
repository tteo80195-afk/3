import type { Dokumentas0 } from './dokumentas';

/** Bibliotekos įkeliamos tik paspaudus atsisiųsti: jos didelės ir iki tol nereikalingos. */
export async function iDocx(d: Dokumentas0): Promise<Blob> {
  const { AlignmentType, BorderStyle, Document, Footer, HeadingLevel, Packer, PageNumber, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType } = await import('docx');
  const PLOTIS = 9638; // A4 su 2 cm paraštėmis, dvidešimtosiomis punkto dalimis
  const krastas = { style: BorderStyle.SINGLE, size: 4, color: 'A9B1CB' };
  const vaikai: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(d.pavadinimas)] }),
    ...d.paantraste.map((t) => new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: t, color: '545B7A' })] })),
  ];
  for (const b of d.blokai) {
    if (b.t === 'h') vaikai.push(new Paragraph({ heading: HeadingLevel.HEADING_1, keepNext: true, children: [new TextRun(b.tekstas)] }));
    else if (b.t === 'p') vaikai.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun(b.tekstas)] }));
    else if (b.t === 'truksta') vaikai.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: `[Papildyti: ${b.tekstas}]`, highlight: 'yellow' })] }));
    else if (b.t === 'sarasas') for (const e of b.eilutes) vaikai.push(new Paragraph({ bullet: { level: 0 }, children: [new TextRun(e)] }));
    else {
      const pl = (b.plociai ?? b.antraste.map(() => 100 / b.antraste.length)).map((x) => Math.round(x * PLOTIS / 100));
      const eilute = (e: string[], stora: boolean, antraste = false) => new TableRow({
        tableHeader: antraste, cantSplit: true,
        children: e.map((t, i) => new TableCell({
          width: { size: pl[i]!, type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 90, right: 90 },
          borders: { top: krastas, bottom: krastas, left: krastas, right: krastas },
          ...(antraste ? { shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'E4E8FA' } } : {}),
          children: [new Paragraph({ alignment: b.desineje.includes(i) ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({ text: t, bold: stora, size: 20 })] })],
        })),
      });
      vaikai.push(new Table({ width: { size: PLOTIS, type: WidthType.DXA }, columnWidths: pl, rows: [eilute(b.antraste, true, true), ...b.eilutes.map((e) => eilute(e, false)), ...(b.suma ? [eilute(b.suma, true)] : [])] }));
      vaikai.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
    }
  }
  const dok = new Document({
    title: d.pavadinimas, creator: 'Paramų radaras', description: 'Juodraštis',
    styles: {
      default: {
        document: { run: { font: 'Calibri', size: 22, language: { value: 'lt-LT' } } },
        title: { run: { font: 'Calibri', size: 40, bold: true }, paragraph: { spacing: { after: 120 } } },
        heading1: { run: { font: 'Calibri', size: 27, bold: true, color: '2436A8' }, paragraph: { spacing: { before: 280, after: 100 } } },
      },
    },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 } } },
      footers: { default: new Footer({ children: [new Paragraph({ children: [new TextRun({ text: `${d.porasta ? `${d.porasta}  ` : ''}`, size: 16, color: '545B7A' }), new TextRun({ children: [PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES], size: 16, color: '545B7A' })] })] }) },
      children: vaikai,
    }],
  });
  return Packer.toBlob(dok);
}

export async function iPdf(d: Dokumentas0): Promise<Blob> {
  const [{ default: pdfMake }, { default: sriftai }] = await Promise.all([import('pdfmake/build/pdfmake'), import('pdfmake/build/vfs_fonts')]);
  const pm = pdfMake as unknown as { addVirtualFileSystem(v: unknown): void; createPdf(d: unknown): { getBlob(): Promise<Blob> } };
  pm.addVirtualFileSystem(sriftai);
  const turinys: unknown[] = [{ text: d.pavadinimas, style: 'pav' }, ...d.paantraste.map((t) => ({ text: t, color: '#545b7a' }))];
  for (const b of d.blokai) {
    if (b.t === 'h') turinys.push({ text: b.tekstas, style: 'h', headlineLevel: 1 });
    else if (b.t === 'p') turinys.push({ text: b.tekstas, margin: [0, 0, 0, 6] });
    else if (b.t === 'truksta') turinys.push({ text: [{ text: `[Papildyti: ${b.tekstas}]`, background: '#ffe05c' }], margin: [0, 0, 0, 6] });
    else if (b.t === 'sarasas') turinys.push({ ul: b.eilutes, margin: [0, 0, 0, 6] });
    else {
      const lyg = (e: string[], bold = false) => e.map((t, i) => ({ text: t, bold, alignment: b.desineje.includes(i) ? 'right' : 'left' }));
      const n = b.antraste.length; const tarpai = n * 10 + (n + 1);
      turinys.push({
        table: { headerRows: 1, dontBreakRows: true, widths: (b.plociai ?? b.antraste.map(() => 100 / n)).map((x) => (x * (481 - tarpai)) / 100), body: [lyg(b.antraste, true), ...b.eilutes.map((e) => lyg(e)), ...(b.suma ? [lyg(b.suma, true)] : [])] },
        layout: { hLineColor: () => '#a9b1cb', vLineColor: () => '#a9b1cb', hLineWidth: () => 0.6, vLineWidth: () => 0.6, fillColor: (i: number) => (i === 0 ? '#e4e8fa' : null), paddingLeft: () => 5, paddingRight: () => 5, paddingTop: () => 3, paddingBottom: () => 3 },
        fontSize: 9.5, margin: [0, 2, 0, 8],
      });
    }
  }
  return pm.createPdf({
    pageSize: 'A4', pageMargins: [57, 52, 57, 56], info: { title: d.pavadinimas, creator: 'Paramų radaras' }, language: 'lt',
    defaultStyle: { font: 'Roboto', fontSize: 10.5, lineHeight: 1.2 },
    styles: { pav: { fontSize: 20, bold: true, margin: [0, 0, 0, 4] }, h: { fontSize: 13.5, bold: true, color: '#2436a8', margin: [0, 12, 0, 4] } },
    pageBreakBefore: (m: { headlineLevel?: number }, x: { getFollowingNodesOnPage(): unknown[] }) => m.headlineLevel === 1 && x.getFollowingNodesOnPage().length === 0,
    footer: (nr: number, viso: number) => ({ columns: [{ text: d.porasta ?? '', width: '*' }, { text: `${nr} / ${viso}`, width: 40, alignment: 'right' }], margin: [57, 20, 57, 0], fontSize: 8, color: '#545b7a' }),
    content: turinys,
  }).getBlob();
}
