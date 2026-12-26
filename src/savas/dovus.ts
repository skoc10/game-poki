import { Vector3, type Scene } from "@babylonjs/core";
import { kistir } from "../cekirdek/matematik";
import { ses } from "../cekirdek/ses";
import { yarenSesi } from "../cekirdek/yarenSesi";
import { SU_SEVIYESI } from "../dunya/arazi";
import type { Dunya } from "../dunya/dunya";
import { hasarUygula, ozellikler } from "../kurallar/birey";
import { elementCarpani } from "../kurallar/element";
import {
  BUYUK_GUC_ESIGI,
  TEMEL_VURUS_GUCU,
  dovusHizi,
  hasarHesapla,
  siyrilmaOlasiligi,
  vurusAraligi,
} from "../kurallar/hasar";
import { yakinHamleler, type HamleTuru } from "../varliklar/hamleler";
import type { Yaren } from "../varliklar/yaren";
import type { GucEfekti, GucTanimi } from "../veri/yarenler";
import { agirGucAt } from "./buyukGucler";
import { halka, isikYak, kivilcim, parlama, patlama, penceIzi, toplanma, toz } from "./efektler";
import { ELEMENT_ISIGI, ELEMENT_IZI, elementCarpmasi, elementKalintisi, type Vurulan } from "./elementEfektleri";
import { GucMermisi, type GucYolu } from "./gucMermisi";

/** Vuruş için rakibe yaklaşılınca iki burnun arasında kalan boşluk (metre). */
const TEMAS_PAYI = 0.12;
/** Güç atılmadan önce güç toplama süresi (saniye); rakip bu sırada geleni görür. */
const HAZIRLIK_SURESI = 0.5;
/** Büyük güçler daha uzun toplanır; rakip kaçamaz ama geleni görür. */
const BUYUK_HAZIRLIK = 0.95;
/** Ağır bir güç yiyen yarenin sersemleyip hamle yapamadığı süre (saniye). */
const SERSEMLIK_SURESI = 0.45;
/** Darbenin geri savurma hızı (metre/saniye): temel vuruş ve güç. */
const VURUS_SAVURMASI = 3.2;
const GUC_SAVURMASI = 7.5;
/** Büyük güç toplamaya başlayan yaren rakibin dibindeyse önce bu hızla geri sıçrar (metre/saniye). */
const GERI_SICRAMA = 9;
/** Seri güçlerde iki atış arasındaki süre (saniye). */
const SERI_ARALIGI = 0.16;
/** Bu değerin altındaki güçler hafif sayılır: sersemletmez, zamanı ağırlaştırmaz. */
const AGIR_GUC_ESIGI = 12;
/** Rakibin, kime saldıracağını yeniden düşündüğü aralık (saniye). */
const HEDEF_DEGISTIRME = 3;

export interface HasarOlayi {
  hedef: Yaren;
  saldiran: Yaren;
  miktar: number;
  /** Element çarpanı: 1'den büyükse etkili, küçükse zayıf. */
  carpan: number;
  /** Bir güçle mi verildi; değilse temel vuruştur. */
  gucle: boolean;
  /** Ağır bir güç mü; seri güçlerin tek tek atışları ağır sayılmaz. */
  agir: boolean;
  /** Büyük bir güç mü: ağır çekimle, kendi kamera açısıyla gösterilir. */
  buyuk: boolean;
  /** Bu darbe hedefi bayılttı mı. */
  bayiltti: boolean;
  /** Darbeyi oyuncunun yarenlerinden biri mi yedi. */
  bize: boolean;
}

/**
 * Dövüşün görülmeye değer anları; kamerayı ve seslendirmeyi yöneten macera okur.
 * - toplama: büyük bir güç toplanmaya başladı.
 * - atis: büyük güç yola çıktı; `yol` onu izletir.
 * - siyrilma: hedef vuruştan sıyrıldı.
 */
export interface DovusAni {
  tur: "toplama" | "atis" | "siyrilma";
  yaren: Yaren;
  hedef: Yaren;
  yol?: GucYolu;
}

export type GucSonucu = "atildi" | "hazirDegil" | "uzak" | "bilinmiyor";

/** Bir yakın dövüş darbesinin hamlesi ve yanı: 1 sağdan, -1 soldan. */
interface Darbe {
  hamle: HamleTuru;
  yan: number;
}

/** Gücün biçimine uyan atış duruşu. */
const ATIS_DURUSU: Record<GucEfekti["bicim"], HamleTuru> = {
  top: "tukur",
  isin: "tukur",
  diken: "kukre",
  hilal: "savur",
  cark: "yereVur",
  yarik: "yereVur",
  dalga: "yereVur",
  yildirim: "kukre",
};

