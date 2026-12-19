import type { ElementKimligi } from "./elementler";

export type Sekil = "kure" | "kutu" | "silindir" | "koni";

/** Yarenin hareket eden bölümleri. Bacaklar ve kuyruk gövdeye bağlıdır. */
export type EklemAdi = "govde" | "bas" | "kuyruk" | "onSol" | "onSag" | "arkaSol" | "arkaSag" | "ozel";

type Uclu = readonly [number, number, number];

/** Yarenin modelini oluşturan tek bir geometrik parça. */
export interface Parca {
  sekil: Sekil;
  /** X, Y, Z boyutları (metre). Silindir ve koninin ekseni Y'dir; koninin ucu +Y'ye bakar. */
  boyut: Uclu;
  /** Bağlı olduğu ekleme göre konumu. */
  konum: Uclu;
  /** X, Y, Z eksenleri çevresinde dönüş (radyan). */
  donus?: Uclu;
  /** Yarenin renk listesindeki ad. */
  renk: string;
  /** Bağlı olduğu eklem; verilmezse gövde. */
  eklem?: EklemAdi;
  /** Kendi ışığını verir mi (kor, parlayan göz). */
  isiyan?: boolean;
  /** Silindir ve koninin kenar sayısı. */
  kenar?: number;
}

/** Bir yaren türünün kodla kurulan görünümü. Model +Z yönüne bakar, ayakları yerdedir. */
export interface YarenGorunumu {
  renkler: Record<string, Uclu>;
  /** Eklemlerin konumu. Gövde köke göre, diğerleri gövdeye göre verilir. */
  eklemler: Partial<Record<EklemAdi, Uclu>> & { govde: Uclu };
  parcalar: Parca[];
  /** "ozel" ekleminin kendine özgü hareketi: dönen çark, nabız gibi atan tomurcuk. */
  ozel?: { hareket: "don" | "nabiz"; eksen: "x" | "y" | "z"; ebeveyn?: EklemAdi };
  /** Yürürken metre başına adım fazı (radyan); büyüdükçe adımlar sıklaşır. */
  adimSikligi: number;
  /** Bacakların en fazla açılma açısı (radyan). */
  bacakGenligi: number;
  /** Yürürken gövdenin yükselip alçalma miktarı (metre). */
  ziplama: number;
  /** Çarpışma yarıçapı (metre). */
  yaricap: number;
  /** Yerden tepesine yüksekliği (metre). */
  boy: number;
}

export type YarenKimligi = "korpul" | "carkil" | "tomur" | "pitrak" | "yelpir" | "tikir" | "cingi";

/**
 * Yarenin huyu; yabandayken oyuncuya nasıl davrandığını ve ne kadar kolay
 * kazanıldığını belirler. Başlangıç yarenleri yabanda bulunmaz.
 */
export type Mizac = "baslangic" | "uysal" | "urkek" | "inatci" | "yirtici";

/** Yabanda tek başına mı, sürü halinde mi dolaşır. */
export type Dolasma = "tekil" | "suru";

/** Birinci seviyedeki özellikler; seviyeyle birlikte büyür. */
export interface TemelOzellikler {
  can: number;
  saldiri: number;
  savunma: number;
  hiz: number;
}

/** Gücün görünen etkisi: hedefe giden cismin biçimi ve renkleri. */
export interface GucEfekti {
  /** cark: yerde yuvarlanan çark; top: uçan küre; diken: sivri mermiler; hilal: yatay bıçak. */
  bicim: "cark" | "top" | "diken" | "hilal";
  renk: Uclu;
  /** Arkasında bıraktığı parçacıkların rengi. */
  iz: Uclu;
}

/** Yarenin komutla attığı imza gücü. */
export interface GucTanimi {
  ad: string;
  /** Hasar hesabına giren güç değeri. */
  guc: number;
  /** İki kullanım arasındaki bekleme (saniye). */
  bekleme: number;
  /** En uzak atılabildiği mesafe (metre). */
  menzil: number;
  efekt: GucEfekti;
}

export interface YarenTuru {
  kimlik: YarenKimligi;
  ad: string;
  element: ElementKimligi;
  /** Tanışma kartında gösterilen kısa tanıtım. */
  tanim: string;
  /** Huyu; tanışma kartında gösterilir. */
  huy: string;
  mizac: Mizac;
  dolasma: Dolasma;
  temel: TemelOzellikler;
  /** Komutla atılan imza gücü. */
  guc: GucTanimi;
  gorunum: YarenGorunumu;
}

export const yarim = Math.PI / 2;

/** Dört bacak için aynı parçaları üretir; `parcalar` bacağın eklemine göre verilir. */
export function bacaklar(parcalar: Array<Omit<Parca, "eklem">>): Parca[] {
  const eklemler: EklemAdi[] = ["onSol", "onSag", "arkaSol", "arkaSag"];
  return eklemler.flatMap((eklem) => parcalar.map((parca) => ({ ...parca, eklem })));
}

/** Sağda ve solda birer tane olan parçaları üretir; soldaki X ekseninde aynalanır. */
export function cift(parca: Parca): Parca[] {
  const [x, y, z] = parca.konum;
  const donus = parca.donus;
  return [
    parca,
    { ...parca, konum: [-x, y, z], donus: donus ? [donus[0], -donus[1], -donus[2]] : undefined },
  ];
}
