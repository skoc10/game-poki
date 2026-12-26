import { yabanilSeviye } from "../kurallar/yabanilSeviye";
import { kistir } from "../cekirdek/matematik";
import type { Scene } from "@babylonjs/core";
import { rastgeleUret } from "../cekirdek/rastgele";
import { DUNYA_YARICAPI, SU_SEVIYESI } from "../dunya/arazi";
import type { Dunya } from "../dunya/dunya";
import { bireyOlustur, zamanGecir } from "../kurallar/birey";
import {
  FARK_ETME_MESAFESI,
  SURU_ARALIGI,
  ayrilma,
  dolasmaNoktasi,
  kacisNoktasi,
  siraYeri,
  tepki,
  type Nokta,
} from "../kurallar/suru";
import { YASAM_ALANLARI, type YasamAlani } from "../veri/yasamAlanlari";
import { YAREN_TURLERI, type YarenTuru } from "../veri/yarenler";
import { Yaren } from "./yaren";

/** Oyuncudan bundan uzaktaki yarenler çizilmez ve güncellenmez (metre). */
const GORUS_MESAFESI = 64;
/** İri ve uçan yarenler daha uzaktan görünür (metre). */
const IRI_GORUS_MESAFESI = 150;
/** Deniz yarenlerinin dolaştığı suyun en az derinliği (metre). */
const YUZME_DERINLIGI = 0.9;

/** Türün oyuncudan ne kadar uzaktan görüldüğü. */
function gorusMesafesi(tur: YarenTuru): number {
  return tur.gorunum.boy > 1.6 || tur.yasam === "hava" ? IRI_GORUS_MESAFESI : GORUS_MESAFESI;
}
/** Yakalanan ya da bayılan yarenin yerine yenisinin gelmesi için geçmesi gereken süre (saniye). */
const YENIDEN_DOGMA_SURESI = 50;
/** Yeni yaren ancak oyuncu alandan bu kadar uzaktayken doğar (metre). */
const YENIDEN_DOGMA_UZAKLIGI = 26;
/** Ürken sürünün kaçmayı sürdürdüğü süre (saniye). */
const URKME_SURESI = 4.5;
/** Bayılan yarenin yerde kaldığı süre (saniye). */
const BAYGIN_KALMA_SURESI = 2.6;
/** Kaybolurken küçülme süresi (saniye). */
const KUCULME_SURESI = 0.4;
/** Hedefe bu kadar yaklaşınca varmış sayılır (metre). */
const VARIS_MESAFESI = 0.7;
/** Bir dolaşma hedefine bundan uzun sürede varamazsa vazgeçer (saniye). */
const AZAMI_YURUYUS_SURESI = 16;
const TOHUM = 9151;

interface Uye {
  yaren: Yaren;
  /** Dövüşte ya da kristale girerken; o sırada dolaşma kuralları uygulanmaz. */
  mesgul: boolean;
  /** Sürüdeki yerinden küçük, arada bir değişen kişisel sapması. */
  sapma: Nokta;
  sapmaSayaci: number;
}

interface Topluluk {
  alan: YasamAlani;
  uyeler: Uye[];
  /** Öncünün gittiği yer; null ise yeni yer seçilir. */
  hedef: Nokta | null;
  /** Öncünün durup beklediği süre. */
  bekleme: number;
  yuruyusSuresi: number;
  /** Kaçma halinin kalan süresi; 0 ise sakin. */
  urkme: number;
  /** Yerine yenisi gelecek yaren sayısı ve bir sonrakinin doğmasına kalan süre. */
  eksik: number;
  dogmaSayaci: number;
}

interface Giden {
  yaren: Yaren;
  bekleme: number;
  kuculme: number;
}

/** Türün yürüme hızı (metre/saniye). */
function yurumeHizi(hiz: number): number {
  return 0.9 + hiz * 0.055;
}

/** Türün kaçma hızı (metre/saniye). */
function kacmaHizi(hiz: number): number {
  return 3.4 + hiz * 0.28;
}

/**
 * Yabanıl yarenler: yaşam alanlarında doğar, türüne göre tek başına ya da
 * sürü halinde dolaşır, mizacına göre oyuncuya tepki verir.
 */
export class YabanHayat {
  /** Dünyadaki bütün yabanıl yarenler. */
  readonly yarenler: Yaren[] = [];
  private readonly topluluklar: Topluluk[] = [];
  private readonly gidenler: Giden[] = [];
  private readonly rastgele = rastgeleUret(TOHUM);
  /** Bu karede oyuncunun yoldaşına saldırmak isteyen yırtıcı. */
  private saldirgan: Yaren | null = null;
  /** Süren dövüşün yeri; yakındaki yarenler geri çekilip uzaktan izler. Dövüş yokken null. */
  dovusAlani: (Nokta & { r: number }) | null = null;

