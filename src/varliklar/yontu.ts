import { birim, eksenler, parcaSiniri, yoluSikla, type Vek } from "../kurallar/parcaOlcusu";
import { EBEVEYN, type Doku, type EklemAdi, type Parca, type YarenGorunumu, type Yol } from "../veri/yarenTuru";

/**
 * Yontu: yarenin gövdesini veriden, tek parça ve pürüzsüz bir ağ olarak yontar.
 * Etli parçalar (kas, boyun, bacak) uzaklık alanı olarak birbirine kaynar;
 * sert parçalar (boynuz, tırnak, tüy, göz) üstüne ayrıca eklenir. Görüntüden
 * bağımsızdır: yalnızca sayı dizileri üretir.
 */
export interface Yontu {
  konumlar: Float32Array;
  normaller: Float32Array;
  /** RGBA; gölgede kalan kıvrımlar (oluk, koltuk altı) koyulaştırılmıştır. */
  renkler: Float32Array;
  /** Yüzey dokusunun ağırlıkları: kürk, pul, kaya, tüy. */
  dokular: Float32Array;
  /** Parlaklık, ışıma, geçirgenlik ve (kürk katlarında) katın yüksekliği. */
  ozellikler: Float32Array;
  kemikler: Float32Array;
  agirliklar: Float32Array;
  ucgenler: Uint32Array;
  /** Kemik sırası; `kemikler` bu listedeki yeri gösterir. */
  eklemler: EklemAdi[];
  /** Bütün köşeleri içine alan kutu. */
  enAz: [number, number, number];
  enCok: [number, number, number];
}

type Uclu = readonly [number, number, number];
type Uzaklik = (x: number, y: number, z: number) => number;

const DOKU_AGIRLIGI: Record<Doku, readonly [number, number, number, number, number]> = {
  // kürk, pul, kaya, tüy, parlaklık
  deri: [0, 0, 0, 0, 0.22],
  islak: [0, 0, 0, 0, 0.75],
  kurk: [1, 0, 0, 0, 0.05],
  pul: [0, 1, 0, 0, 0.4],
  kaya: [0, 0, 1, 0, 0.06],
  tuy: [0, 0, 0, 1, 0.12],
  buz: [0, 0, 0.12, 0, 1],
  boynuz: [0, 0, 0.1, 0, 0.5],
  yaprak: [0, 0, 0, 0.35, 0.25],
  agac: [0.25, 0, 0.75, 0, 0.04],
};

// ---------------------------------------------------------------------------
// Sayısal yardımcılar
// ---------------------------------------------------------------------------