interface Taraf {
  yaren: Yaren;
  /** Oyuncunun yarenlerinden mi. */
  bizden: boolean;
  /** Bir sonraki temel vuruşa kalan süre. */
  vurus: number;
  /** Güçlerin yeniden kullanılmasına kalan süreler, güç sırasıyla. */
  bekleme: number[];
  /** Vuruştan sonra geri çekilme süresi. */
  cekilme: number;
  /** Geri çekilirken döndüğü yan: 1 ya da -1. */
  yan: number;
  /** Güçlerini yalnızca komutla mı atar (oyuncunun yönettiği yaren). */
  komutlu: boolean;
  /** Güç toplama süresinden kalan; 0'a inince güç fırlatılır. */
  hazirlik: number;
  /** Süren vuruş hamlesinin bitmesine kalan süre; o sırada başka bir şey yapmaz. */
  mesgul: number;
  /** Hamlesi süren gücün ağızdan çıkmasına kalan süre. */
  atis: { sira: number; kalan: number } | null;
  /** Son yaptığı hamle; aynı hamle art arda gelmesin. */
  sonHamle: HamleTuru | null;
  /** Güç toplanıyor mu ve hangi güç. */
  topluyor: boolean;
  toplanan: number;
  /** Sersemlikten kalan süre. */
  sersem: number;
  /** Süren seri atış: hangi güç, kaç atış kaldı, sıradakine ne kadar var. */
  seri: { sira: number; kalan: number; sayac: number } | null;
  /** Saldırdığı yaren; rakip için oyuncunun yarenlerinden biridir. */
  hedef: Yaren | null;
  hedefSayaci: number;
}

/**
 * Gerçek zamanlı dövüş: oyuncunun dışarıdaki yarenleri tek bir rakibe karşı.
 * Yarenler kendi başına konum alır ve temel vuruş yapar. Oyuncu yoldaşının
 * güçlerini komutla attırır; destek yarenler ve rakip güçlerini kendi
 * kararlarıyla kullanır. Rakip bayılınca kazanılır, oyuncunun dövüşteki bütün
 * yarenleri bayılınca kaybedilir.
 */
export class Dovus {
  bitti = false;
  /** Dövüşün sonucu: true kazanıldı, false kaybedildi; bitmediyse ya da yarıda kesildiyse null. */
  kazandik: boolean | null = null;
  /** Kristal atılırken ya da yaren değiştirilirken dövüş durur. */
  duraklatildi = false;
  /** Son güncellemede verilen hasarlar; okuyan boşaltır. */
  readonly olaylar: HasarOlayi[] = [];
  /** Son güncellemede yaşanan özel anlar; okuyan boşaltır. */
  readonly anlar: DovusAni[] = [];
  /** Dövüşe giren, oyuncunun bütün yarenleri; bayılanlar da listede kalır. */
  readonly katilanlar: Yaren[];

  private readonly taraflar: Taraf[] = [];
  private readonly mermiler: Array<{ mermi: GucYolu; guc: GucTanimi; sira: number }> = [];
  private readonly darbeler: Array<{ taraf: Taraf; hedef: Yaren; kalan: number; hamle: HamleTuru; yan: number }> = [];
  private lider: Yaren;

  /**
   * @param bizimkiler Oyuncunun dövüşe giren yarenleri; ilki komutla yönetilen yoldaştır.
   */
  constructor(
    private readonly sahne: Scene,
    private readonly dunya: Dunya,
    bizimkiler: readonly Yaren[],
    readonly rakip: Yaren,
    private readonly rastgele: () => number = Math.random,
  ) {
    if (bizimkiler.length === 0) throw new Error("Dövüşe en az bir yaren girmelidir");
    this.katilanlar = [...bizimkiler];
    this.lider = bizimkiler[0]!;
    bizimkiler.forEach((yaren, sira) => {
      this.taraflar.push(this.tarafOlustur(yaren, true, sira === 0, 0.3 + sira * 0.25));
    });
    this.taraflar.push(this.tarafOlustur(rakip, false, false, 0.7));
  }

  /** Oyuncunun komutla yönettiği yaren; o bayılırsa sıradaki destek yönetimi devralır. */
  get bizim(): Yaren {
    return this.lider;
  }

  /** Oyuncunun hâlâ ayakta olan yarenleri. */
  get ayaktakiler(): Yaren[] {
    return this.taraflar.filter((taraf) => taraf.bizden).map((taraf) => taraf.yaren);
  }

  katiliyorMu(yaren: Yaren): boolean {
    return this.katilanlar.includes(yaren);
  }

  /** Yönetilen yarenin verilen sıradaki gücü ne kadar hazır: 0 yeni kullanıldı, 1 hazır. */
  gucOrani(sira: number): number {
    const taraf = this.liderTarafi();
    const guc = taraf?.yaren.gucler[sira];
    if (!taraf || !guc) return 0;
    return 1 - Math.min(1, (taraf.bekleme[sira] ?? 0) / guc.bekleme);
  }

  /** Oyuncunun komutu: yoldaşı verilen sıradaki gücünü atar. */
  gucAt(sira = 0): GucSonucu {
    const taraf = this.liderTarafi();
    if (this.bitti || this.duraklatildi || !taraf) return "hazirDegil";
    return this.gucKullan(taraf, sira);
  }

