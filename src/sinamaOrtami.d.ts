/**
 * Sınamalar, katalogdaki model dosyalarını diskten okuyup denetler. Bunun
 * için Node'un dosya işlevlerinden yalnızca kullanılan ikisinin bildirimi;
 * proje Node'un tip paketine bağımlı olmasın diye burada elle yazıldı.
 */
declare module "node:fs" {
  export function readFileSync(yol: string | URL): Uint8Array;
  export function readdirSync(yol: string | URL): string[];
}
