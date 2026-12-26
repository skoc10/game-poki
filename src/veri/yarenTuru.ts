import type { ElementKimligi } from "./elementler";

/** Yarenin hareket eden bölümleri. "Alt" dizden aşağısı, "Uc" kanadın ve kuyruğun dış yarısıdır. */
export type EklemAdi =
  | "govde"
  | "boyun"
  | "bas"
  | "cene"
  | "kuyruk"
  | "kuyrukUc"
  | "onSol"
  | "onSag"
  | "arkaSol"
  | "arkaSag"
  | "onSolAlt"
  | "onSagAlt"
  | "arkaSolAlt"
  | "arkaSagAlt"
  | "kanatSol"
  | "kanatSag"
  | "kanatSolUc"
  | "kanatSagUc"
  | "ozel";

/** Her eklemin bağlı olduğu üst eklem; türde yoksa bir üsttekine bağlanır. "ozel" görünümde ayrıca verilebilir. */
export const EBEVEYN: Readonly<Record<EklemAdi, EklemAdi | null>> = {
  govde: null,
  boyun: "govde",
  bas: "boyun",
  cene: "bas",
  kuyruk: "govde",
  kuyrukUc: "kuyruk",
  onSol: "govde",
  onSag: "govde",
  arkaSol: "govde",
  arkaSag: "govde",
  onSolAlt: "onSol",
  onSagAlt: "onSag",
  arkaSolAlt: "arkaSol",
  arkaSagAlt: "arkaSag",
  kanatSol: "govde",
  kanatSag: "govde",
  kanatSolUc: "kanatSol",
  kanatSagUc: "kanatSag",
  ozel: "govde",
};

export type Uclu = readonly [number, number, number];
/** Kalınlığı değişen yol: her nokta x, y, z ve yarıçaptır (metre). */
export type Yol = ReadonlyArray<readonly [number, number, number, number]>;

/** Yüzeyin dokusu; ışığı nasıl aldığını ve yakından nasıl göründüğünü belirler. */
export type Doku = "deri" | "islak" | "kurk" | "pul" | "kaya" | "tuy" | "buz" | "boynuz" | "yaprak" | "agac";

interface Ortak {
  /** Yarenin renk listesindeki ad. */
  renk: string;
  /** Bağlı olduğu eklem; verilmezse gövde. */
  eklem?: EklemAdi;
  /** Verilmezse etli parçada görünümün, sert parçada kendi türünün dokusu. */
  doku?: Doku;
  /** Kendi ışığını verir mi (kor, parlayan göz). */
  isiyan?: boolean;
}

/**
 * Yarenin modelini oluşturan parça. Bütün konumlar modelin kendi ekseninde
 * verilir: ayaklar y=0'da, yaren +Z'ye bakar, sağı +X'tir.
 * Etli parçalar (top, boru, kutu) komşularıyla kaynaşıp tek gövde olur; boya ve
 * oyuk bu gövdeyi işler; öbürleri gövdenin üstüne takılan sert parçalardır.
 */
