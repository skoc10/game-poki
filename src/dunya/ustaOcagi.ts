import {
  Color3,
  Mesh,
  MeshBuilder,
  PointLight,
  Vector3,
  VertexData,
  type Scene,
  type ShadowGenerator,
  type StandardMaterial,
} from "@babylonjs/core";
import { duzRenk, isiyanRenk } from "../cekirdek/malzeme";
import { yumusatma } from "../cekirdek/matematik";
import type { Arazi } from "./arazi";
import { parcaKutuyuKeserMi, type EngelIzgarasi, type KutuEngel } from "./carpisma";
import {
  CATI_ALANI,
  DUVARLAR,
  ESYALAR,
  MINDERLER,
  MINDER_YARICAPI,
  MINDER_YUKSEKLIGI,
  OCAK,
  ODA,
  SACAK,
  odaEngelleri,
  odaninIcindeMi,
  type DuvarYonu,
} from "./ustaOcagiDuzeni";

/** Minderlerin rengi, üstünde bekleyen yarenin elementine göredir: Kor, Dalga, Filiz. */
const MINDER_RENKLERI: ReadonlyArray<readonly [number, number, number]> = [
  [0.91, 0.38, 0.17],
  [0.18, 0.56, 0.84],
  [0.3, 0.62, 0.22],
];

/** Birlikte görünüp kaybolan bir duvar ve üstündeki süsler. */
interface DuvarGrubu {
  aglar: Mesh[];
  /** Duvarın kapladığı alan. */
  kutu: KutuEngel;
  /** Duvarın dışa bakan yönü. */
  normalX: number;
  normalZ: number;
  gorunurluk: number;
}

/** Görünürlüğü hedefe doğru yumuşakça taşır; yeterince yaklaşınca hedefe oturtur. */
function yaklas(deger: number, hedef: number, oran: number): number {
  const yeni = deger + (hedef - deger) * oran;
  return Math.abs(hedef - yeni) < 0.01 ? hedef : yeni;
}

/**
 * Usta Ocağı'nın görünen yapısı. Oyuncu içerideyken çatı ve kameranın
 * önünde kalan duvarlar kaybolur; böylece oda bir maket gibi içine bakılarak
 * oynanır. Oyuncu dışarıdayken de kamerayla arasına giren duvar ve çatı
 * kaybolur.
 */
export class UstaOcagi {
  /** Odanın zemin yüksekliği. */
  readonly zemin: number;

  private readonly duvarlar: DuvarGrubu[] = [];
  private readonly cati: Mesh[] = [];
  private catiGorunurlugu = 1;
  private readonly alevler: Mesh[] = [];
  private readonly atesIsigi: PointLight;

  constructor(
    private readonly sahne: Scene,
    arazi: Arazi,
    engeller: EngelIzgarasi,
    private readonly golgeler: ShadowGenerator,
  ) {
    this.zemin = arazi.yukseklik(ODA.x, ODA.z);

    this.doseme();
    this.duvarlariKur();
    this.catiyiKur();
    this.ocagiKur();
    this.esyalariKur();
    this.minderleriKur();

    this.atesIsigi = new PointLight("atesIsigi", new Vector3(OCAK.x, this.zemin + 0.9, OCAK.z - 0.9), sahne);
    this.atesIsigi.diffuse = new Color3(1, 0.62, 0.3);
    this.atesIsigi.specular = Color3.Black();
    this.atesIsigi.range = 7;
    this.atesIsigi.intensity = 0.5;

    const { kutular, daireler } = odaEngelleri();
    for (const kutu of kutular) engeller.kutuEkle(kutu);
    for (const daire of daireler) engeller.ekle(daire);
  }