  constructor(
    private readonly sahne: Scene,
    private readonly dunya: Dunya,
  ) {
    for (const alan of YASAM_ALANLARI) {
      const topluluk: Topluluk = {
        alan,
        uyeler: [],
        hedef: null,
        bekleme: this.rastgele() * 4,
        yuruyusSuresi: 0,
        urkme: 0,
        eksik: 0,
        dogmaSayaci: 0,
      };
      const [enAz, enCok] = alan.adet;
      const adet = enAz + Math.floor(this.rastgele() * (enCok - enAz + 1));
      const merkez = this.dogmaYeri(alan);
      const yon = this.rastgele() * Math.PI * 2;
      for (let i = 0; i < adet; i++) {
        const yer = siraYeri({ ...merkez, yon }, i, this.aralik(alan));
        this.uyeEkle(topluluk, yer, yon + (this.rastgele() - 0.5));
      }
      this.topluluklar.push(topluluk);
    }
  }

  /** Yarenin içinde yaşadığı alan; yabanıl değilse null. */
  alaniBul(yaren: Yaren): YasamAlani | null {
    return this.toplulukBul(yaren)?.alan ?? null;
  }

  /** Bu karede saldırmak isteyen yırtıcıyı verir ve unutur. */
  saldirganAl(): Yaren | null {
    const saldirgan = this.saldirgan;
    this.saldirgan = null;
    return saldirgan;
  }

  /** Yareni dövüşe ya da yakalamaya ayırır; o sırada dolaşma kuralları ona dokunmaz. */
  mesgulYap(yaren: Yaren, mesgul: boolean): void {
    const uye = this.uyeBul(yaren);
    if (uye) uye.mesgul = mesgul;
    // Dövüşen ya da kristalle hedeflenen uçan yaren alçalır; bırakılınca yeniden yükselir.
    yaren.alcakUcus = mesgul;
  }

  /** Yarenin sürüsünü ürkütür: bir süre oyuncudan uzağa kaçarlar. */
  urkut(yaren: Yaren, tehdit: Nokta): void {
    const topluluk = this.toplulukBul(yaren);
    if (!topluluk) return;
    topluluk.urkme = URKME_SURESI;
    topluluk.hedef = kacisNoktasi({ x: topluluk.alan.x, z: topluluk.alan.z, r: topluluk.alan.r }, tehdit);
  }

  /**
   * Yareni dünyadan çıkarır; bir süre sonra alanına yenisi gelir.
   * @param yakalandi true ise hemen kaldırılır (kristale girdi); değilse bir süre baygın yatar, sonra kaybolur.
   */
  cikar(yaren: Yaren, yakalandi: boolean): void {
    const topluluk = this.toplulukBul(yaren);
    if (topluluk) {
      topluluk.uyeler = topluluk.uyeler.filter((uye) => uye.yaren !== yaren);
      topluluk.eksik++;
      if (topluluk.dogmaSayaci <= 0) topluluk.dogmaSayaci = YENIDEN_DOGMA_SURESI;
    }
    const sira = this.yarenler.indexOf(yaren);
    if (sira >= 0) this.yarenler.splice(sira, 1);
    if (yakalandi) yaren.kaldir();
    else this.gidenler.push({ yaren, bekleme: BAYGIN_KALMA_SURESI, kuculme: KUCULME_SURESI });
  }

  /**
   * Yarenlerin bu karede ne yapacağına karar verir. Dövüş bundan sonra,
   * `ilerlet` ise en son çağrılmalıdır.
   * @param yuksekte Oyuncu yüksekten uçuyor mu; yerdekiler onu fark etmez.
   */
  dusun(dt: number, oyuncu: Nokta, oyuncuKosuyor: boolean, yuksekte = false): void {
    this.saldirgan = null;
    for (const topluluk of this.topluluklar) {
      this.yenidenDogur(topluluk, dt, oyuncu);
      const uzaklik = Math.hypot(topluluk.alan.x - oyuncu.x, topluluk.alan.z - oyuncu.z);
      const gorus = gorusMesafesi(YAREN_TURLERI[topluluk.alan.tur]);
      const gorunur = uzaklik < gorus + topluluk.alan.r;
      for (const uye of topluluk.uyeler) {
        const yaren = uye.yaren;
        yaren.etkin = gorunur && Math.hypot(yaren.x - oyuncu.x, yaren.z - oyuncu.z) < gorus;
        // Yaralı yabanıl yaren de zamanla iyileşir.
        if (!uye.mesgul) zamanGecir(yaren.birey, dt, false);
      }
      if (gorunur) this.toplulukDusun(topluluk, dt, oyuncu, oyuncuKosuyor, yuksekte);
      if (gorunur && this.dovusAlani) this.seyreAyir(topluluk, this.dovusAlani);
    }
  }

