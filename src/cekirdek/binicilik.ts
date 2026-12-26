import { Vector3, type Scene } from "@babylonjs/core";
import type { Arayuz } from "../arayuz/arayuz";
import type { Dunya } from "../dunya/dunya";
import { SU_SEVIYESI } from "../dunya/arazi";
import { suIzi } from "../dunya/deniz";
import { YAYA_SINIRI } from "../dunya/hareket";
import { INIS_IRTIFASI, binekHizi } from "../kurallar/binek";
import { ozellikler } from "../kurallar/birey";
import { duman, savrulan, toz } from "../savas/efektler";
import type { Egitmen } from "../varliklar/egitmen";
import type { Yaren } from "../varliklar/yaren";
import type { Girdi } from "./girdi";
import type { TakipKamerasi } from "./kamera";
import { ses } from "./ses";
import { yarenSesi } from "./yarenSesi";

/** Binmek için yarene en çok bu kadar uzak olunabilir (metre, gövdenin kenarına). */
const BINME_MESAFESI = 14;

/** Eğitmenin yareninin sırtında yolculuğu: binme, sürme, inme, kamerası ve sesleri. */
export class Binicilik {
  /** Üstünde gidilen yaren; yaya ise null. */
  binek: Yaren | null = null;
  /** İnmesi istendi ama henüz yüksekte: alçalıyor. */
  private iniyor = false;
  private adimSayaci = 0;
  private readonly oturma = new Vector3();

  constructor(
    private readonly sahne: Scene,
    private readonly dunya: Dunya,
    private readonly arayuz: Arayuz,
    private readonly girdi: Girdi,
    private readonly egitmen: Egitmen,
    private readonly kamera: TakipKamerasi,
  ) {}

  /** Yerden bu kadar yüksekte mi ki yerdekiler ona ilişemesin. */
  get yuksekte(): boolean {
    return this.binek !== null && this.binek.irtifaYuksekligi > 6;
  }

  bin(yaren: Yaren): boolean {
    if (this.binek) return false;
    if (Math.hypot(yaren.x - this.egitmen.x, yaren.z - this.egitmen.z) - yaren.yaricap > BINME_MESAFESI) {
      this.arayuz.bildir(`${yaren.ad} çok uzakta; yanına gelmesini bekle`);
      return false;
    }
    this.binek = yaren;
    this.iniyor = false;
    yaren.bin();
    this.kamera.binekAyarla({ yukseklik: yaren.boy * 0.75 + 0.8, uzaklik: 5.5 + yaren.boy * 1.1 + yaren.yaricap * 1.8 });
    ses.kukreme(yaren.boy, "meydan");
    yarenSesi.seslen(yaren, "sevinc", 0.9);
    toz(this.sahne, yaren.x, yaren.model.kok.position.y, yaren.z, 16, 1.5);
    return true;
  }

  /** İnmeyi ister: yüksekteyse önce alçalır, altında basılacak yer yoksa inmez. */
  inmeyiIste(): void {
    const binek = this.binek;
    if (!binek) return;
    if (binek.irtifaYuksekligi > INIS_IRTIFASI) {
      this.iniyor = !this.iniyor;
      this.arayuz.bildir(this.iniyor ? `${binek.ad} alçalıyor` : "İnişten vazgeçtin");
    } else this.in();
  }

  /** Yere yakınsa hemen iner; inecek yer yoksa false döner. */
  in(): boolean {
    const binek = this.binek;
    if (!binek) return true;
    const yer = binek.irtifaYuksekligi <= INIS_IRTIFASI + 0.3 ? this.inisYeri(binek) : null;
    if (!yer) {
      this.arayuz.bildir("Burada inilmez; karaya yaklaş");
      this.iniyor = false;
      return false;
    }
    this.birak();
    this.egitmen.isinla(yer.x, yer.z);
    return true;
  }

  private birak(): void {
    this.binek?.binektenIndir();
    suIzi.hiz = 0;
    this.binek = null;
    this.iniyor = false;
    this.egitmen.kalk();
    this.kamera.binekAyarla(null);
    this.arayuz.binekGoster(null);
    ses.ruzgar(0);
  }