  guncelle(dt: number): void {
    if (this.bitti) return;

    // Yoldaki güçler duraklamada da ilerler; yoksa havada asılı kalırlar.
    for (let i = this.mermiler.length - 1; i >= 0; i--) {
      const { mermi, guc, sira } = this.mermiler[i]!;
      mermi.guncelle(dt);
      if (mermi.vardi) this.hasarVer(mermi.atan, mermi.hedef, guc.guc * mermi.atan.gucununCarpani(sira), guc);
      if (mermi.vardi || mermi.sondu) this.mermiler.splice(i, 1);
      if (this.bitti) return;
    }
    if (this.duraklatildi) return;

    for (let i = this.darbeler.length - 1; i >= 0; i--) {
      const darbe = this.darbeler[i]!;
      darbe.kalan -= dt;
      if (darbe.kalan > 0) continue;
      this.darbeler.splice(i, 1);
      const yaren = darbe.taraf.yaren;
      const hedef = darbe.hedef;
      // Rakip bu arada uzaklaştıysa vuruş boşa gider.
      if (Math.hypot(yaren.x - hedef.x, yaren.z - hedef.z) <= this.temas(yaren, hedef) + 0.6) {
        if (this.siyrilirMi(yaren, hedef)) continue;
        this.hasarVer(yaren, hedef, TEMEL_VURUS_GUCU, null, darbe);
        if (this.bitti) return;
      }
    }

    for (const taraf of [...this.taraflar]) {
      if (this.taraflar.includes(taraf)) this.tarafGuncelle(taraf, dt);
    }
  }

  /** Dövüşü yarıda keser; kazanan olmaz. */
  kes(): void {
    this.bitti = true;
    this.kapat();
  }

  private tarafOlustur(yaren: Yaren, bizden: boolean, komutlu: boolean, ilkVurus: number): Taraf {
    yaren.serbestBirak();
    yaren.alcakUcus = true;
    yaren.model.dovuste = true;
    return {
      yaren,
      bizden,
      vurus: ilkVurus,
      // Kimse dövüşe gücü hazır başlamaz; komutla yönetilen yoldaş dışında.
      bekleme: yaren.gucler.map((guc, sira) => (komutlu ? 0 : guc.bekleme * (0.4 + sira * 0.25))),
      cekilme: 0,
      yan: bizden ? 1 : -1,
      komutlu,
      hazirlik: 0,
      mesgul: 0,
      atis: null,
      sonHamle: null,
      topluyor: false,
      toplanan: 0,
      sersem: 0,
      seri: null,
      hedef: null,
      hedefSayaci: 0,
    };
  }

  private liderTarafi(): Taraf | null {
    return this.taraflar.find((taraf) => taraf.yaren === this.lider && taraf.bizden) ?? null;
  }

  private kapat(): void {
    for (const { mermi } of this.mermiler) mermi.kaldir();
    this.mermiler.length = 0;
    this.darbeler.length = 0;
    for (const taraf of this.taraflar) {
      taraf.topluyor = false;
      taraf.seri = null;
      taraf.atis = null;
      taraf.yaren.model.toplamayiKes();
      taraf.yaren.model.dovuste = false;
      if (taraf.bizden) taraf.yaren.alcakUcus = false;
    }
  }

  private temas(a: Yaren, b: Yaren): number {
    return a.onUzanim + b.onUzanim + TEMAS_PAYI;
  }

  /** Tarafın saldıracağı yaren: bizimkiler için rakip, rakip için bizimkilerden biri. */
  private hedefSec(taraf: Taraf, dt: number): Yaren | null {
    if (taraf.bizden) return this.rakip.baygin ? null : this.rakip;
    taraf.hedefSayaci -= dt;
    const adaylar = this.ayaktakiler;
    if (taraf.hedef && adaylar.includes(taraf.hedef) && taraf.hedefSayaci > 0) return taraf.hedef;
    // En yakındakine döner.
    let secilen: Yaren | null = null;
    let enYakin = Infinity;
    for (const aday of adaylar) {
      const uzaklik = Math.hypot(aday.x - taraf.yaren.x, aday.z - taraf.yaren.z);
      if (uzaklik < enYakin) {
        enYakin = uzaklik;
        secilen = aday;
      }
    }
    taraf.hedef = secilen;
    taraf.hedefSayaci = HEDEF_DEGISTIRME * (0.7 + this.rastgele() * 0.6);
    return secilen;
  }

