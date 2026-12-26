import { Vector3, type Scene } from "@babylonjs/core";
import type { Arayuz } from "../arayuz/arayuz";
import { SU_SEVIYESI } from "../dunya/arazi";
import { AcikDeniz, SAL_DERINLIGI, deniz, suIzi } from "../dunya/deniz";
import type { Dunya } from "../dunya/dunya";
import { YAYA_SINIRI } from "../dunya/hareket";
import { ruzgar } from "../dunya/hava";
import type { Yerlesim } from "../dunya/yerlesim";
import {
  AGAC_ODUNU,
  DAL_SURESI,
  KUTUK_ODUNU,
  SAL_ODUNU,
  YELKEN_HIZI,
  ruzgarYazisi,
} from "../kurallar/sal";
import { savrulan } from "../savas/efektler";
import type { Egitmen } from "../varliklar/egitmen";
import { Sal } from "../varliklar/sal";
import type { Yaren } from "../varliklar/yaren";
import type { TakipKamerasi } from "./kamera";
import { ses } from "./ses";

/** Ağacın gövdesine bu kadar yakınken dal toplanır (metre). */
const TOPLAMA_MESAFESI = 1.7;
/** Sala bu kadar yakından binilir (metre). */
const BINME_MESAFESI = 6;
/** Sal bundan uzakta kaldıysa yenisi yapılabilir (metre). */
const UZAK_SAL = 90;
/** Suya indirilecek yer eğitmenin en çok bu kadar uzağındadır (metre). */
const INDIRME_MESAFESI = 11;
/** Saldan inince karaya en çok bu kadar uzağa atlanır (metre). */
const ATLAMA_MESAFESI = 9;
/** Çevrenin (ağaç, kıyı) yeniden tarandığı aralık (saniye). */
const TARAMA_ARALIGI = 0.2;

/** Güvertedeki yerler: eğitmen kıçta kürekte, yaren pruvaya yakın. */
const EGITMEN_YERI = { x: 0.5, z: -1.2 };
const YAREN_YERI = { x: -0.12, z: 0.4 };

/** "E" ile yapılabilecek iş. */
export interface Etkilesim {
  metin: string;
  yap: () => void;
}

/** Odun toplama, sal yapma ve denizde yolculuk. */
export class Denizcilik {
  odun = 0;
  sal: Sal | null = null;
  /** Eğitmen salın üstünde mi. */
  binili = false;
  /** Yanı sıra yüzen ya da uçan yarenin izlediği yer: salın sancak tarafı. */
  readonly yanYeri = { x: 0, z: 0 };

  private readonly acikDeniz: AcikDeniz;
  private readonly odunluklar: Yerlesim[];
  private readonly toplananlar = new Map<Yerlesim, number>();
  private zaman = 0;
  private tarama = 0;
  private yakinOdun: Yerlesim | null = null;
  private indirmeYeri: { x: number; z: number; yon: number } | null = null;
  private inisYeri: { x: number; z: number } | null = null;
  private kiyiSoylendi = false;
  private kopukSayaci = 0;
  private sonCekis = 0;
  private readonly yer = new Vector3();
  /** Güvertede oturan yaren. */
  private yolcu: Yaren | null = null;

  constructor(
    private readonly sahne: Scene,
    private readonly dunya: Dunya,
    private readonly arayuz: Arayuz,
    private readonly egitmen: Egitmen,
    private readonly kamera: TakipKamerasi,
  ) {
    this.acikDeniz = new AcikDeniz(dunya.arazi);
    this.odunluklar = dunya.yerlesimler.filter(({ tur }) => tur === "cam" || tur === "mese" || tur === "kutuk");
  }