  /** Bütün yabanıl yarenleri bir kare ilerletir. */
  ilerlet(dt: number, oyuncu: Nokta): void {
    for (const yaren of this.yarenler) yaren.guncelle(dt, oyuncu);
    for (let i = this.gidenler.length - 1; i >= 0; i--) {
      const giden = this.gidenler[i]!;
      giden.yaren.guncelle(dt, oyuncu);
      if (giden.bekleme > 0) {
        giden.bekleme -= dt;
        continue;
      }
      giden.kuculme -= dt;
      giden.yaren.buyukluk = Math.max(0, giden.kuculme / KUCULME_SURESI);
      if (giden.kuculme <= 0) {
        giden.yaren.kaldir();
        this.gidenler.splice(i, 1);
      }
    }
  }

  private toplulukBul(yaren: Yaren): Topluluk | null {
    return this.topluluklar.find((topluluk) => topluluk.uyeler.some((uye) => uye.yaren === yaren)) ?? null;
  }

  private uyeBul(yaren: Yaren): Uye | null {
    for (const topluluk of this.topluluklar) {
      const uye = topluluk.uyeler.find((aday) => aday.yaren === yaren);
      if (uye) return uye;
    }
    return null;
  }

  /** Sürü üyelerinin öncüden ve birbirinden durduğu uzaklık (metre). */
  private aralik(alan: YasamAlani): number {
    return Math.max(1.1, YAREN_TURLERI[alan.tur].gorunum.yaricap * SURU_ARALIGI);
  }

  /** Alanın içinde, türün yaşayabildiği bir yer: karadakiler için kuru ve engelsiz, denizdekiler için su. */
  private dogmaYeri(alan: YasamAlani): Nokta {
    const tur = YAREN_TURLERI[alan.tur];
    for (let deneme = 0; deneme < 24; deneme++) {
      const aday = dolasmaNoktasi({ x: alan.x, z: alan.z, r: alan.r * (deneme < 12 ? 0.6 : 1) }, this.rastgele);
      if (this.durulabilir(aday, tur)) return aday;
    }
    return { x: alan.x, z: alan.z };
  }

  private durulabilir(nokta: Nokta, tur: YarenTuru): boolean {
    if (Math.hypot(nokta.x, nokta.z) > DUNYA_YARICAPI - 6) return false;
    // Uçanlar her yerin üstünde süzülür.
    if (tur.yasam === "hava") return true;
    const yukseklik = this.dunya.arazi.yukseklik(nokta.x, nokta.z);
    if (tur.yasam === "su") return yukseklik < SU_SEVIYESI - YUZME_DERINLIGI;
    return yukseklik > SU_SEVIYESI + 0.15 && !this.dunya.engeller.carpiyorMu(nokta.x, nokta.z, tur.gorunum.yaricap + 0.1);
  }

  private uyeEkle(topluluk: Topluluk, yer: Nokta, yon: number): Yaren {
    const alan = topluluk.alan;
    const tur = YAREN_TURLERI[alan.tur];
    const [enAz, enCok] = alan.seviye;
    // Kimi yavru, kimi yaşlı doğar; böylece oyuncudan zayıf da güçlü de bulunur.
    const seviye = yabanilSeviye(enAz, enCok, this.rastgele(), this.rastgele());
    const cozulen = this.dunya.engeller.cozumle(yer.x, yer.z, tur.gorunum.yaricap + 0.05);
    const konum = this.durulabilir(cozulen, tur) ? cozulen : this.dogmaYeri(alan);
    const yaren = new Yaren(this.sahne, this.dunya, tur, konum.x, konum.z, yon, 0, {
      birey: bireyOlustur(0, tur.kimlik, seviye),
      // Yüksek seviyeliler biraz daha iridir.
      olcek: 0.9 + this.rastgele() * 0.14 + kistir((seviye - enAz) * 0.04, -0.12, 0.2),
      zamanKaymasi: this.rastgele() * 20,
    });
    yaren.serbestBirak();
    topluluk.uyeler.push({ yaren, mesgul: false, sapma: { x: 0, z: 0 }, sapmaSayaci: this.rastgele() * 4 });
    this.yarenler.push(yaren);
    return yaren;
  }