  private tarafGuncelle(taraf: Taraf, dt: number): void {
    const yaren = taraf.yaren;
    const rakip = this.hedefSec(taraf, dt);
    if (!rakip) return;
    const hiz = ozellikler(yaren.birey.tur, yaren.birey.seviye).hiz;
    taraf.vurus = Math.max(0, taraf.vurus - dt);
    for (let i = 0; i < taraf.bekleme.length; i++) taraf.bekleme[i] = Math.max(0, taraf.bekleme[i]! - dt);
    // Dövüş sırasında seviye atlayıp yeni güç öğrenen yarenin o gücü de hazırdır.
    while (taraf.bekleme.length < yaren.gucler.length) taraf.bekleme.push(0);

    if (taraf.seri) {
      taraf.seri.sayac -= dt;
      if (taraf.seri.sayac <= 0) {
        this.mermiAt(taraf, rakip, taraf.seri.sira);
        taraf.seri.kalan--;
        taraf.seri.sayac = SERI_ARALIGI;
        if (taraf.seri.kalan <= 0) taraf.seri = null;
      }
    }

    const dx = rakip.x - yaren.x;
    const dz = rakip.z - yaren.z;
    const uzaklik = Math.hypot(dx, dz) || 1e-6;
    const temas = this.temas(yaren, rakip);
    const kosu = dovusHizi(hiz);

    for (const diger of taraf.bizden ? this.taraflar : []) {
      // Yan yana dövüşen yarenler iç içe geçmesin.
      if (diger === taraf || !diger.bizden) continue;
      const ax = yaren.x - diger.yaren.x;
      const az = yaren.z - diger.yaren.z;
      const ara = Math.hypot(ax, az);
      const pay = yaren.yaricap + diger.yaren.yaricap;
      if (ara < pay && ara > 1e-4) yaren.kay((ax / ara) * (pay - ara) * 0.5, (az / ara) * (pay - ara) * 0.5);
    }

    if (taraf.topluyor) {
      // Güç toplarken yerinde durur, gözünü rakipten ayırmaz.
      taraf.hazirlik -= dt;
      yaren.yuzunuDon(rakip.x, rakip.z, true);
      if (taraf.hazirlik <= 0) this.gucuFirlat(taraf, rakip);
      return;
    }
    if (taraf.sersem > 0) {
      // Güçlü darbeden sonra bir an toparlanamaz.
      taraf.sersem -= dt;
      yaren.yuzunuDon(rakip.x, rakip.z);
      return;
    }

    if (taraf.atis) {
      // Gücün hamlesi sürüyor: tam vuruş pozunda ağzından çıkar.
      yaren.yuzunuDon(rakip.x, rakip.z, true);
      taraf.atis.kalan -= dt;
      if (taraf.atis.kalan <= 0) {
        const { sira } = taraf.atis;
        taraf.atis = null;
        this.gucuCikar(taraf, rakip, sira);
      }
      return;
    }
    if (taraf.mesgul > 0) {
      taraf.mesgul -= dt;
      yaren.yuzunuDon(rakip.x, rakip.z, true);
      return;
    }

    // Komutsuz yaren gücünü araya mesafe girince ya da vuruştan sonra geri çekilirken atar.
    if (!taraf.komutlu && (uzaklik > temas + 0.8 || taraf.cekilme > 0)) this.kendiGucunuKullan(taraf);

    if (this.buyukGucHazirliyor(rakip)) {
      // Karşısındaki büyük bir güç topluyor: üstüne gitmez, gözünü ayırmadan geriler.
      const mesafe = temas + 3.2;
      if (uzaklik < mesafe - 0.2) yaren.yonlendir(rakip.x - (dx / uzaklik) * mesafe, rakip.z - (dz / uzaklik) * mesafe, kosu * 0.6);
      yaren.yuzunuDon(rakip.x, rakip.z, true);
    } else if (taraf.cekilme > 0) {
      // Vuruştan sonra yana doğru geri çekilir; dövüş yerinde saymasın.
      taraf.cekilme -= dt;
      const aci = Math.atan2(-dx, -dz) + taraf.yan * 0.9;
      const mesafe = temas + 1.3;
      yaren.yonlendir(rakip.x + Math.sin(aci) * mesafe, rakip.z + Math.cos(aci) * mesafe, kosu * 0.75);
      yaren.yuzunuDon(rakip.x, rakip.z, true);
    } else if (uzaklik > temas) {
      // Rakibin tam üstüne değil, vuruş mesafesine koşar. Yanındaki yarenle
      // üst üste binmesin diye her biri rakibe kendi yanından sokulur.
      const dur = temas - 0.12;
      const yanAci = taraf.bizden ? this.taraflar.indexOf(taraf) * 0.9 - 0.45 * (this.ayaktakiler.length - 1) : 0;
      const aci = Math.atan2(-dx, -dz) + yanAci;
      yaren.yonlendir(rakip.x + Math.sin(aci) * dur, rakip.z + Math.cos(aci) * dur, kosu);
    } else {
      yaren.yuzunuDon(rakip.x, rakip.z, true);
      if (taraf.vurus <= 0) this.vurusaBasla(taraf, rakip, hiz);
    }
  }

  /** Bedenine uyan bir hamleyle vurmaya başlar; darbe hamlenin vuruş anında iner. */
  private vurusaBasla(taraf: Taraf, rakip: Yaren, hiz: number): void {
    const yaren = taraf.yaren;
    const adaylar = yakinHamleler(yaren.gorunum, yaren.tur.yasam === "hava").filter((aday) => aday !== taraf.sonHamle);
    const hamle = adaylar[Math.floor(this.rastgele() * adaylar.length)] ?? "atil";
    const yan = this.rastgele() < 0.5 ? -1 : 1;
    // Gövde rakibin içinden geçmesin: atılma, aradaki boşluk kadardır.
    const erisim = TEMAS_PAYI + 0.2 + Math.min(yaren.yaricap, rakip.yaricap) * 0.6;
    const { darbe, sure } = yaren.model.hamleYap(hamle, yaren.boy, yan, erisim / yaren.olcek);
    taraf.sonHamle = hamle;
    this.darbeler.push({ taraf, hedef: rakip, kalan: darbe, hamle, yan });
    taraf.mesgul = sure * 0.9;
    taraf.vurus = Math.max(sure + 0.05, vurusAraligi(hiz) * (0.9 + this.rastgele() * 0.2));
    taraf.cekilme = 0.25 + this.rastgele() * 0.35;
    taraf.yan = this.rastgele() < 0.5 ? -1 : 1;
    toz(this.sahne, yaren.x, yaren.model.kok.position.y, yaren.z, 5, yaren.olcek);
    ses.konumda(yaren.x, yaren.z, () => ses.savurma(yaren.boy));
  }

