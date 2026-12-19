import {
  Color3,
  Color4,
  DynamicTexture,
  MeshBuilder,
  ParticleSystem,
  StandardMaterial,
  Vector3,
  type AbstractMesh,
  type Scene,
} from "@babylonjs/core";
import { akis } from "../cekirdek/zamanAkisi";

type Renk = readonly [number, number, number];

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

function sistem(sahne: Scene, ad: string, kapasite: number, renk: Renk): ParticleSystem {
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
  const parcaciklar = sistem(sahne, "patlama", adet, renk);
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
  const parcaciklar = sistem(sahne, "iz", 160, renk);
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
  const parcaciklar = sistem(sahne, "parlama", 6, renk);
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
  const parcaciklar = sistem(sahne, "kivilcim", adet, renk);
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
  const parcaciklar = sistem(sahne, "toz", adet, [0.78, 0.72, 0.6]);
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
  const parcaciklar = sistem(sahne, "toplanma", 90, renk);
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
