import { kistir } from "../cekirdek/matematik";
import type { YarenGorunumu } from "../veri/yarenler";

/**
 * Dövüş hamlelerinin gövde dili. Her hamle anahtar pozlardan oluşur: gerilme,
 * vuruş anı, darbenin içinde bir anlık duruş ve toparlanma. Pozlar türden
 * bağımsızdır; model bunları kendi boyuna ve eklemlerine uygular.
 */
export interface Poz {
  /** Gövdenin öne, yukarı ve yana kayması; yaren yarıçapı cinsinden. */
  ileri: number;
  yukari: number;
  yan: number;
  /** Gövdenin öne eğilmesi, kendi çevresinde dönmesi ve yana yatması (radyan). */
  egim: number;
  donus: number;
  yatis: number;
  /** Basılma: artı değer gövdeyi alçaltıp genişletir, eksi değer uzatır. */
  ezme: number;
  /** Başın öne eğilmesi (radyan). */
  bas: number;
  /** Ön ayakların ve vuran ayağın öne kalkması (radyan, artı ileri). */
  on: number;
  pence: number;
  /** Arka ayakların geriye itmesi (radyan). */
  arka: number;
  /** Kuyruğun yana savrulması (radyan). */
  kuyruk: number;
  /** Kanatların kalkması (radyan, artı yukarı). */
  kanat: number;
}

export const DURUS: Readonly<Poz> = {
  ileri: 0,
  yukari: 0,
  yan: 0,
  egim: 0,
  donus: 0,
  yatis: 0,
  ezme: 0,
  bas: 0,
  on: 0,
  pence: 0,
  arka: 0,
  kuyruk: 0,
  kanat: 0,
};

const ALANLAR = Object.keys(DURUS) as ReadonlyArray<keyof Poz>;

interface Anahtar {
  /** Hamlenin neresinde: 0 başı, 1 sonu. */
  t: number;
  poz: Partial<Poz>;
  /** Bu poza hızlanarak mı varılır: vuruşun kendisi böyledir. */
  sert?: boolean;
}

export interface Hamle {
  /** Bir metre boyundaki yarende süren süre (saniye); iriler ağır hareket eder. */
  sure: number;
  /** Darbenin indiği ya da gücün ağızdan çıktığı an (0..1). */
  darbe: number;
  anahtarlar: ReadonlyArray<Anahtar>;
}

/** Yakın dövüş hamleleri ve güç atma duruşları. */
export type HamleTuru = "atil" | "pence" | "kuyruk" | "ezme" | "dalis" | "isir" | "tukur" | "savur" | "yereVur" | "kukre";

const TAM_TUR = Math.PI * 2;

