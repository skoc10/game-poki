import { Constants, Effect, Mesh, RawTexture, ShaderMaterial, Texture, Vector2, Vector3, Vector4, VertexData, type Scene } from "@babylonjs/core";
import { ARAZI_BOYUTU, HUCRE_SAYISI, SU_SEVIYESI, type Arazi } from "./arazi";
import { DALGALAR, dalgaHizi, dalgaSayisi, suIzi } from "./deniz";
import { GURULTU_GLSL } from "./gokyuzu";
import type { GunDurumu } from "./gun";

/** Su ağının kameranın çevresindeki en küçük karesi (metre); ağ bu adımlarla kaydırılır. */
const INCE_KARE = 1.5;
/** Kameranın her yanında kaç küçük kare olduğu; ötesinde kareler büyür. */
const INCE_ADET = 30;
const BUYUME = 1.16;
/** Denizin ufka kadar uzandığı uzaklık (metre). */
const UFUK = 1600;

const sayi = (deger: number): string => deger.toFixed(6);

/** Yüzeyin yüksekliği ve eğimi, `deniz.ts` ile aynı dalgalardan üretilir. */
const DALGA_GLSL = `
vec3 dalga(vec2 p, float t) {
  float y = 0.0;
  vec2 e = vec2(0.0);
  float a;
${DALGALAR.map((dalga) => {
  const k = dalgaSayisi(dalga);
  return `  a = dot(p, vec2(${sayi(dalga.yonX)}, ${sayi(dalga.yonZ)})) * ${sayi(k)} - ${sayi(dalgaHizi(dalga))} * t;
  y += ${sayi(dalga.genlik)} * sin(a);
  e += vec2(${sayi(dalga.yonX)}, ${sayi(dalga.yonZ)}) * ${sayi(dalga.genlik * k)} * cos(a);`;
}).join("\n")}
  return vec3(y, e);
}
float derinlikAl(sampler2D harita, vec2 p) {
  return texture2D(harita, (p + ${sayi(ARAZI_BOYUTU / 2)}) / ${sayi(ARAZI_BOYUTU)} + ${sayi(0.5 / HUCRE_SAYISI)}).r * 8.0 - 1.0;
}
float sigPayi(float derinlik) { return 0.1 + 0.9 * smoothstep(0.3, 6.0, derinlik); }
`;

Effect.ShadersStore.denizVertexShader = `
precision highp float;
attribute vec3 position;
uniform mat4 world;
uniform mat4 viewProjection;
uniform sampler2D derinlikler;
uniform vec4 bakis; // kameranın yeri, zaman
varying vec3 vYer;
varying float vDalga;
${DALGA_GLSL}
void main(void) {
  vec4 yer = world * vec4(position, 1.0);
  float uzak = length(yer.xz - bakis.xz);
  float pay = sigPayi(derinlikAl(derinlikler, yer.xz)) * (1.0 - smoothstep(45.0, 170.0, uzak));
  vDalga = dalga(yer.xz, bakis.w).x * pay;
  yer.y += vDalga;
  vYer = yer.xyz;
  gl_Position = viewProjection * yer;
}`;