export type Parca =
  /** Yumru: kas, karın, baş. `boy` X, Y, Z çaplarıdır. */
  | (Ortak & { tur: "top"; yer: Uclu; boy: Uclu; donus?: Uclu; kaynas?: number })
  /** Yol boyunca kalınlaşıp incelen gövde: bacak, boyun, kuyruk. `basik` kesitini yassıltır. */
  | (Ortak & { tur: "boru"; yol: Yol; basik?: Uclu; kaynas?: number })
  /** Köşeleri yuvarlatılmış blok. `yuvar` 0 keskin, 1 bütünüyle yuvarlak. */
  | (Ortak & { tur: "kutu"; yer: Uclu; boy: Uclu; donus?: Uclu; yuvar?: number; kaynas?: number })
  /** İçine düşen yüzeyi boyar: karın, benek, çizgi, yüz maskesi. */
  | (Ortak & { tur: "boya"; yer: Uclu; boy: Uclu; donus?: Uclu; yumusak?: number })
  /** Gövdeden oyar: ağız çizgisi, burun deliği. */
  | (Partial<Ortak> & { tur: "oyuk"; yer: Uclu; boy: Uclu; donus?: Uclu })
  /** Ucu sivrilen kıvrık boru: boynuz, tırnak, diş, diken. `yiv` halka sayısıdır. */
  | (Ortak & { tur: "diken"; yol: Yol; ucRengi?: string; kenar?: number; yiv?: number; basik?: readonly [number, number]; /** Evrilince uzamaz. */ sabit?: boolean })
  | (Ortak & { tur: "kristal"; kok: Uclu; uc: Uclu; r: number; ucRengi?: string; kenar?: number })
  /** Kıvrık yassı yüzey: tüy, yaprak, kulak yelpazesi. `ust` üst yüzünün baktığı yön. */
  | (Ortak & {
      tur: "tuy";
      kok: Uclu;
      uc: Uclu;
      en: number;
      ust?: Uclu;
      ucRengi?: string;
      kivrim?: number;
      kubbe?: number;
      sarkik?: boolean;
      bicim?: "tuy" | "yaprak" | "yelpaze";
      ucEklemi?: EklemAdi;
    })
  /** Noktaların arasına gerilen zar: yüzgeç, yarasa kanadı. Satırlar kökten kenara gider. */
  | (Ortak & {
      tur: "zar";
      izgara: ReadonlyArray<ReadonlyArray<Uclu>>;
      ucRengi?: string;
      kemik?: boolean;
      /** Uç rengine hangi yönde geçildiği: "t" kökten kenara, "u" satır boyunca. */
      gecis?: "t" | "u";
      ucEklemi?: EklemAdi;
      ucSiniri?: number;
    })
  /** `renk` irisin rengidir. */
  | (Ortak & {
      tur: "goz";
      yer: Uclu;
      r: number;
      bakis: Uclu;
      kapak?: string;
      beyaz?: Uclu;
      bebek?: "yuvarlak" | "yarik";
      irisBoyu?: number;
      kapali?: number;
      kizgin?: number;
    });

