import { kistir } from "../cekirdek/matematik";
import { ELEMENTLER } from "../veri/elementler";
import { yarenAdi } from "../veri/evrimler";
import { bilinenGucSayisi, turunGucleri } from "../veri/gucler";
import { YAREN_TURLERI } from "../veri/yarenler";
import { azamiCan, dovusebilirMi, gucCarpani, ozellikler, type YarenBireyi } from "./birey";
import { elementCarpani, elementIliskisi } from "./element";
import { TEMEL_VURUS_GUCU, vurusAraligi } from "./hasar";

/** Bir yarenin dövüşteki değerleri; alfaysa dönüşmüş haliyle. */
export interface DovusDegerleri {
  can: number;
  azamiCan: number;
  saldiri: number;
  savunma: number;
  hiz: number;
}

/** Vuruşlar arasında geri çekilip yeniden yaklaşmaya giden ortalama süre (saniye). */
const ARA_KAYBI = 0.75;
/** Güçler bekleme süresi dolar dolmaz atılamaz; gerçekte bu kadar kat seyrek gelir. */
const GUC_SEYRELMESI = 1.45;
/** Güç üstünlüğünün kazanma olasılığına yansıma sertliği; dövüş benzetimleriyle ayarlanmıştır. */
const SERTLIK = 3.4;
/** Oyuncu gücünü hazır olur olmaz kullanır, rakip ise bekler: eşit yarenlerde bu yüzden biraz öndedir. */
const KOMUT_USTUNLUGU = 0.36;

export function dovusDegerleri(birey: YarenBireyi): DovusDegerleri {
  const deger = ozellikler(birey.tur, birey.seviye);
  const alfa = YAREN_TURLERI[birey.tur].alfa;
  return {
    can: birey.can,
    azamiCan: azamiCan(birey),
    saldiri: deger.saldiri * (alfa?.saldiri ?? 1),
    savunma: deger.savunma * (alfa?.savunma ?? 1),
    hiz: deger.hiz,
  };
}

/** Yarenin rakibine saniyede verdiği ortalama hasar. */
export function hasarHizi(birey: YarenBireyi, rakip: YarenBireyi): number {
  const biz = dovusDegerleri(birey);
  const o = dovusDegerleri(rakip);
  const oran = biz.saldiri / Math.max(1, o.savunma);
  const carpan = elementCarpani(YAREN_TURLERI[birey.tur].element, YAREN_TURLERI[rakip.tur].element);
  let toplam = (TEMEL_VURUS_GUCU * oran) / (vurusAraligi(biz.hiz) + ARA_KAYBI);
  turunGucleri(YAREN_TURLERI[birey.tur])
    .slice(0, bilinenGucSayisi(birey.seviye))
    .forEach((guc, sira) => {
      toplam += (guc.guc * (guc.adet ?? 1) * gucCarpani(birey, sira) * oran * carpan) / (guc.bekleme * GUC_SEYRELMESI);
    });
  return toplam;
}

/** Bizimkilerin rakibi yenme olasılığı (0..1); canlar, güçler ve elementler hesaba katılır. */
export function kazanmaOlasiligi(bizimkiler: readonly YarenBireyi[], rakip: YarenBireyi): number {
  const ayaktakiler = bizimkiler.filter(dovusebilirMi);
  if (ayaktakiler.length === 0) return 0;
  // Rakip aynı anda tek yarene vurur: bizimkiler sırayla erir, eridikçe hasarımız azalır.
  const rakipCani = Math.max(1, rakip.can);
  let kalanHasar = ayaktakiler.reduce((toplam, birey) => toplam + hasarHizi(birey, rakip), 0);
  let verilen = 0;
  for (const birey of ayaktakiler) {
    const sure = birey.can / Math.max(0.01, hasarHizi(rakip, birey));
    verilen += sure * kalanHasar;
    kalanHasar -= hasarHizi(birey, rakip);
  }
  const ustunluk = Math.log(Math.max(1e-3, verilen / rakipCani)) + KOMUT_USTUNLUGU;
  return kistir(1 / (1 + Math.exp(-SERTLIK * ustunluk)), 0.01, 0.99);
}

export type Tahmin = "rahat" | "avantajli" | "denk" | "riskli" | "zor";

export function tahminEt(olasilik: number): Tahmin {
  if (olasilik >= 0.85) return "rahat";
  if (olasilik >= 0.62) return "avantajli";
  if (olasilik >= 0.4) return "denk";
  if (olasilik >= 0.18) return "riskli";
  return "zor";
}

export const TAHMIN_YAZISI: Record<Tahmin, string> = {
  rahat: "Rahat yenersin",
  avantajli: "Avantaj sende",
  denk: "Denk bir dövüş",
  riskli: "Riskli",
  zor: "Yenmen çok zor",
};

export interface Karsilastirma {
  olasilik: number;
  tahmin: Tahmin;
  /** Yoldaşın bu rakibe karşı üstün ve zayıf olduğu yönler; en önemlisi başta. */
  guclu: string[];
  zayif: string[];
  /** Ne yapılması gerektiği: tek cümle. */
  oneri: string;
  /** Koleksiyonda daha uygun bir yaren varsa o. */
  uygunYaren: YarenBireyi | null;
}

function yuzde(oran: number): number {
  return Math.round(Math.abs(oran - 1) * 100);
}

/**
 * Yoldaşı (ve dışarıdaki desteklerini) rakiple karşılaştırır.
 * @param sahadakiler Dövüşe girecekler; ilki yoldaştır.
 * @param koleksiyon Oyuncunun bütün yarenleri; daha uygun biri aranır.
 */
