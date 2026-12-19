import { Color3, StandardMaterial, type Scene } from "@babylonjs/core";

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