  private yenidenDogur(topluluk: Topluluk, dt: number, oyuncu: Nokta): void {
    if (topluluk.eksik <= 0) return;
    topluluk.dogmaSayaci -= dt;
    if (topluluk.dogmaSayaci > 0) return;
    const alan = topluluk.alan;
    // Oyuncunun gözü önünde belirmesin.
    if (Math.hypot(alan.x - oyuncu.x, alan.z - oyuncu.z) < alan.r + YENIDEN_DOGMA_UZAKLIGI) return;
    this.uyeEkle(topluluk, this.dogmaYeri(alan), this.rastgele() * Math.PI * 2);
    topluluk.eksik--;
    topluluk.dogmaSayaci = topluluk.eksik > 0 ? YENIDEN_DOGMA_SURESI * 0.4 : 0;
  }

  private toplulukDusun(topluluk: Topluluk, dt: number, oyuncu: Nokta, kosuyor: boolean, yuksekte: boolean): void {
    const alan = topluluk.alan;
    const tur = YAREN_TURLERI[alan.tur];
    const serbestler = topluluk.uyeler.filter((uye) => !uye.mesgul && !uye.yaren.baygin);
    if (serbestler.length === 0) return;

    // Sürünün tepkisini oyuncuya en yakın üye belirler.
    let enYakin = Infinity;
    let enYakinUye = serbestler[0]!;
    for (const uye of serbestler) {
      const uzaklik = Math.hypot(uye.yaren.x - oyuncu.x, uye.yaren.z - oyuncu.z);
      if (uzaklik < enYakin) {
        enYakin = uzaklik;
        enYakinUye = uye;
      }
    }
    const verilenTepki = yuksekte ? "sakin" : tepki(tur.mizac, enYakin, kosuyor);
    if (verilenTepki === "kac") {
      topluluk.urkme = URKME_SURESI;
      topluluk.hedef = kacisNoktasi({ x: alan.x, z: alan.z, r: alan.r }, oyuncu);
    } else if (verilenTepki === "saldir") {
      this.saldirgan = enYakinUye.yaren;
    }

    const yurume = yurumeHizi(tur.temel.hiz);
    const aralik = this.aralik(alan);
    const oncu = serbestler[0]!.yaren;

    if (topluluk.urkme > 0) {
      // Kaçış: hepsi birden alanın öbür ucuna koşar.
      topluluk.urkme -= dt;
      const hedef = topluluk.hedef ?? { x: alan.x, z: alan.z };
      const kacma = kacmaHizi(tur.temel.hiz);
      serbestler.forEach((uye, sira) => {
        const yer = siraYeri({ x: hedef.x, z: hedef.z, yon: oncu.yon }, sira, aralik);
        this.kacir(uye.yaren, yer, oyuncu, kacma);
      });
      if (topluluk.urkme <= 0) {
        topluluk.hedef = null;
        topluluk.bekleme = 1.5 + this.rastgele() * 2;
      }
      return;
    }

    // Öncü: bir yere yürür, varınca bir süre bekler, sonra yeni yer seçer.
    const oncuyeUzaklik = Math.hypot(oncu.x - oyuncu.x, oncu.z - oyuncu.z);
    const oncuBakiyor = verilenTepki !== "sakin" && oncuyeUzaklik < FARK_ETME_MESAFESI + 6;
    if (oncuBakiyor && (tur.mizac !== "uysal" || oncuyeUzaklik < FARK_ETME_MESAFESI)) {
      oncu.yuzunuDon(oyuncu.x, oyuncu.z);
    } else if (topluluk.bekleme > 0) {
      topluluk.bekleme -= dt;
    } else {
      if (!topluluk.hedef) {
        topluluk.hedef = this.gezmeYeri(alan);
        topluluk.yuruyusSuresi = 0;
      }
      topluluk.yuruyusSuresi += dt;
      const kalan = Math.hypot(topluluk.hedef.x - oncu.x, topluluk.hedef.z - oncu.z);
      if (kalan < VARIS_MESAFESI || topluluk.yuruyusSuresi > AZAMI_YURUYUS_SURESI) {
        topluluk.hedef = null;
        topluluk.bekleme = 2 + this.rastgele() * 5;
      } else {
        oncu.yonlendir(topluluk.hedef.x, topluluk.hedef.z, yurume);
      }
    }

    // Üyeler: öncünün arkasındaki yerlerine gider, birbirine çok sokulmaz.
    for (let sira = 1; sira < serbestler.length; sira++) {
      const uye = serbestler[sira]!;
      const yaren = uye.yaren;
      uye.sapmaSayaci -= dt;
      if (uye.sapmaSayaci <= 0) {
        uye.sapmaSayaci = 3 + this.rastgele() * 5;
        uye.sapma = { x: (this.rastgele() - 0.5) * aralik * 1.1, z: (this.rastgele() - 0.5) * aralik * 1.1 };
      }
      const uzaklik = Math.hypot(yaren.x - oyuncu.x, yaren.z - oyuncu.z);
      if (verilenTepki !== "sakin" && uzaklik < FARK_ETME_MESAFESI) {
        yaren.yuzunuDon(oyuncu.x, oyuncu.z);
        continue;
      }
      const yer = siraYeri(oncu, sira, aralik);
      const itki = ayrilma(
        yaren,
        serbestler.filter((diger) => diger !== uye).map((diger) => diger.yaren),
        aralik * 0.8,
      );
      const hedefX = yer.x + uye.sapma.x + itki.x * aralik;
      const hedefZ = yer.z + uye.sapma.z + itki.z * aralik;
      const kalan = Math.hypot(hedefX - yaren.x, hedefZ - yaren.z);
      // Geride kalan üye arayı kapatmak için hızlanır.
      if (kalan > VARIS_MESAFESI) yaren.yonlendir(hedefX, hedefZ, yurume * (1 + Math.min(1.4, kalan / 4)));
    }
  }