export const HAMLELER: Record<HamleTuru, Hamle> = {
  // Geriye çekilip kafayla toslar.
  atil: {
    sure: 0.7,
    darbe: 0.46,
    anahtarlar: [
      { t: 0, poz: {} },
      { t: 0.32, poz: { ileri: -0.7, egim: -0.2, ezme: 0.16, bas: 0.35, arka: 0.5, on: 0.25, kanat: 0.5 } },
      { t: 0.46, poz: { ileri: 1.5, egim: 0.34, ezme: -0.12, bas: 0.55, arka: 0.95, on: 0.5, kanat: -0.3 }, sert: true },
      { t: 0.58, poz: { ileri: 1.35, egim: 0.24, ezme: 0.12, bas: 0.3, arka: 0.6, on: 0.3 } },
      { t: 1, poz: {} },
    ],
  },
  // Şaha kalkıp pençesini yukarıdan çapraz indirir.
  pence: {
    sure: 0.82,
    darbe: 0.5,
    anahtarlar: [
      { t: 0, poz: {} },
      { t: 0.36, poz: { ileri: -0.25, yukari: 0.35, egim: -0.55, donus: -0.4, yatis: 0.12, bas: 0.4, on: 0.7, pence: 1.7, kanat: 0.6 } },
      { t: 0.5, poz: { ileri: 1.05, egim: 0.3, donus: 0.5, yatis: -0.16, bas: 0.15, on: -0.1, pence: -0.7, arka: 0.5, kanat: -0.2 }, sert: true },
      { t: 0.62, poz: { ileri: 1.0, egim: 0.24, donus: 0.6, yatis: -0.1, ezme: 0.1, pence: -0.85 } },
      { t: 1, poz: {} },
    ],
  },
  // Kendi çevresinde döner; kuyruğu yarım turda rakibe biner.
  kuyruk: {
    sure: 0.86,
    darbe: 0.5,
    anahtarlar: [
      { t: 0, poz: {} },
      { t: 0.28, poz: { ileri: 0.1, donus: -0.7, ezme: 0.14, bas: -0.1, kuyruk: -0.9, on: 0.2 } },
      { t: 0.5, poz: { ileri: 0.9, donus: Math.PI, egim: -0.12, yatis: 0.16, kuyruk: 0.9, arka: 0.3 }, sert: true },
      { t: 0.74, poz: { ileri: 0.6, donus: TAM_TUR - 0.4, kuyruk: 0.5, ezme: 0.06 } },
      { t: 1, poz: { donus: TAM_TUR } },
    ],
  },
  // Sıçrayıp bütün ağırlığıyla üstüne biner.
  ezme: {
    sure: 0.95,
    darbe: 0.6,
    anahtarlar: [
      { t: 0, poz: {} },
      { t: 0.22, poz: { ileri: -0.2, ezme: 0.24, egim: 0.1, on: 0.3, arka: -0.3 } },
      { t: 0.46, poz: { ileri: 0.6, yukari: 1.1, egim: -0.45, ezme: -0.12, on: 1.2, pence: 1.2, arka: 0.5, kanat: 0.8 } },
      { t: 0.6, poz: { ileri: 1.15, yukari: 0, egim: 0.3, ezme: 0.28, bas: 0.3, on: 0.2, pence: 0.2, kanat: -0.4 }, sert: true },
      { t: 0.72, poz: { ileri: 1.05, egim: 0.18, ezme: 0.14, bas: 0.1 } },
      { t: 1, poz: {} },
    ],
  },
  // Kanat vurup yükselir, pençeleriyle süzülerek dalar.
  dalis: {
    sure: 0.95,
    darbe: 0.58,
    anahtarlar: [
      { t: 0, poz: {} },
      { t: 0.36, poz: { ileri: -0.5, yukari: 1.4, egim: -0.4, bas: 0.5, kanat: 1.0, on: -0.4, arka: -0.6 } },
      { t: 0.58, poz: { ileri: 1.5, yukari: -0.1, egim: 0.45, bas: -0.1, kanat: -0.5, arka: -1.1 }, sert: true },
      { t: 0.7, poz: { ileri: 1.3, yukari: 0.2, egim: 0.05, kanat: 0.7, arka: -0.8 } },
      { t: 1, poz: {} },
    ],
  },
  // Boynunu uzatıp kapar, başını silkeler.
  isir: {
    sure: 0.74,
    darbe: 0.4,
    anahtarlar: [
      { t: 0, poz: {} },
      { t: 0.27, poz: { ileri: -0.45, egim: -0.14, bas: -0.55, ezme: 0.08, on: 0.2 } },
      { t: 0.4, poz: { ileri: 1.25, egim: 0.22, bas: 0.42, ezme: -0.1, on: 0.45, arka: 0.7 }, sert: true },
      { t: 0.52, poz: { ileri: 1.15, egim: 0.14, bas: 0.3, donus: 0.3, yatis: 0.14 } },
      { t: 0.64, poz: { ileri: 1.0, egim: 0.1, bas: 0.25, donus: -0.3, yatis: -0.14 } },
      { t: 1, poz: {} },
    ],
  },
  // Göğsünü şişirip gücü ağzından püskürtür.
  tukur: {
    sure: 0.72,
    darbe: 0.4,
    anahtarlar: [
      { t: 0, poz: { ileri: -0.4, egim: -0.2, ezme: 0.1 } },
      { t: 0.26, poz: { ileri: -0.6, yukari: 0.1, egim: -0.42, bas: -0.6, ezme: -0.12, on: 0.35, kanat: 0.8 } },
      { t: 0.4, poz: { ileri: 0.55, egim: 0.24, bas: 0.35, ezme: 0.08, on: 0.15, kanat: -0.3 }, sert: true },
      { t: 0.66, poz: { ileri: 0.4, egim: 0.18, bas: 0.25 } },
      { t: 1, poz: {} },
    ],
  },
  // Tam tur atıp gücü savurur.
  savur: {
    sure: 0.8,
    darbe: 0.5,
    anahtarlar: [
      { t: 0, poz: { ileri: -0.4, egim: -0.2, ezme: 0.1 } },
      { t: 0.24, poz: { ileri: -0.3, donus: -0.9, yatis: 0.22, ezme: 0.12, kanat: 0.5, kuyruk: -0.7 } },
      { t: 0.5, poz: { ileri: 0.4, yukari: 0.35, donus: TAM_TUR, yatis: -0.2, egim: 0.12, kanat: 0.9, kuyruk: 0.8, pence: 0.9 }, sert: true },
      { t: 0.7, poz: { ileri: 0.3, donus: TAM_TUR + 0.2, yatis: -0.08, ezme: 0.08, kanat: 0.2 } },
      { t: 1, poz: { donus: TAM_TUR } },
    ],
  },
  // Şaha kalkıp iki ayağını birden yere vurur.
  yereVur: {
    sure: 0.92,
    darbe: 0.54,
    anahtarlar: [
      { t: 0, poz: { ileri: -0.4, egim: -0.2, ezme: 0.1 } },
      { t: 0.38, poz: { ileri: -0.35, yukari: 0.5, egim: -0.75, bas: 0.3, on: 1.3, pence: 1.3, kanat: 0.9 } },
      { t: 0.54, poz: { ileri: 0.35, egim: 0.3, ezme: 0.26, bas: 0.35, on: 0.1, pence: 0.1, kanat: -0.5 }, sert: true },
      { t: 0.74, poz: { ileri: 0.3, egim: 0.2, ezme: 0.12, bas: 0.2 } },
      { t: 1, poz: {} },
    ],
  },
  // Başını göğe kaldırıp kükrer.
  kukre: {
    sure: 0.95,
    darbe: 0.5,
    anahtarlar: [
      { t: 0, poz: { ileri: -0.4, egim: -0.2, ezme: 0.1 } },
      { t: 0.2, poz: { ezme: 0.18, egim: 0.15, bas: 0.5 } },
      { t: 0.42, poz: { yukari: 0.15, egim: -0.38, bas: -0.75, ezme: -0.14, kanat: 1.0, on: 0.2 }, sert: true },
      { t: 0.74, poz: { yukari: 0.12, egim: -0.34, bas: -0.7, ezme: -0.12, kanat: 0.9 } },
      { t: 1, poz: {} },
    ],
  },
};

