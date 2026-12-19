import { Color3, FresnelParameters, StandardMaterial, type Scene } from "@babylonjs/core";

const onbellek = new WeakMap<Scene, Map<string, StandardMaterial>>();

function malzemeAl(sahne: Scene, ad: string, olustur: (malzeme: StandardMaterial) => void): StandardMaterial {
  let malzemeler = onbellek.get(sahne);
  if (!malzemeler) {
    malzemeler = new Map();
    onbellek.set(sahne, malzemeler);
  }
  let malzeme = malzemeler.get(ad);
  if (!malzeme) {
    malzeme = new StandardMaterial(ad, sahne);
    malzeme.specularColor = Color3.Black();
    olustur(malzeme);
    malzemeler.set(ad, malzeme);
  }
  return malzeme;
}

/** Parlamasız, düz renkli malzeme. Aynı ad ikinci kez istenirse aynı malzeme döner. */
export function duzRenk(sahne: Scene, ad: string, r: number, g: number, b: number): StandardMaterial {
  return malzemeAl(sahne, ad, (malzeme) => {
    malzeme.diffuseColor = new Color3(r, g, b);
  });
}

/**
 * Kendi ışığını veren malzeme: alev, kor, parlayan göz. Gölgede de aynı
 * parlaklıkta görünür. Aynı ad ikinci kez istenirse aynı malzeme döner.
 */
export function isiyanRenk(sahne: Scene, ad: string, r: number, g: number, b: number): StandardMaterial {
  return malzemeAl(sahne, ad, (malzeme) => {
    malzeme.diffuseColor = Color3.Black();
    malzeme.emissiveColor = new Color3(r, g, b);
    malzeme.disableLighting = true;
  });
}

/**
 * Malzemeye kenar ışığı ekler: yüzey bakışa yan durdukça hafifçe aydınlanır.
 * Böylece karakterlerin kenar çizgisi belirginleşir, arka plandan ayrılırlar.
 */
export function kenarIsigi(malzeme: StandardMaterial, siddet = 0.2): StandardMaterial {
  if (malzeme.disableLighting || malzeme.emissiveFresnelParameters) return malzeme;
  const kenar = new FresnelParameters();
  kenar.leftColor = new Color3(siddet, siddet * 0.97, siddet * 0.88);
  kenar.rightColor = Color3.Black();
  kenar.bias = 0.12;
  kenar.power = 2.6;
  malzeme.emissiveColor = Color3.White();
  malzeme.emissiveFresnelParameters = kenar;
  return malzeme;
}
