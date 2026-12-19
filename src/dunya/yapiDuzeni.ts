import { YAPI_BIRIMI, type ModelKimligi } from "../veri/modeller";
import {
  ARENALAR,
  ARENA_DILIMI,
  ARENA_KOSE_YARICAPI,
  ARENA_YARICAPI,
  OBALAR,
  type ArenaTanimi,
  type EvTanimi,
  type ObaTanimi,
} from "../veri/yerler";
import type { Arazi } from "./arazi";
import type { DaireEngel, KutuEngel } from "./carpisma";
import type { ModelOrnegi } from "./modelSahnesi";

/**
 * Obaların ve arenaların dizilişi: evler duvar ve çatı parçalarından, arena
 * çitleri halka halinde dizilen çit parçalarından kurulur. Görüntüden
 * bağımsızdır; sahneye dizilecek kopyaları ve engelleri buradan hem oyun hem
 * sınamalar alır.
 *
 * Yapı parçaları bir birimlik karenin ortasına konur ve o karenin −X
 * kenarında durur; `kenarDonusu` parçayı karenin istenen kenarına çevirir.
 */

const B = YAPI_BIRIMI;
/** Yapılar eğimde açık vermesin diye zemine bu kadar gömülür (metre). */
const GOMME = 0.06;
/** Çatının yüksekliğine uygulanan çarpan; 1 dosyadaki dikliktir. */
const CATI_DIKLIGI = 0.8;
/** Arena direklerinin yüksekliğine uygulanan çarpan. */
const DIREK_BOYU = 1.25;

const YON_VEKTORLERI = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
] as const;

/** Parçanın duvarı (nx, nz) yönüne baksın diye gereken dönüş. */
function kenarDonusu(nx: number, nz: number): number {
  return Math.atan2(nz, -nx);
}

/** Evin kapladığı, eksenlere paralel dikdörtgen. */
export function evKutusu(ev: EvTanimi): KutuEngel {
  const onBoyunca = (ev.en * B) / 2;
  return ev.yon % 2 === 0
    ? { x: ev.x, z: ev.z, yariEn: onBoyunca, yariBoy: B }
    : { x: ev.x, z: ev.z, yariEn: B, yariBoy: onBoyunca };
}

/** Evin kapısının önündeki, eşiğin `uzaklik` metre ilerisindeki nokta. */
export function kapiOnu(ev: EvTanimi, uzaklik: number, yana = 0): { x: number; z: number } {
  const [ox, oz] = YON_VEKTORLERI[ev.yon];
  // Kapı iki birimlik evde soldaki, üç birimlik evde ortadaki karededir.
  const kapiKaymasi = ev.en === 3 ? 0 : -0.5 * B;
  const yan = kapiKaymasi + yana;
  return {
    x: ev.x + ox * (B + uzaklik) + oz * yan,
    z: ev.z + oz * (B + uzaklik) - ox * yan,
  };
}

/** Bir evin duvar, çatı ve baca parçaları. */
export function evOrnekleri(ev: EvTanimi, zemin: number): ModelOrnegi[] {
  const [ox, oz] = YON_VEKTORLERI[ev.yon];
  // Ön cephe boyunca uzanan eksen.
  const yx = oz;
  const yz = -ox;
  const y = zemin - GOMME;
  const ornekler: ModelOrnegi[] = [];

  const duz: ModelKimligi = ev.ahsap ? "ahsapDuvar" : "duvar";
  const pencere: ModelKimligi = ev.ahsap ? "ahsapPencere" : "duvarPencere";
  const kapi: ModelKimligi = ev.ahsap ? "ahsapKapi" : "duvarKapi";

  /** (sira, derinlik) karesinin (nx, nz) yönüne bakan kenarına duvar koyar. */
  const duvar = (sira: number, derinlik: number, nx: number, nz: number, model: ModelKimligi): void => {
    const yan = (sira - (ev.en - 1) / 2) * B;
    const ileri = (derinlik - 0.5) * B;
    ornekler.push({
      model,
      x: ev.x + yx * yan + ox * ileri,
      y,
      z: ev.z + yz * yan + oz * ileri,
      donus: kenarDonusu(nx, nz),
      olcek: 1,
    });
  };

  const kapiSirasi = ev.en === 3 ? 1 : 0;
  for (let sira = 0; sira < ev.en; sira++) {
    duvar(sira, 1, ox, oz, sira === kapiSirasi ? kapi : pencere);
    duvar(sira, 0, -ox, -oz, sira === ev.en - 1 ? pencere : duz);
  }
  for (let derinlik = 0; derinlik < 2; derinlik++) {
    duvar(0, derinlik, -yx, -yz, derinlik === 1 ? pencere : duz);
    duvar(ev.en - 1, derinlik, yx, yz, derinlik === 0 ? pencere : duz);
  }

  // Beşik çatı: mahyası ön cephe boyunca uzanır. İki birimlik evi tek çatı
  // örter; üç birimlik evde iki çatı iç içe geçerek uzar.
  const catiY = y + B - 0.02;
  const catiDonusu = ev.yon % 2 === 0 ? 0 : Math.PI / 2;
  for (const kayma of ev.en === 3 ? [-0.5, 0.5] : [0]) {
    ornekler.push({
      model: "catiBesik",
      x: ev.x + yx * kayma * B,
      y: catiY,
      z: ev.z + yz * kayma * B,
      donus: catiDonusu,
      olcek: 2,
      dikeyOlcek: CATI_DIKLIGI,
    });
  }

  // Baca arka yamaçta, evin bir ucuna yakın durur. Parçanın gövdesi kendi
  // karesinin −X kenarına yakın olduğundan kare o kadar doğuya kaydırılır.
  const bacaYan = (ev.en / 2 - 0.55) * B;
  const bacaIleri = -0.5 * B;
  ornekler.push({
    model: "baca",
    x: ev.x + yx * bacaYan + ox * bacaIleri + 0.32 * B,
    y: catiY - 0.25,
    z: ev.z + yz * bacaYan + oz * bacaIleri,
    donus: 0,
    olcek: 1,
    dikeyOlcek: 0.8,
  });
  return ornekler;
}