/** Hamlenin verilen anındaki poz. */
export function hamlePozu(tur: HamleTuru, t: number, sonuc: Poz = { ...DURUS }): Poz {
  const { anahtarlar } = HAMLELER[tur];
  const an = kistir(t, 0, 1);
  let sira = 0;
  while (sira < anahtarlar.length - 2 && an > anahtarlar[sira + 1]!.t) sira++;
  const a = anahtarlar[sira]!;
  const b = anahtarlar[sira + 1]!;
  const ham = kistir((an - a.t) / (b.t - a.t), 0, 1);
  // Vuruş hızlanarak iner; öbür geçişler yumuşak başlar ve biter.
  const oran = b.sert ? ham * ham * ham : ham * ham * (3 - 2 * ham);
  for (const alan of ALANLAR) {
    const bas = a.poz[alan] ?? 0;
    sonuc[alan] = bas + ((b.poz[alan] ?? 0) - bas) * oran;
  }
  return sonuc;
}

/** Hamlenin o boydaki yarende süresi (saniye): iri yaren daha ağır savrulur. */
export function hamleSuresi(tur: HamleTuru, boy: number): number {
  return HAMLELER[tur].sure * kistir(0.72 + boy * 0.17, 0.8, 1.4);
}

/** Bedeninin elverdiği yakın dövüş hamleleri. */
export function yakinHamleler(gorunum: YarenGorunumu, ucar: boolean): HamleTuru[] {
  const e = gorunum.eklemler;
  const hamleler: HamleTuru[] = ["atil"];
  if (ucar) hamleler.push("dalis", "dalis");
  if (e.onSag) hamleler.push("pence", "pence");
  if (e.kuyruk) hamleler.push("kuyruk");
  if (e.bas) hamleler.push("isir");
  if (!ucar && gorunum.boy > 1.6) hamleler.push("ezme", "ezme");
  return hamleler;
}
