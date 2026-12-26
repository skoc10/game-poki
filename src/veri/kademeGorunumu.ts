import type { Parca, Uclu, YarenGorunumu, Yol } from "./yarenTuru";

/**
 * Evrim yalnızca büyüme değildir: büyüyen yarenin başı gövdesine göre küçülür,
 * gözleri ufalır, boynuzu, tırnağı ve dikenleri uzar, bacakları kalınlaşır.
 * Yavru yaren iri başlı ve iri gözlü, ulu yaren ise ağır ve gösterişlidir.
 */
const OLCULER = [
  { bas: 1, goz: 1, uzanti: 1, bacak: 1, tuy: 1 },
  { bas: 0.92, goz: 0.88, uzanti: 1.22, bacak: 1.07, tuy: 1.07 },
  { bas: 0.85, goz: 0.78, uzanti: 1.5, bacak: 1.14, tuy: 1.15 },
] as const;

const bellek = new WeakMap<YarenGorunumu, YarenGorunumu[]>();

/** Görünümün verilen kademedeki oranları; 0 ilk kademedir ve görünümün kendisidir. */
export function kademeGorunumu(gorunum: YarenGorunumu, sira: number): YarenGorunumu {
  if (sira <= 0) return gorunum;
  let hazir = bellek.get(gorunum);
  if (!hazir) bellek.set(gorunum, (hazir = []));
  return (hazir[sira] ??= kur(gorunum, OLCULER[Math.min(sira, OLCULER.length - 1)]!));
}

function kur(gorunum: YarenGorunumu, o: (typeof OLCULER)[number]): YarenGorunumu {
  // Başın bağlandığı nokta sabit kalır; baştaki her şey ona doğru küçülür.
  const merkez = gorunum.eklemler.bas;
  // Boynu olmayan, başı gövdesiyle bir olan yarende oran korunur.
  const basOrani = merkez ? o.bas : 1;
  const nokta = (n: Uclu): Uclu =>
    merkez ? [merkez[0] + (n[0] - merkez[0]) * basOrani, merkez[1] + (n[1] - merkez[1]) * basOrani, merkez[2] + (n[2] - merkez[2]) * basOrani] : n;
  const carp = (u: Uclu, s: number): Uclu => [u[0] * s, u[1] * s, u[2] * s];

  const basKucult = (p: Parca): Parca => {
    const s = basOrani;
    switch (p.tur) {
      case "top":
      case "kutu":
      case "boya":
      case "oyuk":
        return { ...p, yer: nokta(p.yer), boy: carp(p.boy, s) } as Parca;
      case "boru":
      case "diken":
        return { ...p, yol: p.yol.map((n) => [...nokta([n[0], n[1], n[2]]), n[3] * s] as const) as unknown as Yol };
      case "kristal":
        return { ...p, kok: nokta(p.kok), uc: nokta(p.uc), r: p.r * s };
      case "tuy":
        return { ...p, kok: nokta(p.kok), uc: nokta(p.uc), en: p.en * s };
      case "zar":
        return { ...p, izgara: p.izgara.map((satir) => satir.map(nokta)) };
      case "goz":
        return { ...p, yer: nokta(p.yer), r: p.r * s };
    }
  };
  const uzat = (kok: readonly number[], n: readonly number[], s: number): Uclu => [
    kok[0]! + (n[0]! - kok[0]!) * s,
    kok[1]! + (n[1]! - kok[1]!) * s,
    kok[2]! + (n[2]! - kok[2]!) * s,
  ];
  const parcalar = gorunum.parcalar.map((ham): Parca => {
    const eklem = ham.eklem ?? "govde";
    const p = eklem === "bas" || eklem === "cene" ? basKucult(ham) : ham;
    if (p.tur === "goz") return { ...p, r: p.r * (o.goz / o.bas) };
    if (p.tur === "diken" && !p.sabit) {
      // Yere basan tırnak uzamaz; yoksa toprağa batar.
      const kok = p.yol[0]!;
      const uc = p.yol[p.yol.length - 1]!;
      const s = uc[1] < gorunum.boy * 0.06 ? 1 : o.uzanti;
      return { ...p, yol: p.yol.map((n) => [...uzat(kok, n, s), n[3] * Math.sqrt(s) * (s > 1 ? 1.04 : 1)] as const) as unknown as Yol };
    }
    if (p.tur === "kristal") return { ...p, uc: uzat(p.kok, p.uc, o.uzanti), r: p.r * Math.sqrt(o.uzanti) };
    if (p.tur === "tuy") return { ...p, uc: uzat(p.kok, p.uc, o.tuy), en: p.en * Math.sqrt(o.tuy) };
    if (p.tur === "boru" && /^(on|arka)/.test(eklem)) return { ...p, yol: p.yol.map((n) => [n[0], n[1], n[2], n[3] * o.bacak] as const) };
    return p;
  });
  // Alt çene de başla birlikte küçülür.
  const eklemler = { ...gorunum.eklemler };
  if (eklemler.cene) eklemler.cene = nokta(eklemler.cene);
  if (eklemler.ozel && gorunum.ozel?.ebeveyn === "bas") eklemler.ozel = nokta(eklemler.ozel);
  return { ...gorunum, eklemler, parcalar };
}
