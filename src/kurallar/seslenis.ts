/**
 * Yarenlerin dili: her yaren yalnızca kendi adını bilir ve her duyguyu onunla
 * anlatır. Ad hecelere bölünür; duyguya göre hece hece çağrılır, yinelenir ya
 * da uzatılır. Sesin inceliği ve hızı yarenin boyundan ve türünden çıkar.
 */

/** Yarenin ne için seslendiği. */
export type Duygu =
  /** Yanına gelinince: merhaba. */
  | "selam"
  /** Dövüşe girerken: gözdağı. */
  | "meydan"
  /** Gücünü atarken: haykırış. */
  | "guc"
  /** Ağır darbe yiyince. */
  | "aci"
  /** Bayılırken: sönük, ağır. */
  | "bitkin"
  /** Kazanınca, evrilince, çağrılınca. */
  | "sevinc"
  /** Yabanda kendi kendine mırıldanırken. */
  | "sohbet";

/** Bir çağrının nasıl söyleneceği. */
export interface SesTonu {
  /** İncelik: 1 insan sesi, 2 en ince, 0.1 en kalın. */
  perde: number;
  /** Söyleyiş hızı; 1 olağan. */
  hiz: number;
  siddet: number;
}

const UNLULER = "aeıioöuüâîû";

export function unluMu(harf: string): boolean {
  return harf !== "" && UNLULER.includes(harf);
}

/** Türkçe sözcüğü hecelerine böler: her hecede bir ünlü vardır, ünlüden hemen önceki ünsüz ona katılır. */
export function hecele(sozcuk: string): string[] {
  const harfler = [...sozcuk.toLocaleLowerCase("tr")];
  const unluYerleri = harfler.flatMap((harf, i) => (unluMu(harf) ? [i] : []));
  if (unluYerleri.length < 2) return [harfler.join("")];
  const baslar = [0];
  for (let i = 1; i < unluYerleri.length; i++) {
    const yer = unluYerleri[i]!;
    baslar.push(yer - unluYerleri[i - 1]! > 1 ? yer - 1 : yer);
  }
  return baslar.map((bas, i) => harfler.slice(bas, baslar[i + 1]).join(""));
}

function buyukHarfle(metin: string): string {
  return metin.charAt(0).toLocaleUpperCase("tr") + metin.slice(1);
}

/**
 * Yarenin söyleyeceği söz. Yalnızca adından ve adının ilk hecelerinden kurulur.
 * @param zar 0 ile 1 arasında; aynı duygunun birkaç söylenişinden birini seçer.
 */
export function seslenis(ad: string, duygu: Duygu, zar: number): string {
  const heceler = hecele(ad);
  const ilk = buyukHarfle(heceler[0]!);
  // Tek heceli adın hecesi adın kendisidir; "Kor kor, Korpul" gibi yineleme anlamsız kalır.
  const kisa = heceler.length > 1 ? ilk : ad;
  const kucuk = kisa.toLocaleLowerCase("tr");
  const secenekler: Record<Duygu, readonly string[]> = {
    selam: [`${ad}!`, `${kisa}, ${ad}!`, `${ad}, ${ad}!`],
    meydan: [`${kisa} ${kucuk}, ${ad}!`, `${ad}! ${ad}!`],
    guc: [`${ad}!`],
    aci: [`${kisa}!`, `${kisa} ${kucuk}!`],
    bitkin: [`${ad}...`, `${kisa}... ${ad}...`],
    sevinc: [`${ad}, ${ad}!`, `${kisa} ${kucuk} ${ad}!`],
    sohbet: [`${ad}.`, `${kisa} ${kucuk}.`, `${kisa}, ${ad}.`],
  };
  const liste = secenekler[duygu];
  return liste[Math.min(liste.length - 1, Math.floor(zar * liste.length))]!;
}

/** Duygunun sesi nasıl değiştirdiği: inceliği, hızı ve gürlüğü çarpar. */
const DUYGU_TONU: Record<Duygu, SesTonu> = {
  selam: { perde: 1.05, hiz: 1, siddet: 0.8 },
  meydan: { perde: 0.88, hiz: 0.95, siddet: 1 },
  guc: { perde: 1.08, hiz: 0.92, siddet: 1 },
  aci: { perde: 1.2, hiz: 1.25, siddet: 0.95 },
  bitkin: { perde: 0.72, hiz: 0.68, siddet: 0.6 },
  sevinc: { perde: 1.16, hiz: 1.12, siddet: 0.9 },
  sohbet: { perde: 1, hiz: 0.95, siddet: 0.55 },
};

/** Türün sesini öbürlerinden ayıran, adından türeyen sabit sapma (-1 ile 1 arası). */
function turSapmasi(kimlik: string): number {
  let toplam = 7;
  for (const harf of kimlik) toplam = (toplam * 31 + harf.charCodeAt(0)) % 9973;
  return (toplam / 9973) * 2 - 1;
}

/** Yarenin ses tonu: ufak yaren ince ve çabuk, dev kalın ve ağır konuşur; her türün kendi tınısı vardır. */
export function sesTonu(kimlik: string, boy: number, duygu: Duygu): SesTonu {
  const iri = Math.min(5, Math.max(0.3, boy));
  const sapma = turSapmasi(kimlik);
  const ton = DUYGU_TONU[duygu];
  const sinirla = (deger: number, enAz: number, enCok: number): number => Math.min(enCok, Math.max(enAz, deger));
  return {
    perde: sinirla((1.45 / Math.pow(iri, 0.8)) * (1 + sapma * 0.14) * ton.perde, 0.1, 2),
    hiz: sinirla((1.12 / Math.pow(iri, 0.28)) * (1 - sapma * 0.08) * ton.hiz, 0.5, 1.5),
    siddet: ton.siddet,
  };
}

