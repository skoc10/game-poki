import type { ElementKimligi } from "./elementler";

export type Sekil = "kure" | "kutu" | "silindir" | "koni";

/** Yarenin hareket eden bölümleri. Bacaklar, kanatlar ve kuyruk gövdeye bağlıdır. */
export type EklemAdi =
  | "govde"
  | "bas"
  | "kuyruk"
  | "onSol"
  | "onSag"
  | "arkaSol"
  | "arkaSag"
  | "kanatSol"
  | "kanatSag"
  | "ozel";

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
  /** Kanat çırpma açısı (radyan) ve hızı (radyan/saniye); yalnızca kanat eklemi olan türlerde. */
  kanatGenligi?: number;
  kanatSikligi?: number;
  /** Eğitmenin sırtta oturduğu yer, gövde eklemine göre; verilmezse parçalardan hesaplanır. */
  binis?: Uclu;
  /** Çarpışma yarıçapı (metre). */
  yaricap: number;
  /** Yerden tepesine yüksekliği (metre). */
  boy: number;
}

export type YarenKimligi =
  | "korpul"
  | "carkil"
  | "tomur"
  | "pitrak"
  | "yelpir"
  | "tikir"
  | "cingi"
  // Dış Yaban'ın devleri
  | "dagbas"
  | "ulukok"
  | "gurbuz"
  | "karlan"
  // Deniz yarenleri
  | "yunsu"
  | "kitir"
  | "buzgan"
  | "derinbey"
  // Uçan yarenler
  | "cirpi"
  | "korkanat"
  | "bulutay"
  | "ebrukanat"
  | "ayazkus"
  // Açık denizin irileri
  | "adabaga"
  | "suyilan"
  // Alfa yarenler: küçük görünür, dövüşte dönüşür
  | "bidik"
  | "kabarcik"
  | "kivilca"
  // Uzak adaların ve açık denizin yarenleri
  | "lavhan"
  | "kozanka"
  | "kirmamut"
  | "dalgeyik"
  | "gokbal"
  | "kilicay"
  | "pirtik";

/**
 * Yarenin huyu; yabandayken oyuncuya nasıl davrandığını ve ne kadar kolay
 * kazanıldığını belirler. Başlangıç yarenleri yabanda bulunmaz.
 */
export type Mizac = "baslangic" | "uysal" | "urkek" | "inatci" | "yirtici" | "dev";

/** Yarenin yaşadığı ortam: karada yürür, denizde yüzer ya da havada uçar. Hepsi karada dövüşebilir. */
export type Yasam = "kara" | "su" | "hava";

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
  /**
   * cark: yerde yuvarlanan çark; top: uçan küre; diken: sivri mermiler; hilal: yatay bıçak.
   * Ağır güçlerin biçimleri: isin: ağızdan püsküren soluk; yarik: yerden art arda fışkıran
   * dikitler; yildirim: gökten inen şimşek; dalga: rakibin üstüne devrilen su duvarı.
   */
  bicim: "cark" | "top" | "diken" | "hilal" | "isin" | "yarik" | "yildirim" | "dalga";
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
  /** Art arda atılan cisim sayısı; verilmezse 1. Her biri ayrı hasar verir. */
  adet?: number;
  /** Yarenin bu gücü öğrendiği seviye; verilmezse baştan bilir. */
  seviye?: number;
}

/**
 * Alfa yarenin dövüşte büründüğü biçim. Yaren dövüşe girince bu biçime
 * dönüşür, dövüş bitince yeniden küçük haline döner.
 */
export interface AlfaBicimi {
  /** Dönüşmüş halin adı. */
  ad: string;
  tanim: string;
  /** Dönüşmüşken saldırıya ve savunmaya uygulanan çarpanlar. */
  saldiri: number;
  savunma: number;
  gorunum: YarenGorunumu;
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
  /** Komutla atılan imza gücü. Öbür güçleri elementinden gelir. */
  guc: GucTanimi;
  /** Yaşadığı ortam; verilmezse kara. */
  yasam?: Yasam;
  /** Uçan yarenin yabanda süzüldüğü yükseklik (metre). */
  ucus?: number;
  /** Alfa türlerde dövüşte büründüğü biçim; verilmezse tür alfa değildir. */
  alfa?: AlfaBicimi;
  gorunum: YarenGorunumu;
}

export const yarim = Math.PI / 2;

/** İki bacak için aynı parçaları üretir (kuşlar ve iki ayaklılar); arka bacak eklemleri kullanılır. */
export function ikiBacak(parcalar: Array<Omit<Parca, "eklem">>): Parca[] {
  const eklemler: EklemAdi[] = ["arkaSol", "arkaSag"];
  return eklemler.flatMap((eklem) => parcalar.map((parca) => ({ ...parca, eklem })));
}

/** Sağ ve sol kanat için aynı parçaları üretir; sol kanat X ekseninde aynalanır. */
export function kanatlar(parcalar: Array<Omit<Parca, "eklem">>): Parca[] {
  return parcalar.flatMap((parca) => {
    const [x, y, z] = parca.konum;
    const donus = parca.donus;
    return [
      { ...parca, eklem: "kanatSag" as const },
      {
        ...parca,
        konum: [-x, y, z] as const,
        donus: donus ? ([donus[0], -donus[1], -donus[2]] as const) : undefined,
        eklem: "kanatSol" as const,
      },
    ];
  });
}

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