  /** Her karede çağrılır: duvar ve çatı saydamlığı, ateşin titremesi. */
  guncelle(dt: number, zaman: number, oyuncuX: number, oyuncuZ: number, kameraX: number, kameraZ: number): void {
    const iceride = odaninIcindeMi(oyuncuX, oyuncuZ);
    const gecis = yumusatma(9, dt);
    const araya = (kutu: KutuEngel): boolean => parcaKutuyuKeserMi(kameraX, kameraZ, oyuncuX, oyuncuZ, kutu);

    this.catiGorunurlugu = yaklas(this.catiGorunurlugu, iceride || araya(CATI_ALANI) ? 0 : 1, gecis);
    for (const ag of this.cati) ag.visibility = this.catiGorunurlugu;

    for (const duvar of this.duvarlar) {
      const kameraDisinda =
        (kameraX - duvar.kutu.x) * duvar.normalX + (kameraZ - duvar.kutu.z) * duvar.normalZ > 0;
      const gizli = (iceride && kameraDisinda) || araya(duvar.kutu);
      duvar.gorunurluk = yaklas(duvar.gorunurluk, gizli ? 0 : 1, gecis);
      for (const ag of duvar.aglar) ag.visibility = duvar.gorunurluk;
    }

    this.alevler.forEach((alev, i) => {
      alev.scaling.y = 1 + Math.sin(zaman * 9 + i * 2.1) * 0.16 + Math.sin(zaman * 15.3 + i) * 0.07;
      alev.scaling.x = alev.scaling.z = 1 + Math.sin(zaman * 7 + i * 1.3) * 0.08;
    });
    this.atesIsigi.intensity = 0.5 + Math.sin(zaman * 9) * 0.05 + Math.sin(zaman * 14.7) * 0.03;
  }

  // ---- Yapı parçaları ----

  /** Konumu odanın ortasına ve zeminine göre verilen bir kutu ekler. */
  private kutu(
    ad: string,
    en: number,
    yukseklik: number,
    derinlik: number,
    x: number,
    y: number,
    z: number,
    malzeme: StandardMaterial,
    golgeAtar = true,
  ): Mesh {
    const ag = MeshBuilder.CreateBox(ad, { width: en, height: yukseklik, depth: derinlik }, this.sahne);
    return this.yerlestir(ag, x, y, z, malzeme, golgeAtar);
  }

  /** Dik duran, köşeli bir silindir ekler. */
  private silindir(
    ad: string,
    cap: number,
    yukseklik: number,
    kenar: number,
    x: number,
    y: number,
    z: number,
    malzeme: StandardMaterial,
    ustCap = cap,
  ): Mesh {
    const ag = MeshBuilder.CreateCylinder(
      ad,
      { height: yukseklik, diameterBottom: cap, diameterTop: ustCap, tessellation: kenar },
      this.sahne,
    );
    ag.convertToFlatShadedMesh();
    return this.yerlestir(ag, x, y, z, malzeme, true);
  }

  private yerlestir(ag: Mesh, x: number, y: number, z: number, malzeme: StandardMaterial, golgeAtar: boolean): Mesh {
    ag.position.set(ODA.x + x, this.zemin + y, ODA.z + z);
    ag.material = malzeme;
    ag.receiveShadows = true;
    ag.isPickable = false;
    if (golgeAtar) this.golgeler.addShadowCaster(ag);
    return ag;
  }

  private get renk() {
    const s = this.sahne;
    return {
      siva: duzRenk(s, "ocakSiva", 0.93, 0.87, 0.74),
      tas: duzRenk(s, "ocakTas", 0.6, 0.58, 0.55),
      koyuTas: duzRenk(s, "ocakKoyuTas", 0.46, 0.44, 0.42),
      koyuAhsap: duzRenk(s, "ocakKoyuAhsap", 0.36, 0.24, 0.16),
      ahsap: duzRenk(s, "ocakAhsap", 0.58, 0.41, 0.25),
      acikAhsap: duzRenk(s, "ocakAcikAhsap", 0.66, 0.48, 0.3),
      kiremit: duzRenk(s, "ocakKiremit", 0.72, 0.32, 0.22),
      cam: duzRenk(s, "ocakCam", 0.56, 0.76, 0.86),
      kilim: duzRenk(s, "ocakKilim", 0.75, 0.27, 0.22),
      hardal: duzRenk(s, "ocakHardal", 0.93, 0.7, 0.18),
      is: duzRenk(s, "ocakIs", 0.12, 0.1, 0.1),
    };
  }

