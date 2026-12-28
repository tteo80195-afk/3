import patikraJson from '../data/patikra.json';
import type { Patikra } from './variklis/patikra';

/** Atskirai nuo priemonių sąrašo, kad jo nereikėtų pirmam vaizdui. */
export const PATIKRA = patikraJson as Patikra;