  /** Eğitmenin yanındayken "E" ile yapılabilecek iş; yoksa null. */
  etkilesim(): Etkilesim | null {
    if (this.binili) {
      const yer = this.inisYeri;
      return yer ? { metin: "Karaya çık", yap: () => this.in(yer) } : null;
    }
    const sal = this.sal;
    const uzaklik = sal ? Math.hypot(sal.x - this.egitmen.x, sal.z - this.egitmen.z) : Infinity;
    if (sal && !sal.hazir) return null;
    if (sal && uzaklik < BINME_MESAFESI) return { metin: "Sala bin", yap: () => this.bin() };
    if (uzaklik < UZAK_SAL) return null;
    const odunluk = this.yakinOdun;
    if (odunluk && this.odun < SAL_ODUNU) {
      return {
        metin: `${odunluk.tur === "kutuk" ? "Kütükten odun al" : "Kuru dal topla"} · odun ${this.odun}/${SAL_ODUNU}`,
        yap: () => this.topla(odunluk),
      };
    }
    const kiyi = this.indirmeYeri;
    if (!kiyi) return null;
    if (this.odun < SAL_ODUNU) {
      return {
        metin: `Sal yap · odun ${this.odun}/${SAL_ODUNU}`,
        yap: () => this.arayuz.bildir(`Sal için ${SAL_ODUNU - this.odun} odun daha gerek: ağaçların dibinden ve kütüklerden topla`),
      };
    }
    return { metin: `Sal yap · ${SAL_ODUNU} odun`, yap: () => this.salYap(kiyi) };
  }

  private topla(odunluk: Yerlesim): void {
    const kazanc = Math.min(SAL_ODUNU - this.odun, odunluk.tur === "kutuk" ? KUTUK_ODUNU : AGAC_ODUNU);
    this.odun += kazanc;
    this.toplananlar.set(odunluk, this.zaman);
    this.yakinOdun = null;
    this.tarama = 0.35;
    this.egitmen.isaretEt(odunluk.x, odunluk.z);
    ses.dalKirilmasi();
    savrulan(this.sahne, odunluk.x, odunluk.y + 0.7, odunluk.z, [0.62, 0.45, 0.26], 12, 0.9, 6);
    this.arayuz.bildir(
      this.odun >= SAL_ODUNU
        ? "Odun tamam! Deniz kıyısına git ve E ile salını yap"
        : `+${kazanc} odun · salın için ${this.odun}/${SAL_ODUNU}`,
    );
  }

  private salYap(yer: { x: number; z: number; yon: number }): void {
    this.sal?.kaldir();
    this.odun -= SAL_ODUNU;
    this.egitmen.isaretEt(yer.x, yer.z);
    this.arayuz.bildir("Tomruklar bağlanıyor…");
    const sal = new Sal(this.sahne, this.dunya, yer.x, yer.z, yer.yon, () => {
      ses.konumda(yer.x, yer.z, () => ses.tomruk());
      savrulan(this.sahne, yer.x, SU_SEVIYESI + 0.15, yer.z, [0.88, 0.96, 1], 14, 2.4, 9);
    });
    this.sal = sal;
  }

  /** Sala biner; yoldaşın nereye geçeceğini çağıran belirler (`guverteyeAl`). */
  private bin(): void {
    const sal = this.sal;
    if (!sal || this.binili) return;
    this.binili = true;
    this.inisYeri = null;
    this.kamera.binekAyarla({ yukseklik: 1.75, uzaklik: 8.8 });
    ses.tomruk();
    this.binilince?.();
  }

  /** Sala binilince ve karaya çıkılınca çağrılır; yoldaşı yerleştirmek içindir. */
  binilince: (() => void) | null = null;
  inilince: (() => void) | null = null;

  /** Yareni güverteye oturtur. */
  guverteyeAl(yaren: Yaren): void {
    this.guverteyiBosalt();
    this.yolcu = yaren;
    yaren.guverteyeCik();
  }

  /** Güvertedeki yareni indirir: karaya çıkılınca ya da kristaline dönünce. */
  guverteyiBosalt(): void {
    this.yolcu?.guverteden();
    this.yolcu = null;
  }

