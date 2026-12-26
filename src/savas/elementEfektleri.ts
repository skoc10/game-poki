import { Matrix, MeshBuilder, Vector3, type Mesh, type Scene } from "@babylonjs/core";
import { duzRenk, isiyanRenk, kenarIsigi } from "../cekirdek/malzeme";
import type { Yaren } from "../varliklar/yaren";
import type { ElementKimligi } from "../veri/elementler";
import { alev, duman, halka, isikYak, kivilcim, patlama, savrulan, surec, toz, yerLekesi, type Renk } from "./efektler";

/** Elementin ışığı: güçler çevreyi bu renkle aydınlatır. */
export const ELEMENT_ISIGI: Record<ElementKimligi, Renk> = {
  kor: [1, 0.5, 0.16],
  ayaz: [0.55, 0.85, 1],
  filiz: [0.5, 0.95, 0.35],
  firtina: [0.8, 0.72, 1],
  dalga: [0.3, 0.65, 1],
  kaya: [0.95, 0.78, 0.5],
};

/** Güç yiyen gövdede bir süre kalan renk: kavrulma, donma, ıslanma. */
export const ELEMENT_IZI: Record<ElementKimligi, Renk> = {
  kor: [1.25, 0.55, 0.4],
  ayaz: [0.72, 1.1, 1.45],
  filiz: [0.75, 1.2, 0.6],
  firtina: [1.25, 1.15, 1.6],
  dalga: [0.62, 0.8, 1.15],
  kaya: [0.82, 0.76, 0.68],
};

/** Efektin geçtiği yer: hedefin ayak bastığı nokta, gövdesinin ortası ve ölçüleri. */
export interface Vurulan {
  x: number;
  /** Zeminin yüksekliği. */
  zemin: number;
  z: number;
  /** Gövdenin ortasının yüksekliği. */
  orta: number;
  yaricap: number;
  /** Zeminin eğimi. */
  egimX: number;
  egimZ: number;
}

/** İki nokta arasında çakan, titreyen, dallı bir şimşek. */
export function simsek(sahne: Scene, bas: Vector3, son: Vector3, renk: Renk, kalinlik = 0.07, sure = 0.3): void {
  const ic = isiyanRenk(sahne, "simsekIc", 1, 1, 1);
  const dis = isiyanRenk(sahne, `simsek-${renk.join("-")}`, renk[0], renk[1], renk[2]);
  let aglar: Mesh[] = [];
  let sonrakiCizim = 0;
  const boy = Vector3.Distance(bas, son);
  const yol = (a: Vector3, b: Vector3, parca: number, sapma: number): Vector3[] => {
    const noktalar: Vector3[] = [a.clone()];
    for (let i = 1; i < parca; i++) {
      const nokta = Vector3.Lerp(a, b, i / parca);
      nokta.addInPlaceFromFloats((Math.random() - 0.5) * sapma, (Math.random() - 0.5) * sapma * 0.5, (Math.random() - 0.5) * sapma);
      noktalar.push(nokta);
    }
    noktalar.push(b.clone());
    return noktalar;
  };
  const tup = (noktalar: Vector3[], r: number, malzeme = ic): void => {
    const ag = MeshBuilder.CreateTube("simsek", { path: noktalar, radius: r, tessellation: 4 }, sahne);
    ag.material = malzeme;
    ag.isPickable = false;
    aglar.push(ag);
  };
  const sil = (): void => {
    for (const ag of aglar) ag.dispose();
    aglar = [];
  };
  surec(
    sahne,
    sure,
    (oran, gecen) => {
      if (gecen < sonrakiCizim) return;
      // Şimşek birkaç kez biçim değiştirerek titrer.
      sonrakiCizim = gecen + 0.055;
      sil();
      if (oran > 0.45 && Math.random() < 0.35) return;
      const incelme = 1 - oran * 0.6;
      const ana = yol(bas, son, Math.max(5, Math.round(boy * 1.1)), Math.min(1.4, boy * 0.16));
      tup(ana, kalinlik * incelme);
      tup(ana, kalinlik * 2.1 * incelme, dis);
      for (let i = 0; i < 2; i++) {
        const cikis = ana[1 + Math.floor(Math.random() * (ana.length - 2))]!;
        const uc = cikis.add(new Vector3((Math.random() - 0.5) * boy * 0.4, -Math.random() * boy * 0.2, (Math.random() - 0.5) * boy * 0.4));
        tup(yol(cikis, uc, 4, 0.4), kalinlik * 0.5 * incelme, dis);
      }
    },
    sil,
  );
}

