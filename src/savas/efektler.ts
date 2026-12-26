import {
  Color3,
  Color4,
  DynamicTexture,
  MeshBuilder,
  ParticleSystem,
  StandardMaterial,
  Vector3,
  type AbstractMesh,
  type PointLight,
  type Scene,
} from "@babylonjs/core";
import { akis } from "../cekirdek/zamanAkisi";
import { GUC_ISIGI } from "../dunya/gokyuzu";

export type Renk = readonly [number, number, number];

/**
 * Kendi kendini ilerleten kısa bir canlandırma başlatır; oyunun akış hızına
 * uyar, ağır çekimde yavaşlar.
 * @param guncelle Her karede çağrılır: 0..1 arası ilerleme, geçen süre ve karenin süresi.
 * @returns Canlandırmayı yarıda kesen işlev.
 */
export function surec(
  sahne: Scene,
  sure: number,
  guncelle: (oran: number, gecen: number, dt: number) => void,
  bitince: () => void,
): () => void {
  let gecen = 0;
  let bitti = false;
  const bitir = (): void => {
    if (bitti) return;
    bitti = true;
    sahne.onBeforeRenderObservable.remove(gozlemci);
    bitince();
  };
  const gozlemci = sahne.onBeforeRenderObservable.add(() => {
    const dt = Math.min(0.05, sahne.getEngine().getDeltaTime() / 1000) * akis.olcek;
    gecen += dt;
    guncelle(Math.min(1, gecen / sure), gecen, dt);
    if (gecen >= sure) bitir();
  });
  return bitir;
}

let isikSureci: (() => void) | null = null;

/** Güçlerin çevresini aydınlatan ışığı verilen noktada yakar; ışık söner gider. */
export function isikYak(sahne: Scene, x: number, y: number, z: number, renk: Renk, siddet = 1, sure = 0.4): void {
  const isik = sahne.getLightByName(GUC_ISIGI) as PointLight | null;
  if (!isik) return;
  isikSureci?.();
  isik.position.set(x, y + 0.6, z);
  isik.diffuse.set(renk[0], renk[1], renk[2]);
  isik.intensity = siddet;
  isikSureci = surec(
    sahne,
    sure,
    (oran) => {
      isik.intensity = siddet * (1 - oran) * (1 - oran);
    },
    () => {
      isik.intensity = 0;
      isikSureci = null;
    },
  );
}

const dokular = new WeakMap<Scene, DynamicTexture>();

/** Parçacıkların ortak dokusu: ortası dolu, kenarı saydam yuvarlak bir benek. */
function parcacikDokusu(sahne: Scene): DynamicTexture {
  let doku = dokular.get(sahne);
  if (!doku) {
    const boyut = 32;
    doku = new DynamicTexture("parcacikDokusu", { width: boyut, height: boyut }, sahne, false);
    const cizim = doku.getContext();
    const gecis = cizim.createRadialGradient(boyut / 2, boyut / 2, 0, boyut / 2, boyut / 2, boyut / 2);
    gecis.addColorStop(0, "rgba(255,255,255,1)");
    gecis.addColorStop(0.45, "rgba(255,255,255,0.85)");
    gecis.addColorStop(1, "rgba(255,255,255,0)");
    cizim.fillStyle = gecis;
    cizim.fillRect(0, 0, boyut, boyut);
    doku.hasAlpha = true;
    doku.update();
    dokular.set(sahne, doku);
  }
  return doku;
}

/** Ortak dokuyu kullanan, bitince kendini kaldırabilen boş bir parçacık sistemi. */
export function parcacikSistemi(sahne: Scene, ad: string, kapasite: number, renk: Renk): ParticleSystem {
  const parcaciklar = new ParticleSystem(ad, kapasite, sahne);
  parcaciklar.particleTexture = parcacikDokusu(sahne);
  // Doku bütün efektlerin ortağıdır: biten sistem kendini kaldırırken dokuyu da silmemeli,
  // yoksa ondan sonraki bütün efektler görünmez olur ve sahnede asılı kalır.
  const kaldir = parcaciklar.dispose.bind(parcaciklar);
  parcaciklar.dispose = () => kaldir(false);
  parcaciklar.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  parcaciklar.color1 = new Color4(renk[0], renk[1], renk[2], 1);
  parcaciklar.color2 = new Color4(Math.min(1, renk[0] + 0.15), Math.min(1, renk[1] + 0.15), Math.min(1, renk[2] + 0.15), 1);
  parcaciklar.colorDead = new Color4(renk[0], renk[1], renk[2], 0);
  return parcaciklar;
}