  private buyukGucHazirliyor(yaren: Yaren): boolean {
    const taraf = this.taraflar.find((aday) => aday.yaren === yaren);
    if (!taraf || !(taraf.topluyor || taraf.atis)) return false;
    return (yaren.gucler[taraf.atis?.sira ?? taraf.toplanan]?.guc ?? 0) >= BUYUK_GUC_ESIGI;
  }

  /** Hedef vuruştan yana sıçrayarak sıyrılabilir; hamlesi süren ya da sersem olan sıyrılamaz. */
  private siyrilirMi(saldiran: Yaren, hedef: Yaren): boolean {
    const taraf = this.taraflar.find((aday) => aday.yaren === hedef);
    if (!taraf || taraf.sersem > 0 || taraf.topluyor || taraf.atis || taraf.mesgul > 0) return false;
    const hiz = (yaren: Yaren): number => ozellikler(yaren.birey.tur, yaren.birey.seviye).hiz;
    if (this.rastgele() >= siyrilmaOlasiligi(hiz(hedef), hiz(saldiran))) return false;
    const yon = Math.atan2(hedef.x - saldiran.x, hedef.z - saldiran.z) + taraf.yan * 1.2;
    hedef.savrul(Math.sin(yon), Math.cos(yon), 6.5);
    hedef.sicra(2.6);
    toz(this.sahne, hedef.x, hedef.model.kok.position.y, hedef.z, 7, hedef.olcek);
    ses.konumda(hedef.x, hedef.z, () => ses.siyrilma());
    this.anlar.push({ tur: "siyrilma", yaren: hedef, hedef: saldiran });
    return true;
  }

  /** Komutsuz yaren (rakip ya da destek) hazır güçlerinden birini kendi seçer. */
  private kendiGucunuKullan(taraf: Taraf): void {
    const hazirlar = taraf.yaren.gucler.map((_, sira) => sira).filter((sira) => (taraf.bekleme[sira] ?? 0) <= 0);
    if (hazirlar.length === 0) return;
    this.gucKullan(taraf, hazirlar[Math.floor(this.rastgele() * hazirlar.length)]!);
  }

  private gucKullan(taraf: Taraf, sira: number): GucSonucu {
    const yaren = taraf.yaren;
    const guc = yaren.gucler[sira];
    if (!guc) return "bilinmiyor";
    const rakip = taraf.bizden ? this.rakip : taraf.hedef;
    if (!rakip || (taraf.bekleme[sira] ?? 0) > 0 || taraf.topluyor || taraf.atis || taraf.seri || taraf.sersem > 0 || yaren.baygin) {
      return "hazirDegil";
    }
    if (Math.hypot(rakip.x - yaren.x, rakip.z - yaren.z) > guc.menzil + rakip.yaricap) return "uzak";
    // Önce güç toplar: çömelir, çevresinden ışık tanecikleri gövdesine akar.
    taraf.topluyor = true;
    taraf.toplanan = sira;
    // Başladığı yakın vuruşu yarıda bırakıp güce geçer.
    taraf.mesgul = 0;
    this.darbeleriSil(taraf);
    yaren.model.hamleyiKes();
    const buyuk = guc.guc >= BUYUK_GUC_ESIGI;
    const sure = buyuk ? BUYUK_HAZIRLIK : HAZIRLIK_SURESI;
    const element = yaren.tur.element;
    taraf.hazirlik = sure;
    yaren.model.gucTopla(sure, guc.efekt.iz);
    const orta = yaren.govdeOrtasi;
    toplanma(this.sahne, new Vector3(orta.x, orta.y, orta.z), guc.efekt.iz, sure, yaren.yaricap * 2.6 + 0.4);
    isikYak(this.sahne, orta.x, orta.y, orta.z, ELEMENT_ISIGI[element], buyuk ? 1.6 : 0.8, sure * 1.3);
    if (buyuk) {
      const zemin = yaren.model.kok.position.y;
      halka(this.sahne, yaren.x, zemin + 0.12, yaren.z, guc.efekt.renk, yaren.yaricap * 1.6 + 0.8, sure * 0.9);
      this.anlar.push({ tur: "toplama", yaren, hedef: rakip });
      // Dibindeki rakipten geri sıçrayıp araya mesafe koyar; güç yolunu alırken görünür.
      const dx = yaren.x - rakip.x;
      const dz = yaren.z - rakip.z;
      const uzaklik = Math.hypot(dx, dz) || 1e-6;
      if (uzaklik < this.temas(yaren, rakip) + 2) {
        const agirlik = 1 / Math.max(1, Math.sqrt(yaren.yaricap / 0.5));
        yaren.savrul(dx / uzaklik, dz / uzaklik, GERI_SICRAMA * (0.6 + 0.4 * agirlik));
        yaren.sicra(3 * agirlik);
        toz(this.sahne, yaren.x, zemin, yaren.z, 8, yaren.olcek);
      }
    }
    ses.konumda(yaren.x, yaren.z, () => {
      ses.gucToplama(element, sure);
      if (buyuk) ses.kukreme(yaren.boy, "ofke");
    });
    // Gücünü adını haykırarak atar.
    yarenSesi.seslen(yaren, "guc", buyuk ? 0.35 : 0);
    // Komutsuz yarenler güçlerini biraz düzensiz aralıklarla atar ki ezberlenmesin.
    taraf.bekleme[sira] = guc.bekleme * (taraf.komutlu ? 1 : 1.1 + this.rastgele() * 0.5);
    // Art arda iki güç atılmasın diye öbür güçler de kısa bir süre bekler.
    if (!taraf.komutlu) {
      for (let i = 0; i < taraf.bekleme.length; i++) taraf.bekleme[i] = Math.max(taraf.bekleme[i]!, 2.2);
    }
    return "atildi";
  }

