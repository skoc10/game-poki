import { aciFarki, kistir } from "../cekirdek/matematik";

/** Ekrana sığdırılacak bir gövde: ortası, yatay yarıçapı ve yarım boyu (metre). */
export interface KadrajGovdesi {
  x: number;
  y: number;
  z: number;
  en: number;
  yariBoy: number;
}

/** Kameranın dikey görüş açısı (radyan) ve ekranın eninin boyuna oranı. */
export interface Mercek {
  gorusAcisi: number;
  enBoy: number;
}

/** Gövdelerin ekranın ne kadarına yayılacağı; kalan kenarlar arayüze ve hamlelere kalır. */
export interface Doluluk {
  yatay: number;
  dikey: number;
}

const DOVUS_DOLULUGU: Doluluk = { yatay: 0.76, dikey: 0.64 };

/**
 * Verilen yönden bakan kameranın, gövdelerin hepsini ekrana sığdırdığı en
 * yakın uzaklık ile bakması gereken nokta.
 * @param sapma Kameranın baktığı yatay yön (radyan); 0 iken +Z.
 * @param egim Kameranın yükselme açısı (radyan); büyüdükçe yukarıdan bakar.
 */
export function kadrajOlc(
  govdeler: readonly KadrajGovdesi[],
  sapma: number,
  egim: number,
  mercek: Mercek,
  doluluk: Doluluk = DOVUS_DOLULUGU,
): { x: number; y: number; z: number; uzaklik: number } {
  const ss = Math.sin(sapma);
  const cs = Math.cos(sapma);
  const se = Math.sin(egim);
  const ce = Math.cos(egim);
  // Her gövdenin ekrandaki sağa ve yukarı konumu, derinliği ve kapladığı yer.
  const izler = govdeler.map((g) => ({
    sag: g.x * cs - g.z * ss,
    yukari: g.x * ss * se + g.y * ce + g.z * cs * se,
    derin: g.x * ss * ce - g.y * se + g.z * cs * ce,
    en: g.en,
    boy: g.yariBoy * ce + g.en * Math.abs(se),
  }));
  const orta = (deger: (iz: (typeof izler)[number]) => number, pay: (iz: (typeof izler)[number]) => number): number =>
    (Math.min(...izler.map((iz) => deger(iz) - pay(iz))) + Math.max(...izler.map((iz) => deger(iz) + pay(iz)))) / 2;
  const sag = orta((iz) => iz.sag, (iz) => iz.en);
  const yukari = orta((iz) => iz.yukari, (iz) => iz.boy);
  const derin = orta((iz) => iz.derin, () => 0);
  const dikeyTan = Math.tan(mercek.gorusAcisi / 2);
  const yatayTan = dikeyTan * mercek.enBoy;
  let uzaklik = 0;
  for (const iz of izler) {
    const one = derin - iz.derin;
    uzaklik = Math.max(
      uzaklik,
      one + iz.en * 0.5 + (Math.abs(iz.sag - sag) + iz.en) / (yatayTan * doluluk.yatay),
      one + iz.en * 0.5 + (Math.abs(iz.yukari - yukari) + iz.boy) / (dikeyTan * doluluk.dikey),
      // Kamera öndeki gövdenin içine girmesin.
      one + iz.en + 1.2,
    );
  }
  return {
    x: sag * cs + yukari * ss * se + derin * ss * ce,
    y: yukari * ce - derin * se,
    z: -sag * ss + yukari * cs * se + derin * cs * ce,
    uzaklik,
  };
}

/**
 * Dövüş çizgisi ile kameranın baktığı yön arasındaki açı (radyan). Kamera
 * dövüşe yandan, biraz da bizim yarenin arkasından bakar. Bizimki rakipten
 * çok iriyse önünü kapatmasın diye tam yana, hatta öne geçilir.
 */
export function yanAcisi(bizimBoy: number, rakipBoy: number): number {
  return 1.34 + 0.4 * kistir(Math.log2(bizimBoy / rakipBoy) / 2, -0.25, 1);
}

/** Dövüşte kameranın yükselme açısı: küçüklere otların üstünden, devlere alçaktan bakılır. */
export function dovusEgimi(iriBoy: number): number {
  return 0.25 - 0.13 * kistir((iriBoy - 0.5) / 3, 0, 1);
}

/**
 * Dövüşe bakılacak yönü seçer: iki yandan önü açık olan, eşitse kameranın
 * şimdiki yönüne yakın olan.
 * @param eksen Bizim yarenden rakibe giden yön (radyan).
 * @param engelli Verilen yönden bakınca araya ne kadar engel girdiği: 0 açık, 1 kapalı.
 */
export function dovusYonu(eksen: number, yan: number, simdiki: number, engelli: (sapma: number) => number): number {
  let enIyi = simdiki;
  let enAz = Infinity;
  for (const taraf of [1, -1]) {
    for (const oynama of [0, 0.25, -0.25, 0.5, -0.45, 0.8]) {
      const sapma = eksen + taraf * (yan + oynama);
      const bedel = Math.abs(oynama) * 0.8 + Math.abs(aciFarki(sapma, simdiki)) * 0.4 + engelli(sapma) * 4;
      if (bedel < enAz) {
        enAz = bedel;
        enIyi = sapma;
      }
    }
  }
  return enIyi;
}