/** Yerden fışkırıp bir süre duran, sonra yere çekilen sivri dikit. */
export function dikit(
  sahne: Scene,
  element: ElementKimligi,
  x: number,
  y: number,
  z: number,
  boy: number,
  en: number,
  egim: number,
  yon: number,
  durma = 0.7,
): void {
  const malzeme =
    element === "ayaz"
      ? kenarIsigi(duzRenk(sahne, "dikitBuz", 0.66, 0.9, 1), 0.5)
      : element === "filiz"
        ? duzRenk(sahne, "dikitSarmasik", 0.3, 0.52, 0.2)
        : duzRenk(sahne, "dikitKaya", 0.5, 0.45, 0.4);
  const ag = MeshBuilder.CreateCylinder("dikit", { height: 1, diameterBottom: 1, diameterTop: 0, tessellation: element === "filiz" ? 6 : 5 }, sahne);
  ag.convertToFlatShadedMesh();
  // Dikit tabanından büyür ve tabanından döner.
  ag.bakeTransformIntoVertices(Matrix.Translation(0, 0.5, 0));
  ag.material = malzeme;
  ag.isPickable = false;
  ag.receiveShadows = true;
  ag.position.set(x, y - 0.15, z);
  ag.rotation.set(egim, yon, 0);
  ag.scaling.set(en, 0.01, en);
  const toplam = 0.12 + durma + 0.35;
  surec(
    sahne,
    toplam,
    (_, gecen) => {
      const cikis = Math.min(1, gecen / 0.12);
      const batis = Math.max(0, (gecen - 0.12 - durma) / 0.35);
      // Hafifçe taşıp yerine oturur.
      const tasma = 1 + Math.sin(Math.min(1, gecen / 0.25) * Math.PI) * 0.16;
      ag.scaling.y = Math.max(0.01, boy * cikis * tasma * (1 - batis));
      ag.rotation.x = egim * (1 + batis * 0.3);
    },
    () => ag.dispose(),
  );
}

/** Havaya fırlayıp seken kaya parçaları. */
function kayaParcalari(sahne: Scene, yer: Vurulan, adet: number, boy: number): void {
  const malzemeler = [duzRenk(sahne, "parcaKaya", 0.52, 0.47, 0.42), duzRenk(sahne, "parcaKayaAcik", 0.68, 0.62, 0.53)];
  const parcalar = Array.from({ length: adet }, (_, i) => {
    const ag = MeshBuilder.CreateIcoSphere("kayaParcasi", { radius: (0.07 + Math.random() * 0.13) * boy, subdivisions: 1, flat: true }, sahne);
    ag.material = malzemeler[i % 2]!;
    ag.isPickable = false;
    ag.scaling.set(1, 0.7 + Math.random() * 0.5, 0.8 + Math.random() * 0.4);
    ag.position.set(yer.x, yer.orta * 0.4 + yer.zemin * 0.6, yer.z);
    const aci = Math.random() * Math.PI * 2;
    const hiz = (1.6 + Math.random() * 3) * Math.sqrt(boy);
    return { ag, vx: Math.sin(aci) * hiz, vy: 3.5 + Math.random() * 4, vz: Math.cos(aci) * hiz, donus: (Math.random() - 0.5) * 16 };
  });
  surec(
    sahne,
    1.7,
    (oran, _, dt) => {
      for (const parca of parcalar) {
        parca.vy -= 14 * dt;
        const konum = parca.ag.position;
        konum.x += parca.vx * dt;
        konum.y += parca.vy * dt;
        konum.z += parca.vz * dt;
        const zemin = yer.zemin + (konum.x - yer.x) * yer.egimX + (konum.z - yer.z) * yer.egimZ + 0.06;
        if (konum.y < zemin && parca.vy < 0) {
          konum.y = zemin;
          parca.vy *= -0.38;
          parca.vx *= 0.6;
          parca.vz *= 0.6;
          parca.donus *= 0.5;
        }
        parca.ag.rotation.x += parca.donus * dt;
        parca.ag.rotation.z += parca.donus * 0.7 * dt;
        if (oran > 0.75) parca.ag.scaling.scaleInPlace(1 - 5 * dt);
      }
    },
    () => {
      for (const { ag } of parcalar) ag.dispose();
    },
  );
}

