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

/**
 * @param boylar İkinci ve üçüncü kademenin boy çarpanı. Zaten iri olan devler
 *   evrilince daha az büyür; yoksa ağaçları aşarlardı.
 */
function kademeler(
  adlar: readonly [string, string, string],
  boylar: readonly [number, number] = [1.3, 1.65],
): readonly EvrimKademesi[] {
  return [
    { ad: adlar[0], seviye: 1, boy: 1, ozellik: 1, guc: 1, gucOneki: "" },
    { ad: adlar[1], seviye: EVRIM_SEVIYELERI[0], boy: boylar[0], ozellik: 1.25, guc: 1.3, gucOneki: "Güçlü" },
    { ad: adlar[2], seviye: EVRIM_SEVIYELERI[1], boy: boylar[1], ozellik: 1.55, guc: 1.7, gucOneki: "Ulu" },
  ];
}

const DEV_BOYLARI = [1.14, 1.3] as const;
const ALFA_BOYLARI = [1.12, 1.25] as const;

export const EVRIMLER: Record<YarenKimligi, readonly EvrimKademesi[]> = {
  korpul: kademeler(["Korpul", "Közpul", "Alazpul"]),
  carkil: kademeler(["Çarkıl", "Çağıl", "Girdabıl"]),
  tomur: kademeler(["Tomur", "Sürgün", "Ulutomur"]),
  pitrak: kademeler(["Pıtrak", "Pıtırgan", "Dikenbaş"]),
  yelpir: kademeler(["Yelpir", "Yelkanat", "Boranpir"]),
  tikir: kademeler(["Tıkır", "Kayır", "Yalçır"]),
  cingi: kademeler(["Çıngı", "Yalımçı", "Alazdiş"]),
  dagbas: kademeler(["Dağbaş", "Yalçınbaş", "Sıradağ"], DEV_BOYLARI),
  ulukok: kademeler(["Ulukök", "Koruhan", "Ormanata"], DEV_BOYLARI),
  gurbuz: kademeler(["Gürbuz", "Gürboğa", "Gökboğa"], [1.2, 1.4]),
  karlan: kademeler(["Karlan", "Buzlan", "Tipilan"], DEV_BOYLARI),
  yunsu: kademeler(["Yunsu", "Dalgayüz", "Engintay"]),
  kitir: kademeler(["Kıtır", "Kıskan", "Zırhkıskaç"]),
  buzgan: kademeler(["Buzgan", "Kırağan", "Tipihan"]),
  derinbey: kademeler(["Derinbey", "Enginhan", "Ummanhan"], DEV_BOYLARI),
  cirpi: kademeler(["Çırpı", "Kanatçı", "Boranca"]),
  korkanat: kademeler(["Korkanat", "Alazkanat", "Güneşkanat"], [1.2, 1.4]),
  bulutay: kademeler(["Bulutay", "Gökyay", "Semahan"], DEV_BOYLARI),
  ebrukanat: kademeler(["Ebrukanat", "Ebruhan", "Ebrusultan"], DEV_BOYLARI),
  ayazkus: kademeler(["Ayazkuş", "Tipikuş", "Borankuş"], [1.2, 1.4]),
  adabaga: kademeler(["Adabağa", "Kayabağa", "Kıtabağa"], DEV_BOYLARI),
  suyilan: kademeler(["Suyılan", "Dalgayılan", "Enginyılan"], [1.2, 1.4]),
  // Alfalar evrilince az büyür; asıl büyüme dönüşümdedir.
  bidik: kademeler(["Bıdık", "Bıdıkça", "Bıdıkhan"], ALFA_BOYLARI),
  kabarcik: kademeler(["Kabarcık", "Köpürcük", "Köpükhan"], ALFA_BOYLARI),
  kivilca: kademeler(["Kıvılca", "Çakınca", "Şimşekçe"], ALFA_BOYLARI),
  lavhan: kademeler(["Lavhan", "Yanarhan", "Alazdağ"], DEV_BOYLARI),
  kozanka: kademeler(["Közanka", "Alazanka", "Güneşanka"], DEV_BOYLARI),
  kirmamut: kademeler(["Kırmamut", "Buzmamut", "Çağmamut"], DEV_BOYLARI),
  dalgeyik: kademeler(["Dalgeyik", "Korugeyik", "Ormangeyik"], [1.12, 1.25]),
  gokbal: kademeler(["Gökbal", "Göktürkü", "Gökumman"], DEV_BOYLARI),
  kilicay: kademeler(["Kılıçay", "Hilalay", "Dolunay"], [1.2, 1.4]),
  pirtik: kademeler(["Pırtık", "Pırtıkça", "Pırtıkhan"], ALFA_BOYLARI),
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
