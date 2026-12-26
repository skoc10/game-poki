import { kistir } from "../cekirdek/matematik";
import { yoluSikla } from "./parcaOlcusu";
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
 * gövdenin etli parçalarının sırt çizgisinden bulunur; sivri parçalar
 * (diken, boynuz) oturulacak yer sayılmaz.
 */
export function binekYeri(gorunum: YarenGorunumu): readonly [number, number, number] {
  let yer = yerler.get(gorunum);
  if (!yer) {
    const [gx, gy, gz] = gorunum.eklemler.govde;
    const [x, y, z] = gorunum.binis ?? sirtNoktasi(gorunum);
    yer = [x - gx, y - gy, z - gz];
    yerler.set(gorunum, yer);
  }
  return yer;
}

function sirtNoktasi(gorunum: YarenGorunumu): readonly [number, number, number] {
  const z = gorunum.eklemler.govde[2] - gorunum.yaricap * 0.1;
  let tepe = -Infinity;
  for (const parca of gorunum.parcalar) {
    if ((parca.eklem ?? "govde") !== "govde") continue;
    if (parca.tur === "boru") {
      for (const n of yoluSikla(parca.yol, 6)) if (Math.abs(n[0]) < n[3] && Math.abs(n[2] - z) < n[3] * 0.6) tepe = Math.max(tepe, n[1] + n[3] * (parca.basik?.[1] ?? 1));
    } else if (parca.tur === "top" || parca.tur === "kutu") {
      const x = Math.abs(parca.yer[0]) / (parca.boy[0] / 2);
      const uzak = Math.abs(z - parca.yer[2]) / (parca.boy[2] / 2);
      const kalan = parca.tur === "top" ? 1 - x * x - uzak * uzak : x <= 1 && uzak <= 1 ? 1 : -1;
      if (kalan > 0) tepe = Math.max(tepe, parca.yer[1] + (parca.boy[1] / 2) * Math.sqrt(kalan));
    }
  }
  return [0, Number.isFinite(tepe) ? tepe : gorunum.boy * 0.7, z];
}