/** Rakibin gövdesine dolanıp sıkan sarmaşık halkaları. */
function sarma(sahne: Scene, hedef: Yaren, sure: number): void {
  const malzeme = duzRenk(sahne, "sarmaSarmasik", 0.28, 0.56, 0.2);
  const halkalar = [0.3, 0.6].map((oran, i) => {
    const ag = MeshBuilder.CreateTorus("sarma", { diameter: 2, thickness: 0.16, tessellation: 14 }, sahne);
    ag.convertToFlatShadedMesh();
    ag.material = malzeme;
    ag.isPickable = false;
    ag.rotation.set((i ? -1 : 1) * 0.3, 0, 0.2);
    return { ag, oran };
  });
  surec(
    sahne,
    sure,
    (ilerleme, gecen, dt) => {
      const sikma = 1 + Math.max(0, 1 - gecen / 0.16) * 1.4 + Math.sin(gecen * 14) * 0.03;
      const cozulme = Math.max(0, (ilerleme - 0.8) / 0.2);
      const r = Math.max(0.01, hedef.yaricap * 1.02 * sikma * (1 - cozulme));
      for (const { ag, oran } of halkalar) {
        const boy = hedef.gorunum.boy * hedef.olcek;
        ag.position.set(hedef.x, hedef.model.kok.position.y + boy * oran, hedef.z);
        ag.scaling.set(r, r, r);
        ag.rotation.y += dt * 1.5;
      }
    },
    () => {
      for (const { ag } of halkalar) ag.dispose();
    },
  );
}

/**
 * Gücün hedefte patlaması: her elementin kendine özgü görüntüsü vardır.
 * @param siddet Darbenin ağırlığı; 1 olağan bir imza gücü.
 * @param agir Ağır bir güç mü; yere iz bırakır, çevreye yayılır.
 */
export function elementCarpmasi(sahne: Scene, element: ElementKimligi, hedef: Yaren, yer: Vurulan, siddet: number, agir: boolean): void {
  const { x, z, zemin, orta, yaricap } = yer;
  const boy = Math.max(0.7, Math.min(2.6, yaricap * 1.5)) * (0.75 + siddet * 0.3);
  const cok = (adet: number): number => Math.round(adet * Math.min(1.8, siddet));
  isikYak(sahne, x, orta, z, ELEMENT_ISIGI[element], (agir ? 3.2 : 1.8) * Math.min(1.5, siddet), agir ? 0.7 : 0.4);

  switch (element) {
    case "kor": {
      alev(sahne, new Vector3(x, zemin + 0.1, z), yaricap * 0.8, agir ? 0.7 : 0.3, agir ? 260 : 140, boy);
      kivilcim(sahne, x, orta, z, [1, 0.7, 0.2], cok(26), siddet * 0.8);
      duman(sahne, x, orta, z, [0.16, 0.14, 0.14], agir ? 14 : 6, boy);
      if (agir) yerLekesi(sahne, x, zemin, z, [0.08, 0.06, 0.05], yaricap * 1.3 + 0.6, 5, yer.egimX, yer.egimZ);
      break;
    }
    case "ayaz": {
      const adet = agir ? 9 : 4;
      for (let i = 0; i < adet; i++) {
        const aci = (i / adet) * Math.PI * 2 + Math.random() * 0.4;
        const uzak = yaricap * (0.95 + Math.random() * 0.35);
        const yukseklik = zemin + Math.sin(aci) * uzak * yer.egimX + Math.cos(aci) * uzak * yer.egimZ;
        dikit(sahne, "ayaz", x + Math.sin(aci) * uzak, yukseklik, z + Math.cos(aci) * uzak, (0.5 + Math.random() * 0.7) * boy, 0.22 * boy, 0.45, aci, agir ? 1 : 0.5);
      }
      duman(sahne, x, zemin + 0.2, z, [0.86, 0.95, 1], agir ? 16 : 7, boy);
      savrulan(sahne, x, orta, z, [0.85, 0.97, 1], cok(22), boy, 1.4);
      kivilcim(sahne, x, orta, z, [0.7, 0.92, 1], cok(18), siddet * 0.7);
      break;
    }
    case "filiz": {
      savrulan(sahne, x, orta, z, [0.45, 0.78, 0.26], cok(34), boy, 1.1);
      savrulan(sahne, x, orta, z, [0.95, 0.6, 0.75], cok(8), boy, 0.8);
      patlama(sahne, x, orta, z, [0.72, 0.94, 0.45], cok(18), siddet * 0.9);
      if (agir) sarma(sahne, hedef, 1.3);
      break;
    }
    case "firtina": {
      const adet = agir ? 5 : 2;
      for (let i = 0; i < adet; i++) {
        const aci = Math.random() * Math.PI * 2;
        const uzak = yaricap * 1.7 + 0.5;
        simsek(
          sahne,
          new Vector3(x, orta + (Math.random() - 0.3) * yaricap, z),
          new Vector3(x + Math.sin(aci) * uzak, zemin + 0.05, z + Math.cos(aci) * uzak),
          [0.75, 0.66, 1],
          0.025 * boy,
          0.26,
        );
      }
      kivilcim(sahne, x, orta, z, [0.9, 0.85, 1], cok(40), siddet * 1.1);
      if (agir) yerLekesi(sahne, x, zemin, z, [0.12, 0.1, 0.16], yaricap + 0.7, 3.5, yer.egimX, yer.egimZ);
      break;
    }
    case "dalga": {
      savrulan(sahne, x, orta, z, [0.62, 0.86, 1], cok(46), boy, 9);
      patlama(sahne, x, zemin + 0.3, z, [0.9, 0.97, 1], cok(26), siddet * 1.2);
      duman(sahne, x, zemin + 0.2, z, [0.85, 0.94, 1], agir ? 12 : 5, boy, 0.7);
      halka(sahne, x, zemin + 0.1, z, [0.7, 0.9, 1], yaricap * 1.6 + siddet, 0.55);
      if (agir) yerLekesi(sahne, x, zemin, z, [0.12, 0.2, 0.24], yaricap * 1.5 + 0.8, 4, yer.egimX, yer.egimZ);
      break;
    }
    case "kaya": {
      kayaParcalari(sahne, yer, agir ? 14 : 6, boy);
      toz(sahne, x, zemin, z, agir ? 26 : 10, boy * 1.3);
      if (agir) yerLekesi(sahne, x, zemin, z, [0.24, 0.2, 0.16], yaricap * 1.3 + 0.7, 5, yer.egimX, yer.egimZ);
      break;
    }
  }
}