  private doseme(): void {
    const renk = this.renk;
    // Döşeme tahtaları: iki tonda, yan yana.
    const tahtaSayisi = ODA.yariEn * 2;
    for (let i = 0; i < tahtaSayisi; i++) {
      this.kutu(
        `doseme${i}`,
        1,
        0.04,
        ODA.yariBoy * 2,
        -ODA.yariEn + 0.5 + i,
        0.01,
        0,
        i % 2 === 0 ? renk.acikAhsap : renk.ahsap,
        false,
      );
    }
    // Kapı eşiği
    this.kutu("esik", ODA.kapiYariGenisligi * 2, 0.05, ODA.duvarKalinligi + 0.1, 0, 0.012, -ODA.yariBoy - ODA.duvarKalinligi / 2, renk.tas, false);

    // Kilim: hardal kenarlı, ortası desenli.
    this.kutu("kilimKenar", 3.5, 0.02, 2.5, 0, 0.04, -0.5, renk.hardal, false);
    this.kutu("kilimOrta", 3.1, 0.02, 2.1, 0, 0.05, -0.5, renk.kilim, false);
    const desen = this.kutu("kilimDesen", 0.9, 0.02, 0.9, 0, 0.06, -0.5, renk.hardal, false);
    desen.rotation.y = Math.PI / 4;
  }

  private duvarlariKur(): void {
    const renk = this.renk;
    const k = ODA.duvarKalinligi;
    const h = ODA.duvarYuksekligi;
    const disEn = ODA.yariEn + k;
    const tabanYuksekligi = 0.45;

    /**
     * Bir duvar dilimi: sıva gövde ve üst kiriş birlikte saydamlaşır. Alçak
     * taş taban hep görünür kalır; duvar kaybolunca odanın sınırını o gösterir.
     */
    const dilim = (ad: string, grup: Mesh[], merkezX: number, merkezZ: number, uzunluk: number, xBoyunca: boolean): void => {
      const en = xBoyunca ? uzunluk : k;
      const derinlik = xBoyunca ? k : uzunluk;
      const tasma = 0.08;
      grup.push(this.kutu(`${ad}Siva`, en, h - tabanYuksekligi, derinlik, merkezX, tabanYuksekligi + (h - tabanYuksekligi) / 2, merkezZ, renk.siva));
      grup.push(
        this.kutu(`${ad}Kiris`, en + (xBoyunca ? 0 : tasma), 0.18, derinlik + (xBoyunca ? tasma : 0), merkezX, h - 0.09, merkezZ, renk.koyuAhsap),
      );
      this.kutu(`${ad}Taban`, en + (xBoyunca ? 0 : tasma), tabanYuksekligi, derinlik + (xBoyunca ? tasma : 0), merkezX, tabanYuksekligi / 2, merkezZ, renk.tas);
    };

    /** Duvara pencere ekler: cam ve alt-üst pervaz. */
    const pencere = (ad: string, grup: Mesh[], merkezX: number, merkezZ: number, xBoyunca: boolean): void => {
      const genislik = 1.2;
      const kalinlik = k + 0.05;
      grup.push(this.kutu(`${ad}Cam`, xBoyunca ? genislik : kalinlik, 0.9, xBoyunca ? kalinlik : genislik, merkezX, 1.65, merkezZ, renk.cam, false));
      for (const y of [1.16, 2.14]) {
        grup.push(
          this.kutu(`${ad}Pervaz${y}`, xBoyunca ? genislik + 0.16 : kalinlik + 0.08, 0.08, xBoyunca ? kalinlik + 0.08 : genislik + 0.16, merkezX, y, merkezZ, renk.koyuAhsap, false),
        );
      }
    };

    // Kuzey duvarı (+Z)
    const kuzey: Mesh[] = [];
    dilim("kuzey", kuzey, 0, ODA.yariBoy + k / 2, disEn * 2, true);
    this.duvarEkle("kuzey", kuzey);

    // Güney duvarı (−Z): kapının iki yanı, kapı üstü ve açık kapı kanadı
    const guney: Mesh[] = [];
    const kapi = ODA.kapiYariGenisligi;
    const yanUzunluk = disEn - kapi;
    const guneyZ = -ODA.yariBoy - k / 2;
    dilim("guneyBati", guney, -(kapi + yanUzunluk / 2), guneyZ, yanUzunluk, true);
    dilim("guneyDogu", guney, kapi + yanUzunluk / 2, guneyZ, yanUzunluk, true);
    const kapiUstu = h - ODA.kapiYuksekligi;
    guney.push(this.kutu("kapiUstu", kapi * 2, kapiUstu, k, 0, ODA.kapiYuksekligi + kapiUstu / 2, guneyZ, renk.siva));
    for (const yan of [-1, 1]) {
      guney.push(this.kutu(`kapiKasasi${yan}`, 0.14, ODA.kapiYuksekligi, k + 0.08, yan * (kapi + 0.07), ODA.kapiYuksekligi / 2, guneyZ, renk.koyuAhsap));
    }
    guney.push(this.kutu("kapiKasasiUst", kapi * 2 + 0.28, 0.14, k + 0.08, 0, ODA.kapiYuksekligi + 0.07, guneyZ, renk.koyuAhsap));
    // Dışa doğru ardına kadar açılmış kapı kanadı
    guney.push(this.kutu("kapiKanadi", 0.08, ODA.kapiYuksekligi - 0.1, kapi * 2 - 0.1, -(kapi + 0.04), ODA.kapiYuksekligi / 2, guneyZ - k / 2 - kapi + 0.05, renk.ahsap));
    pencere("guneyPencere", guney, 3.1, guneyZ, true);
    pencere("guneyPencere2", guney, -3.1, guneyZ, true);
    this.duvarEkle("guney", guney);

    // Doğu (+X) ve batı (−X) duvarları
    for (const yan of [1, -1]) {
      const grup: Mesh[] = [];
      const ad: DuvarYonu = yan === 1 ? "dogu" : "bati";
      const x = yan * (ODA.yariEn + k / 2);
      dilim(ad, grup, x, 0, ODA.yariBoy * 2, false);
      pencere(`${ad}Pencere`, grup, x, -1.2, false);
      this.duvarEkle(ad, grup);
    }
  }

