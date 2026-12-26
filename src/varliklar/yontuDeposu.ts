import { Geometry, Mesh, VertexBuffer, VertexData, type Scene } from "@babylonjs/core";
import type { YarenGorunumu } from "../veri/yarenTuru";
import type { Yontu } from "./yontu";
import { yontuHazirla, type YontuCevabi, type YontuIstegi } from "./yontuIscisi";
import { DOKU_VERISI, OZELLIK_VERISI } from "./yarenYuzeyi";

/** Bir görünümün yontulmuş, ekran kartına yüklenmiş gövdesi; o türün bütün yarenleri paylaşır. */
export interface HazirGovde {
  geometri: Geometry;
  kurk: Geometry | null;
  eklemler: Yontu["eklemler"];
  enAz: Yontu["enAz"];
  enCok: Yontu["enCok"];
}

/** Gövdenin iki hâli: uzaktan görünen ve ilk anda giyilen sade gövde ile yakından görünen ayrıntılı gövde. */
export type GovdeHali = "sade" | "yakin";
const AYRINTI: Record<GovdeHali, number> = { sade: 33, yakin: 78 };
/** Aynı anda en çok bu kadar gövde yontulur. */
const AZAMI_ISCI = 6;

interface Is {
  istek: YontuIstegi;
  tur: string;
  coz: (cevap: YontuCevabi) => void;
}
const isler = new Map<string, Promise<YontuCevabi>>();
/** Sırasını bekleyen ve yontulmakta olan işler. */
const bekleyen = new Map<string, Is>();
const suren = new Map<string, Is>();
/** Ekranda görünmek üzere olan gövdeler; sıranın önüne geçer, açılış ekranı bunları bekler. */
const aceleler = new Set<string>();
const bostakiler: Worker[] = [];
let isciler: Worker[] | null = null;
let isciYok = false;

function iscileriKur(): void {
  if (isciler || isciYok) return;
  isciler = [];
  try {
    const adet = Math.max(1, Math.min(AZAMI_ISCI, (navigator.hardwareConcurrency || 4) - 2));
    for (let i = 0; i < adet; i++) {
      const isci = new Worker(new URL("./yontuIscisi.ts", import.meta.url), { type: "module" });
      isci.onmessage = (olay: MessageEvent<YontuCevabi>) => {
        bostakiler.push(isci);
        bitir(olay.data);
        dagit();
      };
      isci.onerror = () => iscilerdenVazgec();
      isciler.push(isci);
      bostakiler.push(isci);
    }
  } catch {
    iscilerdenVazgec();
  }
}

/** İş parçacığı açılamayan tarayıcıda işler oyunun kendi akışında, birer birer yapılır. */
function iscilerdenVazgec(): void {
  if (isciYok) return;
  isciYok = true;
  for (const isci of isciler ?? []) isci.terminate();
  bostakiler.length = 0;
  for (const [anahtar, is] of suren) bekleyen.set(anahtar, is);
  suren.clear();
  dagit();
}

function bitir(cevap: YontuCevabi): void {
  suren.get(cevap.anahtar)?.coz(cevap);
  suren.delete(cevap.anahtar);
}

/**
 * Sıradaki iş: önce çabuk biten sade gövdeler (acele olanlar başta), sonra acele ayrıntılılar, en son ötekiler.
 * Son boş işçi yalnızca sade ve acele işleri alır; yeni çağrılan yaren uzun bir işin bitmesini beklemez.
 */
function siradaki(): Is | null {
  let ilk: string | null = null;
  let enIyi = Infinity;
  for (const [anahtar, { tur, istek }] of bekleyen) {
    const derece = (istek.yakin ? 2 : 0) + (aceleler.has(tur) ? 0 : 1);
    if (derece >= enIyi || (derece === 3 && bostakiler.length === 1 && (isciler?.length ?? 0) > 1)) continue;
    enIyi = derece;
    ilk = anahtar;
  }
  if (ilk === null) return null;
  const is = bekleyen.get(ilk)!;
  bekleyen.delete(ilk);
  suren.set(ilk, is);
  return is;
}

