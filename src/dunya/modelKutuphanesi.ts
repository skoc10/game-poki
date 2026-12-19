import { glbCoz } from "../cekirdek/glb";
import { dokuOrnekleyici, modelKur, type DokuOrnekleyici, type ModelVerisi } from "../cekirdek/modelVerisi";
import {
  KASABA_DOKUSU,
  MODEL_KIMLIKLERI,
  MODELLER,
  renkSeciciOlustur,
  type ModelKimligi,
} from "../veri/modeller";

/** İndirilip sahneye hazır hale getirilmiş çevre modelleri. */
export class ModelKutuphanesi {
  constructor(private readonly veriler: ReadonlyMap<ModelKimligi, ModelVerisi>) {}

  al(kimlik: ModelKimligi): ModelVerisi {
    const veri = this.veriler.get(kimlik);
    if (!veri) throw new Error(`"${kimlik}" modeli yüklenmemiş`);
    return veri;
  }
}

function nedeni(hata: unknown): string {
  return hata instanceof Error ? hata.message : String(hata);
}

async function indir(yol: string): Promise<Response> {
  // Oyun bir alt klasörden yayınlandığında da çalışsın diye yol sayfaya görelidir.
  const adres = `${import.meta.env.BASE_URL}modeller/${yol}`;
  let yanit: Response;
  try {
    yanit = await fetch(adres);
  } catch (hata) {
    throw new Error(`${yol} indirilemedi: ${nedeni(hata)}`, { cause: hata });
  }
  if (!yanit.ok) throw new Error(`${yol} indirilemedi (HTTP ${yanit.status})`);
  return yanit;
}

async function dokuYukle(yol: string): Promise<DokuOrnekleyici> {
  const yanit = await indir(yol);
  try {
    const resim = await createImageBitmap(await yanit.blob(), {
      premultiplyAlpha: "none",
      colorSpaceConversion: "none",
    });
    const tuval = document.createElement("canvas");
    tuval.width = resim.width;
    tuval.height = resim.height;
    const cizim = tuval.getContext("2d", { willReadFrequently: true });
    if (!cizim) throw new Error("tarayıcı resmi okumaya izin vermedi");
    cizim.drawImage(resim, 0, 0);
    resim.close();
    const pikseller = cizim.getImageData(0, 0, tuval.width, tuval.height);
    return dokuOrnekleyici(pikseller.data, pikseller.width, pikseller.height);
  } catch (hata) {
    throw new Error(`${yol} okunamadı: ${nedeni(hata)}`, { cause: hata });
  }
}

async function modelYukle(kimlik: ModelKimligi, doku: DokuOrnekleyici | null): Promise<ModelVerisi> {
  const tanim = MODELLER[kimlik];
  const tampon = await (await indir(tanim.dosya)).arrayBuffer();
  try {
    return modelKur(glbCoz(tampon), tanim.olcek, renkSeciciOlustur(tanim, doku), tanim.yapi === true);
  } catch (hata) {
    throw new Error(`${tanim.dosya} kurulamadı: ${nedeni(hata)}`, { cause: hata });
  }
}

/** Katalogdaki bütün modelleri indirir ve sahneye hazırlar. */
export async function modelleriYukle(): Promise<ModelKutuphanesi> {
  const dokuGerekli = MODEL_KIMLIKLERI.some((kimlik) => MODELLER[kimlik].paket === "kasaba");
  const doku = dokuGerekli ? await dokuYukle(KASABA_DOKUSU) : null;
  const veriler = await Promise.all(
    MODEL_KIMLIKLERI.map(async (kimlik) => [kimlik, await modelYukle(kimlik, doku)] as const),
  );
  return new ModelKutuphanesi(new Map(veriler));
}
