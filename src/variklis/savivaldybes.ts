export const SAVIVALDYBES = [
  'Akmenės r.', 'Alytaus m.', 'Alytaus r.', 'Anykščių r.', 'Birštono', 'Biržų r.', 'Druskininkų', 'Elektrėnų',
  'Ignalinos r.', 'Jonavos r.', 'Joniškio r.', 'Jurbarko r.', 'Kaišiadorių r.', 'Kalvarijos', 'Kauno m.', 'Kauno r.',
  'Kazlų Rūdos', 'Kelmės r.', 'Kėdainių r.', 'Klaipėdos m.', 'Klaipėdos r.', 'Kretingos r.', 'Kupiškio r.', 'Lazdijų r.',
  'Marijampolės', 'Mažeikių r.', 'Molėtų r.', 'Neringos', 'Pagėgių', 'Pakruojo r.', 'Palangos m.', 'Panevėžio m.',
  'Panevėžio r.', 'Pasvalio r.', 'Plungės r.', 'Prienų r.', 'Radviliškio r.', 'Raseinių r.', 'Rietavo', 'Rokiškio r.',
  'Skuodo r.', 'Šakių r.', 'Šalčininkų r.', 'Šiaulių m.', 'Šiaulių r.', 'Šilalės r.', 'Šilutės r.', 'Širvintų r.',
  'Švenčionių r.', 'Tauragės r.', 'Telšių r.', 'Trakų r.', 'Ukmergės r.', 'Utenos r.', 'Varėnos r.', 'Vilkaviškio r.',
  'Vilniaus m.', 'Vilniaus r.', 'Visagino', 'Zarasų r.',
];
const paprastai = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Paieška nepaisant lietuviškų raidžių; pradžios sutapimai – pirmi. */
export function ieskokSavivaldybes(t: string): string[] {
  const q = paprastai(t.trim());
  if (!q) return SAVIVALDYBES;
  const r = SAVIVALDYBES.filter((s) => paprastai(s).includes(q));
  return [...r.filter((s) => paprastai(s).startsWith(q)), ...r.filter((s) => !paprastai(s).startsWith(q))];
}