  private in(yer: { x: number; z: number }): void {
    this.binili = false;
    suIzi.hiz = 0;
    this.egitmen.kalk();
    this.egitmen.isinla(yer.x, yer.z);
    this.kamera.binekAyarla(null);
    this.arayuz.binekGoster(null);
    ses.suSicramasi();
    savrulan(this.sahne, yer.x, SU_SEVIYESI + 0.2, yer.z, [0.88, 0.96, 1], 10, 1, 8);
    const yolcu = this.yolcu;
    this.guverteyiBosalt();
    if (yolcu) {
      const yan = this.dunya.engeller.cozumle(yer.x + 0.9 + yolcu.yaricap, yer.z, yolcu.yaricap);
      yolcu.isinla(yan.x, yan.z);
    }
    this.inilince?.();
  }

  /** Salı oyuncunun yön tuşlarıyla sürer; (0, 0) dümeni boş bırakır. */
  sur(niyetX: number, niyetZ: number, yelkenli: boolean): void {
    if (!this.binili) return;
    const istek = Math.hypot(niyetX, niyetZ) > 0.1 ? Math.atan2(niyetX, niyetZ) : null;
    this.sal?.sur(istek, yelkenli);
  }

  /** Salı yüzdürür, üstündekileri yerleştirir, çevreyi tarar. */
  guncelle(dt: number, oynaniyor: boolean): void {
    this.zaman += dt;
    const sal = this.sal;
    sal?.guncelle(dt);
    if (sal && this.binili) this.yolculuk(sal, dt);
    this.tarama -= dt;
    if (!oynaniyor || this.tarama > 0) return;
    this.tarama = TARAMA_ARALIGI;
    if (this.binili && sal) {
      this.inisYeri = this.inisAra(sal);
      return;
    }
    this.yakinOdun = this.odunAra();
    this.indirmeYeri = this.indirmeAra();
    if (this.indirmeYeri && !this.kiyiSoylendi) {
      this.kiyiSoylendi = true;
      this.arayuz.bildir(`Deniz! ${SAL_ODUNU} odunla burada bir sal yapabilirsin; odun ağaçların dibinde`);
    }
  }

  private yolculuk(sal: Sal, dt: number): void {
    const oran = Math.min(1, sal.hiz / YELKEN_HIZI);
    sal.guvertedeki(EGITMEN_YERI.x, EGITMEN_YERI.z, this.yer);
    this.egitmen.dumende(this.yer, sal.yon, sal.burun, sal.yalpa, sal.kurekFazi, sal.yelken, dt);
    if (this.yolcu) {
      sal.guvertedeki(YAREN_YERI.x, YAREN_YERI.z, this.yer);
      this.yolcu.guverteyeKoy(this.yer, sal.yon, sal.burun, sal.yalpa);
    }
    this.yanYeri.x = sal.x + Math.cos(sal.yon) * 4.6 - Math.sin(sal.yon) * 0.5;
    this.yanYeri.z = sal.z - Math.sin(sal.yon) * 4.6 - Math.cos(sal.yon) * 0.5;
    this.kamera.hizOrani = oran * 0.75;

    // Pruva suyu yarar, kıçta köpüklü bir iz kalır.
    const kopuk: [number, number, number] = [0.9, 0.97, 1];
    Object.assign(suIzi, { x: sal.x, z: sal.z, yon: sal.yon, hiz: oran, en: 1.35 });
    this.kopukSayaci -= dt * oran;
    if (this.kopukSayaci <= 0 && oran > 0.12) {
      this.kopukSayaci = 0.11;
      for (const yan of [1, -1]) {
        const x = sal.x + Math.sin(sal.yon) * 1.5 + Math.cos(sal.yon) * yan * 1.65;
        const z = sal.z + Math.cos(sal.yon) * 1.5 - Math.sin(sal.yon) * yan * 1.65;
        savrulan(this.sahne, x, this.yuzey(x, z) + 0.05, z, kopuk, 2 + Math.round(oran * 4), 0.45 + oran * 0.35, 9);
      }
    }
    // Kürek her çekişte suya dalar.
    const cekis = Math.floor(sal.kurekFazi / (Math.PI * 2));
    if (cekis !== this.sonCekis) {
      this.sonCekis = cekis;
      ses.kurek();
      sal.guvertedeki(1.5, -1.9, this.yer);
      savrulan(this.sahne, this.yer.x, this.yuzey(this.yer.x, this.yer.z) + 0.1, this.yer.z, kopuk, 9, 0.7, 8);
    }
    this.arayuz.binekGoster({
      ad: "Sal",
      hiz: `${Math.round(sal.hiz * 3.6)} km/sa`,
      irtifa: ruzgarYazisi(sal.yon, ruzgar.yon),
      ipucu: this.inisYeri ? "Shift — yelken aç · E — karaya çık" : "Shift — yelken aç · Q — kristal at",
    });
  }