/** Arenanın ortasından, kapı yönüne göre `aci` kadar dönmüş yönde `uzaklik` metre ötedeki nokta. */
export function arenaNoktasi(arena: ArenaTanimi, aci: number, uzaklik: number): { x: number; z: number } {
  const yon = arena.kapiYonu + aci;
  return { x: arena.x + Math.sin(yon) * uzaklik, z: arena.z + Math.cos(yon) * uzaklik };
}

/** Bekçinin durduğu yer: kapının karşısında, meydanın gerisinde; kapıya bakar. */
export function bekciYeri(arena: ArenaTanimi): { x: number; z: number; yon: number } {
  return { ...arenaNoktasi(arena, Math.PI, ARENA_YARICAPI - 4.6), yon: arena.kapiYonu };
}

/** Arena yarenlerinin beklediği yerler: bekçinin arkasında, çit boyunca yan yana. */
export function kadroYeri(arena: ArenaTanimi, sira: number): { x: number; z: number; yon: number } {
  const kayma = (sira - (arena.kadro.length - 1) / 2) * 0.5;
  return { ...arenaNoktasi(arena, Math.PI + kayma, ARENA_YARICAPI - 2.1), yon: arena.kapiYonu };
}

const DILIM_ACISI = (Math.PI * 2) / ARENA_DILIMI;
/** Flamalı direklerin durduğu köşeler; 1 ve son köşe kapının iki yanıdır. */
const DIREK_KOSELERI = [1, 5, 10, 15, ARENA_DILIMI - 1];

/** Çit parçalarının sıra numaraları; kapının iki parçası boş bırakılır. */
function citSiralari(): number[] {
  const siralar: number[] = [];
  for (let sira = 1; sira < ARENA_DILIMI - 1; sira++) siralar.push(sira);
  return siralar;
}

/** Bir arenanın çit, direk ve flamaları. */
export function arenaOrnekleri(arena: ArenaTanimi, zemin: number): ModelOrnegi[] {
  const y = zemin - GOMME;
  const ornekler: ModelOrnegi[] = [];

  for (const sira of citSiralari()) {
    const aci = (sira + 0.5) * DILIM_ACISI;
    const yon = arena.kapiYonu + aci;
    // Çit, karesinin kenarında durduğu için kare yarım birime yakın içeride kalır.
    const yer = arenaNoktasi(arena, aci, ARENA_YARICAPI - 0.46 * B);
    ornekler.push({ model: "citParca", x: yer.x, y, z: yer.z, donus: kenarDonusu(Math.sin(yon), Math.cos(yon)), olcek: 1 });
  }

  for (const kose of DIREK_KOSELERI) {
    const aci = kose * DILIM_ACISI;
    const yon = arena.kapiYonu + aci;
    const direk = arenaNoktasi(arena, aci, ARENA_KOSE_YARICAPI);
    ornekler.push({ model: "tasDirek", x: direk.x, y, z: direk.z, donus: yon, olcek: 1, dikeyOlcek: DIREK_BOYU });
    // Flama direğin dış yüzünde asılı durur; kapıdakiler kırmızı, ötekiler yeşildir.
    const flama = arenaNoktasi(arena, aci, ARENA_KOSE_YARICAPI + 0.3 - 0.405 * B);
    const kapida = kose === 1 || kose === ARENA_DILIMI - 1;
    ornekler.push({
      model: kapida ? "flamaKirmizi" : "flamaYesil",
      x: flama.x,
      y: y + 0.72,
      z: flama.z,
      donus: kenarDonusu(Math.sin(yon), Math.cos(yon)),
      olcek: 1,
    });
  }
  return ornekler;
}

