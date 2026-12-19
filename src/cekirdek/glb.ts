/**
 * GLB (ikili glTF 2.0) dosyalarından üçgen ağlarını okuyan küçük çözücü.
 *
 * Yalnızca oyunun kullandığı hazır modellerin gerektirdiği kadarını destekler:
 * dosyaya gömülü tek veri bloğu, üçgen listeleri, düğüm dönüşümleri, malzeme
 * rengi ve ilk doku koordinatı. Desteklemediği bir özellikle karşılaşınca
 * sessizce yanlış çizmek yerine hata verir.
 */

/** Bir modelin tek malzemeyle çizilen parçası. */
export interface GlbParcasi {
  /** Malzemenin dosyadaki adı; adsızsa boş. */
  malzeme: string;
  /** Malzemenin düz rengi (dosyadaki haliyle); tanımlı değilse beyaz. */
  renk: readonly [number, number, number];
  /** Malzeme rengini bir dokudan alıyor mu? */
  dokulu: boolean;
  /** Köşe konumları (x, y, z): düğüm dönüşümleri uygulanmış, glTF'nin sağ elli ekseninde. */
  konumlar: Float32Array;
  /** Köşe başına doku koordinatı (u, v); yoksa null. */
  uvler: Float32Array | null;
  /** Üçgenlerin köşe sıraları; ön yüze bakınca saat yönünün tersinedir. */
  indisler: Uint32Array;
}

interface Erisim {
  bufferView?: number;
  byteOffset?: number;
  componentType: number;
  count: number;
  type: string;
  normalized?: boolean;
  sparse?: unknown;
}

interface VeriGorunumu {
  buffer: number;
  byteOffset?: number;
  byteStride?: number;
}

interface Dugum {
  children?: number[];
  mesh?: number;
  matrix?: number[];
  translation?: number[];
  rotation?: number[];
  scale?: number[];
}

interface Temel {
  attributes?: Record<string, number>;
  indices?: number;
  material?: number;
  mode?: number;
}

interface DokuDonusumu {
  offset?: number[];
  scale?: number[];
  rotation?: number;
  texCoord?: number;
}

interface Malzeme {
  name?: string;
  pbrMetallicRoughness?: {
    baseColorFactor?: number[];
    baseColorTexture?: { texCoord?: number; extensions?: { KHR_texture_transform?: DokuDonusumu } };
  };
}

interface Belge {
  scene?: number;
  scenes?: Array<{ nodes?: number[] }>;
  nodes?: Dugum[];
  meshes?: Array<{ primitives?: Temel[] }>;
  accessors?: Erisim[];
  bufferViews?: VeriGorunumu[];
  buffers?: Array<{ uri?: string }>;
  materials?: Malzeme[];
  extensionsRequired?: string[];
}

const GLB_IMZASI = 0x46546c67;
const JSON_PARCASI = 0x4e4f534a;
const IKILI_PARCA = 0x004e4942;
const UCGEN_LISTESI = 4;
const EN_DERIN_DUGUM = 32;

const DESTEKLENEN_UZANTILAR = new Set(["KHR_materials_unlit", "KHR_texture_transform"]);
const BILESEN_BOYU: Record<number, number> = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const BILESEN_SAYISI: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

function hata(mesaj: string): never {
  throw new Error(`GLB okunamadı: ${mesaj}`);
}

/** 4×4 matrisler glTF'deki gibi sütun sırasıyla tutulur. */
type Matris = readonly number[];

const BIRIM: Matris = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

function carp(a: Matris, b: Matris): Matris {
  const sonuc = new Array<number>(16);
  for (let sutun = 0; sutun < 4; sutun++) {
    for (let satir = 0; satir < 4; satir++) {
      let toplam = 0;
      for (let k = 0; k < 4; k++) toplam += a[k * 4 + satir]! * b[sutun * 4 + k]!;
      sonuc[sutun * 4 + satir] = toplam;
    }
  }
  return sonuc;
}

function dugumMatrisi(dugum: Dugum): Matris {
  if (dugum.matrix?.length === 16) return dugum.matrix;
  const [tx = 0, ty = 0, tz = 0] = dugum.translation ?? [];
  const [x = 0, y = 0, z = 0, w = 1] = dugum.rotation ?? [];
  const [sx = 1, sy = 1, sz = 1] = dugum.scale ?? [];
  return [
    (1 - 2 * (y * y + z * z)) * sx,
    2 * (x * y + w * z) * sx,
    2 * (x * z - w * y) * sx,
    0,
    2 * (x * y - w * z) * sy,
    (1 - 2 * (x * x + z * z)) * sy,
    2 * (y * z + w * x) * sy,
    0,
    2 * (x * z + w * y) * sz,
    2 * (y * z - w * x) * sz,
    (1 - 2 * (x * x + y * y)) * sz,
    0,
    tx,
    ty,
    tz,
    1,
  ];
}