  private duvarEkle(yon: DuvarYonu, aglar: Mesh[]): void {
    this.duvarlar.push({ aglar, ...DUVARLAR[yon], gorunurluk: 1 });
  }

  private catiyiKur(): void {
    const renk = this.renk;
    const k = ODA.duvarKalinligi;
    const duvarUstu = ODA.duvarYuksekligi;
    const disBoy = ODA.yariBoy + k;
    const mahyaYuksekligi = 1.9;
    const sacak = SACAK;
    const kalinlik = 0.16;

    // İki eğimli çatı: mahya X ekseni boyunca uzanır.
    const sacakZ = disBoy + sacak;
    const sacakDususu = (mahyaYuksekligi * sacak) / disBoy;
    const egim = Math.atan2(mahyaYuksekligi + sacakDususu, sacakZ);
    const uzunluk = Math.hypot(sacakZ, mahyaYuksekligi + sacakDususu);
    const en = (ODA.yariEn + k + sacak) * 2;
    for (const yan of [1, -1]) {
      const ortaY = duvarUstu + (mahyaYuksekligi - sacakDususu) / 2 + (Math.cos(egim) * kalinlik) / 2;
      const ortaZ = yan * (sacakZ / 2 + (Math.sin(egim) * kalinlik) / 2);
      const yuzey = this.kutu(`cati${yan}`, en, kalinlik, uzunluk, 0, ortaY, ortaZ, renk.kiremit, false);
      yuzey.rotation.x = yan * egim;
      this.cati.push(yuzey);
    }
    this.cati.push(this.kutu("mahya", en + 0.1, 0.14, 0.34, 0, duvarUstu + mahyaYuksekligi + 0.1, 0, renk.koyuAhsap, false));

    // Çatının iki ucundaki üçgen duvarlar
    const ucgenMalzemesi = duzRenk(this.sahne, "ocakSivaCiftYuz", 0.93, 0.87, 0.74);
    ucgenMalzemesi.backFaceCulling = false;
    for (const yan of [1, -1]) {
      const x = ODA.x + yan * (ODA.yariEn + k / 2);
      const veri = new VertexData();
      veri.positions = [
        x, this.zemin + duvarUstu, ODA.z - disBoy,
        x, this.zemin + duvarUstu, ODA.z + disBoy,
        x, this.zemin + duvarUstu + mahyaYuksekligi, ODA.z,
      ];
      veri.normals = [yan, 0, 0, yan, 0, 0, yan, 0, 0];
      veri.indices = [0, 1, 2];
      const ucgen = new Mesh(`catiUcgeni${yan}`, this.sahne);
      veri.applyToMesh(ucgen);
      ucgen.material = ucgenMalzemesi;
      ucgen.isPickable = false;
      this.cati.push(ucgen);
    }

    // Baca: ocağın üstünden çatıyı delip çıkar.
    this.cati.push(this.kutu("baca", 0.9, 2.3, 0.9, OCAK.x - ODA.x, duvarUstu + 1.15, OCAK.z - ODA.z, renk.tas, false));
    this.cati.push(this.kutu("bacaBasligi", 1.1, 0.14, 1.1, OCAK.x - ODA.x, duvarUstu + 2.37, OCAK.z - ODA.z, renk.koyuTas, false));
  }

