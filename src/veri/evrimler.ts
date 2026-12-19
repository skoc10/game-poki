import type { YarenKimligi } from "./yarenTuru";

/**
 * Evrim kademeleri. Her türün üç kademesi vardır; yaren belirli seviyelere
 * ulaşınca bir sonraki kademeye evrilir: adı değişir, boyu büyür, özellikleri
 * ve imza gücü artar. Kademe yalnızca seviyeden hesaplanır, ayrıca saklanmaz.
 */
export interface EvrimKademesi {
  /** Yarenin bu kademedeki adı. */
  ad: string;
  /** Bu kademeye geçilen seviye. */
  seviye: number;
  /** Boyuna uygulanan çarpan. */
  boy: number;
  /** Can, saldırı ve savunmaya uygulanan çarpan. */
  ozellik: number;
  /** İmza gücünün hasarına uygulanan çarpan. */
  guc: number;
  /** İmza gücünün adının başına gelen sıfat; ilk kademede boştur. */
  gucOneki: string;
}

/** İkinci ve üçüncü kademeye geçilen seviyeler. */
export const EVRIM_SEVIYELERI = [8, 16] as const;

function kademeler(adlar: readonly [string, string, string]): readonly EvrimKademesi[] {
  return [
    { ad: adlar[0], seviye: 1, boy: 1, ozellik: 1, guc: 1, gucOneki: "" },
    { ad: adlar[1], seviye: EVRIM_SEVIYELERI[0], boy: 1.3, ozellik: 1.25, guc: 1.3, gucOneki: "Güçlü" },
    { ad: adlar[2], seviye: EVRIM_SEVIYELERI[1], boy: 1.65, ozellik: 1.55, guc: 1.7, gucOneki: "Ulu" },
  ];
}

export const EVRIMLER: Record<YarenKimligi, readonly EvrimKademesi[]> = {
  korpul: kademeler(["Korpul", "Közpul", "Alazpul"]),
  carkil: kademeler(["Çarkıl", "Çağıl", "Girdabıl"]),
  tomur: kademeler(["Tomur", "Sürgün", "Ulutomur"]),
  pitrak: kademeler(["Pıtrak", "Pıtırgan", "Dikenbaş"]),
  yelpir: kademeler(["Yelpir", "Yelkanat", "Boranpir"]),
  tikir: kademeler(["Tıkır", "Kayır", "Yalçır"]),
  cingi: kademeler(["Çıngı", "Yalımçı", "Alazdiş"]),
};

/** Yarenin verilen seviyede hangi kademede olduğu: 0 ilk, 2 son kademe. */
export function kademeSirasi(tur: YarenKimligi, seviye: number): number {
  const liste = EVRIMLER[tur];
  let sira = 0;
  for (let i = 1; i < liste.length; i++) {
    if (seviye >= liste[i]!.seviye) sira = i;
  }
  return sira;
}

/** Yarenin verilen seviyedeki kademesi. */
export function kademe(tur: YarenKimligi, seviye: number): EvrimKademesi {
  return EVRIMLER[tur][kademeSirasi(tur, seviye)]!;
}

/** Yarenin bir sonraki kademesi; son kademedeyse null. */
export function sonrakiKademe(tur: YarenKimligi, seviye: number): EvrimKademesi | null {
  return EVRIMLER[tur][kademeSirasi(tur, seviye) + 1] ?? null;
}

/** Yarenin o anki adı: kademesinin adı. */
export function yarenAdi(birey: { tur: YarenKimligi; seviye: number }): string {
  return kademe(birey.tur, birey.seviye).ad;
}

/** İmza gücünün o kademedeki adı: "Su Çarkı", "Güçlü Su Çarkı", "Ulu Su Çarkı". */
export function gucAdi(temelAd: string, tur: YarenKimligi, seviye: number): string {
  const onek = kademe(tur, seviye).gucOneki;
  return onek ? `${onek} ${temelAd}` : temelAd;
}