function sayi3(x: number, y: number, z: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Yumuşak değer gürültüsü (-1..1). */
function gurultu(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const yumusat = (t: number): number => t * t * (3 - 2 * t);
  const u = yumusat(x - xi);
  const v = yumusat(y - yi);
  const w = yumusat(z - zi);
  let toplam = 0;
  for (let i = 0; i < 8; i++) {
    const a = i & 1;
    const b = (i >> 1) & 1;
    const c = (i >> 2) & 1;
    toplam += sayi3(xi + a, yi + b, zi + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w);
  }
  return toplam * 2 - 1;
}

/** İki uzaklığı `k` genişliğinde kaynaştırır. */
function kaynastir(a: number, b: number, k: number): number {
  const h = k - Math.abs(a - b);
  return h <= 0 ? Math.min(a, b) : Math.min(a, b) - (h * h) / (4 * k);
}

function carp(a: Vek, b: Vek): Vek {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

// ---------------------------------------------------------------------------
// Etli parçaların uzaklık alanı
// ---------------------------------------------------------------------------

interface Etli {
  d: Uzaklik;
  eklem: number;
  renk: Uclu;
  doku: Doku;
  isima: number;
  k: number;
  /** En ince yarı kalınlığı; ızgara bundan sık olmalıdır. */
  ince: number;
  enAz: Vek;
  enCok: Vek;
}

function yumru(yer: Uclu, boy: Uclu, donus?: Uclu): Uzaklik {
  const [ex, ey, ez] = eksenler(donus);
  const ax = 2 / boy[0];
  const ay = 2 / boy[1];
  const az = 2 / boy[2];
  const taban = Math.min(boy[0], boy[1], boy[2]) / 2;
  return (x, y, z) => {
    const px = x - yer[0];
    const py = y - yer[1];
    const pz = z - yer[2];
    const u = (px * ex[0] + py * ex[1] + pz * ex[2]) * ax;
    const v = (px * ey[0] + py * ey[1] + pz * ey[2]) * ay;
    const w = (px * ez[0] + py * ez[1] + pz * ez[2]) * az;
    const k0 = Math.hypot(u, v, w);
    if (k0 < 0.05) return -taban;
    const k1 = Math.hypot(u * ax, v * ay, w * az);
    return (k0 * (k0 - 1)) / k1;
  };
}

function kutu(yer: Uclu, boy: Uclu, yuvar: number, donus?: Uclu): Uzaklik {
  const [ex, ey, ez] = eksenler(donus);
  const r = Math.min(boy[0], boy[1], boy[2]) * 0.5 * yuvar;
  const [hx, hy, hz] = [boy[0] / 2 - r, boy[1] / 2 - r, boy[2] / 2 - r];
  return (x, y, z) => {
    const px = x - yer[0];
    const py = y - yer[1];
    const pz = z - yer[2];
    const u = Math.abs(px * ex[0] + py * ex[1] + pz * ex[2]) - hx;
    const v = Math.abs(px * ey[0] + py * ey[1] + pz * ey[2]) - hy;
    const w = Math.abs(px * ez[0] + py * ez[1] + pz * ez[2]) - hz;
    return Math.hypot(Math.max(u, 0), Math.max(v, 0), Math.max(w, 0)) + Math.min(Math.max(u, v, w), 0) - r;
  };
}

function boru(yol: Yol, basik: Uclu): Uzaklik {
  const noktalar = yoluSikla(yol, yol.length > 2 ? 5 : 1);
  const adet = noktalar.length - 1;
  const [sx, sy, sz] = basik;
  const enAz = Math.min(sx, sy, sz);
  // Yassı kesit, uzayı o yönde gererek elde edilir; yol da aynı uzayda ölçülür ki yüzey boğumlanmasın.
  const veri = new Float64Array(adet * 9);
  for (let i = 0; i < adet; i++) {
    const a = noktalar[i]!;
    const b = noktalar[i + 1]!;
    const dx = (b[0] - a[0]) / sx;
    const dy = (b[1] - a[1]) / sy;
    const dz = (b[2] - a[2]) / sz;
    veri.set([a[0] / sx, a[1] / sy, a[2] / sz, a[3], dx, dy, dz, b[3] - a[3], 1 / (dx * dx + dy * dy + dz * dz || 1)], i * 9);
  }
  return (x, y, z) => {
    const ux = x / sx;
    const uy = y / sy;
    const uz = z / sz;
    let en = Infinity;
    for (let i = 0; i < veri.length; i += 9) {
      const px = ux - veri[i]!;
      const py = uy - veri[i + 1]!;
      const pz = uz - veri[i + 2]!;
      const dx = veri[i + 4]!;
      const dy = veri[i + 5]!;
      const dz = veri[i + 6]!;
      let t = (px * dx + py * dy + pz * dz) * veri[i + 8]!;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const u = px - dx * t;
      const v = py - dy * t;
      const w = pz - dz * t;
      const d = Math.sqrt(u * u + v * v + w * w) - veri[i + 3]! - veri[i + 7]! * t;
      if (d < en) en = d;
    }
    return en * enAz;
  };
}

// ---------------------------------------------------------------------------
// Ağ biriktirici
// ---------------------------------------------------------------------------

class Biriktirici {
  konum: number[] = [];
  normal: number[] = [];
  renk: number[] = [];
  doku: number[] = [];
  ozellik: number[] = [];
  kemik: number[] = [];
  agirlik: number[] = [];
  ucgen: number[] = [];

  get adet(): number {
    return this.konum.length / 3;
  }

  kose(p: Uclu, n: Uclu, renk: Uclu, doku: Doku, eklem: number, isima = 0, gecirgen = 0): number {
    const d = DOKU_AGIRLIGI[doku];
    this.konum.push(p[0], p[1], p[2]);
    this.normal.push(n[0], n[1], n[2]);
    this.renk.push(renk[0], renk[1], renk[2], 1);
    this.doku.push(d[0], d[1], d[2], d[3]);
    this.ozellik.push(d[4], isima, gecirgen, 0);
    this.kemik.push(eklem, 0, 0, 0);
    this.agirlik.push(1, 0, 0, 0);
    return this.adet - 1;
  }

  /** Üçgenin yönü sonda köşelerin normaline bakılarak düzeltilir. */
  uc(a: number, b: number, c: number): void {
    this.ucgen.push(a, b, c);
  }

  dort(a: number, b: number, c: number, d: number): void {
    this.uc(a, b, c);
    this.uc(a, c, d);
  }
}

const karistir = (a: Uclu, b: Uclu, t: number): Vek => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const koyult = (a: Uclu, t: number): Vek => [a[0] * t, a[1] * t, a[2] * t];

// ---------------------------------------------------------------------------
// Sert parçalar
// ---------------------------------------------------------------------------

/** Yol boyunca süpürülen, ucu sivrilen boru: boynuz, tırnak, diş, diken. */
function dikenAgi(b: Biriktirici, parca: Extract<Parca, { tur: "diken" }>, renk: Uclu, ucRengi: Uclu, eklem: number): void {
  const kenar = parca.kenar ?? 8;
  const yol = yoluSikla(parca.yol, parca.yol.length > 2 ? 5 : 3);
  const [bx, by] = parca.basik ?? [1, 1];
  let onceki: number[] = [];
  let yan: Vek = [1, 0, 0];
  yol.forEach((p, i) => {
    const oncesi = yol[Math.max(0, i - 1)]!;
    const sonrasi = yol[Math.min(yol.length - 1, i + 1)]!;
    const yon = birim([sonrasi[0] - oncesi[0], sonrasi[1] - oncesi[1], sonrasi[2] - oncesi[2]]);
    if (i === 0) yan = Math.abs(yon[0]) > 0.9 ? birim(carp(yon, [0, 1, 0])) : birim(carp([yon[0], yon[1], yon[2]], [0, 0, 1].map((v, e) => (Math.abs(yon[2]) > 0.9 ? [0, 1, 0][e]! : v)) as Vek));
    const ust = birim(carp(yan, yon));
    yan = birim(carp(yon, ust));
    const t = i / (yol.length - 1);
    // Yivli boynuzda halkalar kabarır ve araları koyulaşır.
    const halka = parca.yiv ? 0.5 + 0.5 * Math.sin(t * parca.yiv * Math.PI * 2) : 1;
    const r = Math.max(0.0001, p[3]) * (parca.yiv ? 0.94 + 0.09 * halka : 1);
    const boya = koyult(karistir(renk, ucRengi, Math.pow(t, 1.5)), parca.yiv ? 0.78 + 0.22 * halka : 0.82 + 0.18 * Math.min(1, t * 4));
    const sira: number[] = [];
    for (let k = 0; k < kenar; k++) {
      const aci = (k / kenar) * Math.PI * 2;
      const c = Math.cos(aci);
      const s = Math.sin(aci);
      const n: Vek = [yan[0] * c + ust[0] * s, yan[1] * c + ust[1] * s, yan[2] * c + ust[2] * s];
      sira.push(
        b.kose(
          [p[0] + (yan[0] * c * bx + ust[0] * s * by) * r, p[1] + (yan[1] * c * bx + ust[1] * s * by) * r, p[2] + (yan[2] * c * bx + ust[2] * s * by) * r],
          birim([n[0] + yon[0] * 0.15, n[1] + yon[1] * 0.15, n[2] + yon[2] * 0.15]),
          boya,
          parca.doku ?? "boynuz",
          eklem,
          parca.isiyan ? 1 : 0,
        ),
      );
    }
    if (onceki.length > 0) for (let k = 0; k < kenar; k++) b.dort(onceki[k]!, onceki[(k + 1) % kenar]!, sira[(k + 1) % kenar]!, sira[k]!);
    onceki = sira;
  });
  const son = yol[yol.length - 1]!;
  const once = yol[yol.length - 2]!;
  const yon = birim([son[0] - once[0], son[1] - once[1], son[2] - once[2]]);
  const uc = b.kose([son[0] + yon[0] * son[3], son[1] + yon[1] * son[3], son[2] + yon[2] * son[3]], yon, ucRengi, parca.doku ?? "boynuz", eklem, parca.isiyan ? 1 : 0);
  for (let k = 0; k < kenar; k++) b.uc(onceki[k]!, onceki[(k + 1) % kenar]!, uc);
}

/** Altıgen gövdeli, sivri uçlu, düz yüzlü kristal. */
function kristalAgi(b: Biriktirici, parca: Extract<Parca, { tur: "kristal" }>, renk: Uclu, ucRengi: Uclu, eklem: number): void {
  const kenar = parca.kenar ?? 6;
  const { kok, uc, r } = parca;
  const yon = birim([uc[0] - kok[0], uc[1] - kok[1], uc[2] - kok[2]]);
  const yan = birim(carp(yon, Math.abs(yon[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]));
  const ust = birim(carp(yan, yon));
  const halka = (t: number, kalinlik: number, donme: number): Vek[] =>
    Array.from({ length: kenar }, (_, k) => {
      const aci = (k / kenar) * Math.PI * 2 + donme;
      // Yüzlerin genişliği eşit değildir; doğal kristaller gibi.
      const pay = kalinlik * (0.86 + 0.28 * sayi3(k, Math.round(r * 971), 7));
      const c = Math.cos(aci) * pay;
      const s = Math.sin(aci) * pay;
      return [0, 1, 2].map((e) => kok[e]! + (uc[e]! - kok[e]!) * t + yan[e]! * c + ust[e]! * s) as Vek;
    });
  const alt = halka(-0.06, r * 0.86, 0);
  const orta = halka(0.62, r, 0);
  const tepe: Vek = [uc[0], uc[1], uc[2]];
  const yuz = (noktalar: Vek[], renkler: Vek[]): void => {
    const [p0, p1, p2] = noktalar as [Vek, Vek, Vek];
    let n = birim(carp([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]]));
    const disa: Vek = [p0[0] + p2[0] - kok[0] - uc[0], p0[1] + p2[1] - kok[1] - uc[1], p0[2] + p2[2] - kok[2] - uc[2]];
    if (n[0] * disa[0] + n[1] * disa[1] + n[2] * disa[2] < 0) n = [-n[0], -n[1], -n[2]];
    const ilk = noktalar.map((p, i) => b.kose(p, n, renkler[i]!, parca.doku ?? "buz", eklem, parca.isiyan ? 0.75 : 0, 0.5));
    for (let i = 2; i < ilk.length; i++) b.uc(ilk[0]!, ilk[i - 1]!, ilk[i]!);
  };
  for (let k = 0; k < kenar; k++) {
    const n = (k + 1) % kenar;
    const ton = 0.8 + 0.35 * sayi3(k, 3, Math.round(r * 613));
    const dip = koyult(renk, 0.6 * ton);
    const ust1 = koyult(karistir(renk, ucRengi, 0.4), ton);
    yuz([alt[k]!, alt[n]!, orta[n]!, orta[k]!], [dip, dip, ust1, ust1]);
    yuz([orta[k]!, orta[n]!, tepe], [ust1, ust1, koyult(ucRengi, 0.9 + ton * 0.15)]);
  }
}

/** Kıvrık, iki yüzlü tüy ya da yaprak; ortasında sapı, ucunda ayrı rengi vardır. */
function tuyAgi(b: Biriktirici, parca: Extract<Parca, { tur: "tuy" }>, renk: Uclu, ucRengi: Uclu, eklem: number, ucEklemi: number): void {
  const { kok, uc } = parca;
  const yon: Vek = [uc[0] - kok[0], uc[1] - kok[1], uc[2] - kok[2]];
  const boy = Math.hypot(yon[0], yon[1], yon[2]);
  const d = birim(yon);
  const ustIstek = birim([...(parca.ust ?? [0, 1, 0])] as Vek);
  const yan = birim(carp(ustIstek, d));
  const ust = birim(carp(d, yan));
  const kivrim = (parca.kivrim ?? 0.08) * boy;
  const kubbe = (parca.kubbe ?? 0.12) * parca.en;
  const satir = 8;
  const bicim = parca.bicim ?? "tuy";
  const enlik = (t: number): number =>
    bicim === "yaprak"
      ? Math.sin(Math.pow(t, 0.75) * Math.PI) * 0.98 + 0.03 * (1 - t)
      : bicim === "yelpaze"
        ? 0.12 + 0.88 * Math.pow(Math.sin(Math.min(1, t * 1.06) * Math.PI * 0.62), 1.3) * (t > 0.9 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.9) / 0.1, 2))) * 0.65 + 0.35 : 1)
        : (t < 0.14 ? 0.18 + t * 5.4 : 0.94 + 0.06 * Math.sin(t * 9)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, t - 0.5) / 0.5, 2.6)));
  for (const yuz of [1, -1]) {
    let onceki: number[] = [];
    for (let i = 0; i <= satir; i++) {
      const t = i / satir;
      const yari = enlik(t) * parca.en * 0.5;
      const kalk = Math.sin(t * Math.PI) * kivrim * (parca.sarkik ? 0 : 1) + (parca.sarkik ? -t * t * kivrim : 0);
      const govde = karistir(renk, ucRengi, Math.max(0, (t - 0.45) / 0.55) ** 1.4);
      const sira: number[] = [];
      for (const [j, k] of [-1, -0.5, 0, 0.5, 1].entries()) {
        const x = k * yari;
        const y = kalk + kubbe * (1 - k * k) * enlik(t) + yuz * parca.en * 0.008;
        const p: Vek = [0, 1, 2].map((e) => kok[e]! + d[e]! * boy * t + yan[e]! * x + ust[e]! * y) as Vek;
        const egim = (-2 * kubbe * k) / Math.max(0.0001, parca.en * 0.5);
        const n = birim([0, 1, 2].map((e) => (ust[e]! - yan[e]! * egim * 0.6) * yuz) as Vek);
        const damar = j === 2 ? 0.72 : 0.92 + 0.12 * Math.abs(k);
        const dip = 0.6 + 0.4 * Math.min(1, t * 3);
        const ton = koyult(govde, damar * dip * (yuz < 0 ? 0.8 : 1));
        // Kanat ucu eklemi olan tüyün ucu o ekleme de bağlanır; kanat kıvrılınca esner.
        sira.push(b.kose(p, n, ton, (parca.doku ?? "tuy") === "tuy" ? "yaprak" : parca.doku!, t > 0.5 ? ucEklemi : eklem, parca.isiyan ? 0.8 : 0, 0.55));
      }
      if (onceki.length > 0) for (let k = 0; k < 4; k++) b.dort(onceki[k]!, onceki[k + 1]!, sira[k + 1]!, sira[k]!);
      onceki = sira;
    }
  }
}

