import { Color4, DynamicTexture, ParticleSystem, Vector3, type AbstractMesh, type Scene } from "@babylonjs/core";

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