/** Bir yaren türünün kodla kurulan görünümü. Model +Z yönüne bakar, ayakları yerdedir. */
export interface YarenGorunumu {
  renkler: Record<string, Uclu>;
  /** Eklemlerin yeri, modelin kendi ekseninde. */
  eklemler: Partial<Record<EklemAdi, Uclu>> & { govde: Uclu };
  parcalar: Parca[];
  /** Etli parçaların dokusu; verilmezse deri. */
  doku?: Doku;
  /** Kürkün boyu (metre); yalnızca kürk dokulu yerlerde. */
  kurkBoyu?: number;
  /** Kaya ve ağaç dokulu yerlerde yüzeyin girinti çıkıntısı (metre). */
  puruz?: number;
  /** "ozel" ekleminin kendine özgü hareketi: dönen çark, nabız gibi atan tomurcuk. */
  ozel?: { hareket: "don" | "nabiz"; eksen: "x" | "y" | "z"; ebeveyn?: EklemAdi };
  /** Bacakların en fazla açılma açısı (radyan). */
  bacakGenligi: number;
  /** Yürürken gövdenin yükselip alçalma miktarı (metre). */
  ziplama: number;
  /** Kanat çırpma açısı (radyan) ve hızı (radyan/saniye); yalnızca kanat eklemi olan türlerde. */
  kanatGenligi?: number;
  kanatSikligi?: number;
  /** Kanatlar yerde gövdeye katlanır mı; yüzgeç ve yelken gibi olanlar açık kalır. */
  kanatKatlanir?: boolean;
  /** Kuyruğun ana hareketi yukarı aşağı mı: balina, yunus. */
  kuyrukDikey?: boolean;
  /** Eğitmenin sırtta oturduğu yer, modelin ekseninde; verilmezse parçalardan hesaplanır. */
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

// ---------------------------------------------------------------------------
// Görünüm kurarken kullanılan yardımcılar
// ---------------------------------------------------------------------------

type Ek<T extends Parca["tur"]> = Partial<Omit<Extract<Parca, { tur: T }>, "tur" | "renk">>;

export const top = (renk: string, yer: Uclu, boy: Uclu, ek: Ek<"top"> = {}): Parca => ({ tur: "top", renk, yer, boy, ...ek });
export const kutu = (renk: string, yer: Uclu, boy: Uclu, ek: Ek<"kutu"> = {}): Parca => ({ tur: "kutu", renk, yer, boy, ...ek });
export const boru = (renk: string, yol: Yol, ek: Ek<"boru"> = {}): Parca => ({ tur: "boru", renk, yol, ...ek });
export const boya = (renk: string, yer: Uclu, boy: Uclu, ek: Ek<"boya"> = {}): Parca => ({ tur: "boya", renk, yer, boy, ...ek });
export const oyuk = (yer: Uclu, boy: Uclu, ek: Partial<Omit<Extract<Parca, { tur: "oyuk" }>, "tur">> = {}): Parca => ({ tur: "oyuk", yer, boy, ...ek });
export const diken = (renk: string, yol: Yol, ek: Ek<"diken"> = {}): Parca => ({ tur: "diken", renk, yol, ...ek });
export const kristal = (renk: string, kok: Uclu, uc: Uclu, r: number, ek: Ek<"kristal"> = {}): Parca => ({ tur: "kristal", renk, kok, uc, r, ...ek });
export const tuy = (renk: string, kok: Uclu, uc: Uclu, en: number, ek: Ek<"tuy"> = {}): Parca => ({ tur: "tuy", renk, kok, uc, en, ...ek });
export const zar = (renk: string, izgara: ReadonlyArray<ReadonlyArray<Uclu>>, ek: Ek<"zar"> = {}): Parca => ({ tur: "zar", renk, izgara, ...ek });
export const goz = (renk: string, yer: Uclu, r: number, bakis: Uclu, ek: Ek<"goz"> = {}): Parca => ({ tur: "goz", renk, yer, r, bakis, ...ek });

const solu = (ad: EklemAdi | undefined): EklemAdi | undefined => ad?.replace("Sag", "Sol") as EklemAdi | undefined;
const aynaUclu = (u: Uclu): Uclu => [-u[0], u[1], u[2]];
const aynaDonus = (u?: Uclu): Uclu | undefined => (u ? [u[0], -u[1], -u[2]] : undefined);

function aynala(parca: Parca): Parca {
  const eklem = solu(parca.eklem);
  switch (parca.tur) {
    case "top":
    case "kutu":
    case "boya":
    case "oyuk":
      return { ...parca, eklem, yer: aynaUclu(parca.yer), donus: aynaDonus(parca.donus) };
    case "boru":
    case "diken":
      return { ...parca, eklem, yol: parca.yol.map((n) => [-n[0], n[1], n[2], n[3]] as const) };
    case "kristal":
      return { ...parca, eklem, kok: aynaUclu(parca.kok), uc: aynaUclu(parca.uc) };
    case "tuy":
      return { ...parca, eklem, kok: aynaUclu(parca.kok), uc: aynaUclu(parca.uc), ust: parca.ust ? aynaUclu(parca.ust) : undefined, ucEklemi: solu(parca.ucEklemi) };
    case "zar":
      return { ...parca, eklem, izgara: parca.izgara.map((satir) => satir.map(aynaUclu)), ucEklemi: solu(parca.ucEklemi) };
    case "goz":
      return { ...parca, eklem, yer: aynaUclu(parca.yer), bakis: aynaUclu(parca.bakis) };
  }
}

/** Sağdaki parçaları solda da üretir; "Sag" eklemleri "Sol" olur. */
export function iki(...parcalar: Parca[]): Parca[] {
  return parcalar.flatMap((parca) => [parca, aynala(parca)]);
}

type Eklemler = Partial<Record<EklemAdi, Uclu>>;
interface Bolum {
  eklemler: Eklemler;
  parcalar: Parca[];
}

export interface BacakOlcusu {
  /** Gövde ortasından yana uzaklığı; `ayakX` verilirse ayak ona doğru açılır. */
  x: number;
  ayakX?: number;
  /** Kalça, diz ve bileğin yüksekliği ile önü (y, z). */
  kalca: readonly [number, number];
  diz: readonly [number, number];
  bilek: readonly [number, number];
  /** Kalçada, dizde ve bilekte yarıçap. */
  r: readonly [number, number, number];
  renk: string;
  /** Dizden aşağısının rengi; verilmezse aynı. */
  altRenk?: string;
  doku?: Doku;
  altDoku?: Doku;
  /** pati: parmaklı; toynak; sutun: fil ayağı gibi; perde: perdeli. */
  ayak: { tur: "pati" | "toynak" | "sutun" | "perde"; renk: string; boy: number; tirnak?: string };
}

/** Uyluğu, baldırı ve ayağıyla bir çift bacak. `yer` ön ya da arka eklemleri seçer. */
export function bacak(yer: "on" | "arka", o: BacakOlcusu): Bolum {
  const ust = `${yer}Sag` as EklemAdi;
  const alt = `${yer}SagAlt` as EklemAdi;
  const ax = o.ayakX ?? o.x;
  const dx = o.x + (ax - o.x) * 0.55;
  const [r1, r2, r3] = o.r;
  const [ky, kz] = o.kalca;
  const [dy, dz] = o.diz;
  const [by, bz] = o.bilek;
  const altRenk = o.altRenk ?? o.renk;
  const altDoku = o.altDoku ?? o.doku;
  const parcalar: Parca[] = [
    // Uyluk: üstte kaslı, dize doğru incelir.
    boru(o.renk, [[o.x * 0.82, ky + r1 * 0.35, kz, r1 * 0.92], [o.x, ky - (ky - dy) * 0.4, kz + (dz - kz) * 0.3, r1 * 0.86], [dx, dy, dz, r2]], { eklem: ust, doku: o.doku }),
    boru(altRenk, [[dx, dy, dz, r2 * 0.98], [(dx + ax) / 2, (dy + by) / 2, (dz + bz) / 2, (r2 + r3) * 0.48], [ax, by, bz, r3]], { eklem: alt, doku: altDoku }),
  ];
  const { tur, renk, boy, tirnak } = o.ayak;
  if (tur === "toynak") {
    parcalar.push(
      top(altRenk, [ax, by, bz], [r3 * 2.5, r3 * 2.1, r3 * 2.6], { eklem: alt, doku: altDoku }),
      boru(renk, [[ax, by * 0.62, bz + r3 * 0.3, r3 * 1.05], [ax, r3 * 0.75, bz + r3 * 0.55, r3 * 1.32]], { eklem: alt, doku: "boynuz", kaynas: r3 * 0.25 }),
    );
  } else if (tur === "sutun") {
    parcalar.push(
      boru(altRenk, [[ax, by, bz, r3], [ax, r3 * 0.5, bz + r3 * 0.12, r3 * 1.12]], { eklem: alt, doku: altDoku, basik: [1, 0.62, 1.05] }),
      ...[-0.62, 0, 0.62].map((a) =>
        top(tirnak ?? renk, [ax + Math.sin(a) * r3 * 1.08, r3 * 0.26, bz + r3 * 0.12 + Math.cos(a) * r3 * 1.12], [r3 * 0.52, r3 * 0.5, r3 * 0.34], { eklem: alt, doku: "boynuz", donus: [0, a, 0], kaynas: r3 * 0.05 }),
      ),
    );
  } else if (tur === "perde") {
    parcalar.push(
      top(renk, [ax, boy * 0.12, bz + boy * 0.28], [boy * 0.74, boy * 0.2, boy], { eklem: alt, doku: "islak" }),
      ...[-0.42, 0, 0.42].map((a) => boru(renk, [[ax, boy * 0.14, bz, r3 * 0.6], [ax + Math.sin(a) * boy * 0.85, boy * 0.08, bz + Math.cos(a) * boy * 0.9, boy * 0.075]], { eklem: alt, doku: "islak" })),
    );
  } else {
    parcalar.push(top(renk, [ax, boy * 0.24, bz + boy * 0.22], [boy * 0.78, boy * 0.5, boy * 0.92], { eklem: alt, doku: altDoku }));
    for (const a of [-0.55, -0.18, 0.18, 0.55]) {
      const tx = ax + Math.sin(a) * boy * 0.52;
      const tz = bz + boy * 0.2 + Math.cos(a) * boy * 0.46;
      parcalar.push(top(renk, [tx, boy * 0.17, tz], [boy * 0.25, boy * 0.32, boy * 0.4], { eklem: alt, doku: altDoku, donus: [0, a * 0.5, 0], kaynas: boy * 0.07 }));
      if (tirnak) {
        const u = boy * 0.34;
        parcalar.push(
          diken(tirnak, [[tx, boy * 0.2, tz + boy * 0.1, boy * 0.066], [tx + Math.sin(a) * u * 0.6, boy * 0.17, tz + boy * 0.1 + u * 0.65, boy * 0.045], [tx + Math.sin(a) * u, boy * 0.03, tz + boy * 0.1 + u, boy * 0.006]], { eklem: alt, kenar: 6 }),
        );
      }
    }
  }
  const e: Eklemler = {
    [ust]: [o.x, ky, kz],
    [alt]: [dx, dy, dz],
    [solu(ust)!]: [-o.x, ky, kz],
    [solu(alt)!]: [-dx, dy, dz],
  };
  return { eklemler: e, parcalar: iki(...parcalar) };
}

/** Kuş bacağı: tüylü but, pullu incik, üçü önde biri arkada pençeli parmak. */
export function kusBacagi(o: { x: number; kalca: readonly [number, number]; diz: readonly [number, number]; bilek: readonly [number, number]; r: readonly [number, number, number]; but: string; incik: string; tirnak: string; parmak: number }): Bolum {
  const [ky, kz] = o.kalca;
  const [dy, dz] = o.diz;
  const [by, bz] = o.bilek;
  const [r1, r2, r3] = o.r;
  const p = o.parmak;
  const parcalar: Parca[] = [
    boru(o.but, [[o.x * 0.85, ky, kz, r1], [o.x, (ky + dy) / 2, (kz + dz) / 2 + r1 * 0.2, r1 * 0.85], [o.x, dy, dz, r2]], { eklem: "arkaSag" }),
    boru(o.incik, [[o.x, dy, dz, r2 * 0.95], [o.x, by, bz, r3]], { eklem: "arkaSagAlt", doku: "pul" }),
  ];
  for (const a of [-0.5, 0, 0.5, Math.PI]) {
    const boy = a > 1 ? p * 0.62 : p;
    const sx = Math.sin(a);
    const sz = Math.cos(a);
    parcalar.push(
      boru(o.incik, [[o.x, by, bz, r3 * 0.95], [o.x + sx * boy * 0.5, by * 0.75 + r3 * 0.3, bz + sz * boy * 0.5, r3 * 0.72], [o.x + sx * boy, r3 * 0.6, bz + sz * boy, r3 * 0.55]], { eklem: "arkaSagAlt", doku: "pul" }),
      diken(o.tirnak, [[o.x + sx * boy * 0.95, r3 * 0.75, bz + sz * boy * 0.95, r3 * 0.52], [o.x + sx * boy * 1.22, r3 * 0.95, bz + sz * boy * 1.22, r3 * 0.34], [o.x + sx * boy * 1.42, 0, bz + sz * boy * 1.42, r3 * 0.03]], { eklem: "arkaSagAlt", kenar: 6 }),
    );
  }
  return {
    eklemler: { arkaSag: [o.x, ky, kz], arkaSol: [-o.x, ky, kz], arkaSagAlt: [o.x, dy, dz], arkaSolAlt: [-o.x, dy, dz] },
    parcalar: iki(...parcalar),
  };
}

export interface TuyKanadi {
  omuz: Uclu;
  /** Omuzdan kanat ucuna uzunluk ve kanadın eni (metre). */
  acik: number;
  en: number;
  kol: string;
  ortu: string;
  tel: string;
  uc: string;
  isiyanUc?: boolean;
  /** Kolun kalınlığı. */
  r: number;
  tel1?: number;
  tel2?: number;
}

/** Kuş kanadı: kol, onu örten kısa tüyler ve arkaya, dışa açılan uzun uçuş telekleri. */
export function tuyKanadi(o: TuyKanadi): Bolum {
  const [ox, oy, oz] = o.omuz;
  const bilek: Uclu = [ox + o.acik * 0.4, oy + o.acik * 0.03, oz + o.en * 0.3];
  const el: Uclu = [ox + o.acik * 0.66, oy + o.acik * 0.02, oz + o.en * 0.12];
  const ara = (a: Uclu, b: Uclu, t: number): Uclu => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const parcalar: Parca[] = [
    boru(o.kol, [[ox * 0.5, oy, oz, o.r * 1.25], [ox + o.acik * 0.2, oy + o.acik * 0.02, oz + o.en * 0.08, o.r], [...bilek, o.r * 0.72]], { eklem: "kanatSag", basik: [1, 0.75, 1.15] }),
    boru(o.kol, [[...bilek, o.r * 0.7], [...el, o.r * 0.3]], { eklem: "kanatSagUc", basik: [1, 0.7, 1.1] }),
  ];
  const n2 = o.tel2 ?? 9;
  for (let i = 0; i < n2; i++) {
    const t = i / (n2 - 1);
    const kok = ara([ox * 0.9, oy, oz], bilek, t);
    const boy = o.en * (0.82 + 0.16 * t);
    parcalar.push(tuy(o.tel, [kok[0], kok[1] - o.r * 0.25 - i * o.r * 0.012, kok[2]], [kok[0] + boy * (0.05 + t * 0.16), kok[1] - o.r * 0.5, kok[2] - boy], (o.acik * 0.4 * 1.75) / n2, { ucRengi: o.uc, eklem: "kanatSag", kivrim: 0.07 }));
  }
  const n1 = o.tel1 ?? 9;
  for (let i = 0; i < n1; i++) {
    const t = i / (n1 - 1);
    const kok = ara(bilek, el, t);
    const aci = 1.32 - 1.14 * Math.pow(t, 0.9);
    const boy = o.en * (1.0 + 0.05 * t) + (o.acik * 0.42 - o.en * 0.55) * Math.sin(t * 2.2);
    parcalar.push(
      tuy(o.tel, [kok[0], kok[1] - o.r * 0.2 + i * o.r * 0.02, kok[2]], [kok[0] + Math.cos(aci) * boy, kok[1] + o.acik * 0.05 * t, kok[2] - Math.sin(aci) * boy], (o.acik * 0.34 * 1.55) / n1, { ucRengi: o.uc, eklem: "kanatSagUc", kivrim: 0.09, isiyan: false }),
    );
  }
  // Üst örtüler: iki kat, kolun üstünden arkaya yatar.
  for (const [kat, uzunluk] of [0.58, 0.34].entries()) {
    const n = 11 - kat;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const disarda = t > 0.6;
      const kok = disarda ? ara(bilek, el, (t - 0.6) / 0.42) : ara([ox * 0.8, oy, oz], bilek, t / 0.6);
      const boy = o.en * uzunluk * (1 - t * 0.12);
      const sap = 0.06 + t * 0.75;
      parcalar.push(
        tuy(o.ortu, [kok[0], kok[1] + o.r * (0.45 + kat * 0.3), kok[2] + o.r * 0.7], [kok[0] + Math.sin(sap) * boy, kok[1] + o.r * (0.12 + kat * 0.2), kok[2] - Math.cos(sap) * boy], (o.acik * 0.66 * 1.9) / n, { ucRengi: kat === 0 ? o.tel : o.ortu, eklem: disarda ? "kanatSagUc" : "kanatSag", kivrim: 0.1, kubbe: 0.2 }),
      );
    }
  }
  if (o.isiyanUc) {
    for (let i = 0; i < 4; i++) {
      const t = 0.55 + i * 0.15;
      const kok = ara(bilek, el, t);
      const aci = 1.32 - 1.14 * Math.pow(t, 0.9);
      const boy = o.en + (o.acik * 0.42 - o.en * 0.5) * Math.sin(t * 2.2);
      const c = Math.cos(aci);
      const s = Math.sin(aci);
      parcalar.push(tuy(o.uc, [kok[0] + c * boy * 0.62, kok[1] + o.acik * 0.025, kok[2] - s * boy * 0.62], [kok[0] + c * boy * 1.1, kok[1] + o.acik * 0.05 * t, kok[2] - s * boy * 1.1], (o.acik * 0.3) / n1, { eklem: "kanatSagUc", isiyan: true }));
    }
  }
  return {
    eklemler: { kanatSag: o.omuz, kanatSol: aynaUclu(o.omuz), kanatSagUc: bilek, kanatSolUc: aynaUclu(bilek) },
    parcalar: iki(...parcalar),
  };
}

