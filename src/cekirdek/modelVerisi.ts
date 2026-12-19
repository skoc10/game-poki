import type { GlbParcasi } from "./glb";

export type Renk = readonly [number, number, number];

/**
 * Sahneye konmaya hazır model: köşeli (düz yüzeyli) görünüm için her üçgenin
 * kendi üç köşesi vardır ve rengi köşelere işlenmiştir.
 *
 * Model yerde durur (tabanı y = 0) ve ayağı yatayda ortadadır; yani modelin
 * konduğu nokta, gövdesinin ya da tabanının ortasıdır.
 */
export interface ModelVerisi {
  /** Köşe konumları; her üçgende (b − a) × (c − a) dışarı bakar. */
  konumlar: Float32Array;
  /** Köşe başına yüzey normali. */
  normaller: Float32Array;
  /** Köşe başına renk (r, g, b, a). */
  renkler: Float32Array;
  ucgenSayisi: number;
  /** Modelin kapladığı kutunun en küçük ve en büyük köşesi. */
  enAz: readonly [number, number, number];
  enCok: readonly [number, number, number];
}

/** Bir üçgenin rengi sorulurken verilen bilgi. */
export interface RenkSorusu {
  malzeme: string;
  malzemeRengi: Renk;
  dokulu: boolean;
  /** Üçgenin ortasındaki doku koordinatı; doku koordinatı yoksa 0. */
  u: number;
  v: number;
  /** Üçgenin ortasının modeldeki yüksekliği: tabanda 0, tepede 1. */
  yOrani: number;
}

export type RenkSecici = (soru: RenkSorusu) => Renk;

/** Bir dokunun (u, v) noktasındaki rengini verir. */
export type DokuOrnekleyici = (u: number, v: number) => Renk;

/**
 * Piksel dizisinden doku örnekleyici kurar. Pikseller satır satır, üstten
 * alta ve piksel başına (r, g, b, a) baytlarıyla verilir; glTF'de de v = 0
 * resmin üst kenarıdır. Dokunun dışına taşan koordinatlar başa sarar.
 */
export function dokuOrnekleyici(pikseller: ArrayLike<number>, genislik: number, yukseklik: number): DokuOrnekleyici {
  if (genislik < 1 || yukseklik < 1 || pikseller.length < genislik * yukseklik * 4) {
    throw new Error("Renk dokusunun boyutu piksel sayısına uymuyor");
  }
  return (u, v) => {
    const x = Math.min(genislik - 1, Math.floor((u - Math.floor(u)) * genislik));
    const y = Math.min(yukseklik - 1, Math.floor((v - Math.floor(v)) * yukseklik));
    const sira = (y * genislik + x) * 4;
    return [pikseller[sira]! / 255, pikseller[sira + 1]! / 255, pikseller[sira + 2]! / 255];
  };
}

/** Ayak, modelin en alttaki bu kadarlık dilimidir (yüksekliğe oranla). */
const AYAK_DILIMI = 0.1;

interface Sinir {
  enAz: [number, number, number];
  enCok: [number, number, number];
}

function bosSinir(): Sinir {
  return { enAz: [Infinity, Infinity, Infinity], enCok: [-Infinity, -Infinity, -Infinity] };
}

function genislet(sinir: Sinir, x: number, y: number, z: number): void {
  sinir.enAz[0] = Math.min(sinir.enAz[0], x);
  sinir.enAz[1] = Math.min(sinir.enAz[1], y);
  sinir.enAz[2] = Math.min(sinir.enAz[2], z);
  sinir.enCok[0] = Math.max(sinir.enCok[0], x);
  sinir.enCok[1] = Math.max(sinir.enCok[1], y);
  sinir.enCok[2] = Math.max(sinir.enCok[2], z);
}

/**
 * Dosyadan okunan parçaları sahneye hazır tek modele çevirir.
 *
 * - glTF sağ elli, sahne sol elli olduğu için model x ekseninde aynalanır;
 *   üçgenlerin köşe sırası buna göre düzeltilir.
 * - Model yere oturtulur ve ayağı (en alttaki dilimi) yatayda ortalanır.
 * - Her üçgen `renkSec`ten aldığı tek renge boyanır.
 *
 * @param olcek Modelin dosyadaki boyutuna uygulanacak çarpan.
 */