  /** Dövüşenlerin arasına kimse girmez: yakındakiler halkanın dışına çekilip dövüşü seyreder. */
  private seyreAyir(topluluk: Topluluk, dovus: Nokta & { r: number }): void {
    for (const { yaren, mesgul } of topluluk.uyeler) {
      if (mesgul || yaren.baygin) continue;
      const dx = yaren.x - dovus.x;
      const dz = yaren.z - dovus.z;
      const uzaklik = Math.hypot(dx, dz) || 1e-6;
      const sinir = dovus.r + yaren.yaricap;
      if (uzaklik < sinir) {
        const hiz = kacmaHizi(yaren.tur.temel.hiz) * 0.8;
        yaren.yonlendir(yaren.x + (dx / uzaklik) * 4, yaren.z + (dz / uzaklik) * 4, hiz);
      } else if (uzaklik < sinir + 5) {
        yaren.yonlendir(yaren.x, yaren.z, 0);
        yaren.yuzunuDon(dovus.x, dovus.z);
      }
    }
  }

  /** Öncünün yürüyeceği, durulabilir bir yer. */
  private gezmeYeri(alan: YasamAlani): Nokta {
    const tur = YAREN_TURLERI[alan.tur];
    for (let deneme = 0; deneme < 8; deneme++) {
      const aday = dolasmaNoktasi({ x: alan.x, z: alan.z, r: alan.r }, this.rastgele);
      if (this.durulabilir(aday, tur)) return aday;
    }
    return { x: alan.x, z: alan.z };
  }

  /** Yareni kaçış yerine koşturur; oyuncu çok yakınsa önce ondan uzaklaşır. */
  private kacir(yaren: Yaren, yer: Nokta, oyuncu: Nokta, hiz: number): void {
    let yonX = yer.x - yaren.x;
    let yonZ = yer.z - yaren.z;
    const kalan = Math.hypot(yonX, yonZ);
    if (kalan > 1e-6) {
      yonX /= kalan;
      yonZ /= kalan;
    }
    const dx = yaren.x - oyuncu.x;
    const dz = yaren.z - oyuncu.z;
    const uzaklik = Math.hypot(dx, dz);
    if (uzaklik < 7 && uzaklik > 1e-6) {
      const agirlik = (1 - uzaklik / 7) * 2.2;
      yonX += (dx / uzaklik) * agirlik;
      yonZ += (dz / uzaklik) * agirlik;
    } else if (kalan < VARIS_MESAFESI) {
      // Yerine vardı ve oyuncu uzakta: durup ona bakar.
      yaren.yuzunuDon(oyuncu.x, oyuncu.z);
      return;
    }
    const boy = Math.hypot(yonX, yonZ) || 1;
    yaren.yonlendir(yaren.x + (yonX / boy) * 4, yaren.z + (yonZ / boy) * 4, hiz);
  }
}