/** Dosyanın iki parçasını ayırır: yapıyı anlatan JSON ve sayıların durduğu ikili blok. */
function parcalariAyir(tampon: ArrayBuffer): { belge: Belge; ikili: DataView } {
  const bakis = new DataView(tampon);
  if (bakis.byteLength < 20 || bakis.getUint32(0, true) !== GLB_IMZASI) hata("dosya GLB biçiminde değil");
  if (bakis.getUint32(4, true) !== 2) hata("yalnızca glTF 2.0 desteklenir");
  const toplam = Math.min(bakis.getUint32(8, true), bakis.byteLength);

  let belge: Belge | null = null;
  let ikili: DataView | null = null;
  let konum = 12;
  while (konum + 8 <= toplam) {
    const boy = bakis.getUint32(konum, true);
    const tur = bakis.getUint32(konum + 4, true);
    const bas = konum + 8;
    if (bas + boy > toplam) hata("parça dosyanın dışına taşıyor");
    if (tur === JSON_PARCASI && !belge) {
      belge = JSON.parse(new TextDecoder().decode(new Uint8Array(tampon, bas, boy))) as Belge;
    } else if (tur === IKILI_PARCA && !ikili) {
      ikili = new DataView(tampon, bas, boy);
    }
    konum = bas + boy;
  }
  if (!belge || typeof belge !== "object") hata("yapı bilgisi yok");
  if (!ikili) hata("ikili veri yok");
  return { belge, ikili };
}

function sayiOkuyucu(ikili: DataView, bilesen: number, oranla: boolean): (ofset: number) => number {
  switch (bilesen) {
    case 5126:
      return (o) => ikili.getFloat32(o, true);
    case 5125:
      return (o) => ikili.getUint32(o, true);
    case 5123:
      return oranla ? (o) => ikili.getUint16(o, true) / 65535 : (o) => ikili.getUint16(o, true);
    case 5121:
      return oranla ? (o) => ikili.getUint8(o) / 255 : (o) => ikili.getUint8(o);
    case 5122:
      return oranla ? (o) => Math.max(ikili.getInt16(o, true) / 32767, -1) : (o) => ikili.getInt16(o, true);
    case 5120:
      return oranla ? (o) => Math.max(ikili.getInt8(o) / 127, -1) : (o) => ikili.getInt8(o);
    default:
      return hata(`bilinmeyen sayı türü ${bilesen}`);
  }
}

/** Bir erişimin (accessor) gösterdiği sayıları verilen dizi türüne okur. */
function erisimOku<T extends Float32Array | Uint32Array>(
  belge: Belge,
  ikili: DataView,
  sira: number,
  tur: string,
  Dizi: new (uzunluk: number) => T,
): T {
  const erisim = belge.accessors?.[sira];
  if (!erisim) hata(`erişim ${sira} yok`);
  if (erisim.sparse !== undefined) hata("seyrek erişimler desteklenmiyor");
  if (erisim.type !== tur) hata(`erişim ${sira} ${tur} türünde olmalı`);
  const bilesenBoyu = BILESEN_BOYU[erisim.componentType];
  const bilesenSayisi = BILESEN_SAYISI[tur];
  if (bilesenBoyu === undefined || bilesenSayisi === undefined) hata(`erişim ${sira} tanınmayan türde`);

  const gorunum = erisim.bufferView === undefined ? undefined : belge.bufferViews?.[erisim.bufferView];
  if (!gorunum) hata(`erişim ${sira} bir veri görünümüne bağlı değil`);
  if (gorunum.buffer !== 0 || belge.buffers?.[0]?.uri !== undefined) hata("yalnızca dosyaya gömülü veri desteklenir");

  const ogeBoyu = bilesenBoyu * bilesenSayisi;
  const adim = gorunum.byteStride ?? ogeBoyu;
  const bas = (gorunum.byteOffset ?? 0) + (erisim.byteOffset ?? 0);
  const adet = erisim.count;
  const sigiyor =
    Number.isInteger(adet) &&
    Number.isInteger(bas) &&
    Number.isInteger(adim) &&
    adet >= 0 &&
    bas >= 0 &&
    adim >= ogeBoyu &&
    (adet === 0 || bas + (adet - 1) * adim + ogeBoyu <= ikili.byteLength);
  if (!sigiyor) hata(`erişim ${sira} verinin dışına taşıyor`);

  const oku = sayiOkuyucu(ikili, erisim.componentType, erisim.normalized === true);
  const sonuc = new Dizi(adet * bilesenSayisi);
  for (let i = 0; i < adet; i++) {
    for (let b = 0; b < bilesenSayisi; b++) {
      sonuc[i * bilesenSayisi + b] = oku(bas + i * adim + b * bilesenBoyu);
    }
  }
  return sonuc;
}

