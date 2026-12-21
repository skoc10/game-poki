import { katmanliGurultu, rastgeleUret } from "../cekirdek/rastgele";
import { ALAN_YARICAPI, SU_SEVIYESI, kiyiUzakligi, type Arazi } from "./arazi";
import { AGAC_TASMASI, type BitkiTuru, type Yerlesim } from "./yerlesim";

const TOHUM = 7309;

/** Dış Yaban'ın bitki örtüsünün başladığı uzaklık; içerisini Çayırova'nın kendi örtüsü kaplar. */
export const DIS_YABAN_BASLANGICI = ALAN_YARICAPI + AGAC_TASMASI;
/** Bu yüksekliğin üstü çıplak yayladır: ağaç yetişmez, kayalar çoğalır. */
export const AGAC_SINIRI = 17;

/** Ormanların ne kadar sık olduğu: 0 açıklık, 1 sık orman. */
function ormanYogunlugu(x: number, z: number): number {
  return katmanliGurultu(x * 0.011, z * 0.011, 1543, 2);
}

/**
 * Çayırova'nın dışındaki yabanın ağaçlarını, kayalarını ve çalılarını üretir:
 * geniş ormanlar, aralarında devlerin dolaştığı açıklıklar, kıyıda seyrelen
 * ağaçlar, yaylada çıplak kayalıklar. Sonuç her çalıştırmada aynıdır.
 */
export function disYerlesimUret(arazi: Arazi): Yerlesim[] {
  const sonuc: Yerlesim[] = [];
  const rastgele = rastgeleUret(TOHUM);
  const cesit = rastgeleUret(TOHUM + 1);

  const gez = (adim: number, yerlestir: (x: number, z: number, y: number, merkezden: number) => void): void => {
    const sinir = 340;
    for (let gz = -sinir; gz < sinir; gz += adim) {
      for (let gx = -sinir; gx < sinir; gx += adim) {
        const x = gx + rastgele() * adim;
        const z = gz + rastgele() * adim;
        const merkezden = Math.hypot(x, z);
        if (merkezden < DIS_YABAN_BASLANGICI || merkezden > kiyiUzakligi(x, z) + 10) continue;
        const y = arazi.yukseklik(x, z);
        if (y < SU_SEVIYESI + 0.7) continue;
        yerlestir(x, z, y, merkezden);
      }
    }
  };

  const ekle = (tur: BitkiTuru, x: number, y: number, z: number, olcek: number): void => {
    sonuc.push({ tur, x, y, z, olcek, donus: rastgele() * Math.PI * 2, cesit: cesit() });
  };

  // Ağaçlar: ormanlarda sık, açıklıklarda hiç yok; yükseldikçe meşe yerini çama bırakır.
  gez(8.5, (x, z, y) => {
    const sans = rastgele();
    const turSansi = rastgele();
    const olcek = 0.95 + rastgele() * 0.95;
    if (y > AGAC_SINIRI || y < SU_SEVIYESI + 1.3 || arazi.egim(x, z) > 0.95) return;
    if (sans > (ormanYogunlugu(x, z) - 0.42) * 2.6) return;
    const tur: BitkiTuru = y > 8 || turSansi < 0.3 ? "cam" : "mese";
    ekle(tur, x, y - 0.1 - arazi.egim(x, z) * 0.25, z, olcek);
  });

  // Kayalar: her yerde seyrek, yaylada ve kıyıda sık ve iri.
  gez(13, (x, z, y) => {
    const sans = rastgele();
    const olcek = 0.8 + rastgele() * 1.7;
    const yuksekte = y > AGAC_SINIRI - 4;
    const kiyida = y < SU_SEVIYESI + 1.6;
    if (sans > (yuksekte ? 0.5 : kiyida ? 0.3 : 0.14) || arazi.egim(x, z) > 0.8) return;
    ekle("kaya", x, y - (0.06 + Math.min(arazi.egim(x, z), 0.7) * 0.5) * olcek, z, yuksekte ? olcek * 1.3 : olcek);
  });

  // Çalılar: orman kıyılarında.
  gez(12, (x, z, y) => {
    const sans = rastgele();
    const olcek = 0.8 + rastgele() * 0.9;
    const yogunluk = ormanYogunlugu(x, z);
    if (y > AGAC_SINIRI || sans > 0.3 || yogunluk < 0.36 || yogunluk > 0.56 || arazi.egim(x, z) > 0.75) return;
    ekle("cali", x, y - (0.04 + arazi.egim(x, z) * 0.3) * olcek, z, olcek);
  });

  return sonuc;
}