  private yuzey(x: number, z: number): number {
    return deniz.yuzey(x, z, this.dunya.arazi.suDerinligi(x, z));
  }

  private odunAra(): Yerlesim | null {
    if (this.odun >= SAL_ODUNU) return null;
    const { x, z } = this.egitmen;
    let secilen: Yerlesim | null = null;
    let enYakin = TOPLAMA_MESAFESI;
    for (const yer of this.odunluklar) {
      if (Math.abs(yer.x - x) > 3 || Math.abs(yer.z - z) > 3) continue;
      const uzaklik = Math.hypot(yer.x - x, yer.z - z) - yer.olcek * 0.4;
      if (uzaklik >= enYakin) continue;
      const toplandi = this.toplananlar.get(yer);
      if (toplandi !== undefined && this.zaman - toplandi < DAL_SURESI) continue;
      enYakin = uzaklik;
      secilen = yer;
    }
    return secilen;
  }

  /** Eğitmenin yakınında salın yüzebileceği, açık denize bağlı en yakın yer. */
  private indirmeAra(): { x: number; z: number; yon: number } | null {
    const { x, z } = this.egitmen;
    const arazi = this.dunya.arazi;
    // Tepedeyken çevreyi taramaya gerek yok.
    if (arazi.yukseklik(x, z) > SU_SEVIYESI + 2) return null;
    for (let uzaklik = 3; uzaklik <= INDIRME_MESAFESI; uzaklik += 2) {
      for (let i = 0; i < 16; i++) {
        const yon = (i / 16) * Math.PI * 2;
        const ax = x + Math.sin(yon) * uzaklik;
        const az = z + Math.cos(yon) * uzaklik;
        if (arazi.suDerinligi(ax, az) < SAL_DERINLIGI + 0.25 || !this.acikDeniz.denizdeMi(ax, az)) continue;
        if (this.dunya.engeller.carpiyorMu(ax, az, 1.6)) continue;
        return { x: ax, z: az, yon };
      }
    }
    return null;
  }

  /** Salın yakınında eğitmenin ayak basabileceği, en yakın kuru ya da sığ yer. */
  private inisAra(sal: Sal): { x: number; z: number } | null {
    const arazi = this.dunya.arazi;
    for (let uzaklik = 2.4; uzaklik <= ATLAMA_MESAFESI; uzaklik += 0.9) {
      for (let i = 0; i < 16; i++) {
        const yon = sal.yon + (i / 16) * Math.PI * 2;
        const x = sal.x + Math.sin(yon) * uzaklik;
        const z = sal.z + Math.cos(yon) * uzaklik;
        if (arazi.suDerinligi(x, z) > YAYA_SINIRI.azamiSuDerinligi - 0.1) continue;
        if (arazi.egim(x, z) > 1 || this.dunya.engeller.carpiyorMu(x, z, 0.4)) continue;
        return { x, z };
      }
    }
    return null;
  }
}