/** Kontrol noktalarından gerilen ince zar: yarasa kanadı, yüzgeç, yelken. */
function zarAgi(b: Biriktirici, parca: Extract<Parca, { tur: "zar" }>, renk: Uclu, ucRengi: Uclu, eklemSirasi: (ad: EklemAdi) => number, eklem: number): void {
  const izgara = parca.izgara;
  const sik = 3;
  // Önce sütun, sonra satır yönünde yumuşatılır.
  const satirlar = izgara.map((satir) => yoluSikla(satir.map((n) => [n[0], n[1], n[2], 0] as const), sik));
  const sutun = satirlar[0]!.length;
  const noktalar: Vek[][] = [];
  const dikey = Array.from({ length: sutun }, (_, j) => yoluSikla(satirlar.map((satir) => satir[j]!), sik));
  const satirSayisi = dikey[0]!.length;
  for (let i = 0; i < satirSayisi; i++) noktalar.push(dikey.map((s) => [s[i]![0], s[i]![1], s[i]![2]]));
  const normal = (i: number, j: number): Vek => {
    const a = noktalar[Math.min(satirSayisi - 1, i + 1)]![j]!;
    const c = noktalar[Math.max(0, i - 1)]![j]!;
    const d = noktalar[i]![Math.min(sutun - 1, j + 1)]!;
    const e = noktalar[i]![Math.max(0, j - 1)]!;
    return birim(carp([a[0] - c[0], a[1] - c[1], a[2] - c[2]], [d[0] - e[0], d[1] - e[1], d[2] - e[2]]));
  };
  for (const yuz of [1, -1]) {
    const ilk = b.adet;
    for (let i = 0; i < satirSayisi; i++) {
      for (let j = 0; j < sutun; j++) {
        const n = normal(i, j);
        const p = noktalar[i]![j]!;
        const t = i / (satirSayisi - 1);
        const u = j / (sutun - 1);
        // Kemiklerin üstü koyu, araları açık; kenara doğru uç rengine döner.
        const kemik = parca.kemik ? Math.pow(Math.abs(Math.cos(u * Math.PI * (izgara[0]!.length - 1))), 6) : 0;
        const boya = koyult(karistir(renk, ucRengi, Math.pow(parca.gecis === "u" ? u : t, 1.6)), 1 - kemik * 0.32);
        const agirlikli = parca.ucEklemi && (parca.gecis === "u" ? u : t) > (parca.ucSiniri ?? 0.5) ? eklemSirasi(parca.ucEklemi) : eklem;
        b.kose([p[0] + n[0] * yuz * 0.002, p[1] + n[1] * yuz * 0.002, p[2] + n[2] * yuz * 0.002], [n[0] * yuz, n[1] * yuz, n[2] * yuz], boya, parca.doku ?? "deri", agirlikli, parca.isiyan ? 0.7 : 0, 0.8);
      }
    }
    for (let i = 0; i < satirSayisi - 1; i++)
      for (let j = 0; j < sutun - 1; j++) b.dort(ilk + i * sutun + j, ilk + i * sutun + j + 1, ilk + (i + 1) * sutun + j + 1, ilk + (i + 1) * sutun + j);
  }
}

