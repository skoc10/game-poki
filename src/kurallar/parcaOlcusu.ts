import type { Parca, Yol } from "../veri/yarenTuru";

export type Vek = [number, number, number];
type Uclu = readonly [number, number, number];

export function birim(v: Vek): Vek {
  const boy = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / boy, v[1] / boy, v[2] / boy];
}

/** Dönüşün eksenleri; Babylon'un sırasıyla (önce Z, sonra X, sonra Y). */
export function eksenler(donus?: Uclu): [Vek, Vek, Vek] {
  const [dx, dy, dz] = donus ?? [0, 0, 0];
  const cevir = (v: Vek): Vek => {
    let [x, y, z] = v;
    [x, y] = [x * Math.cos(dz) - y * Math.sin(dz), x * Math.sin(dz) + y * Math.cos(dz)];
    [y, z] = [y * Math.cos(dx) - z * Math.sin(dx), y * Math.sin(dx) + z * Math.cos(dx)];
    [x, z] = [x * Math.cos(dy) + z * Math.sin(dy), -x * Math.sin(dy) + z * Math.cos(dy)];
    return [x, y, z];
  };
  return [cevir([1, 0, 0]), cevir([0, 1, 0]), cevir([0, 0, 1])];
}

/** Yolun noktaları arasını yumuşak bir eğriyle doldurur. */
export function yoluSikla(yol: Yol, ara: number): Array<[number, number, number, number]> {
  const sonuc: Array<[number, number, number, number]> = [];
  for (let i = 0; i < yol.length - 1; i++) {
    const p1 = yol[i]!;
    const p2 = yol[i + 1]!;
    const p0 = yol[i - 1] ?? p1;
    const p3 = yol[i + 2] ?? p2;
    for (let s = 0; s < ara; s++) {
      const t = s / ara;
      const nokta = [0, 1, 2, 3].map((e) => {
        const a = p0[e]!;
        const b = p1[e]!;
        const c = p2[e]!;
        const d = p3[e]!;
        const deger = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
        return e === 3 ? Math.max(Math.min(b, c) * 0.9, deger) : deger;
      });
      sonuc.push(nokta as [number, number, number, number]);
    }
  }
  const son = yol[yol.length - 1]!;
  sonuc.push([son[0], son[1], son[2], son[3]]);
  return sonuc;
}

function kutuSinirla(yer: Uclu, boy: Uclu, donus?: Uclu): { enAz: Vek; enCok: Vek } {
  const e = eksenler(donus);
  const yari = [0, 1, 2].map((i) => (Math.abs(e[0][i]! * boy[0]) + Math.abs(e[1][i]! * boy[1]) + Math.abs(e[2][i]! * boy[2])) / 2);
  return {
    enAz: [yer[0] - yari[0]!, yer[1] - yari[1]!, yer[2] - yari[2]!],
    enCok: [yer[0] + yari[0]!, yer[1] + yari[1]!, yer[2] + yari[2]!],
  };
}

/** Parçanın kapladığı yer; alanı hesaplamadan önce ve gövdenin uzanımını ölçerken kullanılır. */
export function parcaSiniri(parca: Parca): { enAz: Vek; enCok: Vek } {
  const noktalardan = (noktalar: ReadonlyArray<readonly number[]>, pay = 0): { enAz: Vek; enCok: Vek } => {
    const enAz: Vek = [Infinity, Infinity, Infinity];
    const enCok: Vek = [-Infinity, -Infinity, -Infinity];
    for (const n of noktalar) {
      const r = (n[3] ?? 0) + pay;
      for (let e = 0; e < 3; e++) {
        enAz[e] = Math.min(enAz[e]!, n[e]! - r);
        enCok[e] = Math.max(enCok[e]!, n[e]! + r);
      }
    }
    return { enAz, enCok };
  };
  switch (parca.tur) {
    case "top":
    case "kutu":
    case "boya":
    case "oyuk":
      return kutuSinirla(parca.yer, parca.boy, parca.donus);
    case "boru":
    case "diken":
      return noktalardan(parca.yol);
    case "kristal":
      return noktalardan([parca.kok, parca.uc], parca.r);
    case "tuy":
      return noktalardan([parca.kok, parca.uc], parca.en * 0.3);
    case "zar":
      return noktalardan(parca.izgara.flat());
    case "goz":
      return noktalardan([[...parca.yer, parca.r]]);
  }
}