  /** Bineğin yanında eğitmenin basabileceği kuru ya da sığ, engelsiz bir yer. */
  private inisYeri(binek: Yaren): { x: number; z: number } | null {
    for (const ek of [0.7, 1.8, 3.2, 5]) {
      for (const donus of [Math.PI / 2, -Math.PI / 2, Math.PI, 0, 2.4, -2.4, 0.8, -0.8]) {
        const aci = binek.yon + donus;
        const uzak = binek.yaricap + ek;
        const x = binek.x + Math.sin(aci) * uzak;
        const z = binek.z + Math.cos(aci) * uzak;
        if (
          this.dunya.arazi.suDerinligi(x, z) < YAYA_SINIRI.azamiSuDerinligi - 0.05 &&
          this.dunya.arazi.egim(x, z) < 1 &&
          !this.dunya.engeller.carpiyorMu(x, z, 0.4)
        )
          return { x, z };
      }
    }
    return null;
  }

  /** Bineği oyuncunun tuşlarıyla sürer; yarenler ilerlemeden önce çağrılır. */
  sur(niyetX: number, niyetZ: number, hizli: boolean): void {
    const binek = this.binek;
    if (!binek) return;
    let dikey = (this.girdi.basiliMi("Space") ? 1 : 0) - (this.girdi.basiliMi("KeyX") ? 1 : 0);
    if (dikey > 0) this.iniyor = false;
    if (this.iniyor) dikey = -1;
    binek.sur(niyetX, niyetZ, hizli, dikey);
  }

  /** Eğitmeni eyere oturtur, kamerayı ve sesleri hıza uydurur; yarenler ilerledikten sonra çağrılır. */
  otur(dt: number): void {
    const binek = this.binek;
    if (!binek) return;
    if (this.iniyor && binek.irtifaYuksekligi <= INIS_IRTIFASI && !this.in()) return;
    if (!this.binek) return;
    const hizi = ozellikler(binek.birey.tur, binek.birey.seviye).hiz;
    const oran = Math.min(1, binek.hiz / binekHizi(binek.tur, hizi, true));
    binek.model.oturmaYeri(this.oturma);
    this.egitmen.otur(this.oturma, binek.yon, binek.model.burun, binek.model.yalpa, oran, dt);
    const havada = binek.tur.yasam === "hava";
    this.kamera.hizOrani = oran;
    ses.ruzgar(oran * (havada ? 1 : 0.45));
    const suda = !havada && this.dunya.arazi.suDerinligi(binek.x, binek.z) > 0.6;
    Object.assign(suIzi, { x: binek.x, z: binek.z, yon: binek.yon, hiz: suda ? oran : 0, en: binek.yaricap });

    // Dev adımları toprağı sarsar, kanatlar havayı döver, yüzen yaren suyu yarar.
    this.adimSayaci -= dt * (0.35 + oran);
    if (this.adimSayaci <= 0 && (havada || binek.hiz > 1)) {
      const zemin = this.dunya.arazi.yukseklik(binek.x, binek.z);
      if (havada) {
        this.adimSayaci = 0.85;
        ses.kanatVurusu(binek.boy);
        if (binek.irtifaYuksekligi < 3) {
          if (zemin < SU_SEVIYESI) savrulan(this.sahne, binek.x, SU_SEVIYESI + 0.1, binek.z, [0.85, 0.95, 1], 10, 2, 8);
          else duman(this.sahne, binek.x, zemin + 0.2, binek.z, [0.8, 0.75, 0.62], 4, 1.2, 0.8);
        }
      } else if (zemin < SU_SEVIYESI - 0.3) {
        this.adimSayaci = 0.12;
        savrulan(this.sahne, binek.x, SU_SEVIYESI + 0.1, binek.z, [0.88, 0.96, 1], 8, binek.yaricap, 8);
      } else {
        this.adimSayaci = 0.34;
        ses.agirAdim(binek.boy);
        toz(this.sahne, binek.x, zemin, binek.z, 5, binek.yaricap);
        if (binek.yaricap > 1.1) this.kamera.sars(0.035);
      }
    }
    this.arayuz.binekGoster({
      ad: binek.ad,
      hiz: `${Math.round(binek.hiz * 3.6)} km/sa`,
      irtifa: havada ? `${Math.round(binek.irtifaYuksekligi)} m` : "",
      ipucu: havada ? "Boşluk — yüksel · X — alçal · Shift — hızlan · R — in" : "Shift — hızlan · R — in",
    });
  }
}