export function modelKur(
  parcalar: readonly GlbParcasi[],
  olcek: number,
  renkSec: RenkSecici,
  yerindeBirak = false,
): ModelVerisi {
  const ham = bosSinir();
  for (const parca of parcalar) {
    for (const indis of parca.indisler) {
      genislet(ham, -parca.konumlar[indis * 3]!, parca.konumlar[indis * 3 + 1]!, parca.konumlar[indis * 3 + 2]!);
    }
  }
  if (!Number.isFinite(ham.enAz[0]) || !Number.isFinite(ham.enCok[0])) throw new Error("Modelde hiç üçgen yok");

  // Yapı parçaları dosyadaki yerinde kalır; birbirine o yerlere göre eklenirler.
  const taban = yerindeBirak ? 0 : ham.enAz[1];
  const yukseklik = ham.enCok[1] - ham.enAz[1];
  const ayak = bosSinir();
  for (const parca of parcalar) {
    for (const indis of parca.indisler) {
      const y = parca.konumlar[indis * 3 + 1]!;
      if (y - ham.enAz[1] <= yukseklik * AYAK_DILIMI) {
        genislet(ayak, -parca.konumlar[indis * 3]!, y, parca.konumlar[indis * 3 + 2]!);
      }
    }
  }
  const ortaX = yerindeBirak ? 0 : (ayak.enAz[0] + ayak.enCok[0]) / 2;
  const ortaZ = yerindeBirak ? 0 : (ayak.enAz[2] + ayak.enCok[2]) / 2;

  const azamiUcgen = parcalar.reduce((toplam, parca) => toplam + parca.indisler.length / 3, 0);
  const konumlar = new Float32Array(azamiUcgen * 9);
  const normaller = new Float32Array(azamiUcgen * 9);
  const renkler = new Float32Array(azamiUcgen * 12);
  const sinir = bosSinir();
  const kose = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  let ucgenSayisi = 0;

  for (const parca of parcalar) {
    for (let i = 0; i < parca.indisler.length; i += 3) {
      // Aynalama üçgenin yönünü çevirir; ikinci ve üçüncü köşe yer değiştirince düzelir.
      const sira = [parca.indisler[i]!, parca.indisler[i + 2]!, parca.indisler[i + 1]!];
      let u = 0;
      let v = 0;
      for (let k = 0; k < 3; k++) {
        const indis = sira[k]!;
        kose[k * 3] = (-parca.konumlar[indis * 3]! - ortaX) * olcek;
        kose[k * 3 + 1] = (parca.konumlar[indis * 3 + 1]! - taban) * olcek;
        kose[k * 3 + 2] = (parca.konumlar[indis * 3 + 2]! - ortaZ) * olcek;
        if (parca.uvler) {
          u += parca.uvler[indis * 2]! / 3;
          v += parca.uvler[indis * 2 + 1]! / 3;
        }
      }

      const ux = kose[3]! - kose[0]!;
      const uy = kose[4]! - kose[1]!;
      const uz = kose[5]! - kose[2]!;
      const wx = kose[6]! - kose[0]!;
      const wy = kose[7]! - kose[1]!;
      const wz = kose[8]! - kose[2]!;
      const nx = uy * wz - uz * wy;
      const ny = uz * wx - ux * wz;
      const nz = ux * wy - uy * wx;
      const boy = Math.hypot(nx, ny, nz);
      // Alanı olmayan üçgen görünmez; normali de hesaplanamaz.
      if (!(boy > 1e-12)) continue;

      const ortaY = (kose[1]! + kose[4]! + kose[7]!) / 3;
      const renk = renkSec({
        malzeme: parca.malzeme,
        malzemeRengi: parca.renk,
        dokulu: parca.dokulu,
        u,
        v,
        yOrani: yukseklik > 0 ? ortaY / (yukseklik * olcek) : 0,
      });

      for (let k = 0; k < 3; k++) {
        const hedef = ucgenSayisi * 9 + k * 3;
        konumlar[hedef] = kose[k * 3]!;
        konumlar[hedef + 1] = kose[k * 3 + 1]!;
        konumlar[hedef + 2] = kose[k * 3 + 2]!;
        normaller[hedef] = nx / boy;
        normaller[hedef + 1] = ny / boy;
        normaller[hedef + 2] = nz / boy;
        const renkHedefi = ucgenSayisi * 12 + k * 4;
        renkler[renkHedefi] = renk[0];
        renkler[renkHedefi + 1] = renk[1];
        renkler[renkHedefi + 2] = renk[2];
        renkler[renkHedefi + 3] = 1;
        genislet(sinir, kose[k * 3]!, kose[k * 3 + 1]!, kose[k * 3 + 2]!);
      }
      ucgenSayisi++;
    }
  }
  if (ucgenSayisi === 0) throw new Error("Modelde çizilecek üçgen yok");

  return {
    konumlar: konumlar.slice(0, ucgenSayisi * 9),
    normaller: normaller.slice(0, ucgenSayisi * 9),
    renkler: renkler.slice(0, ucgenSayisi * 12),
    ucgenSayisi,
    enAz: sinir.enAz,
    enCok: sinir.enCok,
  };
}