  private ocagiKur(): void {
    const renk = this.renk;
    const x = OCAK.x - ODA.x;
    const z = OCAK.z - ODA.z;
    const onYuz = z - OCAK.yariBoy;

    this.kutu("ocakGovde", OCAK.yariEn * 2, 1.3, OCAK.yariBoy * 2, x, 0.65, z, renk.tas);
    this.kutu("ocakAgzi", 1.1, 0.78, 0.06, x, 0.47, onYuz - 0.01, renk.is, false);
    this.kutu("ocakRafi", OCAK.yariEn * 2 + 0.3, 0.14, OCAK.yariBoy * 2 + 0.2, x, 1.37, z - 0.05, renk.koyuAhsap);
    this.kutu("ocakBacasi", 1.2, ODA.duvarYuksekligi - 1.44, 0.6, x, 1.44 + (ODA.duvarYuksekligi - 1.44) / 2, z + 0.12, renk.tas);
    this.kutu("ocakTabani", 1.5, 0.08, 0.5, x, 0.04, onYuz - 0.25, renk.koyuTas, false);

    // Odunlar ve alevler ocağın ağzında durur.
    for (const [i, kayma] of [-0.2, 0.2].entries()) {
      const odun = this.silindir(`odun${i}`, 0.12, 0.7, 6, x + kayma * 0.4, 0.16, onYuz - 0.2, renk.koyuAhsap);
      odun.rotation.z = Math.PI / 2;
      odun.rotation.y = kayma * 2;
    }
    const alevler: Array<{ x: number; boy: number; cap: number; renk: StandardMaterial }> = [
      { x: -0.2, boy: 0.42, cap: 0.24, renk: isiyanRenk(this.sahne, "alevTuruncu", 1, 0.48, 0.1) },
      { x: 0.02, boy: 0.58, cap: 0.28, renk: isiyanRenk(this.sahne, "alevSari", 1, 0.78, 0.22) },
      { x: 0.22, boy: 0.38, cap: 0.22, renk: isiyanRenk(this.sahne, "alevTuruncu", 1, 0.48, 0.1) },
    ];
    alevler.forEach((alev, i) => {
      const ag = MeshBuilder.CreateCylinder(
        `alev${i}`,
        { height: alev.boy, diameterBottom: alev.cap, diameterTop: 0, tessellation: 5 },
        this.sahne,
      );
      // Alev tabanından büyüyüp küçülsün diye dönme noktası alta alınır.
      ag.setPivotPoint(new Vector3(0, -alev.boy / 2, 0));
      ag.position.set(ODA.x + x + alev.x, this.zemin + 0.22 + alev.boy / 2, ODA.z + onYuz - 0.2);
      ag.material = alev.renk;
      ag.isPickable = false;
      this.alevler.push(ag);
    });
  }