/** Ağır güçten sonra gövdede süren etki: yanar, donup ufalanır, çarpılır, sular damlar. Hedefi izler. */
export function elementKalintisi(sahne: Scene, element: ElementKimligi, hedef: Yaren, sure: number): void {
  const boy = Math.max(0.6, Math.min(2.2, hedef.yaricap * 1.3));
  const kaynak = new Vector3(hedef.x, hedef.govdeOrtasi.y, hedef.z);
  if (element === "kor") alev(sahne, kaynak, hedef.yaricap * 0.7, sure, 55, boy * 0.75);
  let sayac = 0;
  surec(
    sahne,
    sure + 0.7,
    (oran, _, dt) => {
      const orta = hedef.govdeOrtasi;
      kaynak.set(orta.x, orta.y, orta.z);
      sayac -= dt;
      if (sayac > 0 || oran > 0.8 || !hedef.etkin) return;
      sayac = 0.22;
      const sapX = (Math.random() - 0.5) * hedef.yaricap * 1.4;
      const sapZ = (Math.random() - 0.5) * hedef.yaricap * 1.4;
      if (element === "ayaz") duman(sahne, orta.x + sapX, orta.y, orta.z + sapZ, [0.86, 0.95, 1], 2, boy * 0.6);
      else if (element === "dalga") savrulan(sahne, orta.x + sapX, orta.y, orta.z + sapZ, [0.6, 0.85, 1], 4, boy * 0.7, 9);
      else if (element === "filiz") savrulan(sahne, orta.x + sapX, orta.y, orta.z + sapZ, [0.5, 0.8, 0.3], 3, boy * 0.8, 1.2);
      else if (element === "kaya") toz(sahne, orta.x + sapX, orta.y, orta.z + sapZ, 3, boy * 0.5);
      else if (element === "firtina") {
        const ust = orta.y + hedef.gorunum.boy * hedef.olcek * 0.4;
        simsek(
          sahne,
          new Vector3(orta.x + sapX, ust, orta.z + sapZ),
          new Vector3(orta.x - sapX, orta.y - hedef.gorunum.boy * hedef.olcek * 0.3, orta.z - sapZ),
          [0.75, 0.66, 1],
          0.014 * boy,
          0.12,
        );
      }
    },
    () => {},
  );
}