/** Göz: beyazı, halkalı irisi, bebeği ve ışığı olan küre; üstünde ve altında kapağı. */
function gozAgi(b: Biriktirici, parca: Extract<Parca, { tur: "goz" }>, iris: Uclu, kapak: Uclu | null, eklem: number): void {
  const { yer, r } = parca;
  const bakis = birim([...parca.bakis] as Vek);
  const yan = birim(carp([0, 1, 0], bakis));
  const ust = birim(carp(bakis, yan));
  const irisAcisi = parca.irisBoyu ?? 0.78;
  const bebekAcisi = irisAcisi * (parca.bebek === "yarik" ? 0.56 : 0.44);
  const beyaz: Uclu = parca.beyaz ?? [0.93, 0.92, 0.88];
  const isima = parca.isiyan ? 0.85 : 0;
  // Halkaların açıları renk sınırlarına denk gelir ki kenarlar keskin kalsın.
  const halkalar: Array<{ aci: number; tip: "bebek" | "iris" | "halka" | "beyaz" }> = [
    { aci: 0, tip: "bebek" },
    { aci: bebekAcisi * 0.6, tip: "bebek" },
    { aci: bebekAcisi, tip: "bebek" },
    { aci: bebekAcisi * 1.04, tip: "iris" },
    { aci: irisAcisi * 0.86, tip: "iris" },
    { aci: irisAcisi, tip: "halka" },
    { aci: irisAcisi * 1.05, tip: "beyaz" },
    { aci: 1.2, tip: "beyaz" },
    { aci: 1.6, tip: "beyaz" },
    { aci: 2.1, tip: "beyaz" },
  ];
  const dilim = 20;
  let onceki: number[] = [];
  for (const { aci, tip } of halkalar) {
    const sira: number[] = [];
    for (let k = 0; k < dilim; k++) {
      const a = (k / dilim) * Math.PI * 2;
      // Dikey bebek: yanlara dar, yukarı aşağı uzun.
      const dar = parca.bebek === "yarik" && tip === "bebek" ? (Math.abs(Math.sin(a)) * 1.25 + 0.16) : 1;
      const teta = aci * (tip === "bebek" ? dar : 1);
      const c = Math.sin(teta) * Math.cos(a);
      const s = Math.sin(teta) * Math.sin(a);
      const o = Math.cos(teta);
      const n = birim([0, 1, 2].map((e) => bakis[e]! * o + yan[e]! * c + ust[e]! * s) as Vek);
      const lif = 0.86 + 0.28 * sayi3(k, 11, 5);
      const boya: Vek =
        tip === "bebek" ? [0.015, 0.015, 0.02] : tip === "iris" ? koyult(iris, (aci < irisAcisi * 0.7 ? 1.5 : 1.05) * lif * (s > 0.2 ? 0.75 : 1.3)) : tip === "halka" ? koyult(iris, 0.28) : koyult(beyaz, s > 0.35 ? 0.7 : 0.95);
      const kabarik = teta < irisAcisi ? 1.03 : 1;
      sira.push(b.kose([yer[0] + n[0] * r * kabarik, yer[1] + n[1] * r * kabarik, yer[2] + n[2] * r * kabarik], n, boya, "buz", eklem, tip === "iris" ? isima : 0));
    }
    if (onceki.length > 0) for (let k = 0; k < dilim; k++) b.dort(onceki[k]!, onceki[(k + 1) % dilim]!, sira[(k + 1) % dilim]!, sira[k]!);
    onceki = sira;
  }
  // Korneadaki ışık: bakışa canlılık verir.
  for (const [ox, oy, boy] of [
    [-0.34, 0.42, 0.2],
    [0.3, -0.3, 0.09],
  ] as const) {
    const m = birim([0, 1, 2].map((e) => bakis[e]! + yan[e]! * ox + ust[e]! * oy) as Vek);
    const orta = b.kose([yer[0] + m[0] * r * 1.06, yer[1] + m[1] * r * 1.06, yer[2] + m[2] * r * 1.06], m, [1, 1, 1], "buz", eklem, 1);
    const cember: number[] = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const q = birim([0, 1, 2].map((e) => m[e]! + (yan[e]! * Math.cos(a) + ust[e]! * Math.sin(a)) * boy) as Vek);
      cember.push(b.kose([yer[0] + q[0] * r * 1.045, yer[1] + q[1] * r * 1.045, yer[2] + q[2] * r * 1.045], m, [1, 1, 1], "buz", eklem, 1));
    }
    for (let k = 0; k < 8; k++) b.uc(orta, cember[k]!, cember[(k + 1) % 8]!);
  }
  if (!kapak) return;
  // Kapaklar: üstteki gözü biraz örter, alttaki ince bir kıvrımdır. Kızgın bakışta üst kapak içe eğilir.
  const kizgin = parca.kizgin ?? 0;
  const icYan = yer[0] >= 0 ? -1 : 1;
  for (const [yon, ortme, kalinlik] of [
    [1, parca.kapali ?? 0.34, 1.13],
    [-1, 0.16, 1.1],
  ] as const) {
    let once: number[] = [];
    for (let i = 0; i <= 5; i++) {
      const sira: number[] = [];
      for (let k = 0; k <= 12; k++) {
        const boylam = (k / 12 - 0.5) * Math.PI * 1.12;
        const kenarDususu = Math.cos(boylam);
        const egiklik = yon > 0 ? kizgin * Math.sin(boylam) * icYan : 0;
        const sinir = (1 - ortme * 1.25) * 0.85 * kenarDususu - egiklik * 0.45;
        const enlem = sinir + (i / 5) * (1.75 - sinir);
        const n = birim([0, 1, 2].map((e) => bakis[e]! * Math.cos(enlem) * Math.cos(boylam) + yan[e]! * Math.sin(boylam) * Math.cos(enlem * 0.85) + ust[e]! * Math.sin(enlem) * yon) as Vek);
        const s = r * (kalinlik + (i === 0 ? -0.05 : 0.02 * Math.min(i, 2)));
        const golge = i === 0 ? 0.35 : i === 1 ? 0.75 : 1;
        sira.push(b.kose([yer[0] + n[0] * s, yer[1] + n[1] * s, yer[2] + n[2] * s], n, koyult(kapak, golge), "deri", eklem));
      }
      if (once.length > 0) for (let k = 0; k < 12; k++) b.dort(once[k]!, once[k + 1]!, sira[k + 1]!, sira[k]!);
      once = sira;
    }
  }
}

