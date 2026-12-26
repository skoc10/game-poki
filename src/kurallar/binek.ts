import { kistir } from "../cekirdek/matematik";
import type { YarenGorunumu, YarenTuru } from "../veri/yarenTuru";

/** Eğitmeni taşıyabilmek için gereken en küçük gövde yarıçapı (metre). */
export const BINEK_YARICAPI = 0.72;
/** Uçan bineğin yerden çıkabildiği en büyük yükseklik (metre). */
export const AZAMI_IRTIFA = 60;
/** Binekten bu yüksekliğin altında inilebilir (metre). */
export const INIS_IRTIFASI = 1.6;

/**
 * Türe binilebilir mi: devlere ve eğitmeni taşıyacak kadar iri olan uçan,
 * yüzen ya da yürüyen yarenlere binilir. Alfa yarenin dövüş biçimi sayılır.
 */
export function binilebilirMi(tur: YarenTuru, olcek: number): boolean {
  if (tur.mizac === "dev") return true;
  const gorunum = tur.alfa?.gorunum ?? tur.gorunum;
  return gorunum.yaricap * olcek >= BINEK_YARICAPI;
}

/** Bineğin yolculuk ve hızlanma hızı (metre/saniye); uçanlar en hızlısıdır. */
export function binekHizi(tur: YarenTuru, hiz: number, hizli: boolean): number {
  const yolculuk =
    tur.yasam === "hava" ? 10 + kistir(hiz, 4, 20) * 0.5 : tur.yasam === "su" ? 7 + hiz * 0.45 : 6.5 + hiz * 0.4;
  return yolculuk * (hizli ? 1.7 : 1);
}

const yerler = new WeakMap<YarenGorunumu, readonly [number, number, number]>();

/**
 * Eğitmenin sırtta oturacağı nokta, gövde eklemine göre. Türde verilmemişse
 * gövdenin yuvarlak ve köşeli parçalarının sırt çizgisindeki en düz yerinden
 * bulunur; sivri parçalar (diken, boynuz) oturulacak yer sayılmaz.
 */
export function binekYeri(gorunum: YarenGorunumu): readonly [number, number, number] {
  if (gorunum.binis) return gorunum.binis;
  const hazir = yerler.get(gorunum);
  if (hazir) return hazir;
  const parcalar = gorunum.parcalar.filter(
    (parca) => (parca.eklem ?? "govde") === "govde" && (parca.sekil === "kure" || parca.sekil === "kutu"),
  );
  const ustu = (z: number): number => {
    let tepe = -Infinity;
    for (const { sekil, boyut, konum } of parcalar) {
      const x = Math.abs(konum[0]) / (boyut[0] / 2);
      const uzak = Math.abs(z - konum[2]) / (boyut[2] / 2);
      if (sekil === "kure") {
        const kalan = 1 - x * x - uzak * uzak;
        if (kalan > 0) tepe = Math.max(tepe, konum[1] + (boyut[1] / 2) * Math.sqrt(kalan));
      } else if (x <= 1 && uzak <= 1) tepe = Math.max(tepe, konum[1] + boyut[1] / 2);
    }
    return tepe;
  };
  const z = -gorunum.yaricap * 0.1;
  const y = ustu(z);
  const yer = [0, Number.isFinite(y) ? y : gorunum.boy * 0.3, z] as const;
  yerler.set(gorunum, yer);
  return yer;
}