/** Bir arenanın çit ve direklerinin engelleri. */
export function arenaEngelleri(arena: ArenaTanimi): DaireEngel[] {
  const daireler: DaireEngel[] = [];
  for (const sira of citSiralari()) {
    const aci = (sira + 0.5) * DILIM_ACISI;
    const yon = arena.kapiYonu + aci;
    const orta = arenaNoktasi(arena, aci, ARENA_YARICAPI - 0.04 * B);
    // Çit boyunca üç daire; aralarından geçilmez.
    for (const kayma of [-0.94, 0, 0.94]) {
      daireler.push({ x: orta.x + Math.cos(yon) * kayma, z: orta.z - Math.sin(yon) * kayma, r: 0.48 });
    }
  }
  for (const kose of DIREK_KOSELERI) {
    daireler.push({ ...arenaNoktasi(arena, kose * DILIM_ACISI, ARENA_KOSE_YARICAPI), r: 0.4 });
  }
  return daireler;
}

interface ObaSusu {
  model: ModelKimligi;
  x: number;
  z: number;
  donus: number;
  yukseklik?: number;
  /** Engel yarıçapı; verilmezse içinden geçilir. */
  r?: number;
}

/** Bir obanın evler dışındaki süsleri: köy ateşi, oturma kütükleri, fenerler, odun yığını. */
export function obaSusleri(oba: ObaTanimi): ObaSusu[] {
  const { ocak } = oba;
  const susler: ObaSusu[] = [
    { model: "ocakTaslari", x: ocak.x, z: ocak.z, donus: 0, yukseklik: -0.03, r: 0.62 },
    { model: "ocakOdunlari", x: ocak.x, z: ocak.z, donus: 0.6, yukseklik: 0.03 },
    { model: "tomruk", x: ocak.x + 1.9, z: ocak.z - 0.9, donus: 1.1, yukseklik: -0.04, r: 0.34 },
    { model: "tomruk", x: ocak.x - 0.4, z: ocak.z - 2.1, donus: -0.2, yukseklik: -0.04, r: 0.34 },
  ];
  oba.evler.forEach((ev, sira) => {
    const fener = kapiOnu(ev, 0.5, 1.5);
    susler.push({ model: "fener", x: fener.x, z: fener.z, donus: 0, r: 0.22 });
    if (sira === 0) {
      const yigin = kapiOnu(ev, 0.7, -2.1);
      susler.push({ model: "odunYigini", x: yigin.x, z: yigin.z, donus: (ev.yon * Math.PI) / 2, yukseklik: -0.05, r: 0.6 });
    }
  });
  return susler;
}

/** Bütün obaların ve arenaların sahneye dizilecek kopyaları. */
export function yapiOrnekleri(arazi: Arazi): ModelOrnegi[] {
  const ornekler: ModelOrnegi[] = [];
  for (const oba of OBALAR) {
    const zemin = arazi.yukseklik(oba.x, oba.z);
    for (const ev of oba.evler) ornekler.push(...evOrnekleri(ev, zemin));
    for (const sus of obaSusleri(oba)) {
      ornekler.push({
        model: sus.model,
        x: sus.x,
        y: arazi.yukseklik(sus.x, sus.z) + (sus.yukseklik ?? 0),
        z: sus.z,
        donus: sus.donus,
        olcek: 1,
      });
    }
  }
  for (const arena of ARENALAR) ornekler.push(...arenaOrnekleri(arena, arazi.yukseklik(arena.x, arena.z)));
  return ornekler;
}

/** Bütün obaların ve arenaların engelleri. */
export function yapiEngelleri(): { daireler: DaireEngel[]; kutular: KutuEngel[] } {
  const daireler: DaireEngel[] = [];
  const kutular: KutuEngel[] = [];
  for (const oba of OBALAR) {
    for (const ev of oba.evler) kutular.push(evKutusu(ev));
    for (const sus of obaSusleri(oba)) {
      if (sus.r) daireler.push({ x: sus.x, z: sus.z, r: sus.r });
    }
  }
  for (const arena of ARENALAR) daireler.push(...arenaEngelleri(arena));
  return { daireler, kutular };
}

/** Nokta bir obanın ya da arenanın içinde (ya da `pay` kadar yakınında) mı? Buralara ağaç, kaya serpilmez. */
export function yapiAlanindaMi(x: number, z: number, pay = 0): boolean {
  return (
    OBALAR.some((oba) => Math.hypot(x - oba.x, z - oba.z) < oba.r + pay) ||
    ARENALAR.some((arena) => Math.hypot(x - arena.x, z - arena.z) < ARENA_KOSE_YARICAPI + 2 + pay)
  );
}

/** Nokta bir obanın içinde mi? Obada yarenler daha çabuk dinlenir. */
export function obadaMi(x: number, z: number): boolean {
  return OBALAR.some((oba) => Math.hypot(x - oba.x, z - oba.z) < oba.r);
}
