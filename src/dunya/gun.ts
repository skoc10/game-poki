import { kistir, yumusakAdim } from "../cekirdek/matematik";

type Uclu = readonly [number, number, number];

/** Bir günün gerçekte sürdüğü zaman (saniye). */
export const GUN_SURESI = 960;
/** Günün gündüz geçen payı; geceler kısadır ki oyuncu karanlıkta uzun kalmasın. */
const GUNDUZ_PAYI = 0.7;
/** Oyunun başladığı an: sabahın ortası. */
const BASLANGIC_ANI = 0.2;

/** Günün verilen anındaki ışık ve renkler. */
export interface GunDurumu {
  /** Güneşe (gece aya) doğru birim yön. */
  gunes: Uclu;
  ay: Uclu;
  /** Gölge düşüren ışığın geldiği yön; güneş ya da ay, hiçbir zaman ufka inmez. */
  isikYonu: Uclu;
  isikSiddeti: number;
  isikRengi: Uclu;
  /** Gökten her yana yayılan ışık. */
  gokSiddeti: number;
  gokRengi: Uclu;
  ufuk: Uclu;
  tepe: Uclu;
  /** 0 gündüz, 1 gece. */
  gece: number;
  /** Güneşin doğup battığı sıradaki kızıllık (0–1). */
  kizillik: number;
}

const karistir = (a: Uclu, b: Uclu, t: number): Uclu => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const birim = ([x, y, z]: Uclu): Uclu => {
  const boy = Math.hypot(x, y, z);
  return [x / boy, y / boy, z / boy];
};

const UFUK_GUNDUZ: Uclu = [0.8, 0.9, 0.95];
const UFUK_KIZIL: Uclu = [0.97, 0.7, 0.5];
const UFUK_GECE: Uclu = [0.13, 0.19, 0.32];
const TEPE_GUNDUZ: Uclu = [0.27, 0.54, 0.89];
const TEPE_KIZIL: Uclu = [0.36, 0.42, 0.68];
const TEPE_GECE: Uclu = [0.035, 0.06, 0.16];

/** @param zaman Oyunun başından beri geçen saniye. */
export function gunHesapla(zaman: number): GunDurumu {
  const an = (((zaman / GUN_SURESI + BASLANGIC_ANI) % 1) + 1) % 1;
  // Açı gündüz 0'dan π'ye, gece π'den 2π'ye gider: güneş doğudan doğar, batıdan batar.
  const aci = an < GUNDUZ_PAYI ? (an / GUNDUZ_PAYI) * Math.PI : (1 + (an - GUNDUZ_PAYI) / (1 - GUNDUZ_PAYI)) * Math.PI;
  const gunes = birim([Math.cos(aci), Math.sin(aci) * 1.25, 0.36]);
  const ay = birim([-Math.cos(aci), -Math.sin(aci) * 1.1, -0.42]);
  const yukseklik = gunes[1];

  const gece = 1 - yumusakAdim(-0.22, 0.12, yukseklik);
  const kizillik = yumusakAdim(-0.2, 0.02, yukseklik) * (1 - yumusakAdim(0.1, 0.46, yukseklik));
  const gunesPayi = yumusakAdim(0.02, 0.3, yukseklik);
  const ayPayi = yumusakAdim(0.05, 0.35, ay[1]);
  const kaynak = yukseklik > 0 ? gunes : ay;

  return {
    gunes,
    ay,
    // Ufka yakın ışık gölgeleri sonsuza uzatırdı.
    isikYonu: birim([kaynak[0], Math.max(0.42, kaynak[1]), kaynak[2]]),
    isikSiddeti: yukseklik > 0 ? 0.8 * gunesPayi : 0.34 * ayPayi,
    isikRengi: yukseklik > 0 ? karistir([1, 0.96, 0.86], [1, 0.72, 0.46], kizillik) : [0.62, 0.74, 1],
    gokSiddeti: 0.62 - gece * 0.08,
    gokRengi: karistir(karistir([1, 0.98, 0.94], [1, 0.84, 0.74], kizillik), [0.6, 0.72, 1], gece),
    ufuk: karistir(karistir(UFUK_GUNDUZ, UFUK_GECE, gece), UFUK_KIZIL, kistir(kizillik * 0.85, 0, 1)),
    tepe: karistir(karistir(TEPE_GUNDUZ, TEPE_GECE, gece), TEPE_KIZIL, kizillik * 0.55),
    gece,
    kizillik,
  };
}