/** Yarasa ya da ejder kanadı: kol, parmak kemikleri ve aralarına gerilen zar. */
export function zarKanadi(o: { omuz: Uclu; bilek: Uclu; parmaklar: Uclu[]; govde: Uclu; kol: string; zar: string; uc: string; r: number; tirnak?: string; isiyan?: boolean; doku?: Doku }): Bolum {
  const { omuz, bilek, parmaklar, govde, r } = o;
  const ara = (a: Uclu, b: Uclu, t: number): Uclu => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const dirsek = ara(omuz, bilek, 0.5);
  const parcalar: Parca[] = [
    boru(o.kol, [[omuz[0] * 0.5, omuz[1], omuz[2], r * 1.3], [dirsek[0], dirsek[1] - r * 0.4, dirsek[2] - r, r], [...bilek, r * 0.72]], { eklem: "kanatSag" }),
    ...parmaklar.map((p, i) => {
      const orta = ara(bilek, p, 0.5);
      return diken(o.kol, [[...bilek, r * 0.55], [orta[0], orta[1] + r * 0.6, orta[2], r * 0.34], [...p, r * 0.08]], { eklem: "kanatSagUc", kenar: 7, doku: o.doku ?? "deri", ...(i === 0 ? {} : {}) });
    }),
  ];
  if (o.tirnak) parcalar.push(diken(o.tirnak, [[bilek[0], bilek[1], bilek[2] + r * 0.3, r * 0.5], [bilek[0] + r, bilek[1] + r * 0.6, bilek[2] + r * 2, r * 0.34], [bilek[0] + r * 1.6, bilek[1] - r * 0.4, bilek[2] + r * 3, r * 0.03]], { eklem: "kanatSagUc", kenar: 7 }));
  // Sütunlar gövdeden kanat ucuna; kemiklerin arasında kenar içeri çekilir.
  const iceri = (a: Uclu, b: Uclu, kok: Uclu): Uclu => ara(ara(a, b, 0.5), kok, 0.17);
  const ters = [...parmaklar].reverse();
  const sutunlar: Array<readonly [Uclu, Uclu, boolean]> = [
    [omuz, govde, false],
    [dirsek, iceri(govde, ters[0]!, dirsek), false],
  ];
  ters.forEach((p, i) => {
    sutunlar.push([bilek, p, true]);
    const sonraki = ters[i + 1];
    if (sonraki) sutunlar.push([bilek, iceri(p, sonraki, bilek), true]);
  });
  const satir = (t: number, secim: typeof sutunlar): Uclu[] =>
    secim.map(([a, b], i) => {
      const n = ara(a, b, t);
      return [n[0], n[1] - Math.sin(t * Math.PI) * r * (i % 2 === 1 ? 1.1 : 0.2), n[2]];
    });
  const ic = sutunlar.slice(0, 3);
  const dis = sutunlar.slice(2);
  const izgara = (secim: typeof sutunlar): Uclu[][] => [0, 0.35, 0.7, 1].map((t) => satir(t, secim));
  parcalar.push(
    zar(o.zar, izgara(ic), { ucRengi: o.uc, eklem: "kanatSag", ucEklemi: "kanatSagUc", gecis: "t", isiyan: o.isiyan, doku: o.doku, ucSiniri: 2 }),
    zar(o.zar, izgara(dis), { ucRengi: o.uc, eklem: "kanatSagUc", isiyan: o.isiyan, doku: o.doku, kemik: true }),
  );
  return {
    eklemler: { kanatSag: omuz, kanatSol: aynaUclu(omuz), kanatSagUc: bilek, kanatSolUc: aynaUclu(bilek) },
    parcalar: iki(...parcalar),
  };
}