/** Bir noktada her yöne saçılan, kısa ömürlü parçacıklar: çarpma, kristalin açılması. */
export function patlama(sahne: Scene, x: number, y: number, z: number, renk: Renk, adet = 26, guc = 1): void {
  const parcaciklar = parcacikSistemi(sahne, "patlama", adet, renk);
  parcaciklar.emitter = new Vector3(x, y, z);
  parcaciklar.minSize = 0.09 * guc;
  parcaciklar.maxSize = 0.24 * guc;
  parcaciklar.minLifeTime = 0.25;
  parcaciklar.maxLifeTime = 0.6;
  parcaciklar.minEmitPower = 1.6 * guc;
  parcaciklar.maxEmitPower = 4.2 * guc;
  parcaciklar.direction1 = new Vector3(-1, 0.2, -1);
  parcaciklar.direction2 = new Vector3(1, 1.4, 1);
  parcaciklar.gravity = new Vector3(0, -6, 0);
  parcaciklar.emitRate = 0;
  parcaciklar.manualEmitCount = adet;
  parcaciklar.targetStopDuration = 0.1;
  parcaciklar.disposeOnStop = true;
  parcaciklar.start();
}

/** Hareket eden bir ağın arkasında iz bırakan parçacıklar. Ağ silinmeden önce `stop` çağrılmalıdır. */
export function izBirak(sahne: Scene, ag: AbstractMesh, renk: Renk, yogunluk = 60): ParticleSystem {
  const parcaciklar = parcacikSistemi(sahne, "iz", 160, renk);
  parcaciklar.emitter = ag;
  parcaciklar.minEmitBox = new Vector3(-0.12, -0.12, -0.12);
  parcaciklar.maxEmitBox = new Vector3(0.12, 0.12, 0.12);
  parcaciklar.minSize = 0.07;
  parcaciklar.maxSize = 0.2;
  parcaciklar.minLifeTime = 0.2;
  parcaciklar.maxLifeTime = 0.5;
  parcaciklar.minEmitPower = 0.1;
  parcaciklar.maxEmitPower = 0.7;
  parcaciklar.direction1 = new Vector3(-0.5, 0.1, -0.5);
  parcaciklar.direction2 = new Vector3(0.5, 0.9, 0.5);
  parcaciklar.gravity = new Vector3(0, -1.5, 0);
  parcaciklar.emitRate = yogunluk;
  parcaciklar.disposeOnStop = true;
  parcaciklar.start();
  return parcaciklar;
}

/** Kısa bir an parlayıp sönen ışık: darbenin tam anı. Arkasındakini aydınlatır (toplamalı karışım). */
export function parlama(sahne: Scene, x: number, y: number, z: number, renk: Renk, boy = 1): void {
  const parcaciklar = parcacikSistemi(sahne, "parlama", 6, renk);
  parcaciklar.blendMode = ParticleSystem.BLENDMODE_ADD;
  parcaciklar.emitter = new Vector3(x, y, z);
  parcaciklar.minSize = 0.55 * boy;
  parcaciklar.maxSize = 0.9 * boy;
  // Toplamalı karışımda üst üste binen benekler ekranı beyaza boğmasın.
  parcaciklar.color1.a = 0.5;
  parcaciklar.color2.a = 0.4;
  parcaciklar.minLifeTime = 0.1;
  parcaciklar.maxLifeTime = 0.18;
  parcaciklar.minEmitPower = 0;
  parcaciklar.maxEmitPower = 0.2;
  parcaciklar.emitRate = 0;
  parcaciklar.manualEmitCount = 2;
  parcaciklar.targetStopDuration = 0.1;
  parcaciklar.disposeOnStop = true;
  parcaciklar.start();
}

/** Her yöne hızla saçılan, ışıyan kıvılcımlar: güçlü darbeler için. */
export function kivilcim(sahne: Scene, x: number, y: number, z: number, renk: Renk, adet = 36, guc = 1): void {
  const parcaciklar = parcacikSistemi(sahne, "kivilcim", adet, renk);
  parcaciklar.blendMode = ParticleSystem.BLENDMODE_ADD;
  parcaciklar.emitter = new Vector3(x, y, z);
  parcaciklar.minSize = 0.05 * guc;
  parcaciklar.maxSize = 0.14 * guc;
  parcaciklar.minLifeTime = 0.3;
  parcaciklar.maxLifeTime = 0.75;
  parcaciklar.minEmitPower = 4 * guc;
  parcaciklar.maxEmitPower = 9 * guc;
  parcaciklar.direction1 = new Vector3(-1, -0.1, -1);
  parcaciklar.direction2 = new Vector3(1, 1.2, 1);
  parcaciklar.gravity = new Vector3(0, -11, 0);
  parcaciklar.emitRate = 0;
  parcaciklar.manualEmitCount = adet;
  parcaciklar.targetStopDuration = 0.1;
  parcaciklar.disposeOnStop = true;
  parcaciklar.start();
}

