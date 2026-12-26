import {
  Color3,
  MaterialPluginBase,
  StandardMaterial,
  type AbstractEngine,
  type Material,
  type MaterialDefines,
  type Scene,
  type SubMesh,
  type UniformBuffer,
} from "@babylonjs/core";

/** Köşe verileri: dokuların ağırlıkları ile parlaklık, ışıma, geçirgenlik ve kürk katı. */
export const DOKU_VERISI = "yDoku";
export const OZELLIK_VERISI = "yOzellik";

/** Tek bir yarenin yüzeyine özgü değerler; çizilirken ağdan okunur. */
export interface YuzeyDegerleri {
  /** Renk çarpanı: darbe parlaması, element izi. */
  renk: { r: number; g: number; b: number };
  /** Kürkün boyu (metre); uzaklaştıkça sıfıra iner. */
  kurkBoyu: number;
  /** Dokunun sıklığı: iri yarenin pulu, kürkü bedenine göre küçük görünür. */
  siklik: number;
}

const GURULTU = `
float yHash(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float yGurultu(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(yHash(i),yHash(i+vec3(1,0,0)),f.x),mix(yHash(i+vec3(0,1,0)),yHash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(yHash(i+vec3(0,0,1)),yHash(i+vec3(1,0,1)),f.x),mix(yHash(i+vec3(0,1,1)),yHash(i+vec3(1,1,1)),f.x),f.y),f.z); }
// En yakın iki hücre merkezine uzaklık ve hücrenin tonu: pul, taş kırığı.
vec3 yHucre(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); float a=9.; float b=9.; float ton=0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 g=vec3(float(x),float(y),float(z)); vec3 c=i+g; float h=yHash(c);
    vec3 o=g+.5+.36*vec3(h-.5,fract(h*7.13)-.5,fract(h*13.7)-.5)*2.-f; float d=dot(o,o); if(d<a){b=a;a=d;ton=h;} else if(d<b) b=d; }
  return vec3(sqrt(a),sqrt(b),ton); }
`;

/**
 * Yarenin derisi: kürk, pul, kaya ve tüy dokusunu gövdenin kendi ekseninde
 * hesaplar; parlaklığı, ışımayı ve bakışa yan duran kenarların ışığını ekler.
 */
class YarenYuzeyi extends MaterialPluginBase {
  constructor(malzeme: Material, private readonly kurklu: boolean) {
    super(malzeme, "YarenYuzeyi", 210, { YARENKURKU: false });
    this.registerForExtraEvents = true;
    this._enable(true);
  }

  override getClassName(): string {
    return "YarenYuzeyi";
  }

  override prepareDefines(tanimlar: MaterialDefines): void {
    tanimlar["YARENKURKU"] = this.kurklu;
  }

  override getAttributes(veriler: string[]): void {
    veriler.push(DOKU_VERISI, OZELLIK_VERISI);
  }

  override getUniforms(): { externalUniforms: string[] } {
    return { externalUniforms: ["yRenk", "yAyar"] };
  }

  override hardBindForSubMesh(_tampon: UniformBuffer, _sahne: Scene, _motor: AbstractEngine, altAg: SubMesh): void {
    const degerler = (altAg.getMesh().metadata as { yuzey?: YuzeyDegerleri } | null)?.yuzey;
    const etki = altAg.effect;
    if (!degerler || !etki) return;
    etki.setFloat4("yRenk", degerler.renk.r, degerler.renk.g, degerler.renk.b, 1);
    etki.setFloat4("yAyar", degerler.kurkBoyu, degerler.siklik, 0, 0);
  }