  /** Toplama bitti: gücün biçimine uyan duruşla atmaya başlar. */
  private gucuFirlat(taraf: Taraf, rakip: Yaren): void {
    const yaren = taraf.yaren;
    const sira = taraf.toplanan;
    taraf.topluyor = false;
    const guc = yaren.gucler[sira];
    if (!guc || yaren.baygin || rakip.baygin) return;
    yaren.yon = Math.atan2(rakip.x - yaren.x, rakip.z - yaren.z);
    const { darbe, sure } = yaren.model.hamleYap(ATIS_DURUSU[guc.efekt.bicim], yaren.boy, this.rastgele() < 0.5 ? -1 : 1);
    taraf.atis = { sira, kalan: darbe };
    taraf.mesgul = sure - darbe;
  }

  /** Güç ağızdan ya da pençeden çıkar. */
  private gucuCikar(taraf: Taraf, rakip: Yaren, sira: number): void {
    const yaren = taraf.yaren;
    const guc = yaren.gucler[sira];
    if (!guc || yaren.baygin || rakip.baygin) return;
    this.mermiAt(taraf, rakip, sira);
    const adet = guc.adet ?? 1;
    if (adet > 1) taraf.seri = { sira, kalan: adet - 1, sayac: SERI_ARALIGI };
    const zemin = yaren.model.kok.position.y;
    toz(this.sahne, yaren.x, zemin, yaren.z, 9, yaren.olcek);
    if (ATIS_DURUSU[guc.efekt.bicim] === "yereVur") {
      halka(this.sahne, yaren.x, zemin + 0.12, yaren.z, [0.9, 0.82, 0.66], yaren.yaricap * 1.5 + 0.8, 0.4);
      ses.konumda(yaren.x, yaren.z, () => ses.yereDusus(yaren.boy));
    }
    // Fırlatırken tepkiyle geri kayar.
    yaren.savrul(-Math.sin(yaren.yon), -Math.cos(yaren.yon), adet > 1 ? 1.2 : 2.2);
  }

  private darbeleriSil(taraf: Taraf): void {
    for (let i = this.darbeler.length - 1; i >= 0; i--) if (this.darbeler[i]!.taraf === taraf) this.darbeler.splice(i, 1);
  }

  private mermiAt(taraf: Taraf, rakip: Yaren, sira: number): void {
    const yaren = taraf.yaren;
    const guc = yaren.gucler[sira];
    if (!guc || yaren.baygin || rakip.baygin) return;
    const efekt = guc.efekt;
    // İri yarenin ve gelişmiş gücün cismi daha iridir; seri atışlar küçüktür.
    const irilik = Math.pow(kistir((yaren.gorunum.boy * yaren.olcek) / 0.9, 1, 4.5), 0.55);
    const boyut = (0.4 + yaren.gucununCarpani(sira) * 0.6) * irilik * ((guc.adet ?? 1) > 1 ? 0.6 : guc.guc > 20 ? 1.25 : 1);
    const mermi: GucYolu =
      agirGucAt(this.sahne, this.dunya, yaren, rakip, efekt, boyut) ??
      new GucMermisi(this.sahne, this.dunya, yaren, rakip, efekt, boyut);
    this.mermiler.push({ mermi, guc, sira });
    if (guc.guc >= BUYUK_GUC_ESIGI) this.anlar.push({ tur: "atis", yaren, hedef: rakip, yol: mermi });
    const orta = yaren.govdeOrtasi;
    const ileri = yaren.yaricap + 0.3;
    const yon = Math.atan2(rakip.x - yaren.x, rakip.z - yaren.z);
    parlama(this.sahne, orta.x + Math.sin(yon) * ileri, orta.y, orta.z + Math.cos(yon) * ileri, efekt.iz, 0.9 * yaren.olcek);
    ses.konumda(yaren.x, yaren.z, () => ses.gucAtisi(efekt.bicim));
  }

