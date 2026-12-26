import { parcayaUzaklik } from "../cekirdek/matematik";

/** İri yoldaşın eğitmenin hangi yanında ve hangi yöne göre yürüdüğü. */
export interface YoldasYani {
  yon: number;
  yan: 1 | -1;
}

/** Yoldaşın gövdesiyle eğitmen arasında kalan boşluk (metre). */
const ARA = 1.2;
/** Yoldaş hedefinin biraz gerisinde durur; yer o kadar öne konur ki eğitmenle yan yana yürüsün. */
const ONDE = 1.6;
/** Öbür yana ancak bu kadar yakınsa geçer; dönüşlerde iki yan arasında gidip gelmez (metre). */
const YAN_PAYI = 1.2;
/** Kameranın eğitmenin gerisinde bakılan parçası (metre). */
const KAMERA_ARDI = 7;

/** Bu ölçüyü aşan yoldaş eğitmenin arkasından gelirse kameranın önünü kapatır. */
export function yanindaYurur(boy: number, yaricap: number): boolean {
  return boy > 0.95 || yaricap > 0.75;
}

/**
 * İri yoldaşın izleyeceği nokta: eğitmenin yanı. Eğitmen dururken, yalnızca
 * kamera ile eğitmenin arasında kaldıysa yer değiştirir.
 * @param durum Seçilen yan; çağrılar arasında saklanır ve burada güncellenir.
 * @param sapma Kameranın baktığı yatay yön (radyan).
 */
export function yoldasYeri(
  durum: YoldasYani,
  egitmen: { x: number; z: number; yon: number; hiz: number },
  sapma: number,
  yaren: { x: number; z: number; yaricap: number },
): { x: number; z: number } {
  const arada =
    parcayaUzaklik(yaren.x, yaren.z, egitmen.x, egitmen.z, egitmen.x - Math.sin(sapma) * KAMERA_ARDI, egitmen.z - Math.cos(sapma) * KAMERA_ARDI) <
    yaren.yaricap + 0.3;
  if (egitmen.hiz > 0.6) durum.yon = egitmen.yon;
  else if (arada) durum.yon = sapma;

  const yer = (yan: number): { x: number; z: number } => {
    const uzak = (yaren.yaricap + ARA) * yan;
    return {
      x: egitmen.x + Math.cos(durum.yon) * uzak + Math.sin(durum.yon) * ONDE,
      z: egitmen.z - Math.sin(durum.yon) * uzak + Math.cos(durum.yon) * ONDE,
    };
  };
  const simdiki = yer(durum.yan);
  const obur = yer(-durum.yan);
  if (Math.hypot(obur.x - yaren.x, obur.z - yaren.z) + YAN_PAYI >= Math.hypot(simdiki.x - yaren.x, simdiki.z - yaren.z)) return simdiki;
  durum.yan = durum.yan === 1 ? -1 : 1;
  return obur;
}