Effect.ShadersStore.denizFragmentShader = `
precision highp float;
varying vec3 vYer;
varying float vDalga;
uniform sampler2D derinlikler;
uniform vec4 bakis;
uniform vec3 ufuk;
uniform vec3 tepe;
uniform vec3 isikYonu;
uniform vec4 isik; // parıltının rengi ve şiddeti
uniform vec4 hal; // aydınlık, gece, sisin başı, sisin sonu
uniform vec4 izYeri; // suyu yaranın yeri ve gidiş yönü
uniform vec2 izHali; // hız oranı, yarı en
${GURULTU_GLSL}
${DALGA_GLSL}
void main(void) {
  float t = bakis.w;
  vec2 p = vYer.xz;
  float derin = derinlikAl(derinlikler, p);
  float su = derin + vDalga;
  vec3 kameraya = bakis.xyz - vYer;
  float uzak = length(kameraya);
  vec3 v = kameraya / uzak;

  // İri dalganın eğimine iki kat çırpıntı biner; uzakta çırpıntı düzleşir, yoksa kaynaşırdı.
  vec2 egim = dalga(p, t).yz * sigPayi(derin);
  float yakin = 1.0 / (1.0 + uzak * 0.018);
  vec2 a = p * 0.9 + vec2(t * 0.55, t * 0.32);
  vec2 b = p * 2.3 - vec2(t * 0.62, -t * 0.48);
  float n1 = gurultu(a);
  float n2 = gurultu(b);
  egim += vec2(gurultu(a + vec2(0.25, 0.0)) - n1, gurultu(a + vec2(0.0, 0.25)) - n1) * 0.85 * yakin;
  egim += vec2(gurultu(b + vec2(0.25, 0.0)) - n2, gurultu(b + vec2(0.0, 0.25)) - n2) * 0.6 * yakin * yakin;
  vec3 n = normalize(vec3(-egim.x, 1.0, -egim.y));

  float aydinlik = hal.x;
  // Sığda dibin kumu suyu camgöbeğine çevirir, açıkta lacivertleşir.
  vec3 renk = mix(vec3(0.3, 0.72, 0.7), vec3(0.09, 0.42, 0.6), smoothstep(0.2, 2.6, su));
  renk = mix(renk, vec3(0.03, 0.22, 0.42), smoothstep(2.2, 7.0, su));
  renk *= aydinlik;
  // Dalganın sırtından ışık geçer.
  renk += vec3(0.05, 0.2, 0.18) * clamp(vDalga * 2.2, 0.0, 1.0) * aydinlik;

  // Yandan bakınca su göğü yansıtır.
  float bakisAcisi = max(dot(n, v), 0.0);
  float yansima = 0.03 + 0.97 * pow(1.0 - bakisAcisi, 5.0);
  vec3 r = reflect(-v, n);
  vec3 gok = mix(ufuk, tepe, pow(clamp(r.y, 0.0, 1.0), 0.55));
  renk = mix(renk, gok, clamp(yansima, 0.0, 0.82));
  float parilti = pow(max(dot(r, isikYonu), 0.0), 190.0) * 1.5 + pow(max(dot(r, isikYonu), 0.0), 24.0) * 0.12;
  renk += isik.rgb * isik.a * parilti;

  // Kıyıya vuran köpük: suyun kenarını izleyen, kabarıp çekilen kuşaklar.
  float puruz = gurultu(p * 1.7 + t * 0.15) * 0.6 + gurultu(p * 5.1 - t * 0.2) * 0.4;
  float kiyi = 1.0 - smoothstep(0.0, 0.62, su);
  float kusak = smoothstep(0.45, 0.95, sin(su * 13.0 + t * 1.25 + puruz * 3.6) * 0.5 + 0.5);
  float kopuk = kusak * kiyi * smoothstep(0.25, 0.6, puruz) + (1.0 - smoothstep(0.02, 0.13, su + puruz * 0.05));
  // Açıkta yalnızca yüksek dalgaların sırtı ağarır.
  kopuk += smoothstep(0.2, 0.36, vDalga) * smoothstep(0.52, 0.72, puruz) * 0.55 * yakin * 1.6;
  // Suyu yaranın ardında iki yana açılan dalga ve ortada kaynayan köpük.
  if (izHali.x > 0.02) {
    vec2 fark = p - izYeri.xy;
    float geri = -dot(fark, izYeri.zw) + 1.6;
    float yana = abs(fark.x * izYeri.w - fark.y * izYeri.z);
    if (geri > 0.0 && geri < 46.0) {
      float sonme = exp(-geri / (6.0 + 15.0 * izHali.x)) * izHali.x;
      float kol = izHali.y + geri * 0.23;
      float kolKopugu = (1.0 - smoothstep(0.0, 0.3 + geri * 0.045, abs(yana - kol))) * smoothstep(0.0, 1.6, geri);
      float ic = (1.0 - smoothstep(izHali.y * 0.35, izHali.y * 0.95 + geri * 0.05, yana)) * smoothstep(3.0, 4.6, geri);
      kopuk += (kolKopugu * 0.95 + ic * 0.8) * sonme * smoothstep(0.28, 0.66, puruz) * 1.25;
    }
  }
  kopuk = clamp(kopuk, 0.0, 1.0);
  renk = mix(renk, vec3(0.94, 0.98, 1.0) * (0.25 + 0.75 * aydinlik), kopuk * 0.85);

  float opaklik = mix(0.5, 0.94, smoothstep(0.0, 3.6, su));
  opaklik = max(max(opaklik, clamp(yansima, 0.0, 1.0)), kopuk * 0.9) * smoothstep(-0.02, 0.05, su + 0.03);

  float sis = clamp((hal.w - uzak) / (hal.w - hal.z), 0.0, 1.0);
  renk = mix(ufuk, renk, sis);
  opaklik = mix(1.0, opaklik, sis);
  gl_FragColor = vec4(pow(max(renk, vec3(0.0)), vec3(2.2)), opaklik);
}`;

