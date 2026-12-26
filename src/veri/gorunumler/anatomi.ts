import { boru, diken, kutu, top, tuy, type Doku, type EklemAdi, type Parca, type Uclu, type Yol } from "../yarenTuru";

/** Yol üstünde oranı verilen nokta: x, y, z ve yarıçap. */
export function yolda(yol: Yol, t: number): [number, number, number, number] {
  const yer = Math.min(0.99999, Math.max(0, t)) * (yol.length - 1);
  const i = Math.floor(yer);
  const o = yer - i;
  const a = yol[i]!;
  const b = yol[i + 1]!;
  return [0, 1, 2, 3].map((e) => a[e]! + (b[e]! - a[e]!) * o) as [number, number, number, number];
}

/**
 * Gövdeyi kiremit gibi örten sıralar: pul, tüy, plaka. Sıralar yolun başından
 * sonuna dizilir, her biri bir öncekinin dibini örter.
 */
export function zirh(o: {
  yol: Yol;
  sira: number;
  /** Bir sıradaki parça sayısı ve sırtın ortasından iki yana kapladığı açı (radyan). */
  adet: number;
  aci: number;
  boy: number;
  en: number;
  renk: string;
  ucRengi?: string;
  /** Ucunun gövdeden ne kadar kalktığı: 0 yapışık. */
  kalkik?: number;
  eklem?: EklemAdi;
  doku?: Doku;
  isiyan?: (sira: number, yer: number) => boolean;
  bicim?: "tuy" | "yaprak" | "yelpaze";
  kivrim?: number;
}): Parca[] {
  const parcalar: Parca[] = [];
  for (let i = 0; i < o.sira; i++) {
    const t = i / Math.max(1, o.sira - 1);
    const c = yolda(o.yol, t);
    const s = yolda(o.yol, t + 0.02);
    const g = yolda(o.yol, t - 0.02);
    const d = [s[0] - g[0], s[1] - g[1], s[2] - g[2]];
    const boy = Math.hypot(d[0]!, d[1]!, d[2]!) || 1;
    const yon = d.map((e) => e / boy);
    const adet = i % 2 === 0 ? o.adet : Math.max(1, o.adet - 1);
    for (let j = 0; j < adet; j++) {
      const a = adet === 1 ? 0 : (j / (adet - 1) - 0.5) * 2 * o.aci * (adet / o.adet);
      let n = [Math.sin(a), Math.cos(a), 0];
      const pay = n[0]! * yon[0]! + n[1]! * yon[1]! + n[2]! * yon[2]!;
      n = n.map((e, k) => e - yon[k]! * pay);
      const nb = Math.hypot(n[0]!, n[1]!, n[2]!) || 1;
      n = n.map((e) => e / nb);
      const kok = [0, 1, 2].map((k) => c[k]! + n[k]! * c[3] * 0.93) as unknown as Uclu;
      const kalk = o.kalkik ?? 0.25;
      const kuculme = 0.75 + 0.25 * Math.cos(a * 0.8);
      const uc = [0, 1, 2].map((k) => kok[k]! + yon[k]! * o.boy * kuculme + n[k]! * o.boy * kalk) as unknown as Uclu;
      parcalar.push(
        tuy(o.renk, kok, uc, o.en * kuculme, {
          ucRengi: o.ucRengi,
          ust: n as unknown as Uclu,
          eklem: o.eklem,
          doku: o.doku ?? "boynuz",
          bicim: o.bicim ?? "tuy",
          kubbe: 0.3,
          kivrim: o.kivrim ?? 0.1,
          isiyan: o.isiyan?.(i, j),
        }),
      );
    }
  }
  return parcalar;
}

/** Sırt çizgisi boyunca dizilen dikenler; ortadakiler en uzundur. */
export function sirtDikenleri(o: { yol: Yol; adet: number; boy: number; r: number; renk: string; ucRengi?: string; yatik?: number; eklem?: EklemAdi; isiyan?: boolean; esit?: boolean; basik?: readonly [number, number] }): Parca[] {
  return Array.from({ length: o.adet }, (_, i) => {
    const t = i / Math.max(1, o.adet - 1);
    const [x, y, z, r] = yolda(o.yol, t);
    const s = o.esit ? 1 : 0.55 + 0.45 * Math.sin(Math.PI * (0.15 + 0.7 * t));
    const h = o.boy * s;
    const yat = o.yatik ?? 0.6;
    return diken(
      o.renk,
      [
        [x, y + r * 0.8, z, o.r * s],
        [x, y + r + h * 0.55, z - h * yat * 0.4, o.r * s * 0.6],
        [x, y + r + h, z - h * yat, o.r * 0.06],
      ],
      { ucRengi: o.ucRengi, eklem: o.eklem, isiyan: o.isiyan, basik: o.basik ?? [0.6, 1.5] },
    );
  });
}