  /** Darbenin görünen ve duyulan yanı: ışık, kıvılcım, şok halkası, toz, geri savrulma. */
  private darbeEfekti(saldiran: Yaren, hedef: Yaren, carpan: number, guc: GucTanimi | null, bayildi: boolean, darbe: Darbe | null): void {
    const orta = hedef.govdeOrtasi;
    const zemin = hedef.model.kok.position.y;
    const dx = hedef.x - saldiran.x;
    const dz = hedef.z - saldiran.z;
    const uzaklik = Math.hypot(dx, dz) || 1;
    const yonX = dx / uzaklik;
    const yonZ = dz / uzaklik;
    const boy = hedef.olcek;
    // İri yaren darbeyle daha az savrulur.
    const agirlik = 1 / Math.max(1, Math.sqrt(hedef.yaricap / 0.4));

    const hedefTarafi = this.taraflar.find((aday) => aday.yaren === hedef);

    if (!guc) {
      // Darbe, iki yarenin arasında, hedefin saldırana bakan yüzünde patlar.
      const x = orta.x - yonX * hedef.yaricap * 0.7;
      const z = orta.z - yonZ * hedef.yaricap * 0.7;
      const hamle = darbe?.hamle ?? "atil";
      const agir = hamle === "ezme" || hamle === "dalis";
      const irilik = kistir(saldiran.yaricap / 0.4, 0.8, 2.6);
      parlama(this.sahne, x, orta.y, z, [1, 0.97, 0.85], 0.55 * Math.max(boy, irilik * 0.8));
      patlama(this.sahne, x, orta.y, z, [1, 0.96, 0.8], 10, 0.8 * Math.sqrt(irilik));
      if (hamle === "pence") {
        penceIzi(this.sahne, x - yonX * 0.1, orta.y, z - yonZ * 0.1, Math.atan2(yonX, yonZ), darbe?.yan ?? 1, 0.7 * irilik);
      } else if (agir) {
        halka(this.sahne, hedef.x, zemin + 0.12, hedef.z, [0.95, 0.88, 0.72], hedef.yaricap + 0.5 * irilik, 0.36);
        toz(this.sahne, hedef.x, zemin, hedef.z, 14, irilik * 0.8);
      } else if (hamle === "kuyruk") {
        kivilcim(this.sahne, x, orta.y, z, [1, 0.94, 0.7], 14, 0.7 * Math.sqrt(irilik));
      }
      const siddet = (agir ? 1.3 : 1) * (bayildi ? 1.8 : 1);
      hedef.model.sarsil(siddet, yonX, yonZ);
      hedef.model.parla();
      // İri saldıran hafif hedefi yerden keser.
      const oran = saldiran.yaricap / hedef.yaricap;
      if (bayildi || agir || oran > 1.6) hedef.sicra(kistir(1.4 + oran * 0.7, 1.6, 3.6) * (bayildi ? 1.25 : 1));
      hedef.savrul(yonX, yonZ, VURUS_SAVURMASI * siddet * agirlik * kistir(oran, 0.8, 1.5));
      ses.konumda(hedef.x, hedef.z, () => ses.vurus(hamle, saldiran.boy));
    } else {
      const efekt: GucEfekti = guc.efekt;
      const etkili = carpan > 1;
      const agir = guc.guc >= AGIR_GUC_ESIGI;
      const siddet =
        (etkili ? 1.35 : carpan < 1 ? 0.7 : 1) * (0.7 + saldiran.gucCarpani * 0.3) * kistir(guc.guc / 15, 0.45, 1.5);
      parlama(this.sahne, orta.x, orta.y, orta.z, [1, 1, 0.95], 0.8 * siddet * boy);
      parlama(this.sahne, orta.x, orta.y, orta.z, efekt.iz, 1.25 * siddet * boy);
      kivilcim(this.sahne, orta.x, orta.y, orta.z, efekt.iz, Math.round(22 * siddet), siddet);
      const element = saldiran.tur.element;
      const buyuk = guc.guc >= BUYUK_GUC_ESIGI;
      elementCarpmasi(this.sahne, element, hedef, this.vurulanYer(hedef), siddet, agir);
      if (agir && carpan >= 1 && !bayildi) elementKalintisi(this.sahne, element, hedef, buyuk ? 2.4 : 1.4);
      if (agir) {
        halka(this.sahne, hedef.x, zemin + 0.12, hedef.z, efekt.renk, (1.5 + hedef.yaricap) * siddet, 0.42);
        if (etkili) halka(this.sahne, hedef.x, zemin + 0.18, hedef.z, [1, 1, 1], (2.3 + hedef.yaricap) * siddet, 0.6);
        toz(this.sahne, hedef.x, zemin, hedef.z, 14, boy * 1.2);
      }
      hedef.model.sarsil(2 * siddet, yonX, yonZ);
      hedef.model.parla(ELEMENT_IZI[element], agir ? 2.6 : 0.8);
      hedef.savrul(yonX, yonZ, GUC_SAVURMASI * siddet * agirlik);
      if (agir) hedef.sicra((buyuk ? 5 : 3.2) * Math.min(1.3, siddet) * agirlik);
      const taraf = hedefTarafi;
      if (taraf && agir && carpan >= 1) {
        // Ağır darbe hedefin topladığı gücü dağıtır ve onu sersemletir.
        taraf.sersem = SERSEMLIK_SURESI * (etkili ? 1.3 : 1);
        hedef.model.sersemlet(taraf.sersem + 0.4);
        hedef.model.hamleyiKes();
        taraf.mesgul = 0;
        taraf.atis = null;
        this.darbeleriSil(taraf);
        if (taraf.topluyor) {
          taraf.topluyor = false;
          hedef.model.toplamayiKes();
        }
      }
      ses.konumda(hedef.x, hedef.z, () => {
        ses.gucCarpmasi(etkili ? "etkili" : carpan < 1 ? "zayif" : "olagan", element, agir);
        if (agir && carpan >= 1 && !bayildi) ses.kukreme(hedef.boy, "aci");
      });
      if (agir && carpan >= 1 && !bayildi) yarenSesi.seslen(hedef, "aci", 0.25);
    }
    if (bayildi) {
      toz(this.sahne, hedef.x, zemin, hedef.z, 18, boy * 1.5);
      ses.bayilma();
      yarenSesi.seslen(hedef, "bitkin", 0.5);
    }
  }