/** Bölümlerin eklemlerini ve parçalarını birleştirir. */
export function topla(...bolumler: Bolum[]): Bolum {
  return {
    eklemler: Object.assign({}, ...bolumler.map((b) => b.eklemler)) as Eklemler,
    parcalar: bolumler.flatMap((b) => b.parcalar),
  };
}

/** Görünümün bütün ölçülerini aynı oranda büyütür ya da küçültür. */
export function olcekle(g: YarenGorunumu, s: number): YarenGorunumu {
  const u = (v: Uclu): Uclu => [v[0] * s, v[1] * s, v[2] * s];
  const yol = (y: Yol): Yol => y.map((n) => [n[0] * s, n[1] * s, n[2] * s, n[3] * s] as const);
  const parcalar = g.parcalar.map((p): Parca => {
    switch (p.tur) {
      case "top":
      case "kutu":
        return { ...p, yer: u(p.yer), boy: u(p.boy), kaynas: p.kaynas === undefined ? undefined : p.kaynas * s };
      case "boya":
        return { ...p, yer: u(p.yer), boy: u(p.boy), yumusak: p.yumusak === undefined ? undefined : p.yumusak * s };
      case "oyuk":
        return { ...p, yer: u(p.yer), boy: u(p.boy) };
      case "boru":
        return { ...p, yol: yol(p.yol), kaynas: p.kaynas === undefined ? undefined : p.kaynas * s };
      case "diken":
        return { ...p, yol: yol(p.yol) };
      case "kristal":
        return { ...p, kok: u(p.kok), uc: u(p.uc), r: p.r * s };
      case "tuy":
        return { ...p, kok: u(p.kok), uc: u(p.uc), en: p.en * s };
      case "zar":
        return { ...p, izgara: p.izgara.map((satir) => satir.map(u)) };
      case "goz":
        return { ...p, yer: u(p.yer), r: p.r * s };
    }
  });
  return {
    ...g,
    parcalar,
    eklemler: Object.fromEntries(Object.entries(g.eklemler).map(([ad, yer]) => [ad, u(yer)])) as YarenGorunumu["eklemler"],
    kurkBoyu: g.kurkBoyu === undefined ? undefined : g.kurkBoyu * s,
    puruz: g.puruz === undefined ? undefined : g.puruz * s,
    ziplama: g.ziplama * s,
    binis: g.binis ? u(g.binis) : undefined,
    yaricap: g.yaricap * s,
    boy: g.boy * s,
  };
}