// ---------------------------------------------------------------------------
// Yontma
// ---------------------------------------------------------------------------

/**
 * Görünümü tek ağa yontar.
 * @param ayrinti En uzun kenardaki ızgara gözü sayısı; büyüdükçe pürüzsüzleşir ve ağırlaşır.
 */
export function yont(gorunum: YarenGorunumu, ayrinti = 92): Yontu {
  const eklemler = (Object.keys(EBEVEYN) as EklemAdi[]).filter((ad) => gorunum.eklemler[ad]);
  const eklemSirasi = (ad: EklemAdi): number => {
    let aranan: EklemAdi | null = ad;
    while (aranan && !eklemler.includes(aranan)) aranan = EBEVEYN[aranan];
    return Math.max(0, eklemler.indexOf(aranan ?? "govde"));
  };
  const ebeveyn = eklemler.map((ad) => {
    if (ad === "govde") return -1;
    const ust = ad === "ozel" ? (gorunum.ozel?.ebeveyn ?? "govde") : EBEVEYN[ad]!;
    return eklemSirasi(ust);
  });
  const renk = (ad: string): Uclu => {
    const bulunan = gorunum.renkler[ad];
    if (!bulunan) throw new Error(`Görünümde "${ad}" adlı renk yok`);
    return bulunan;
  };
  const varsayilan = gorunum.doku ?? "deri";
  const b = new Biriktirici();

  const etliler: Etli[] = [];
  const oyuklar: Array<{ d: Uzaklik; k: number; renk: Uclu | null }> = [];
  const boyalar: Array<{ d: Uzaklik; renk: Uclu; yumusak: number; doku: Doku | null; eklem: number | null; isima: number; parca: Extract<Parca, { tur: "boya" }> }> = [];
  for (const parca of gorunum.parcalar) {
    if (parca.tur === "top" || parca.tur === "boru" || parca.tur === "kutu") {
      const d =
        parca.tur === "top" ? yumru(parca.yer, parca.boy, parca.donus) : parca.tur === "kutu" ? kutu(parca.yer, parca.boy, parca.yuvar ?? 0.45, parca.donus) : boru(parca.yol, parca.basik ?? [1, 1, 1]);
      const ince =
        parca.tur === "boru" ? Math.min(...parca.yol.map((n) => n[3])) * Math.min(...(parca.basik ?? [1])) : Math.min(...parca.boy) / 2;
      const kalin = parca.tur === "boru" ? Math.max(...parca.yol.map((n) => n[3])) : ince;
      etliler.push({
        d,
        eklem: eklemSirasi(parca.eklem ?? "govde"),
        renk: renk(parca.renk),
        doku: parca.doku ?? varsayilan,
        isima: parca.isiyan ? 0.85 : 0,
        k: parca.kaynas ?? kalin * 0.55,
        ince,
        ...parcaSiniri(parca),
      });
    } else if (parca.tur === "oyuk") {
      oyuklar.push({ d: yumru(parca.yer, parca.boy, parca.donus), k: Math.min(...parca.boy) * 0.3, renk: parca.renk ? renk(parca.renk) : null });
    } else if (parca.tur === "boya") {
      boyalar.push({
        d: yumru(parca.yer, parca.boy, parca.donus),
        renk: renk(parca.renk),
        yumusak: parca.yumusak ?? Math.min(...parca.boy) * 0.12,
        doku: parca.doku ?? null,
        eklem: parca.eklem ? eklemSirasi(parca.eklem) : null,
        isima: parca.isiyan ? 0.8 : 0,
        parca,
      });
    }
  }

  const enAz: Vek = [Infinity, Infinity, Infinity];
  const enCok: Vek = [-Infinity, -Infinity, -Infinity];
  for (const e of etliler)
    for (let i = 0; i < 3; i++) {
      enAz[i] = Math.min(enAz[i]!, e.enAz[i]!);
      enCok[i] = Math.max(enCok[i]!, e.enCok[i]!);
    }
  const enUzun = Math.max(enCok[0] - enAz[0], enCok[1] - enAz[1], enCok[2] - enAz[2]);
  const enInce = Math.min(...etliler.map((e) => e.ince));
  const goz = Math.max(enUzun / (ayrinti * 1.55), Math.min(enUzun / ayrinti, enInce * 0.95));

  const kacEklem = eklemler.length;
  const eklemK = eklemler.map((_, j) => Math.max(0.0001, ...etliler.filter((e) => e.eklem === j).map((e) => e.k)));
  const dj = new Float64Array(kacEklem);
  const kayaPuruzu = gorunum.puruz ?? 0;
  /** Verilen etli parçalardan toplam uzaklık; `dj` her eklemin kendi uzaklığını tutar. */
  const alan = (x: number, y: number, z: number, liste: readonly Etli[]): number => {
    dj.fill(1e6);
    let yakin = 1e6;
    let kayalik = false;
    for (const e of liste) {
      const d = e.d(x, y, z);
      dj[e.eklem] = kaynastir(dj[e.eklem]!, d, e.k);
      if (d < yakin) {
        yakin = d;
        kayalik = e.doku === "kaya" || e.doku === "agac";
      }
    }
    let toplam = 1e6;
    for (let j = 0; j < kacEklem; j++) {
      if (dj[j]! >= 1e6) continue;
      const ust = ebeveyn[j]!;
      const d = ust >= 0 && dj[ust]! < 1e6 ? kaynastir(dj[j]!, dj[ust]!, eklemK[j]!) : dj[j]!;
      if (d < toplam) toplam = d;
    }
    if (kayalik && kayaPuruzu > 0 && Math.abs(toplam) < kayaPuruzu * 6) {
      const s = 0.42 / kayaPuruzu;
      // Kırık taş: basamaklı büyük yüzler ve üstünde ince pürüz.
      const iri = gurultu(x * s * 0.3, y * s * 0.3, z * s * 0.3);
      toplam -= kayaPuruzu * (Math.abs(iri) * 1.7 - 0.5 + gurultu(x * s, y * s, z * s) * 0.4);
    }
    for (const oyuk of oyuklar) toplam = -kaynastir(-toplam, oyuk.d(x, y, z), oyuk.k);
    // Tabanlar yere düz basar.
    return Math.max(toplam, -y - 0.004);
  };

  // Izgara: yüzeyden uzak bloklar tek hesapla geçilir.
  const pay = goz * 2.5 + kayaPuruzu * 1.5 + 0.02 * enUzun;
  const bas: Vek = [enAz[0] - pay, enAz[1] - pay, enAz[2] - pay];
  const n = [0, 1, 2].map((i) => Math.ceil((enCok[i]! - enAz[i]! + pay * 2) / goz) + 1) as Vek;
  const [nx, ny, nz] = n;
  const degerler = new Float32Array(nx * ny * nz);
  const BLOK = 8;
  const yariKosegen = (BLOK * goz * Math.sqrt(3)) / 2;
  const kEnCok = Math.max(...etliler.map((e) => e.k));
  const bx = Math.ceil(nx / BLOK);
  const by = Math.ceil(ny / BLOK);
  const blokListeleri = new Map<number, Etli[]>();
  for (let k = 0; k < nz; k += BLOK)
    for (let j = 0; j < ny; j += BLOK)
      for (let i = 0; i < nx; i += BLOK) {
        const cx = bas[0] + (i + BLOK / 2) * goz;
        const cy = bas[1] + (j + BLOK / 2) * goz;
        const cz = bas[2] + (k + BLOK / 2) * goz;
        const uzakliklar = etliler.map((e) => e.d(cx, cy, cz));
        const orta = alan(cx, cy, cz, etliler);
        let liste: Etli[] | null = null;
        if (Math.abs(orta) < yariKosegen * 1.6 + kEnCok * 0.3 + kayaPuruzu * 2) {
          const en = Math.min(...uzakliklar);
          liste = etliler.filter((_, s) => uzakliklar[s]! <= Math.max(0, en) + yariKosegen * 2.4 + kEnCok);
          blokListeleri.set(i / BLOK + bx * (j / BLOK + by * (k / BLOK)), liste);
        }
        for (let kk = k; kk < Math.min(nz, k + BLOK); kk++)
          for (let jj = j; jj < Math.min(ny, j + BLOK); jj++)
            for (let ii = i; ii < Math.min(nx, i + BLOK); ii++)
              degerler[ii + nx * (jj + ny * kk)] = liste ? alan(bas[0] + ii * goz, bas[1] + jj * goz, bas[2] + kk * goz, liste) : orta;
      }

  const listeBul = (x: number, y: number, z: number): Etli[] => {
    const i = Math.floor((x - bas[0]) / goz / BLOK);
    const j = Math.floor((y - bas[1]) / goz / BLOK);
    const k = Math.floor((z - bas[2]) / goz / BLOK);
    return blokListeleri.get(i + bx * (j + by * k)) ?? etliler;
  };
  const egim = (x: number, y: number, z: number, liste: Etli[], e: number): Vek =>
    birim([
      alan(x + e, y, z, liste) - alan(x - e, y, z, liste),
      alan(x, y + e, z, liste) - alan(x, y - e, z, liste),
      alan(x, y, z + e, liste) - alan(x, y, z - e, liste),
    ]);

  // Yüzey ağı: işaret değiştiren her gözde bir köşe.
  const koseNo = new Int32Array(nx * ny * nz).fill(-1);
  const boyaGenisligi = enUzun * 0.011;
  const golgeAdimi = enUzun * 0.022;
  const kenarlar: ReadonlyArray<readonly [number, number]> = [
    [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const v = new Float64Array(8);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const taban = i + nx * (j + ny * k);
        let isaret = 0;
        for (let s = 0; s < 8; s++) {
          v[s] = degerler[taban + (s & 1) + nx * (((s >> 1) & 1) + ny * ((s >> 2) & 1))]!;
          if (v[s]! < 0) isaret |= 1 << s;
        }
        if (isaret === 0 || isaret === 255) continue;
        let x = 0;
        let y = 0;
        let z = 0;
        let adet = 0;
        for (const [p, q] of kenarlar) {
          if (v[p]! < 0 === v[q]! < 0) continue;
          const t = v[p]! / (v[p]! - v[q]!);
          x += (p & 1) + ((q & 1) - (p & 1)) * t;
          y += ((p >> 1) & 1) + (((q >> 1) & 1) - ((p >> 1) & 1)) * t;
          z += ((p >> 2) & 1) + (((q >> 2) & 1) - ((p >> 2) & 1)) * t;
          adet++;
        }
        x = bas[0] + (i + x / adet) * goz;
        y = bas[1] + (j + y / adet) * goz;
        z = bas[2] + (k + z / adet) * goz;
        const liste = listeBul(x, y, z);
        // Köşe, gerçek yüzeyin üstüne oturtulur.
        let normal = egim(x, y, z, liste, goz * 0.5);
        const sapma = Math.max(-goz * 0.7, Math.min(goz * 0.7, alan(x, y, z, liste)));
        x -= normal[0] * sapma;
        y -= normal[1] * sapma;
        z -= normal[2] * sapma;
        normal = egim(x, y, z, liste, goz * 0.45);

        // Renk, doku ve kemik ağırlıkları en yakın parçalardan gelir.
        alan(x, y, z, liste);
        let yakinEklem = 0;
        for (let e = 1; e < kacEklem; e++) if (dj[e]! < dj[yakinEklem]!) yakinEklem = e;
        const enYakin = dj[yakinEklem]!;
        const ust = ebeveyn[yakinEklem]!;
        const adaylar: Array<[number, number]> = [];
        for (let e = 0; e < kacEklem; e++) {
          if (e !== yakinEklem && e !== ust && ebeveyn[e] !== yakinEklem) continue;
          const genislik = eklemK[e === ust ? yakinEklem : e]! * 0.5 + goz;
          const w = Math.exp(-(dj[e]! - enYakin) / genislik);
          if (w > 0.03) adaylar.push([e, w]);
        }
        adaylar.sort((p, q) => q[1] - p[1]);
        adaylar.length = Math.min(4, adaylar.length);
        const toplamAgirlik = adaylar.reduce((t, a) => t + a[1], 0);

        const benek = gurultu((x * 9) / enUzun, (y * 9) / enUzun, (z * 9) / enUzun);
        const ince = gurultu((x * 34) / enUzun, (y * 34) / enUzun, (z * 34) / enUzun);
        const r: Vek = [0, 0, 0];
        const dk = [0, 0, 0, 0, 0];
        let isima = 0;
        let w0 = 0;
        const uz = liste.map((e) => e.d(x, y, z));
        const enKucuk = Math.min(...uz);
        liste.forEach((e, s) => {
          const w = Math.exp(-(uz[s]! - enKucuk) / boyaGenisligi);
          if (w < 0.02) return;
          w0 += w;
          r[0] += e.renk[0] * w;
          r[1] += e.renk[1] * w;
          r[2] += e.renk[2] * w;
          isima += e.isima * w;
          DOKU_AGIRLIGI[e.doku].forEach((a, q) => (dk[q] = dk[q]! + a * w));
        });
        r[0] /= w0;
        r[1] /= w0;
        r[2] /= w0;
        isima /= w0;
        for (let q = 0; q < 5; q++) dk[q] = dk[q]! / w0;
        for (const boya of boyalar) {
          // Eklemi verilmeyen boya bütün gövdeyi boyar; hareketli "ozel" parçaya dokunmaz.
          if (boya.eklem === null ? eklemler[yakinEklem] === "ozel" : boya.eklem !== yakinEklem) continue;
          const d = boya.d(x, y, z) + (benek * 0.5 + ince * 0.5) * boya.yumusak * 1.2;
          const w = 1 / (1 + Math.exp((d / boya.yumusak) * 3));
          if (w < 0.01) continue;
          r[0] += (boya.renk[0] - r[0]) * w;
          r[1] += (boya.renk[1] - r[1]) * w;
          r[2] += (boya.renk[2] - r[2]) * w;
          isima += (boya.isima - isima) * w;
          if (boya.doku) DOKU_AGIRLIGI[boya.doku].forEach((a, q) => (dk[q] = dk[q]! + (a - dk[q]!) * w));
        }
        for (const oyuk of oyuklar) {
          if (!oyuk.renk) continue;
          const w = 1 / (1 + Math.exp((oyuk.d(x, y, z) / (goz * 0.8)) * 3));
          r[0] += (oyuk.renk[0] - r[0]) * w;
          r[1] += (oyuk.renk[1] - r[1]) * w;
          r[2] += (oyuk.renk[2] - r[2]) * w;
          dk[0] = dk[0]! * (1 - w);
        }
        // Kıvrımların gölgesi: yüzeyin önü ne kadar kapalıysa o kadar koyu.
        let kapali = 0;
        for (let q = 1; q <= 4; q++) {
          const h = golgeAdimi * q;
          kapali += Math.max(0, h - alan(x + normal[0] * h, y + normal[1] * h, z + normal[2] * h, q < 3 ? liste : etliler)) / (h * (1 + q * 0.35));
        }
        const golge = Math.max(0.42, 1 - kapali * 0.36) * (0.95 + benek * 0.07 + ince * 0.04) * (0.93 + normal[1] * 0.07);
        koseNo[taban] = b.adet;
        b.konum.push(x, y, z);
        b.normal.push(normal[0], normal[1], normal[2]);
        b.renk.push(r[0] * golge, r[1] * golge, r[2] * golge, 1);
        b.doku.push(dk[0]!, dk[1]!, dk[2]!, dk[3]!);
        b.ozellik.push(dk[4]!, isima, 0, 0);
        for (let q = 0; q < 4; q++) {
          b.kemik.push(adaylar[q]?.[0] ?? 0);
          b.agirlik.push((adaylar[q]?.[1] ?? 0) / toplamAgirlik);
        }
      }
  const satir = nx;
  const dilim = nx * ny;
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const t = i + satir * j + dilim * k;
        const icte = degerler[t]! < 0;
        if (icte !== degerler[t + 1]! < 0) b.dort(koseNo[t]!, koseNo[t - satir]!, koseNo[t - satir - dilim]!, koseNo[t - dilim]!);
        if (icte !== degerler[t + satir]! < 0) b.dort(koseNo[t]!, koseNo[t - 1]!, koseNo[t - 1 - dilim]!, koseNo[t - dilim]!);
        if (icte !== degerler[t + dilim]! < 0) b.dort(koseNo[t]!, koseNo[t - 1]!, koseNo[t - 1 - satir]!, koseNo[t - satir]!);
      }

  // Sert parçalar
  const govdeKosesi = b.adet;
  for (const parca of gorunum.parcalar) {
    const eklem = eklemSirasi(("eklem" in parca ? parca.eklem : undefined) ?? "govde");
    if (parca.tur === "diken") dikenAgi(b, parca, renk(parca.renk), renk(parca.ucRengi ?? parca.renk), eklem);
    else if (parca.tur === "kristal") kristalAgi(b, parca, renk(parca.renk), renk(parca.ucRengi ?? parca.renk), eklem);
    else if (parca.tur === "tuy") tuyAgi(b, parca, renk(parca.renk), renk(parca.ucRengi ?? parca.renk), eklem, parca.ucEklemi ? eklemSirasi(parca.ucEklemi) : eklem);
    else if (parca.tur === "zar") zarAgi(b, parca, renk(parca.renk), renk(parca.ucRengi ?? parca.renk), eklemSirasi, eklem);
    else if (parca.tur === "goz") gozAgi(b, parca, renk(parca.renk), parca.kapak ? renk(parca.kapak) : null, eklem);
  }
  // Sert parçaların dibi gövdeye yakın olduğundan gölgede kalır.
  for (let i = govdeKosesi; i < b.adet; i++) {
    if (b.ozellik[i * 4 + 1]! > 0.3) continue;
    const d = alan(b.konum[i * 3]!, b.konum[i * 3 + 1]!, b.konum[i * 3 + 2]!, etliler);
    const golge = 0.62 + 0.38 * Math.min(1, Math.max(0, d / (enUzun * 0.035)));
    for (let e = 0; e < 3; e++) b.renk[i * 4 + e] = b.renk[i * 4 + e]! * golge;
  }

  // Üçgenlerin ön yüzü dışa baksın.
  const { konum, normal, ucgen } = b;
  for (let t = 0; t < ucgen.length; t += 3) {
    const [p, q, s] = [ucgen[t]! * 3, ucgen[t + 1]! * 3, ucgen[t + 2]! * 3];
    const yuzey = carp(
      [konum[q]! - konum[p]!, konum[q + 1]! - konum[p + 1]!, konum[q + 2]! - konum[p + 2]!],
      [konum[s]! - konum[p]!, konum[s + 1]! - konum[p + 1]!, konum[s + 2]! - konum[p + 2]!],
    );
    let yon = 0;
    for (let e = 0; e < 3; e++) yon += yuzey[e]! * (normal[p + e]! + normal[q + e]! + normal[s + e]!);
    if (yon > 0) [ucgen[t + 1], ucgen[t + 2]] = [ucgen[t + 2]!, ucgen[t + 1]!];
  }
  // Izgaranın değil, çıkan yüzeyin sınırları.
  enAz.fill(Infinity);
  enCok.fill(-Infinity);
  for (let i = 0; i < konum.length; i += 3)
    for (let e = 0; e < 3; e++) {
      enAz[e] = Math.min(enAz[e]!, konum[i + e]!);
      enCok[e] = Math.max(enCok[e]!, konum[i + e]!);
    }
  return {
    konumlar: Float32Array.from(konum),
    normaller: Float32Array.from(normal),
    renkler: Float32Array.from(b.renk),
    dokular: Float32Array.from(b.doku),
    ozellikler: Float32Array.from(b.ozellik),
    kemikler: Float32Array.from(b.kemik),
    agirliklar: Float32Array.from(b.agirlik),
    ucgenler: Uint32Array.from(ucgen),
    eklemler,
    enAz,
    enCok,
  };
}