  override getCustomCode(tur: string): Record<string, string> | null {
    if (tur === "vertex") {
      return {
        CUSTOM_VERTEX_DEFINITIONS: `
          attribute vec4 ${DOKU_VERISI};
          attribute vec4 ${OZELLIK_VERISI};
          uniform vec4 yAyar;
          varying vec4 vDoku;
          varying vec4 vOzellik;
          varying vec3 vYerel;
        `,
        CUSTOM_VERTEX_UPDATE_POSITION: `
          vDoku = ${DOKU_VERISI};
          vOzellik = ${OZELLIK_VERISI};
          vYerel = position;
          #ifdef YARENKURKU
            float yKat = ${OZELLIK_VERISI}.w;
            // Teller uca doğru yerçekimiyle aşağı ve geriye yatar.
            positionUpdated += (normal * yKat + vec3(0., -.5, -.42) * yKat * yKat) * yAyar.x * ${DOKU_VERISI}.x;
          #endif
        `,
      };
    }
    if (tur !== "fragment") return null;
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
        varying vec4 vDoku;
        varying vec4 vOzellik;
        varying vec3 vYerel;
        uniform vec4 yRenk;
        uniform vec4 yAyar;
        ${GURULTU}
      `,
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE: `
        vec3 yHam = vColor.rgb;
        vec3 yP = vYerel * yAyar.y;
        float yUzaklik = length(vEyePosition.xyz - vPositionW);
        // Ayrıntı, ekranda bir pikselden küçülünce söner; yoksa karıncalanır.
        float yIncelik = clamp(1.6 - length(fwidth(yP)) * 26., 0., 1.);
        #ifdef YARENKURKU
          float yKatman = vOzellik.w;
          vec3 yTel = yP * 84.;
          vec3 yHuc = floor(yTel);
          float yTon = yHash(yHuc);
          float yEn = length(fract(yTel) - .5 + (vec3(yTon, fract(yTon * 5.7), fract(yTon * 9.1)) - .5) * .5);
          float yBoyu = (.35 + .65 * fract(yTon * 3.3)) * (.55 + .45 * yGurultu(yP * 9.)) * vDoku.x;
          if (yKatman > yBoyu * 1.12 || yEn > .62 * (1.15 - yKatman / max(.05, yBoyu))) discard;
          baseColor.rgb *= (.76 + .46 * yKatman) * (.86 + .28 * yTon);
        #else
          float yKabar = 0.;
          float yKoyu = 1.;
          // Kürkle kayanın karışımı ağaç kabuğudur: boyuna yarıklar.
          float yAgac = min(1., min(vDoku.x * 4., vDoku.z * 1.34));
          if (yAgac > .02) {
            float yDamar = yGurultu(yP * vec3(13., 1.5, 13.)) * .65 + yGurultu(yP * vec3(34., 4., 34.)) * .35;
            yKabar += smoothstep(.25, .6, yDamar) * yAgac * .03;
            yKoyu *= mix(1., .5 + .75 * smoothstep(.2, .7, yDamar), yAgac);
          }
          if (vDoku.x * (1. - yAgac) > .02) {
            float yTel = yGurultu(yP * vec3(46., 15., 30.)) * .6 + yGurultu(yP * vec3(90., 34., 60.)) * .4;
            yKabar += (yTel - .5) * vDoku.x * .011;
            yKoyu *= mix(1., .7 + .55 * yTel, vDoku.x * .8);
          }
          if (vDoku.y > .02) {
            vec3 yPul = yHucre(yP * 18.);
            float yKenar = smoothstep(.0, .22, yPul.y - yPul.x);
            yKabar += (yKenar * .7 + (1. - yPul.x)) * vDoku.y * .011;
            yKoyu *= mix(1., mix(.6, .92 + .2 * yPul.z, yKenar), vDoku.y);
          }
          if (vDoku.z * (1. - yAgac) > .02) {
            vec3 yKaya = yHucre(yP * 3.1 + yGurultu(yP * 5.) * .7);
            float yCatlak = smoothstep(.0, .09, yKaya.y - yKaya.x);
            float yPuruz = yGurultu(yP * 11.) * .55 + yGurultu(yP * 27.) * .3 + yGurultu(yP * 60.) * .15;
            yKabar += (yPuruz * 1.5 + yCatlak * .55) * vDoku.z * .021;
            yKoyu *= mix(1., (.86 + .62 * yPuruz) * mix(.62, 1., yCatlak) * (.88 + .24 * yKaya.z), vDoku.z);
          }
          if (vDoku.w > .02) {
            // Kiremit gibi dizili küçük tüyler.
            vec3 yTuy = yHucre(yP * vec3(34., 17., 24.));
            float yKenarT = smoothstep(.0, .3, yTuy.y - yTuy.x);
            yKabar += (yKenarT * .5 - yTuy.x * .5) * vDoku.w * .007;
            yKoyu *= mix(1., mix(.84, .96 + .12 * yTuy.z, yKenarT), vDoku.w);
          }
          if (vDoku.x + vDoku.y + vDoku.z + vDoku.w < .3) {
            float yDeri = yGurultu(yP * vec3(30., 30., 30.)) * .6 + yGurultu(yP * 80.) * .4;
            yKabar += yDeri * .0042 * (1. - vOzellik.x * .6);
            yKoyu *= .93 + .13 * yDeri;
          }
          baseColor.rgb *= mix(1., yKoyu, .35 + .65 * yIncelik);
          vec3 yDx = dFdx(vPositionW); vec3 yDy = dFdy(vPositionW);
          float yBoy = yKabar * yIncelik / yAyar.y;
          vec3 yR1 = cross(yDy, normalW); vec3 yR2 = cross(normalW, yDx);
          float yDet = dot(yDx, yR1);
          vec3 yEgim = sign(yDet) * (dFdx(yBoy) * yR1 + dFdy(yBoy) * yR2);
          normalW = normalize(abs(yDet) * normalW - yEgim);
        #endif
        baseColor.rgb *= yRenk.rgb;
      `,
      "!float glossiness\\=vSpecularColor\\.a;vec3 specularColor\\=vSpecularColor\\.rgb;": `
        float glossiness = mix(12., 190., vOzellik.x * vOzellik.x);
        vec3 specularColor = vec3(mix(.03, .6, vOzellik.x * vOzellik.x));
      `,
      CUSTOM_FRAGMENT_BEFORE_FOG: `
        float yYan = 1. - clamp(dot(viewDirectionW, normalW), 0., 1.);
        // Kenar ışığı kürkte ve tüyde yumuşak ve geniş, ıslak deride gök renginde ve keskindir.
        color.rgb += baseColor.rgb * pow(yYan, 2.6) * (.3 + .4 * (vDoku.x + vDoku.w)) * diffuseBase;
        color.rgb += vec3(.55, .72, .85) * pow(yYan, 4.) * vOzellik.x * .32 * diffuseBase;
        color.rgb += baseColor.rgb * vOzellik.z * .12 * diffuseBase;
        color.rgb = mix(color.rgb, yHam * yRenk.rgb * 1.06, clamp(vOzellik.y, 0., 1.));
      `,
    };
  }
}

const malzemeler = new WeakMap<Scene, { deri: StandardMaterial; kurk: StandardMaterial }>();

/** Bütün yarenlerin ortak iki malzemesi: gövde derisi ve üstündeki kürk telleri. */
export function yarenMalzemeleri(sahne: Scene): { deri: StandardMaterial; kurk: StandardMaterial } {
  let ikisi = malzemeler.get(sahne);
  if (!ikisi) {
    const kur = (ad: string, kurklu: boolean): StandardMaterial => {
      const malzeme = new StandardMaterial(ad, sahne);
      malzeme.diffuseColor = Color3.White();
      malzeme.specularColor = Color3.White();
      new YarenYuzeyi(malzeme, kurklu);
      return malzeme;
    };
    ikisi = { deri: kur("yarenDerisi", false), kurk: kur("yarenKurku", true) };
    malzemeler.set(sahne, ikisi);
  }
  return ikisi;
}
