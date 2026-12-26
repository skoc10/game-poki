# Yaren Yolu (çalışma adı)

3D, üçüncü şahıs bakışlı, özgün bir yaratık toplama ve eğitme macerası. Bilgisayar tarayıcısında çalışır.

**Tarayıcıda oyna:** https://skoc10.github.io/game-poki/

Tasarımın tamamı ve yol haritası: [docs/oyun-plani.md](docs/oyun-plani.md)

## Durum

**A2–A5'in ilk sürümü ve Dış Yaban genişlemesi tamamlandı: ada, deniz, devler, deniz ve gök yarenleri, üç güç, güç geliştirme, aynı anda üç yaren.**

- Oyun Usta Ocağı'nda başlıyor: üç başlangıç yareni (Korpul, Çarkıl, Tomur) minderlerinde bekliyor. Yanlarına gidip `E` ile tanışıyor, birini yoldaş seçiyorsun.
- Çayırova'da dört yabanıl tür dolaşıyor: Pıtrak ve Yelpir sürü halinde, Tıkır ve Çıngı tek başına. Uysallar bakar, ürkekler koşana yaklaşmaz, yırtıcılar yanından geçene saldırır.
- Bir yarene bakıp `F` ile yoldaşını dövüşe salıyorsun; `1` imza gücünü attırır (Su Çarkı, Kor Yuvarlağı, Filiz Oku). Zayıflayan yarene `Q` ile Yuva Kristali atıp koleksiyonuna katıyorsun. Başta tek kristalin var; tutmazsa kristal geri döner.
- Her yarenin seviyesi ayrıdır; dövüşen yaren deneyim kazanır, seviye atladıkça güçlenir. Bayılan yaren bir süre dinlenir; `Tab` sıradaki yareni çağırır.
- Her türün üç evrim kademesi var: yaren 8. ve 16. seviyede evrilir (Çarkıl → Çağıl → Girdabıl gibi); adı değişir, boyu büyür, özellikleri ve imza gücü artar.
- Dövüşler ağırlık kazandı: imza gücünden önce güç toplama, darbede geri savrulma ve sersemleme, kıvılcım, şok halkası ve toz, kamera sarsıntısı, güçlü darbelerde ve bayıltan vuruşta ağır çekim.
- Sesler tarayıcıda o anda üretilir (dosya yok): vuruş, güç, kristal, seviye, evrim, zafer.
- Haritada üç oba (evler, köy ateşi, armağan veren ev sahipleri) ve iki arena var. Arenaya yeterince yarenin varsa girersin; bekçinin yarenlerini sırayla yenince Yuva Kristali ve şifa meyvesi kazanırsın.
- Çayırova artık kapalı değil: çevresindeki alçak sırt her yönden aşılır. Dışarısı **Dış Yaban**: yaklaşık 570 metre çapında bir ada, kuzeyinde karlı bir yayla, güneydoğusunda bir koy, dört yanında deniz.
- Dış Yaban'da insandan iri **devler** yaşar (Dağbaş, Ulukök, Karlan; sürü halinde Gürbuz). Canları ve darbeleri çok daha yüksektir; canları %30'un altına inmeden kristali kırarlar.
- Denizde **deniz yarenleri** yüzer (Yunsu sürüleri, Kıtır, Buzgan ve dev Derinbey). Yakalanınca karada da yürür ve dövüşürler.
- Gökte **uçan yarenler** süzülür: Çırpı sürüleri, ateş kanatlı Korkanat ve denizin üstünde dev Bulutay. Dövüşürken alçalırlar.
- Her yarenin **üç gücü** var (`1` `2` `3`): imza gücü, 6. seviyede öğrenilen seri atış, 12. seviyede öğrenilen ağır güç. Güçler koleksiyon ekranından **Güç Özü** ile beş kademeye kadar geliştirilir; her kademe hasarı %15 artırır. Güç Özü yabanıl yarenleri yenince (devlerden üç kat), yaren yakalayınca ve arenalardan kazanılır.
- **Aynı anda üç yaren** dışarıda olabilir: `G` sıradaki yareni desteğe çağırır, `B` destekleri geri alır. Destekler yoldaşla birlikte dövüşür ve güçlerini kendileri kullanır; komut yoldaştadır. Yoldaş bayılırsa komut sıradaki desteğe geçer. Arenalarda dövüş bire birdir.
- **Seviyeler çeşitli:** aynı sürüde yavrular (alanının 2–4 seviye altı) ve yaşlılar (3–7 seviye üstü) da doğar; yabanıl yaren senin yareninden zayıf da olabilir, güçlü de.
- **Tabletle tarama (`T`):** ekranın ortasındaki imleci bir yarenin üstüne getirince tablet onun seviyesini, yoldaşınla seviye farkını, elementini, güç puanını, can/saldırı/savunma/hız değerlerini ve güçlerini gösterir.
- **Yeni iri türler:** gökte Ebrukanat (dev pervane) ve Ayazkuş (buz kanatlı yırtıcı); açık denizde Adabağa (sırtında ada taşıyan dev kaplumbağa) ve Suyılan.
- **Alfa yarenler:** Bıdık (kara), Kabarcık (deniz) ve Kıvılca (gök) avuç içi kadardır; alınlarında küçük bir yıldız parlar. Dövüşe girince bambaşka, dev bir biçime dönüşürler (Dağkoç, Kabaran, Gökgürler), dövüş bitince küçülürler. Yakalanıp koleksiyona katılabilirler; seninkiler de dövüşte dönüşür.
- **Ayrıntılı dövüş:** her yaren bedenine uyan hamlelerle vurur (pençe, ısırık, kuyruk, tekme, ezme, dalış) ve kimi zaman sıyrılır. Ağır güçlerin her birinin kendi sahnesi vardır: alev soluğu, buz dikitleri, sarmaşık baskını, yıldırım, dev dalga, yer yarığı. Büyük güç toplanırken, yola çıkarken ve çarparken kamera kendi açısını seçer, zaman ağırlaşır; `V` bu sahneleri kısaltır.
- **Binme (`R`):** dev yarenlerin, iri uçanların ve Dalgeyik ile Kılıçay'ın sırtına binilir. Karada koşulur, denizde yüzülür, gökte `Boşluk` ile yükselip `X` ile alçalınır. İnmek için yere yakın ve basılacak bir yer olmalıdır.
- **Tabletin danışmanı:** bir yabanıl yarene yaklaşınca onun elementini ve güçlerini söyler, yareninle karşılaştırır, artıları ve eksileri, yüzde olarak kazanma şansını ve ne yapman gerektiğini sesli anlatır. Tahmin, kurallara dayalı bir hesaptır ve gerçek dövüş benzetimleriyle sınanır; bir yapay zekâ hizmetine bağlanmaz. Ses, aygıtta yüklü Türkçe konuşma sesidir; yoksa danışman yalnızca yazıyla anlatır.
- **Dört uzak ada:** Köz Adası (yanardağ), Kırağı Adası (kar), Koru Adası (orman) ve Boran Kayalıkları. Uçarak ya da yüzerek gidilir.
- **Yedi yeni yaren:** Lavhan, Közanka, Kırmamut, Gökbal (devler), Dalgeyik ve Kılıçay (binilen sürüler), Pırtık (alfa; Ayazejder'e dönüşür). İlk Dalgeyik sürüsü Çayırova'dadır.

Sıradaki aşama A6: savaş derinliği (dört güç, enerji, kaçınma).

Çevre, Kenney'nin CC0 lisanslı hazır modelleriyle kuruludur: çam ve meşe çeşitleri, kayalar, çalılar, çiçek öbekleri, otlar, mantarlar, kütükler ve nilüferler araziye serpilir; Usta Ocağı'nın avlusunda çeşme, fenerler ve bostan, göl sırtında bir kamp, kuzeybatı yolunun sonunda eski taşlar, doğu yolunun sonunda gezgin tezgâhları durur.

## Çalıştırma

```bash
npm install
```

```bash
npm run dev
```

Ardından tarayıcıda `http://localhost:5173` adresini aç.

## Komutlar

| Komut | İş |
|---|---|
| `npm run dev` | Geliştirme sunucusu; dosya değişince sayfa yenilenir |
| `npm test` | Otomatik testler |
| `npm run typecheck` | Tür denetimi |
| `npm run build` | Yayın derlemesi (`dist/` klasörüne) |

`main` dalına giden her değişiklik [.github/workflows/yayin.yml](.github/workflows/yayin.yml) ile sınanır, derlenir ve GitHub Pages'te yayınlanır.

## Kontroller

| Tuş | İş |
|---|---|
| `W` `A` `S` `D` ya da ok tuşları | Yürü |
| `Shift` | Koş |
| `E` | Yakındaki yarenle tanış, ev sahibi ya da arena bekçisiyle konuş |
| `Enter` / `Esc` | Pencerelerde: onayla / kapat |
| `F` | Yoldaşını hedefteki yarenle dövüşe sal; dövüşte geri çağır |
| `1` `2` `3` | Dövüşte yoldaşın güçlerini kullan |
| `G` | Sıradaki yareni desteğe çağır (en çok üç yaren dışarıda) |
| `B` | Destekleri kristallerine geri al |
| `Q` | Hedefteki yarene Yuva Kristali at |
| `Tab` | Sıradaki yareni çağır |
| `H` | Yoldaşa şifa meyvesi ver |
| `T` | Tableti aç/kapat; imlecin altındaki yareni tara |
| `R` | Yoldaşına bin, ondan in |
| `Boşluk` / `X` | Uçarken yüksel / alçal |
| `Y` / `M` | Danışmanı yeniden dinle / sesini aç, kapat |
| `V` | Dövüş sahneleri: tam ya da kısa |
| `C` | Koleksiyon; yoldaş seç, desteğe çağır, güçleri Güç Özü ile geliştir |
| Fare | Kamerayı çevir (ekrana tıklayınca fare oyuna kilitlenir) |
| Tekerlek | Yaklaş, uzaklaş |
| `Esc` | Fareyi serbest bırak |
| `F3` | Hata ayıklama paneli (kare hızı, konum, yoldaş) |

## Klasörler

```
src/
  cekirdek/    oyun döngüsü, macera akışı (hedef, dövüş, yakalama, arena), girdi, kamera, dövüş sahneleri, binicilik, danışman, matematik
  dunya/       arazi, çarpışma, hareket kuralları, bitki ve süs yerleşimi, ev ve arena düzeni, model yükleme, Usta Ocağı
  varliklar/   eğitmen, yaren ve yaren modeli üreticisi, yabanıl yaren sürüleri, obaların ve arenaların kişileri
  savas/       dövüş, güç mermileri ve büyük güçler, Yuva Kristali atışı, parçacık ve element efektleri
  veri/        elementler, yaren türleri (görünümleri dahil), yaşam alanları, obalar ve arenalar, çevre modeli kataloğu
  kurallar/    görüntüden bağımsız oyun kuralları: element çarkı, seviye ve deneyim, hasar, yakalama, koleksiyon, sürü, arena
  arayuz/      açılış ekranı, görev satırı, yoldaş ve hedef panelleri, koleksiyon ve konuşma pencereleri
public/
  modeller/    oyunun kullandığı hazır çevre modelleri (GLB) ve lisans dosyaları
docs/          tasarım planı
indirilenler/  indirilen hazır model paketlerinin arşivleri (depoya girmez)
```

Arazi yüksekliği, çarpışma, hareket, oda düzeni, bitki ve süs yerleşimi, ev ve arena düzeni, model dosyası okuma, element çarkı, seviye, hasar, yakalama, koleksiyon, sürü ve arena kuralları görüntüden bağımsız yazılmıştır ve `*.test.ts` dosyalarıyla sınanır.

Yarenler hazır model değildir: her türün görünümü `src/veri/yarenler.ts` ve `src/veri/yabanilYarenler.ts` içinde parça parça tanımlanır ve oyun açılırken koddan kurulur. Obalardaki kişiler de koddan kurulur.

## Çevre modelleri

Çevre modelleri `public/modeller/` altında durur ve oyun açılırken indirilir. Hangi modelin kullanıldığı, ölçeği ve gölge düşürüp düşürmediği [src/veri/modeller.ts](src/veri/modeller.ts) içindeki katalogdadır.

- Modelleri oyunun kendi küçük GLB okuyucusu okur ([src/cekirdek/glb.ts](src/cekirdek/glb.ts)); ek bir yükleyici kitaplığı gerekmez.
- Paketlerin kendi renkleri yerine, her malzeme katalogdaki palete göre boyanır; böylece modeller arazinin tonlarıyla uyuşur.
- Araziye serpilenlerin yeri [src/dunya/yerlesim.ts](src/dunya/yerlesim.ts), elle konan süslerin yeri [src/dunya/dekorDuzeni.ts](src/dunya/dekorDuzeni.ts) içindedir.
- Evler ve arenalar tek model değildir: duvar, çatı, çit ve direk parçalarından [src/dunya/yapiDuzeni.ts](src/dunya/yapiDuzeni.ts) içinde kurulur. Obaların ve arenaların yeri, kadrosu ve ödülleri [src/veri/yerler.ts](src/veri/yerler.ts) içindedir.
- Yeni model eklemek için: dosyayı `public/modeller/` altına koy, kataloğa bir satır ekle. Sınamalar dosyanın okunabildiğini, bütün malzemelerinin palette olduğunu ve klasörde kullanılmayan dosya kalmadığını denetler.

Modellerin kaynağı ve lisansı: [LISANSLAR.md](LISANSLAR.md).