/** Yerden kalkan toz bulutu: atılma, savrulma, yere düşme. */
export function toz(sahne: Scene, x: number, y: number, z: number, adet = 10, boy = 1): void {
  const parcaciklar = parcacikSistemi(sahne, "toz", adet, [0.78, 0.72, 0.6]);
  parcaciklar.emitter = new Vector3(x, y + 0.05, z);
  parcaciklar.minEmitBox = new Vector3(-0.25 * boy, 0, -0.25 * boy);
  parcaciklar.maxEmitBox = new Vector3(0.25 * boy, 0.05, 0.25 * boy);
  parcaciklar.minSize = 0.18 * boy;
  parcaciklar.maxSize = 0.42 * boy;
  parcaciklar.minLifeTime = 0.35;
  parcaciklar.maxLifeTime = 0.8;
  parcaciklar.minEmitPower = 0.3;
  parcaciklar.maxEmitPower = 1.3;
  parcaciklar.direction1 = new Vector3(-1, 0.25, -1);
  parcaciklar.direction2 = new Vector3(1, 0.9, 1);
  parcaciklar.gravity = new Vector3(0, 0.4, 0);
  parcaciklar.color1.a = 0.55;
  parcaciklar.color2.a = 0.4;
  parcaciklar.emitRate = 0;
  parcaciklar.manualEmitCount = adet;
  parcaciklar.targetStopDuration = 0.1;
  parcaciklar.disposeOnStop = true;
  parcaciklar.start();
}

/** Çevreden bir noktaya doğru akan ışık tanecikleri: güç toplama. Verilen süre boyunca sürer. */
export function toplanma(sahne: Scene, merkez: Vector3, renk: Renk, sure: number, yaricap = 1): void {
  const parcaciklar = parcacikSistemi(sahne, "toplanma", 90, renk);
  parcaciklar.blendMode = ParticleSystem.BLENDMODE_ADD;
  parcaciklar.emitter = merkez;
  parcaciklar.createSphereEmitter(yaricap, 0.2);
  parcaciklar.minSize = 0.06;
  parcaciklar.maxSize = 0.16;
  parcaciklar.minLifeTime = 0.22;
  parcaciklar.maxLifeTime = 0.32;
  // Eksi güç, tanecikleri kürenin yüzeyinden merkeze doğru yollar.
  parcaciklar.minEmitPower = -yaricap * 3.6;
  parcaciklar.maxEmitPower = -yaricap * 2.6;
  parcaciklar.emitRate = 160;
  parcaciklar.targetStopDuration = sure;
  parcaciklar.disposeOnStop = true;
  parcaciklar.start();
}

/**
 * Yere paralel, hızla genişleyip solan halka: şok dalgası. Kendi kendini
 * ilerletir ve bitince sahneden kalkar.
 */
export function halka(sahne: Scene, x: number, y: number, z: number, renk: Renk, yaricap = 1.6, sure = 0.4): void {
  const ag = MeshBuilder.CreateTorus("sokHalkasi", { diameter: 1, thickness: 0.07, tessellation: 28 }, sahne);
  const malzeme = new StandardMaterial("sokHalkasiMalzemesi", sahne);
  malzeme.diffuseColor = Color3.Black();
  malzeme.specularColor = Color3.Black();
  malzeme.emissiveColor = new Color3(renk[0], renk[1], renk[2]);
  malzeme.disableLighting = true;
  ag.material = malzeme;
  ag.isPickable = false;
  ag.position.set(x, y, z);
  let gecen = 0;
  const gozlemci = sahne.onBeforeRenderObservable.add(() => {
    gecen += Math.min(0.05, sahne.getEngine().getDeltaTime() / 1000) * akis.olcek;
    const oran = Math.min(1, gecen / sure);
    // Başta hızlı, sonra yavaşlayarak açılır.
    const acilma = 1 - (1 - oran) * (1 - oran);
    const cap = 0.3 + acilma * yaricap * 2;
    ag.scaling.set(cap, 1 + (1 - oran) * 2, cap);
    malzeme.alpha = 1 - oran;
    if (oran >= 1) {
      sahne.onBeforeRenderObservable.remove(gozlemci);
      ag.dispose();
      malzeme.dispose();
    }
  });
}

