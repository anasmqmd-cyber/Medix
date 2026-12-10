import type { MedixDB } from './sync/db';
import { localUpsert } from './sync/local';

// Same input always gives the same uuid, so two devices that seed the same list never create duplicates.
export async function deterministicUuid(seed: string): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(seed)));
  const b = hash.slice(0, 16);
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

// Names only (a structure to file things under). No medical content.
export const SPECIALTIES: [string, string][] = [
  ['Cardiology', 'أمراض القلب'],
  ['Respiratory Medicine', 'الأمراض الصدرية'],
  ['Gastroenterology and Hepatology', 'الجهاز الهضمي والكبد'],
  ['Nephrology', 'أمراض الكلى'],
  ['Endocrinology', 'الغدد الصماء'],
  ['Rheumatology', 'الروماتيزم'],
  ['Neurology', 'الأعصاب'],
  ['Hematology', 'أمراض الدم'],
  ['Infectious Diseases', 'الأمراض المعدية'],
  ['Dermatology', 'الجلدية'],
  ['Psychiatry', 'الطب النفسي'],
  ['Pediatrics', 'طب الأطفال'],
  ['Obstetrics and Gynecology', 'النساء والتوليد'],
  ['General Surgery', 'الجراحة العامة'],
  ['Orthopedics', 'جراحة العظام'],
  ['Ophthalmology', 'طب العيون'],
  ['ENT', 'الأنف والأذن والحنجرة'],
  ['Emergency Medicine', 'طب الطوارئ'],
  ['Other', 'أخرى'],
];

export async function ensureSpecialties(db: MedixDB, userId: string): Promise<void> {
  if ((await db.specialties.count()) > 0) return;
  for (let i = 0; i < SPECIALTIES.length; i++) {
    const [en, ar] = SPECIALTIES[i];
    await localUpsert(db, 'specialties', { id: await deterministicUuid(`${userId}|specialty|${en}`), name_en: en, name_ar: ar, position: i });
  }
}
