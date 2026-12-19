import { bitkiModeli } from "../veri/modeller";
import type { ModelOrnegi } from "./modelSahnesi";
import type { BitkiTuru, Yerlesim } from "./yerlesim";

/** Konuma bağlı, 0 ile 1 arasında sabit bir sayı; aynı yer hep aynı sonucu verir. */
function yerSayisi(x: number, z: number, tohum: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233 + tohum * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/** Aynı modelin kopyaları birbirinin tıpkısı görünmesin diye türe göre boy ve ton oynaklığı. */
const OYNAKLIK: Record<BitkiTuru, { boy: number; ton: number }> = {
  cam: { boy: 0.2, ton: 0.2 },
  mese: { boy: 0.2, ton: 0.2 },
  kaya: { boy: 0.45, ton: 0.14 },
  cali: { boy: 0.25, ton: 0.2 },
  cicek: { boy: 0.2, ton: 0 },
  ot: { boy: 0.3, ton: 0.16 },
  mantar: { boy: 0.2, ton: 0 },
  kutuk: { boy: 0.25, ton: 0.12 },
  nilufer: { boy: 0, ton: 0.1 },
};

/** Araziye serpilmiş bitki ve kayaları, sahneye dizilecek model kopyalarına çevirir. */
export function bitkiOrnekleri(yerlesimler: readonly Yerlesim[]): ModelOrnegi[] {
  return yerlesimler.map((yer) => {
    const oynaklik = OYNAKLIK[yer.tur];
    return {
      model: bitkiModeli(yer.tur, yer.cesit),
      x: yer.x,
      y: yer.y,
      z: yer.z,
      donus: yer.donus,
      olcek: yer.olcek,
      dikeyOlcek: 1 + (yerSayisi(yer.x, yer.z, 1) - 0.5) * oynaklik.boy,
      ton: 1 + (yerSayisi(yer.x, yer.z, 2) - 0.5) * oynaklik.ton,
    };
  });
}