/** Yükselip büyüyerek dağılan duman ya da buğu. */
export function duman(sahne: Scene, x: number, y: number, z: number, renk: Renk, adet = 14, boy = 1, sure = 1): void {
  const parcaciklar = parcacikSistemi(sahne, "duman", adet, renk);
  parcaciklar.emitter = new Vector3(x, y, z);
  parcaciklar.minEmitBox = new Vector3(-0.3 * boy, 0, -0.3 * boy);
  parcaciklar.maxEmitBox = new Vector3(0.3 * boy, 0.3 * boy, 0.3 * boy);
  parcaciklar.minLifeTime = 0.6 * sure;
  parcaciklar.maxLifeTime = 1.3 * sure;
  parcaciklar.addSizeGradient(0, 0.25 * boy, 0.4 * boy);
  parcaciklar.addSizeGradient(1, 0.9 * boy, 1.4 * boy);
  parcaciklar.addColorGradient(0, new Color4(renk[0], renk[1], renk[2], 0));
  parcaciklar.addColorGradient(0.15, new Color4(renk[0], renk[1], renk[2], 0.5));
  parcaciklar.addColorGradient(1, new Color4(renk[0], renk[1], renk[2], 0));
  parcaciklar.minEmitPower = 0.3 * boy;
  parcaciklar.maxEmitPower = 1.1 * boy;
  parcaciklar.minAngularSpeed = -1;
  parcaciklar.maxAngularSpeed = 1;
  parcaciklar.direction1 = new Vector3(-0.5, 0.7, -0.5);
  parcaciklar.direction2 = new Vector3(0.5, 1.4, 0.5);
  parcaciklar.gravity = new Vector3(0, 0.6, 0);
  parcaciklar.emitRate = 0;
  parcaciklar.manualEmitCount = adet;
  parcaciklar.targetStopDuration = 0.1;
  parcaciklar.disposeOnStop = true;
  parcaciklar.start();
}

/** Bir süre yanan alev: sarıdan kırmızıya, sonra ise döner. `kaynak` hareket ediyorsa alev de onu izler. */
export function alev(sahne: Scene, kaynak: Vector3, genislik: number, sure: number, yogunluk = 90, boy = 1): void {
  const parcaciklar = parcacikSistemi(sahne, "alev", 260, [1, 0.6, 0.2]);
  parcaciklar.blendMode = ParticleSystem.BLENDMODE_ADD;
  parcaciklar.emitter = kaynak;
  parcaciklar.minEmitBox = new Vector3(-genislik, -0.1, -genislik);
  parcaciklar.maxEmitBox = new Vector3(genislik, 0.25 * boy, genislik);
  parcaciklar.minLifeTime = 0.25;
  parcaciklar.maxLifeTime = 0.65;
  parcaciklar.addSizeGradient(0, 0.22 * boy, 0.34 * boy);
  parcaciklar.addSizeGradient(0.3, 0.34 * boy, 0.5 * boy);
  parcaciklar.addSizeGradient(1, 0.04 * boy, 0.1 * boy);
  parcaciklar.addColorGradient(0, new Color4(1, 0.95, 0.6, 0.75));
  parcaciklar.addColorGradient(0.35, new Color4(1, 0.55, 0.12, 0.65));
  parcaciklar.addColorGradient(0.75, new Color4(0.8, 0.16, 0.04, 0.4));
  parcaciklar.addColorGradient(1, new Color4(0.2, 0.05, 0.03, 0));
  parcaciklar.minEmitPower = 1.2 * boy;
  parcaciklar.maxEmitPower = 2.8 * boy;
  parcaciklar.direction1 = new Vector3(-0.25, 1, -0.25);
  parcaciklar.direction2 = new Vector3(0.25, 1.6, 0.25);
  parcaciklar.gravity = new Vector3(0, 2.4, 0);
  parcaciklar.emitRate = yogunluk;
  parcaciklar.targetStopDuration = sure;
  parcaciklar.disposeOnStop = true;
  parcaciklar.start();
}