function parcaOku(belge: Belge, ikili: DataView, temel: Temel, matris: Matris): GlbParcasi {
  if ((temel.mode ?? UCGEN_LISTESI) !== UCGEN_LISTESI) hata("yalnızca üçgen listeleri desteklenir");
  const konumSirasi = temel.attributes?.["POSITION"];
  if (konumSirasi === undefined) hata("parçanın köşe konumları yok");

  const konumlar = erisimOku(belge, ikili, konumSirasi, "VEC3", Float32Array);
  for (let i = 0; i < konumlar.length; i += 3) {
    const x = konumlar[i]!;
    const y = konumlar[i + 1]!;
    const z = konumlar[i + 2]!;
    konumlar[i] = matris[0]! * x + matris[4]! * y + matris[8]! * z + matris[12]!;
    konumlar[i + 1] = matris[1]! * x + matris[5]! * y + matris[9]! * z + matris[13]!;
    konumlar[i + 2] = matris[2]! * x + matris[6]! * y + matris[10]! * z + matris[14]!;
  }
  const koseSayisi = konumlar.length / 3;

  let indisler: Uint32Array;
  if (temel.indices === undefined) {
    indisler = new Uint32Array(koseSayisi);
    for (let i = 0; i < koseSayisi; i++) indisler[i] = i;
  } else {
    indisler = erisimOku(belge, ikili, temel.indices, "SCALAR", Uint32Array);
  }
  if (indisler.length % 3 !== 0) hata("köşe sırası üçün katı değil");
  for (const indis of indisler) {
    if (indis >= koseSayisi) hata("köşe sırası olmayan bir köşeyi gösteriyor");
  }

  const malzeme = temel.material === undefined ? undefined : belge.materials?.[temel.material];
  const yuzey = malzeme?.pbrMetallicRoughness;
  const carpan = yuzey?.baseColorFactor;
  const doku = yuzey?.baseColorTexture;

  let uvler: Float32Array | null = null;
  const uvSirasi = temel.attributes?.["TEXCOORD_0"];
  if (uvSirasi !== undefined) {
    uvler = erisimOku(belge, ikili, uvSirasi, "VEC2", Float32Array);
    if (uvler.length / 2 !== koseSayisi) hata("doku koordinatı sayısı köşe sayısına uymuyor");
  }
  if (doku) {
    const donusum = doku.extensions?.KHR_texture_transform;
    if ((donusum?.texCoord ?? doku.texCoord ?? 0) !== 0) hata("yalnızca ilk doku koordinatı desteklenir");
    if (!uvler) hata("dokulu parçanın doku koordinatları yok");
    if (donusum) {
      if ((donusum.rotation ?? 0) !== 0) hata("döndürülmüş doku koordinatları desteklenmiyor");
      const [kaymaU = 0, kaymaV = 0] = donusum.offset ?? [];
      const [olcekU = 1, olcekV = 1] = donusum.scale ?? [];
      for (let i = 0; i < uvler.length; i += 2) {
        uvler[i] = uvler[i]! * olcekU + kaymaU;
        uvler[i + 1] = uvler[i + 1]! * olcekV + kaymaV;
      }
    }
  }

  return {
    malzeme: typeof malzeme?.name === "string" ? malzeme.name : "",
    renk: carpan && carpan.length >= 3 ? [carpan[0]!, carpan[1]!, carpan[2]!] : [1, 1, 1],
    dokulu: doku !== undefined,
    konumlar,
    uvler,
    indisler,
  };
}

/** Sahnenin kök düğümleri; sahne tanımlı değilse hiçbir düğümün çocuğu olmayanlar. */
function kokDugumler(belge: Belge): number[] {
  const sahne = belge.scenes?.[belge.scene ?? 0];
  if (sahne?.nodes) return sahne.nodes;
  const dugumler = belge.nodes ?? [];
  const cocuklar = new Set(dugumler.flatMap((dugum) => dugum.children ?? []));
  return dugumler.map((_, sira) => sira).filter((sira) => !cocuklar.has(sira));
}

/**
 * Bir GLB dosyasının bütün üçgen ağlarını çıkarır. Her düğümün konumu, dönüşü
 * ve ölçeği köşelere işlenir; dönen parçalar modelin kendi uzayındadır.
 */
export function glbCoz(tampon: ArrayBuffer): GlbParcasi[] {
  const { belge, ikili } = parcalariAyir(tampon);
  for (const uzanti of belge.extensionsRequired ?? []) {
    if (!DESTEKLENEN_UZANTILAR.has(uzanti)) hata(`"${uzanti}" uzantısı desteklenmiyor`);
  }

  const parcalar: GlbParcasi[] = [];
  const gez = (sira: number, ust: Matris, derinlik: number): void => {
    const dugum = belge.nodes?.[sira];
    if (!dugum) hata(`düğüm ${sira} yok`);
    if (derinlik > EN_DERIN_DUGUM) hata("düğümler çok derin ya da birbirine bağlı");
    const matris = carp(ust, dugumMatrisi(dugum));
    if (dugum.mesh !== undefined) {
      const ag = belge.meshes?.[dugum.mesh];
      if (!ag) hata(`ağ ${dugum.mesh} yok`);
      for (const temel of ag.primitives ?? []) parcalar.push(parcaOku(belge, ikili, temel, matris));
    }
    for (const cocuk of dugum.children ?? []) gez(cocuk, matris, derinlik + 1);
  };
  for (const kok of kokDugumler(belge)) gez(kok, BIRIM, 0);
  return parcalar;
}