/** Kürklü yüzeyin üstüne binen katlar: her katta aynı yüzey biraz daha dışarıdadır; teller doku kodunda seyrelir. */
export function kurkKatlari(yontu: Yontu, kat: number): Omit<Yontu, "enAz" | "enCok" | "eklemler"> | null {
  const secilen = new Int32Array(yontu.konumlar.length / 3).fill(-1);
  const ucgenler: number[] = [];
  const koseler: number[] = [];
  const al = (i: number): number => {
    if (secilen[i]! < 0) {
      secilen[i] = koseler.length;
      koseler.push(i);
    }
    return secilen[i]!;
  };
  for (let t = 0; t < yontu.ucgenler.length; t += 3) {
    const u = [yontu.ucgenler[t]!, yontu.ucgenler[t + 1]!, yontu.ucgenler[t + 2]!];
    if (u.some((i) => yontu.dokular[i * 4]! > 0.3 && yontu.ozellikler[i * 4 + 1]! < 0.3)) ucgenler.push(al(u[0]!), al(u[1]!), al(u[2]!));
  }
  if (koseler.length === 0) return null;
  const adet = koseler.length;
  const cogalt = (kaynak: Float32Array, boy: number): Float32Array => {
    const hedef = new Float32Array(adet * boy * kat);
    for (let q = 0; q < kat; q++) koseler.forEach((i, s) => hedef.set(kaynak.subarray(i * boy, i * boy + boy), (q * adet + s) * boy));
    return hedef;
  };
  const ozellikler = cogalt(yontu.ozellikler, 4);
  for (let q = 0; q < kat; q++) for (let s = 0; s < adet; s++) ozellikler[(q * adet + s) * 4 + 3] = (q + 1) / kat;
  const hepsi = new Uint32Array(ucgenler.length * kat);
  for (let q = 0; q < kat; q++) for (let t = 0; t < ucgenler.length; t++) hepsi[q * ucgenler.length + t] = ucgenler[t]! + q * adet;
  return {
    konumlar: cogalt(yontu.konumlar, 3),
    normaller: cogalt(yontu.normaller, 3),
    renkler: cogalt(yontu.renkler, 4),
    dokular: cogalt(yontu.dokular, 4),
    ozellikler,
    kemikler: cogalt(yontu.kemikler, 4),
    agirliklar: cogalt(yontu.agirliklar, 4),
    ucgenler: hepsi,
  };
}