/** Savrulup ağır ağır düşen yaprak, buz ya da köpük taneleri. */
export function savrulan(sahne: Scene, x: number, y: number, z: number, renk: Renk, adet = 24, boy = 1, agirlik = 2.2): void {
  const parcaciklar = parcacikSistemi(sahne, "savrulan", adet, renk);
  parcaciklar.emitter = new Vector3(x, y, z);
  parcaciklar.minEmitBox = new Vector3(-0.3 * boy, -0.2, -0.3 * boy);
  parcaciklar.maxEmitBox = new Vector3(0.3 * boy, 0.4 * boy, 0.3 * boy);
  parcaciklar.minSize = 0.08 * boy;
  parcaciklar.maxSize = 0.2 * boy;
  parcaciklar.minScaleX = 0.4;
  parcaciklar.maxScaleX = 0.8;
  parcaciklar.minLifeTime = 0.7;
  parcaciklar.maxLifeTime = 1.5;
  parcaciklar.minEmitPower = 1.5;
  parcaciklar.maxEmitPower = 4.5;
  parcaciklar.minAngularSpeed = -8;
  parcaciklar.maxAngularSpeed = 8;
  parcaciklar.direction1 = new Vector3(-1, 0.5, -1);
  parcaciklar.direction2 = new Vector3(1, 1.5, 1);
  parcaciklar.gravity = new Vector3(0, -agirlik, 0);
  parcaciklar.emitRate = 0;
  parcaciklar.manualEmitCount = adet;
  parcaciklar.targetStopDuration = 0.1;
  parcaciklar.disposeOnStop = true;
  parcaciklar.start();
}

/**
 * Pençe izi: havada kalan, hızla sönen üç kavisli çizik.
 * @param yon Vuranın baktığı yön (radyan).
 */
export function penceIzi(sahne: Scene, x: number, y: number, z: number, yon: number, yan: number, boy = 1): void {
  const malzeme = new StandardMaterial("penceIzi", sahne);
  malzeme.diffuseColor = Color3.Black();
  malzeme.specularColor = Color3.Black();
  malzeme.emissiveColor = new Color3(1, 0.97, 0.86);
  malzeme.disableLighting = true;
  const cizikler = [-0.24, 0, 0.24].map((kayma) => {
    const yol: Vector3[] = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8 - 0.5;
      yol.push(new Vector3((u * 0.9 + kayma) * yan * boy, -u * 1.3 * boy + kayma * 0.2, (0.2 - u * u) * 0.8 * boy));
    }
    const ag = MeshBuilder.CreateTube(
      "penceCizigi",
      { path: yol, tessellation: 4, radiusFunction: (i) => 0.05 * boy * Math.sin((i / 8) * Math.PI) + 0.002 },
      sahne,
    );
    ag.material = malzeme;
    ag.isPickable = false;
    ag.position.set(x, y, z);
    ag.rotation.y = yon;
    return ag;
  });
  surec(
    sahne,
    0.32,
    (oran) => {
      malzeme.alpha = 1 - oran * oran;
      for (const ag of cizikler) ag.scaling.setAll(0.85 + oran * 0.3);
    },
    () => {
      for (const ag of cizikler) ag.dispose();
      malzeme.dispose();
    },
  );
}

/** Yerde kalıp ağır ağır silinen leke: yanık, çatlak, ıslaklık. `egimX` ve `egimZ` zeminin eğimidir. */
export function yerLekesi(
  sahne: Scene,
  x: number,
  y: number,
  z: number,
  renk: Renk,
  yaricap: number,
  sure: number,
  egimX = 0,
  egimZ = 0,
): void {
  const ag = MeshBuilder.CreateDisc("yerLekesi", { radius: yaricap, tessellation: 11, sideOrientation: 2 }, sahne);
  const malzeme = new StandardMaterial("yerLekesiMalzemesi", sahne);
  malzeme.diffuseColor = new Color3(renk[0], renk[1], renk[2]);
  malzeme.specularColor = Color3.Black();
  malzeme.zOffset = -2;
  malzeme.alpha = 0.6;
  ag.material = malzeme;
  ag.isPickable = false;
  ag.position.set(x, y + 0.07, z);
  // Leke zeminin eğimine yatar.
  const normal = new Vector3(-egimX, 1, -egimZ).normalize();
  ag.lookAt(ag.position.subtract(normal));
  surec(
    sahne,
    sure,
    (oran) => {
      malzeme.alpha = 0.6 * (1 - oran * oran);
    },
    () => {
      ag.dispose();
      malzeme.dispose();
    },
  );
}