  private esyalariKur(): void {
    const renk = this.renk;

    // Sandıklar: gövde ve koyu kuşaklar
    for (const [ad, sandik, yukseklik] of [
      ["buyukSandik", ESYALAR.buyukSandik, 0.8],
      ["kucukSandik", ESYALAR.kucukSandik, 0.62],
    ] as const) {
      const x = sandik.x - ODA.x;
      const z = sandik.z - ODA.z;
      this.kutu(ad, sandik.yariEn * 2, yukseklik, sandik.yariBoy * 2, x, yukseklik / 2, z, renk.acikAhsap);
      this.kutu(`${ad}Kapak`, sandik.yariEn * 2 + 0.05, 0.07, sandik.yariBoy * 2 + 0.05, x, yukseklik + 0.035, z, renk.koyuAhsap);
      this.kutu(`${ad}Kusak`, sandik.yariEn * 2 + 0.03, 0.07, sandik.yariBoy * 2 + 0.03, x, yukseklik * 0.45, z, renk.koyuAhsap, false);
    }

    // Fıçı
    const fici = ESYALAR.fici;
    this.silindir("fici", fici.r * 2, 1, 10, fici.x - ODA.x, 0.5, fici.z - ODA.z, renk.ahsap, fici.r * 1.75);
    for (const y of [0.25, 0.75]) {
      this.silindir(`ficiCemberi${y}`, fici.r * 2 + 0.04, 0.06, 10, fici.x - ODA.x, y, fici.z - ODA.z, renk.koyuTas);
    }

    // Masa ve üstündeki İzci Tableti
    const masa = ESYALAR.masa;
    const mx = masa.x - ODA.x;
    const mz = masa.z - ODA.z;
    this.kutu("masaUstu", masa.yariEn * 2, 0.08, masa.yariBoy * 2, mx, 0.8, mz, renk.acikAhsap);
    for (const yanX of [-1, 1]) {
      for (const yanZ of [-1, 1]) {
        this.kutu(`masaAyagi${yanX}${yanZ}`, 0.1, 0.76, 0.1, mx + yanX * (masa.yariEn - 0.1), 0.38, mz + yanZ * (masa.yariBoy - 0.1), renk.koyuAhsap);
      }
    }
    const tablet = this.kutu("masaTableti", 0.3, 0.03, 0.42, mx - 0.1, 0.855, mz - 0.3, duzRenk(this.sahne, "tabletGovde", 0.11, 0.42, 0.44), false);
    tablet.rotation.y = 0.35;
    const ekran = this.kutu("masaTabletEkrani", 0.24, 0.032, 0.34, mx - 0.1, 0.857, mz - 0.3, isiyanRenk(this.sahne, "tabletEkrani", 0.55, 0.92, 0.86), false);
    ekran.rotation.y = 0.35;

    // Raf: iki kat tahta ve üstünde kavanozlar
    const raf = ESYALAR.raf;
    const rx = raf.x - ODA.x;
    const rz = raf.z - ODA.z;
    for (const y of [0.05, 0.75, 1.45]) {
      this.kutu(`rafTahtasi${y}`, raf.yariEn * 2, 0.06, raf.yariBoy * 2, rx, y, rz, renk.ahsap);
    }
    for (const yanZ of [-1, 1]) {
      this.kutu(`rafYani${yanZ}`, raf.yariEn * 2, 1.5, 0.06, rx, 0.75, rz + yanZ * (raf.yariBoy - 0.03), renk.koyuAhsap);
    }
    const kavanozlar: Array<[number, number, readonly [number, number, number]]> = [
      [0.78, -0.7, [0.91, 0.38, 0.17]],
      [0.78, -0.2, [0.18, 0.56, 0.84]],
      [0.78, 0.45, [0.3, 0.62, 0.22]],
      [1.48, -0.45, [0.93, 0.7, 0.18]],
      [1.48, 0.3, [0.62, 0.42, 0.74]],
    ];
    kavanozlar.forEach(([y, z, r], i) => {
      this.silindir(`kavanoz${i}`, 0.22, 0.3, 8, rx, y + 0.15, rz + z, duzRenk(this.sahne, `kavanoz${i}`, r[0], r[1], r[2]));
    });
  }

  private minderleriKur(): void {
    const renk = this.renk;
    MINDERLER.forEach((minder, i) => {
      const x = minder.x - ODA.x;
      const z = minder.z - ODA.z;
      const r = MINDER_RENKLERI[i % MINDER_RENKLERI.length]!;
      const tasYuksekligi = MINDER_YUKSEKLIGI - 0.08;
      this.silindir(`minderTasi${i}`, MINDER_YARICAPI * 2, tasYuksekligi, 10, x, tasYuksekligi / 2, z, renk.tas);
      this.silindir(
        `minder${i}`,
        MINDER_YARICAPI * 2 - 0.14,
        0.08,
        10,
        x,
        tasYuksekligi + 0.04,
        z,
        duzRenk(this.sahne, `minder${i}`, r[0], r[1], r[2]),
      );
    });
  }
}