// ---------------------------------------------------------------------------
// Aygıtta Türkçe konuşma sesi yoksa ad, ses motorunda harf harf üretilir.
// ---------------------------------------------------------------------------

/** Bir harfin sesi: gırtlak ve soluk paylarıyla ağzın üç tınlama frekansı. */
export interface SesBirimi {
  sure: number;
  /** Ağzın tınlama frekansları (Hz). */
  formant: readonly [number, number, number];
  /** Gırtlak sesinin payı (0–1). */
  ses: number;
  /** Soluğun, yani hışırtının payı (0–1) ve frekansı (Hz). */
  soluk: number;
  solukFrekansi: number;
}

const UNLU_FORMANTI: Record<string, readonly [number, number, number]> = {
  a: [780, 1280, 2550],
  e: [530, 1850, 2500],
  ı: [390, 1450, 2350],
  i: [300, 2250, 2950],
  o: [470, 850, 2400],
  ö: [430, 1520, 2250],
  u: [330, 780, 2250],
  ü: [300, 1780, 2250],
};
const DUZELTME: Record<string, string> = { â: "a", î: "i", û: "u" };

type Unsuz = readonly [sure: number, ses: number, soluk: number, solukFrekansi: number, f1: number, f2: number, f3: number];

/** Patlamalı ünsüzler; önlerinde ağız kapanır, kısa bir sessizlik olur. */
const PATLAMALI: Record<string, Unsuz> = {
  p: [0.05, 0, 0.55, 900, 300, 900, 2200],
  t: [0.05, 0, 0.7, 3900, 300, 1750, 2700],
  k: [0.06, 0, 0.7, 1900, 300, 1900, 2400],
  ç: [0.1, 0, 0.75, 3300, 300, 1900, 2700],
  b: [0.05, 0.4, 0.2, 700, 250, 850, 2200],
  d: [0.05, 0.4, 0.25, 3300, 250, 1700, 2600],
  g: [0.055, 0.4, 0.25, 1700, 250, 1900, 2400],
  c: [0.09, 0.35, 0.45, 2900, 260, 1850, 2600],
};
const SUREKLI: Record<string, Unsuz> = {
  s: [0.11, 0, 0.6, 6200, 300, 1700, 2600],
  ş: [0.12, 0, 0.7, 3100, 300, 1800, 2600],
  z: [0.09, 0.35, 0.4, 5800, 280, 1700, 2600],
  j: [0.1, 0.35, 0.45, 2900, 280, 1800, 2600],
  f: [0.09, 0, 0.4, 4800, 300, 1000, 2300],
  v: [0.06, 0.45, 0.14, 3800, 280, 950, 2250],
  h: [0.07, 0.05, 0.4, 1500, 500, 1400, 2500],
  m: [0.08, 0.55, 0, 1000, 260, 950, 2150],
  n: [0.075, 0.55, 0, 1000, 260, 1600, 2600],
  l: [0.07, 0.65, 0, 1000, 350, 1250, 2750],
  r: [0.055, 0.4, 0.16, 2300, 430, 1450, 1900],
  y: [0.065, 0.65, 0, 1000, 290, 2150, 2900],
};

/** Sözü ses birimlerine çevirir; noktalama kısa bir susma olur. */
export function sesBirimleri(metin: string): SesBirimi[] {
  const birimler: SesBirimi[] = [];
  const ekle = (sure: number, formant: SesBirimi["formant"], ses = 0, soluk = 0, solukFrekansi = 1000): void => {
    birimler.push({ sure, formant, ses, soluk, solukFrekansi });
  };
  const harfler = [...metin.toLocaleLowerCase("tr")].map((harf) => DUZELTME[harf] ?? harf);
  let onceki: SesBirimi["formant"] = UNLU_FORMANTI.ı!;
  harfler.forEach((harf, i) => {
    const unlu = UNLU_FORMANTI[harf];
    const patlama = PATLAMALI[harf];
    const surekli = SUREKLI[harf];
    if (unlu) {
      onceki = unlu;
      // Sözün son hecesi uzar; çağırırken adın sonu çekilir.
      const son = !harfler.slice(i + 1).some((kalan) => kalan in UNLU_FORMANTI);
      ekle(son ? 0.22 : 0.13, unlu, 1);
    } else if (harf === "ğ") {
      // Yumuşak g okunmaz, önündeki ünlüyü uzatır.
      ekle(0.08, onceki, 0.85);
    } else if (patlama) {
      const [sure, ses, soluk, frekans, f1, f2, f3] = patlama;
      ekle(0.045, [f1, f2, f3], ses * 0.3);
      ekle(sure, [f1, f2, f3], ses, soluk, frekans);
    } else if (surekli) {
      const [sure, ses, soluk, frekans, f1, f2, f3] = surekli;
      ekle(sure, [f1, f2, f3], ses, soluk, frekans);
    } else if (harf === " ") ekle(0.05, onceki);
    else if (harf === "," || harf === "!" || harf === "." || harf === "…") ekle(0.08, onceki);
  });
  return birimler;
}
