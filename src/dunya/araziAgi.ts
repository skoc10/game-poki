import { Color3, Mesh, StandardMaterial, VertexData, type Scene } from "@babylonjs/core";
import { yumusakAdim } from "../cekirdek/matematik";
import { gurultu2B } from "../cekirdek/rastgele";
import { Arazi, HUCRE_SAYISI, SU_SEVIYESI, yolUzakligi } from "./arazi";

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
  let renk = karistir(CIMEN_KOYU, CIMEN_ACIK, gurultu2B(x * 0.09, z * 0.09, 53));

  const yol = 1 - yumusakAdim(1.1, 2.2, yolUzakligi(x, z));
  renk = karistir(renk, TOPRAK, yol * 0.9);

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
function sarimTersMi(konumlar: Float32Array): boolean {
  const normal: number[] = [];
  VertexData.ComputeNormals(Array.from(konumlar.subarray(0, 9)), [0, 1, 2], normal);
  return normal[1]! < 0;
}

/** Yükseklik ızgarasından köşeli (düz yüzeyli) arazi ağını kurar. */
export function araziAgiOlustur(sahne: Scene, arazi: Arazi): Mesh {
  const ucgenSayisi = HUCRE_SAYISI * HUCRE_SAYISI * 2;
  const konumlar = new Float32Array(ucgenSayisi * 9);
  const normaller = new Float32Array(ucgenSayisi * 9);
  const renkler = new Float32Array(ucgenSayisi * 12);
  let konumSirasi = 0;
  let renkSirasi = 0;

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
    const koseler = [ax, ay, az, bx, by, bz, cx, cy, cz];
    for (let i = 0; i < 3; i++) {
      konumlar[konumSirasi] = koseler[i * 3]!;
      konumlar[konumSirasi + 1] = koseler[i * 3 + 1]!;
      konumlar[konumSirasi + 2] = koseler[i * 3 + 2]!;
      normaller[konumSirasi] = nx;
      normaller[konumSirasi + 1] = ny;
      normaller[konumSirasi + 2] = nz;
      konumSirasi += 3;
      renkler[renkSirasi] = renk[0];
      renkler[renkSirasi + 1] = renk[1];
      renkler[renkSirasi + 2] = renk[2];
      renkler[renkSirasi + 3] = 1;
      renkSirasi += 4;
    }
  };

  for (let iz = 0; iz < HUCRE_SAYISI; iz++) {
    for (let ix = 0; ix < HUCRE_SAYISI; ix++) {
      const x0 = Arazi.koseKonumu(ix);
      const x1 = Arazi.koseKonumu(ix + 1);
      const z0 = Arazi.koseKonumu(iz);
      const z1 = Arazi.koseKonumu(iz + 1);
      const h00 = arazi.kose(ix, iz);
      const h10 = arazi.kose(ix + 1, iz);
      const h01 = arazi.kose(ix, iz + 1);
      const h11 = arazi.kose(ix + 1, iz + 1);
      // Arazi.yukseklik ile aynı köşegen: (0,0)-(1,1)
      ucgenEkle(x0, h00, z0, x1, h10, z0, x1, h11, z1);
      ucgenEkle(x0, h00, z0, x1, h11, z1, x0, h01, z1);
    }
  }

  const ters = sarimTersMi(konumlar);
  const indisler = new Uint32Array(ucgenSayisi * 3);
  for (let i = 0; i < ucgenSayisi; i++) {
    indisler[i * 3] = i * 3;
    indisler[i * 3 + 1] = i * 3 + (ters ? 2 : 1);
    indisler[i * 3 + 2] = i * 3 + (ters ? 1 : 2);
  }

  const veri = new VertexData();
  veri.positions = konumlar;
  veri.normals = normaller;
  veri.colors = renkler;
  veri.indices = indisler;

  const ag = new Mesh("arazi", sahne);
  veri.applyToMesh(ag);

  const malzeme = new StandardMaterial("araziMalzemesi", sahne);
  malzeme.specularColor = Color3.Black();
  ag.material = malzeme;
  ag.receiveShadows = true;
  ag.isPickable = false;
  ag.freezeWorldMatrix();
  return ag;
}