export function karsilastir(
  sahadakiler: readonly YarenBireyi[],
  koleksiyon: readonly YarenBireyi[],
  rakip: YarenBireyi,
): Karsilastirma {
  const yoldas = sahadakiler[0]!;
  const biz = dovusDegerleri(yoldas);
  const o = dovusDegerleri(rakip);
  const bizimElement = YAREN_TURLERI[yoldas.tur].element;
  const rakipElementi = YAREN_TURLERI[rakip.tur].element;
  const guclu: string[] = [];
  const zayif: string[] = [];

  const iliski = elementIliskisi(bizimElement, rakipElementi);
  const bizimAd = ELEMENTLER[bizimElement].ad;
  const rakipAd = ELEMENTLER[rakipElementi].ad;
  if (iliski === "guclu") guclu.push(`${bizimAd}, ${rakipAd} elementine üstün: güçlerin %50 fazla vurur`);
  else if (iliski === "zayif") zayif.push(`${rakipAd}, ${bizimAd} elementine üstün: onun güçleri %50 fazla vurur`);

  const fark = yoldas.seviye - rakip.seviye;
  if (fark >= 2) guclu.push(`Seviyen ${fark} üstün`);
  else if (fark <= -2) zayif.push(`Seviyen ${-fark} geride`);

  const karsilar: Array<readonly [string, number]> = [
    ["Saldırın", biz.saldiri / o.saldiri],
    ["Savunman", biz.savunma / o.savunma],
    ["Hızın", biz.hiz / o.hiz],
    ["Canın", biz.can / Math.max(1, o.can)],
  ];
  // En büyük farklar başta yazılır; küçük farklar yazılmaz.
  karsilar.sort((a, b) => Math.abs(Math.log(b[1])) - Math.abs(Math.log(a[1])));
  for (const [ad, oran] of karsilar) {
    if (oran >= 1.15) guclu.push(oran >= 2 ? `${ad} onun ${oran.toFixed(1).replace(".", ",")} katı` : `${ad} %${yuzde(oran)} yüksek`);
    else if (oran <= 0.87) zayif.push(`${ad} %${yuzde(oran)} düşük`);
  }

  const olasilik = kazanmaOlasiligi(sahadakiler, rakip);
  const tahmin = tahminEt(olasilik);

  // Koleksiyonda tek başına belirgin biçimde daha şanslı biri var mı?
  const tekBasina = kazanmaOlasiligi([yoldas], rakip);
  let uygunYaren: YarenBireyi | null = null;
  let enIyi = tekBasina + 0.12;
  for (const aday of koleksiyon) {
    if (aday === yoldas || !dovusebilirMi(aday)) continue;
    const sansi = kazanmaOlasiligi([aday], rakip);
    if (sansi > enIyi) {
      enIyi = sansi;
      uygunYaren = aday;
    }
  }

  const bosta = koleksiyon.filter((aday) => !sahadakiler.includes(aday) && dovusebilirMi(aday));
  const yaraliMi = biz.can < biz.azamiCan * 0.6;
  let oneri: string;
  if (tahmin === "rahat") oneri = "Dövüşebilirsin; canını çok indirmeden kristal at";
  else if (uygunYaren) oneri = `${yarenAdi(uygunYaren)} daha uygun; onu yoldaş yap`;
  else if (olasilik < 0.62 && yaraliMi) oneri = "Yoldaşın yaralı; önce iyileştir";
  else if (olasilik < 0.62 && bosta.length > 0 && sahadakiler.length < 3) oneri = "Destek çağır; birlikte şansınız artar";
  else if (tahmin === "zor") oneri = "Uzak dur, biraz daha seviye kazan";
  else if (tahmin === "riskli") oneri = "Girersen güçlerini bekletmeden kullan";
  else oneri = iliski === "guclu" ? "Güçlerine yüklen, element sende" : "Dövüşebilirsin; güçlerini sırayla kullan";
  return { olasilik, tahmin, guclu: guclu.slice(0, 3), zayif: zayif.slice(0, 3), oneri, uygunYaren };
}

/** Tabletin sesli okuyacağı metin: kim, ne kadar güçlü, neye dikkat etmeli. */
export function danismanMetni(rakip: YarenBireyi, yoldas: YarenBireyi, sonuc: Karsilastirma): string {
  const tur = YAREN_TURLERI[rakip.tur];
  const element = ELEMENTLER[tur.element];
  const gucler = turunGucleri(tur)
    .slice(0, bilinenGucSayisi(rakip.seviye))
    .map((guc) => guc.ad);
  const sonGuc = gucler.pop()!;
  const cumleler = [
    `${yarenAdi(rakip)}. ${rakip.seviye}. seviye, ${element.ad} elementi, yani ${element.tanim}.`,
    gucler.length > 0 ? `Güçleri: ${gucler.join(", ")} ve ${sonGuc}.` : `Gücü: ${sonGuc}.`,
  ];
  if (tur.alfa) cumleler.push(`Dikkat, bu bir alfa. Dövüşte ${tur.alfa.ad} biçimine dönüşür.`);
  // Yüzde işareti seslendirmede doğru okunsun diye yazıyla söylenir.
  const soyle = (metin: string): string => metin.replace(/%(\d+)/g, "yüzde $1").replace(/:/g, ",");
  const ad = yarenAdi(yoldas);
  if (sonuc.guclu[0]) cumleler.push(`${ad} için güçlü yön: ${soyle(sonuc.guclu[0])}.`);
  if (sonuc.zayif[0]) cumleler.push(`Zayıf yön: ${soyle(sonuc.zayif[0])}.`);
  cumleler.push(`Kazanma şansın yüzde ${Math.round(sonuc.olasilik * 100)}. ${sonuc.oneri}.`);
  return cumleler.join(" ");
}