/** Boştaki işçilere iş verir. */
function dagit(): void {
  if (isciYok) {
    if (suren.size > 0) return;
    const is = siradaki();
    // Her gövdeden sonra tarayıcıya soluk aldırılır; ekran donmaz.
    if (is) setTimeout(() => (bitir(yontuHazirla(is.istek)), dagit()), 0);
    return;
  }
  while (bostakiler.length > 0) {
    const is = siradaki();
    if (!is) return;
    bostakiler.pop()!.postMessage(is.istek);
  }
}

/** Görünümü yontma sırasına koyar; aynı anahtar ikinci kez istenirse süren ya da biten işi döndürür. */
function yontmayaBasla(tur: string, hal: GovdeHali, gorunum: YarenGorunumu): Promise<YontuCevabi> {
  const anahtar = `${tur}-${hal}`;
  let is = isler.get(anahtar);
  if (!is) {
    is = new Promise((coz) => bekleyen.set(anahtar, { tur, istek: { anahtar, gorunum, ayrinti: AYRINTI[hal], yakin: hal === "yakin" }, coz }));
    isler.set(anahtar, is);
    // Aynı anda gelen istekler önce sıraya girsin ki acele olanlar öne geçebilsin.
    queueMicrotask(() => (iscileriKur(), dagit()));
  }
  return is;
}

/** Görünmek üzere olan gövdeyi sıranın önüne alır. */
export function oneAl(tur: string): void {
  aceleler.add(tur);
}

function geometriKur(sahne: Scene, ad: string, y: Omit<Yontu, "enAz" | "enCok" | "eklemler">): Geometry {
  const veri = new VertexData();
  veri.positions = y.konumlar;
  veri.normals = y.normaller;
  veri.colors = y.renkler;
  veri.indices = y.ucgenler;
  veri.matricesIndices = y.kemikler;
  veri.matricesWeights = y.agirliklar;
  const geometri = new Geometry(ad, sahne, veri);
  const motor = sahne.getEngine();
  geometri.setVerticesBuffer(new VertexBuffer(motor, y.dokular, DOKU_VERISI, false, false, 4));
  geometri.setVerticesBuffer(new VertexBuffer(motor, y.ozellikler, OZELLIK_VERISI, false, false, 4));
  // Son yaren sahneden kalksa da geometri silinmesin diye görünmez bir ağa bağlı tutulur.
  const tutan = new Mesh(`${ad}-sablon`, sahne);
  geometri.applyToMesh(tutan);
  tutan.setEnabled(false);
  return geometri;
}

const govdeler = new WeakMap<Scene, Map<string, HazirGovde>>();

/** Hazırsa gövdeyi hemen döndürür. */
export function hazirGovde(sahne: Scene, tur: string, hal: GovdeHali): HazirGovde | null {
  return govdeler.get(sahne)?.get(`${tur}-${hal}`) ?? null;
}

/** Gövdeyi hazırlar: gerekirse yontar, ekran kartına yükler. */
export async function govdeHazirla(sahne: Scene, tur: string, hal: GovdeHali, gorunum: YarenGorunumu): Promise<HazirGovde> {
  const anahtar = `${tur}-${hal}`;
  const cevap = await yontmayaBasla(tur, hal, gorunum);
  let sahneninkiler = govdeler.get(sahne);
  if (!sahneninkiler) govdeler.set(sahne, (sahneninkiler = new Map()));
  let govde = sahneninkiler.get(anahtar);
  if (!govde) {
    govde = {
      geometri: geometriKur(sahne, `yaren-${anahtar}`, cevap.yontu),
      kurk: cevap.kurk ? geometriKur(sahne, `yaren-${anahtar}-kurk`, cevap.kurk) : null,
      eklemler: cevap.yontu.eklemler,
      enAz: cevap.yontu.enAz,
      enCok: cevap.yontu.enCok,
    };
    sahneninkiler.set(anahtar, govde);
  }
  return govde;
}

/** Bütün sade gövdeler ve görünmek üzere olanların ayrıntılıları yontulunca çözülür; açılış ekranı bunu bekler. */
export async function yontularHazir(): Promise<void> {
  await Promise.all([...isler].filter(([anahtar]) => anahtar.endsWith("-sade") || aceleler.has(anahtar.replace(/-yakin$/, ""))).map(([, is]) => is));
}