/** Arazinin su altında kalan derinliğini dokuya döker: -1 m ile 7 m arası, 3 cm duyarlıkla. */
function derinlikDokusu(sahne: Scene, arazi: Arazi): RawTexture {
  const veri = new Uint8Array(HUCRE_SAYISI * HUCRE_SAYISI);
  for (let iz = 0; iz < HUCRE_SAYISI; iz++) {
    for (let ix = 0; ix < HUCRE_SAYISI; ix++) {
      const derinlik = SU_SEVIYESI - arazi.kose(ix, iz);
      veri[iz * HUCRE_SAYISI + ix] = Math.round(Math.min(1, Math.max(0, (derinlik + 1) / 8)) * 255);
    }
  }
  const doku = new RawTexture(
    veri,
    HUCRE_SAYISI,
    HUCRE_SAYISI,
    Constants.TEXTUREFORMAT_R,
    sahne,
    false,
    false,
    Texture.BILINEAR_SAMPLINGMODE,
  );
  doku.wrapU = Texture.CLAMP_ADDRESSMODE;
  doku.wrapV = Texture.CLAMP_ADDRESSMODE;
  return doku;
}

/** Kameranın çevresinde sık, ufka doğru seyrekleşen kare ağ. */
function suAgi(sahne: Scene): Mesh {
  const yari = [0];
  let kare = INCE_KARE;
  while (yari.at(-1)! < UFUK) {
    if (yari.length > INCE_ADET) kare *= BUYUME;
    yari.push(yari.at(-1)! + kare);
  }
  const eksen = [...yari.slice(1).reverse().map((deger) => -deger), ...yari];
  const adet = eksen.length;
  const konumlar = new Float32Array(adet * adet * 3);
  const indisler: number[] = [];
  for (let iz = 0; iz < adet; iz++) {
    for (let ix = 0; ix < adet; ix++) {
      const kose = iz * adet + ix;
      konumlar[kose * 3] = eksen[ix]!;
      konumlar[kose * 3 + 2] = eksen[iz]!;
      if (ix + 1 < adet && iz + 1 < adet) {
        indisler.push(kose, kose + 1, kose + adet, kose + 1, kose + adet + 1, kose + adet);
      }
    }
  }
  const veri = new VertexData();
  veri.positions = konumlar;
  veri.indices = indisler;
  const ag = new Mesh("su", sahne);
  veri.applyToMesh(ag);
  return ag;
}

/** Dalgalı, göğü yansıtan, kıyıda köpüren deniz ve göl yüzeyi. */
export class SuYuzeyi {
  private readonly ag: Mesh;
  private readonly malzeme: ShaderMaterial;

  constructor(
    private readonly sahne: Scene,
    arazi: Arazi,
  ) {
    this.ag = suAgi(sahne);
    this.ag.position.y = SU_SEVIYESI;
    this.ag.isPickable = false;
    this.ag.alwaysSelectAsActiveMesh = true;
    this.malzeme = new ShaderMaterial("suMalzemesi", sahne, "deniz", {
      attributes: ["position"],
      uniforms: ["world", "viewProjection", "bakis", "ufuk", "tepe", "isikYonu", "isik", "hal", "izYeri", "izHali"],
      samplers: ["derinlikler"],
      needAlphaBlending: true,
    });
    this.malzeme.backFaceCulling = false;
    this.malzeme.setTexture("derinlikler", derinlikDokusu(sahne, arazi));
    this.ag.material = this.malzeme;
  }

  guncelle(zaman: number, kamera: { x: number; y: number; z: number }, gun: GunDurumu): void {
    // Ağ kamerayla birlikte, ama tam karelerle kayar; köşeler dünyada hep aynı yerlere düşer.
    this.ag.position.x = Math.round(kamera.x / INCE_KARE) * INCE_KARE;
    this.ag.position.z = Math.round(kamera.z / INCE_KARE) * INCE_KARE;
    const m = this.malzeme;
    m.setVector4("bakis", new Vector4(kamera.x, kamera.y, kamera.z, zaman));
    m.setVector3("ufuk", Vector3.FromArray(gun.ufuk));
    m.setVector3("tepe", Vector3.FromArray(gun.tepe));
    m.setVector3("isikYonu", Vector3.FromArray(gun.gece > 0.5 ? gun.ay : gun.gunes));
    const [r, g, b] = gun.isikRengi;
    m.setVector4("isik", new Vector4(r, g, b, gun.isikSiddeti * 1.3));
    m.setVector4("izYeri", new Vector4(suIzi.x, suIzi.z, Math.sin(suIzi.yon), Math.cos(suIzi.yon)));
    m.setVector2("izHali", new Vector2(suIzi.hiz, suIzi.en));
    const aydinlik = 0.36 + 0.64 * (1 - gun.gece) * (1 - gun.kizillik * 0.25);
    m.setVector4("hal", new Vector4(aydinlik, gun.gece, this.sahne.fogStart, this.sahne.fogEnd));
  }
}
