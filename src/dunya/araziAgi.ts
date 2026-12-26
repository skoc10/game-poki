import { Color3, Mesh, StandardMaterial, VertexData, type Scene } from "@babylonjs/core";
import { yumusakAdim } from "../cekirdek/matematik";
import { gurultu2B } from "../cekirdek/rastgele";
import { adaRengi } from "./adalar";
import { ALAN_YARICAPI, Arazi, DENIZ_TABANI, HUCRE_SAYISI, SU_SEVIYESI, yolUzakligi } from "./arazi";

type Renk = readonly [number, number, number];

const CIMEN_ACIK: Renk = [0.47, 0.71, 0.33];
const CIMEN_KOYU: Renk = [0.33, 0.6, 0.29];
const YUKSEK_CIMEN: Renk = [0.24, 0.47, 0.29];
const TOPRAK: Renk = [0.69, 0.57, 0.39];
const KUM: Renk = [0.83, 0.75, 0.52];
const GOL_DIBI: Renk = [0.42, 0.5, 0.42];
const KAYA: Renk = [0.5, 0.47, 0.43];
const KAR: Renk = [0.93, 0.95, 0.98];
const DENIZ_DIBI: Renk = [0.2, 0.36, 0.46];

function karistir(a: Renk, b: Renk, t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Bir arazi yüzeyinin rengi: çimen, yol, kıyı kumu, göl dibi ya da kaya. */
function yuzeyRengi(x: number, z: number, y: number, normalY: number): [number, number, number] {
  const ada = adaRengi(x, z, y, normalY);
  if (ada) return ada;
  let renk = karistir(CIMEN_KOYU, CIMEN_ACIK, gurultu2B(x * 0.09, z * 0.09, 53));

  // Yollar yalnızca Çayırova'dadır.
  if (Math.hypot(x, z) < ALAN_YARICAPI) {
    const yol = 1 - yumusakAdim(1.1, 2.2, yolUzakligi(x, z));
    renk = karistir(renk, TOPRAK, yol * 0.9);
  }

  const kum = 1 - yumusakAdim(SU_SEVIYESI + 0.25, SU_SEVIYESI + 0.9, y);
  renk = karistir(renk, KUM, kum);

  const dip = 1 - yumusakAdim(SU_SEVIYESI - 1.6, SU_SEVIYESI - 0.3, y);
  renk = karistir(renk, GOL_DIBI, dip);

  // Yükseklerde çimen koyulaşır; sınır tepeleri ormanlık görünür.
  renk = karistir(renk, YUKSEK_CIMEN, yumusakAdim(8, 22, y) * 0.55);

  // Açık denizin dibi koyulaşır.
  renk = karistir(renk, DENIZ_DIBI, 1 - yumusakAdim(SU_SEVIYESI - 6, SU_SEVIYESI - 2.4, y));

  // Yaylanın tepeleri kayalık, doruğu karlıdır.
  renk = karistir(renk, KAYA, yumusakAdim(15, 19, y) * 0.7);
  renk = karistir(renk, KAR, yumusakAdim(19.5, 23, y + gurultu2B(x * 0.2, z * 0.2, 91) * 1.5));

  // Yalnızca en dik yüzeyler çıplak kayadır.
  const kaya = 1 - yumusakAdim(0.55, 0.7, normalY);
  renk = karistir(renk, KAYA, kaya);

  // Yüzeyler arasında hafif ton farkı, köşeli görünümü belirginleştirir.
  const ton = 0.95 + gurultu2B(x * 3.1, z * 3.1, 7) * 0.1;
  return [renk[0] * ton, renk[1] * ton, renk[2] * ton];
}

/**
 * Babylon'un hangi sarım yönünü ön yüz saydığını, kendi hesapladığı
 * normalin yönünden öğrenir. Yukarı bakan bir üçgen için normal aşağı
 * çıkıyorsa sıranın ters çevrilmesi gerekir.
 */
function sarimTersMi(konumlar: readonly number[]): boolean {
  const normal: number[] = [];
  VertexData.ComputeNormals(konumlar.slice(0, 9), [0, 1, 2], normal);
  return normal[1]! < 0;
}

/** Arazi bu kadar hücrelik kare parçalara bölünür; ekranın dışında kalan parça çizilmez. */
const PARCA_HUCRESI = 62;
/** Bütünüyle deniz dibi olan bu kadar hücrelik kareler tek düzlem olarak çizilir. */
const DUZ_KARE = 31;

/** Kare, hiç girintisi olmayan deniz dibi mi. */
function duzMu(arazi: Arazi, ix0: number, iz0: number): boolean {
  for (let iz = iz0; iz <= iz0 + DUZ_KARE; iz++) {
    for (let ix = ix0; ix <= ix0 + DUZ_KARE; ix++) if (arazi.kose(ix, iz) !== DENIZ_TABANI) return false;
  }
  return true;
}

/** Yükseklik ızgarasından köşeli (düz yüzeyli) arazi ağlarını kurar. */
export function araziAgiOlustur(sahne: Scene, arazi: Arazi): Mesh[] {
  const malzeme = new StandardMaterial("araziMalzemesi", sahne);
  malzeme.specularColor = Color3.Black();
  const aglar: Mesh[] = [];
  for (let iz = 0; iz < HUCRE_SAYISI; iz += PARCA_HUCRESI) {
    for (let ix = 0; ix < HUCRE_SAYISI; ix += PARCA_HUCRESI) {
      const ag = parcaOlustur(sahne, arazi, ix, iz);
      ag.material = malzeme;
      ag.receiveShadows = true;
      ag.isPickable = false;
      ag.freezeWorldMatrix();
      aglar.push(ag);
    }
  }
  return aglar;
}

/** Verilen köşeden başlayan arazi parçasının ağı. */
function parcaOlustur(sahne: Scene, arazi: Arazi, basX: number, basZ: number): Mesh {
  const konumlar: number[] = [];
  const normaller: number[] = [];
  const renkler: number[] = [];

  const ucgenEkle = (
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    cx: number,
    cy: number,
    cz: number,
  ): void => {
    const ux = bx - ax;
    const uy = by - ay;
    const uz = bz - az;
    const wx = cx - ax;
    const wy = cy - ay;
    const wz = cz - az;
    let nx = uy * wz - uz * wy;
    let ny = uz * wx - ux * wz;
    let nz = ux * wy - uy * wx;
    const boy = Math.hypot(nx, ny, nz) || 1;
    nx /= boy;
    ny /= boy;
    nz /= boy;
    if (ny < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    const renk = yuzeyRengi((ax + bx + cx) / 3, (az + bz + cz) / 3, (ay + by + cy) / 3, ny);
    konumlar.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    for (let i = 0; i < 3; i++) {
      normaller.push(nx, ny, nz);
      renkler.push(renk[0], renk[1], renk[2], 1);
    }
  };
  const kareEkle = (ix: number, iz: number, adim: number): void => {
    const x0 = Arazi.koseKonumu(ix);
    const x1 = Arazi.koseKonumu(ix + adim);
    const z0 = Arazi.koseKonumu(iz);
    const z1 = Arazi.koseKonumu(iz + adim);
    const h00 = arazi.kose(ix, iz);
    const h10 = arazi.kose(ix + adim, iz);
    const h01 = arazi.kose(ix, iz + adim);
    const h11 = arazi.kose(ix + adim, iz + adim);
    // Arazi.yukseklik ile aynı köşegen: (0,0)-(1,1)
    ucgenEkle(x0, h00, z0, x1, h10, z0, x1, h11, z1);
    ucgenEkle(x0, h00, z0, x1, h11, z1, x0, h01, z1);
  };

  for (let kz = basZ; kz < basZ + PARCA_HUCRESI; kz += DUZ_KARE) {
    for (let kx = basX; kx < basX + PARCA_HUCRESI; kx += DUZ_KARE) {
      if (duzMu(arazi, kx, kz)) {
        kareEkle(kx, kz, DUZ_KARE);
        continue;
      }
      for (let iz = kz; iz < kz + DUZ_KARE; iz++) for (let ix = kx; ix < kx + DUZ_KARE; ix++) kareEkle(ix, iz, 1);
    }
  }

  const ters = sarimTersMi(konumlar);
  const ucgenSayisi = konumlar.length / 9;
  const indisler = new Uint32Array(ucgenSayisi * 3);
  for (let i = 0; i < ucgenSayisi; i++) {
    indisler[i * 3] = i * 3;
    indisler[i * 3 + 1] = i * 3 + (ters ? 2 : 1);
    indisler[i * 3 + 2] = i * 3 + (ters ? 1 : 2);
  }

  const veri = new VertexData();
  veri.positions = new Float32Array(konumlar);
  veri.normals = new Float32Array(normaller);
  veri.colors = new Float32Array(renkler);
  veri.indices = indisler;
  const ag = new Mesh("arazi", sahne);
  veri.applyToMesh(ag);
  return ag;
}
