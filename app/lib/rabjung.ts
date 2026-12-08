// app/lib/rabjung.ts
// 60-year Tibetan calendar cycle (Rabjung) calculator for Gregorian years 1027–2200.

const ELEMENTS = [
  { en: "Fire", bo: "མེ།", ph: "Me", genderEn: "Female", genderBo: "མོ།", genderPh: "Mo" },
  { en: "Earth", bo: "ས།", ph: "Sa", genderEn: "Male", genderBo: "ཕོ།", genderPh: "Po" },
  { en: "Earth", bo: "ས།", ph: "Sa", genderEn: "Female", genderBo: "མོ།", genderPh: "Mo" },
  { en: "Iron", bo: "ལྕགས།", ph: "Chak", genderEn: "Male", genderBo: "ཕོ།", genderPh: "Po" },
  { en: "Iron", bo: "ལྕགས།", ph: "Chak", genderEn: "Female", genderBo: "མོ།", genderPh: "Mo" },
  { en: "Water", bo: "ཆུ།", ph: "Chu", genderEn: "Male", genderBo: "ཕོ།", genderPh: "Po" },
  { en: "Water", bo: "ཆུ།", ph: "Chu", genderEn: "Female", genderBo: "མོ།", genderPh: "Mo" },
  { en: "Wood", bo: "ཤིང་།", ph: "Shing", genderEn: "Male", genderBo: "ཕོ།", genderPh: "Po" },
  { en: "Wood", bo: "ཤིང་།", ph: "Shing", genderEn: "Female", genderBo: "མོ།", genderPh: "Mo" },
  { en: "Fire", bo: "མེ།", ph: "Me", genderEn: "Male", genderBo: "ཕོ།", genderPh: "Po" },
] as const;

const ANIMALS = [
  { en: "Rabbit", bo: "ཡོས།", ph: "Yö" },
  { en: "Dragon", bo: "འབྲུག", ph: "Druk" },
  { en: "Snake", bo: "སྦྲུལ།", ph: "Drül" },
  { en: "Horse", bo: "རྟ།", ph: "Ta" },
  { en: "Sheep", bo: "ལུག", ph: "Luk" },
  { en: "Monkey", bo: "སྤྲེལ།", ph: "Trel" },
  { en: "Bird", bo: "བྱ།", ph: "Ja" },
  { en: "Dog", bo: "ཁྱི།", ph: "Khyi" },
  { en: "Pig", bo: "ཕག", ph: "Pak" },
  { en: "Mouse", bo: "བྱི་བ།", ph: "Jiwa" },
  { en: "Ox", bo: "གླང་།", ph: "Lang" },
  { en: "Tiger", bo: "སྟག", ph: "Tak" },
] as const;

export interface RabjungResult {
  year: number;
  cyclePosition: number;
  rabjung: number;
  english: string;
  tibetan: string;
  phonetic: string;
}

export function calculateRabjungYear(year: number): RabjungResult | null {
  if (!Number.isInteger(year) || year < 1027 || year > 2200) return null;
  const cyclePosition = (((year - 1987) % 60) + 60) % 60;
  const element = ELEMENTS[cyclePosition % 10];
  const animal = ANIMALS[cyclePosition % 12];
  return {
    year,
    cyclePosition: cyclePosition + 1,
    rabjung: Math.floor((year - 1027) / 60) + 1,
    english: `${element.en}-${element.genderEn}-${animal.en} Year`,
    tibetan: `${element.bo.replace(/།$/, "")}${element.genderBo.replace(/།$/, "")}${animal.bo}`,
    phonetic: `${element.ph} ${element.genderPh} ${animal.ph}`,
  };
}