  /** Hedefin ayak bastığı yer ve ölçüleri; element efektleri buraya kurulur. */
  private vurulanYer(hedef: Yaren): Vurulan {
    const { arazi } = this.dunya;
    const { x, z } = hedef;
    const su = arazi.yukseklik(x, z) < SU_SEVIYESI;
    const egim = (dx: number, dz: number): number =>
      su ? 0 : (arazi.yukseklik(x + dx, z + dz) - arazi.yukseklik(x - dx, z - dz)) / 2;
    return {
      x,
      z,
      zemin: Math.max(arazi.yukseklik(x, z), SU_SEVIYESI),
      orta: hedef.govdeOrtasi.y,
      yaricap: hedef.yaricap,
      egimX: egim(1, 0),
      egimZ: egim(0, 1),
    };
  }

  /**
   * @param guc Hasarı veren güç; null ise temel vuruştur.
   * @param darbe Temel vuruşsa hangi hamleyle, hangi yandan vurulduğu.
   */
  private hasarVer(saldiran: Yaren, hedef: Yaren, deger: number, guc: GucTanimi | null, darbe: Darbe | null = null): void {
    if (hedef.baygin || this.bitti) return;
    const saldiranOzellik = ozellikler(saldiran.birey.tur, saldiran.birey.seviye);
    const hedefOzellik = ozellikler(hedef.birey.tur, hedef.birey.seviye);
    // Element üstünlüğü yalnızca güçlerde sayılır; temel vuruş elementsizdir.
    const carpan = guc ? elementCarpani(saldiran.tur.element, hedef.tur.element) : 1;
    const miktar = hasarHesapla({
      guc: deger,
      // Dönüşmüş alfa daha sert vurur, daha az hasar alır.
      saldiri: saldiranOzellik.saldiri * saldiran.alfaCarpani.saldiri,
      savunma: hedefOzellik.savunma * hedef.alfaCarpani.savunma,
      carpan,
      oynaklik: this.rastgele(),
    });
    const bayildi = hasarUygula(hedef.birey, miktar);
    this.darbeEfekti(saldiran, hedef, carpan, guc, bayildi, darbe);
    const bize = hedef !== this.rakip;
    // Rakip, kendisine güçle vuran yarene dönebilir.
    const rakipTarafi = this.taraflar.find((taraf) => !taraf.bizden);
    if (!bize && guc && rakipTarafi && this.rastgele() < 0.45) {
      rakipTarafi.hedef = saldiran;
      rakipTarafi.hedefSayaci = HEDEF_DEGISTIRME;
    }
    this.olaylar.push({
      hedef,
      saldiran,
      miktar,
      carpan,
      gucle: guc !== null,
      agir: guc !== null && guc.guc >= AGIR_GUC_ESIGI,
      buyuk: guc !== null && guc.guc >= BUYUK_GUC_ESIGI,
      bayiltti: bayildi,
      bize,
    });
    if (!bayildi) return;

    hedef.bayil();
    if (!bize) {
      this.bitti = true;
      this.kazandik = true;
      this.kapat();
      return;
    }
    // Bayılan yaren dövüşten düşer; yönetilen oysa sıradaki destek yönetimi devralır.
    const sira = this.taraflar.findIndex((taraf) => taraf.yaren === hedef);
    if (sira >= 0) {
      this.darbeleriSil(this.taraflar[sira]!);
      this.taraflar[sira]!.yaren.model.toplamayiKes();
      hedef.model.dovuste = false;
      this.taraflar.splice(sira, 1);
    }
    const kalanlar = this.taraflar.filter((taraf) => taraf.bizden);
    if (kalanlar.length === 0) {
      this.bitti = true;
      this.kazandik = false;
      this.kapat();
    } else if (hedef === this.lider) {
      const yeni = kalanlar[0]!;
      yeni.komutlu = true;
      this.lider = yeni.yaren;
    }
  }
}
