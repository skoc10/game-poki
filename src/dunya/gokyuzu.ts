import {
  CascadedShadowGenerator,
  Color3,
  Color4,
  DirectionalLight,
  Effect,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  PointLight,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
} from "@babylonjs/core";
import { gunHesapla, type GunDurumu } from "./gun";
import { ruzgar } from "./hava";

/** Güçlerin çevresini aydınlatan, olağanda sönük duran ışığın adı. */
export const GUC_ISIGI = "gucIsigi";

/** Gölgelendiricilerin ortak gürültüsü: bulutlar ve su çırpıntısı bundan yapılır. */
export const GURULTU_GLSL = `
float karma(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float gurultu(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(karma(i), karma(i + vec2(1.0, 0.0)), f.x),
             mix(karma(i + vec2(0.0, 1.0)), karma(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

Effect.ShadersStore.gokVertexShader = `
precision highp float;
attribute vec3 position;
uniform mat4 world;
uniform mat4 viewProjection;
varying vec3 vYon;
void main(void) {
  vYon = position;
  gl_Position = viewProjection * world * vec4(position, 1.0);
}`;

Effect.ShadersStore.gokFragmentShader = `
precision highp float;
varying vec3 vYon;
uniform vec3 ufuk;
uniform vec3 tepe;
uniform vec3 gunes;
uniform vec3 ay;
uniform vec3 gunesRengi;
uniform vec4 hal; // gece, kızıllık, zaman, -
uniform vec2 kayma;
${GURULTU_GLSL}
float bulut(vec2 p) {
  float toplam = 0.0;
  float pay = 0.5;
  for (int i = 0; i < 5; i++) {
    toplam += gurultu(p) * pay;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    pay *= 0.5;
  }
  return toplam;
}
void main(void) {
  vec3 yon = normalize(vYon);
  float yukari = clamp(yon.y, 0.0, 1.0);
  float gece = hal.x;
  float kizil = hal.y;
  vec3 renk = mix(ufuk, tepe, pow(yukari, 0.55));

  // Güneşin battığı yanda ufuk tutuşur.
  float yan = max(dot(normalize(vec2(yon.x, yon.z) + 1e-5), normalize(gunes.xz)), 0.0);
  renk = mix(renk, vec3(1.0, 0.5, 0.24), kizil * pow(yan, 3.0) * exp(-abs(yon.y) * 5.0) * 0.8);

  // Yıldızlar: göğün küçük karelerinden kimisinde bir nokta parlar.
  if (gece > 0.05 && yon.y > 0.0) {
    vec2 izgara = vec2(atan(yon.x, yon.z) * 42.0 * max(0.25, 1.0 - yukari * 0.7), yon.y * 74.0);
    vec2 kare = floor(izgara);
    float sans = karma(kare);
    vec2 yer = fract(izgara) - 0.5 - (vec2(karma(kare + 7.0), karma(kare + 13.0)) - 0.5) * 0.6;
    float nokta = smoothstep(0.13, 0.0, length(yer)) * step(0.86, sans);
    renk += nokta * (0.55 + 0.45 * sin(hal.z * (1.0 + sans * 3.0) + sans * 60.0)) * gece * smoothstep(0.02, 0.2, yon.y);
  }

  float gd = max(dot(yon, gunes), 0.0);
  renk += gunesRengi * (pow(gd, 9.0) * 0.1 + pow(gd, 220.0) * 0.5) * (1.0 - gece);
  float teker = smoothstep(0.99925, 0.99965, gd) * (1.0 - gece);
  float ad = max(dot(yon, ay), 0.0);
  float ayTekeri = smoothstep(0.99905, 0.9994, ad) * gece;
  renk += vec3(0.5, 0.62, 0.9) * pow(ad, 60.0) * 0.22 * gece;

  // Bulutlar: yüksekte düz bir tabaka gibi dururlar, ufka doğru sıklaşırlar.
  float ortu = 0.0;
  vec3 bulutRengi = vec3(1.0);
  if (yon.y > 0.015) {
    vec2 p = yon.xz / (yon.y + 0.14) * 1.15 + kayma;
    float n = bulut(p);
    ortu = smoothstep(0.47, 0.72, n) * smoothstep(0.015, 0.16, yon.y);
    // Güneşe bakan yüzü aydınlık, kalın yeri gölgelidir.
    float golge = clamp((n - bulut(p + gunes.xz * 0.16)) * 3.2 + 0.62, 0.0, 1.0);
    vec3 aydinlik = mix(vec3(1.0, 0.99, 0.97), vec3(1.0, 0.72, 0.55), kizil);
    vec3 los = mix(vec3(0.72, 0.79, 0.88), vec3(0.62, 0.45, 0.52), kizil);
    bulutRengi = mix(mix(los, aydinlik, golge), mix(vec3(0.07, 0.1, 0.19), vec3(0.2, 0.26, 0.4), golge), gece);
  }
  renk = mix(renk, bulutRengi, ortu * 0.88);
  // Güneş ve ay ince bulutun arkasından da seçilir.
  renk += (gunesRengi * 2.2 * teker + vec3(0.95, 0.97, 1.0) * ayTekeri) * (1.0 - ortu * 0.8);

  gl_FragColor = vec4(pow(max(renk, vec3(0.0)), vec3(2.2)), 1.0);
}`;

/** Gök kubbesi, güneş, ay, bulutlar, sis ve ışıklar; günün saatine göre birlikte değişirler. */
export class Gokyuzu {
  readonly golgeler: CascadedShadowGenerator;
  /** O anki ışık ve renkler. */
  durum: GunDurumu = gunHesapla(0);

  private readonly kubbe: ShaderMaterial;
  private readonly gokIsigi: HemisphericLight;
  private readonly gunes: DirectionalLight;
  private kaymaX = 0;
  private kaymaZ = 0;

  constructor(private readonly sahne: Scene) {
    sahne.fogMode = Scene.FOGMODE_LINEAR;
    sahne.fogStart = 95;
    sahne.fogEnd = 460;

    const kubbe = MeshBuilder.CreateSphere(
      "gokKubbe",
      { diameter: 1200, segments: 24, sideOrientation: Mesh.BACKSIDE },
      sahne,
    );
    this.kubbe = new ShaderMaterial("gokMalzemesi", sahne, "gok", {
      attributes: ["position"],
      uniforms: ["world", "viewProjection", "ufuk", "tepe", "gunes", "ay", "gunesRengi", "hal", "kayma"],
    });
    this.kubbe.backFaceCulling = false;
    this.kubbe.disableDepthWrite = true;
    kubbe.material = this.kubbe;
    kubbe.infiniteDistance = true;
    kubbe.isPickable = false;
    kubbe.applyFog = false;
    kubbe.alwaysSelectAsActiveMesh = true;

    this.gokIsigi = new HemisphericLight("gokIsigi", new Vector3(0, 1, 0), sahne);
    // Gölgede kalan yüzeyler soğuk griye kaçmasın diye alttan gelen ışık ılıktır.
    this.gokIsigi.groundColor = new Color3(0.64, 0.61, 0.56);
    this.gokIsigi.specular = Color3.Black();

    this.gunes = new DirectionalLight("gunes", new Vector3(-0.55, -1, -0.4).normalize(), sahne);
    this.gunes.specular = new Color3(0.2, 0.2, 0.2);

    // Dövüş ışığı baştan kurulur; sonradan eklense bütün malzemeler yeniden derlenir, oyun takılırdı.
    const gucIsigi = new PointLight(GUC_ISIGI, new Vector3(0, -50, 0), sahne);
    gucIsigi.intensity = 0;
    gucIsigi.range = 16;
    gucIsigi.specular = Color3.Black();

    const golgeler = new CascadedShadowGenerator(2048, this.gunes);
    golgeler.numCascades = 3;
    golgeler.shadowMaxZ = 85;
    golgeler.lambda = 0.85;
    golgeler.stabilizeCascades = true;
    golgeler.cascadeBlendPercentage = 0.08;
    golgeler.bias = 0.004;
    golgeler.normalBias = 0.02;
    golgeler.setDarkness(0.35);
    this.golgeler = golgeler;
    this.guncelle(0, 0);
  }

  guncelle(dt: number, zaman: number): void {
    const gun = gunHesapla(zaman);
    this.durum = gun;
    const { ufuk, tepe, gokRengi, isikRengi, isikYonu, gece } = gun;
    this.sahne.fogColor.set(ufuk[0], ufuk[1], ufuk[2]);
    this.sahne.clearColor = new Color4(ufuk[0], ufuk[1], ufuk[2], 1);
    this.gokIsigi.intensity = gun.gokSiddeti;
    this.gokIsigi.diffuse.set(gokRengi[0], gokRengi[1], gokRengi[2]);
    this.gokIsigi.groundColor.set(0.64 - gece * 0.34, 0.61 - gece * 0.24, 0.56 - gece * 0.02);
    this.gunes.intensity = gun.isikSiddeti;
    this.gunes.diffuse.set(isikRengi[0], isikRengi[1], isikRengi[2]);
    this.gunes.direction.set(-isikYonu[0], -isikYonu[1], -isikYonu[2]);

    // Bulutlar rüzgârla sürüklenir; yön değişse de yerlerinden sıçramazlar.
    this.kaymaX -= Math.sin(ruzgar.yon) * ruzgar.siddet * 0.012 * dt;
    this.kaymaZ -= Math.cos(ruzgar.yon) * ruzgar.siddet * 0.012 * dt;
    const m = this.kubbe;
    m.setVector3("ufuk", Vector3.FromArray(ufuk));
    m.setVector3("tepe", Vector3.FromArray(tepe));
    m.setVector3("gunes", Vector3.FromArray(gun.gunes));
    m.setVector3("ay", Vector3.FromArray(gun.ay));
    m.setVector3("gunesRengi", new Vector3(1, 0.93 - gun.kizillik * 0.3, 0.78 - gun.kizillik * 0.42));
    m.setVector4("hal", new Vector4(gece, gun.kizillik, zaman, 0));
    m.setVector2("kayma", new Vector2(this.kaymaX, this.kaymaZ));
  }
}