/** Tohumlu, düzenli ama yapay durmayan sapma (-1..1). */
export function sapma(i: number, tohum = 0): number {
  const s = Math.sin(i * 127.1 + tohum * 311.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}

/** Tepesi kapalı tomurcuk: iç gövde ve onu saran taç yapraklar. */
export function tomurcuk(o: { yer: Uclu; r: number; boy: number; renk: string; yaprak: string; uc: string; eklem: EklemAdi }): Parca[] {
  const [x, y, z] = o.yer;
  const parcalar: Parca[] = [
    top(o.renk, [x, y + o.boy * 0.42, z], [o.r * 1.8, o.boy * 0.9, o.r * 1.8], { eklem: o.eklem, doku: "yaprak", kaynas: o.r * 0.1 }),
  ];
  for (const [kat, [adet, uzun, acik]] of ([[5, 1, 1.02], [6, 0.74, 1.12]] as const).entries()) {
    for (let i = 0; i < adet; i++) {
      const a = ((i + kat * 0.5) / adet) * Math.PI * 2;
      const s = Math.sin(a);
      const c = Math.cos(a);
      const r = o.r * acik;
      parcalar.push(
        boruYaprak([x + s * r * 0.45, y, z + c * r * 0.45], [x + s * r, y + o.boy * 0.4 * uzun, z + c * r], [x + s * r * (kat ? 0.95 : 0.12), y + o.boy * uzun * 1.02, z + c * r * (kat ? 0.95 : 0.12)], o.r * (kat ? 0.95 : 1.15), kat ? o.yaprak : o.renk, kat ? o.yaprak : o.uc, [s, 0.1, c], o.eklem),
      );
    }
  }
  return parcalar;
}

/** Dışa bombeli tek yaprak: dipten çıkıp karnından geçer, uçta kapanır. */
function boruYaprak(kok: Uclu, orta: Uclu, uc: Uclu, en: number, renk: string, ucRengi: string, ust: Uclu, eklem: EklemAdi): Parca {
  const uzak = Math.hypot(orta[0] - (kok[0] + uc[0]) / 2, orta[2] - (kok[2] + uc[2]) / 2);
  const boy = Math.hypot(uc[0] - kok[0], uc[1] - kok[1], uc[2] - kok[2]);
  return tuy(renk, kok, uc, en, { ucRengi, ust, eklem, doku: "yaprak", bicim: "yaprak", kivrim: uzak / boy, kubbe: 0.3 });
}

/** Taş kütlesi: birbirine geçmiş, rastgele eğik bloklar. */
export function kayaYigini(o: { yer: Uclu; boy: Uclu; adet: number; renkler: string[]; tohum: number; eklem?: EklemAdi; doku?: Doku }): Parca[] {
  return Array.from({ length: o.adet }, (_, i) => {
    const s = (n: number): number => sapma(i * 7 + n, o.tohum);
    const irilik = 0.55 + 0.3 * Math.abs(s(1));
    return kutu(
      o.renkler[i % o.renkler.length]!,
      [o.yer[0] + s(2) * o.boy[0] * 0.32, o.yer[1] + s(3) * o.boy[1] * 0.25, o.yer[2] + s(4) * o.boy[2] * 0.36],
      [o.boy[0] * irilik * 0.8, o.boy[1] * irilik, o.boy[2] * irilik * 0.7],
      { donus: [s(5) * 0.5, s(6) * 1.2, s(7) * 0.5], yuvar: 0.25, kaynas: o.boy[1] * 0.05, eklem: o.eklem, doku: o.doku ?? "kaya" },
    );
  });
}

/** Çember biçiminde kapalı boru. */
export function halka(renk: string, merkez: Uclu, yaricap: number, kalinlik: number, ek: Partial<Extract<Parca, { tur: "boru" }>> = {}, kose = 16): Parca {
  return boru(
    renk,
    Array.from({ length: kose + 1 }, (_, i) => {
      const a = (i / kose) * Math.PI * 2;
      return [merkez[0], merkez[1] + Math.sin(a) * yaricap, merkez[2] + Math.cos(a) * yaricap, kalinlik] as const;
    }),
    ek,
  );
}
