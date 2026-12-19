# Yaren Yolu (çalışma adı) — Oyun Tasarım Planı

Durum: ikinci taslak, 19 Aralık 2026. Savaşın temel kuralları belirlendi; sayısal değerler, ekonomi ve isimler henüz kesinleşmedi (bkz. [Açık kararlar](#15-açık-kararlar)). Geliştirmede A0 ve A1 aşamaları tamamlandı (bkz. [Yol haritası](#14-yol-haritası)).

## 1. Oyunun kimliği

3D, üçüncü şahıs bakışlı bir yaratık toplama ve eğitme macerası. Oyuncu genç bir eğitmendir: ilk yaratığını seçer, dünyaya çıkar, yaratıkları kendilerine özgü yollarla kazanır, yolda rakip eğitmenlerle dövüşür ve Büyük Turnuva'ya hazırlanır.

Oyun tamamen özgündür: kendi dünyası, kendi yaratıkları, kendi karakterleri ve kendi isimleri vardır. Var olan hiçbir oyunun veya çizgi filmin yaratığı, karakteri, ismi ya da görseli kullanılmaz. Ortak olan yalnızca türdür (yaratık toplama, eğitme, evrim, turnuva).

Bu belgedeki bütün isimler taslaktır ve değiştirilebilir.

| Kavram | Oyundaki adı (taslak) |
|---|---|
| Yaratıklar | Yaren |
| Yakalama aracı | Yuva Kristali |
| Bilgi tableti | İzci Tableti |
| Başlangıç yeri | Usta Ocağı |
| Bölge ödülü | Mühür |
| Final | Doruk Turnuvası |

## 2. Verilen kararlar

| Konu | Karar |
|---|---|
| Savaş | Gerçek zamanlı aksiyon |
| Savaşta kontrol | Oyuncu eğitmeni yönetir, yaratığa komut verir |
| Görünüm | 3D, üçüncü şahıs |
| Platform | Sadece bilgisayar (klavye + fare), tarayıcıda çalışır |
| Motor | Babylon.js + TypeScript |
| Görseller | Çevre için hazır ücretsiz (CC0) modeller; yaratıklar ve karakterler kodla üretilen özgün low-poly modeller |
| Dil | Sadece Türkçe |
| İlk sürüm kapsamı | 3 bölge, 30 yaratık formu, 9 rakip eğitmen, tam turnuva |
| Sahadaki yaren sayısı | Bire bir; bayılanın yerine sıradaki çıkar |
| Eğitmenin durumu | Dövüşte güvende, hasar almaz |
| Komut yokken | Yaren kendi başına temel vuruş yapar; güçleri yalnızca komutla atar |
| Yenilgi | Konağa dönüş yok; bayılan yaren bir süre dinlenmek zorunda |
| Dövüşe giren yaren sayısı | Rakibe göre 1–3 |
| Dövüşte eşya | Yok; eşyalar yalnızca dövüş dışında kullanılır |
| Söz dinleme | Bağı düşük yaren bazen komutu dinlemez |
| Özellik gelişimi | Kullanıma göre; puan dağıtma yok |

## 3. Oyun döngüsü

1. **Usta Ocağı.** Oyun bir odada başlar. Odada üç başlangıç yareni bekler; oyuncu birini seçer, İzci Tableti'ni ve ilk Yuva Kristallerini alır.
2. **Keşif.** Dış dünyada yarenler özgürce dolaşır. Oyuncu tabletle tarar, hangisini kazanmak istediğine karar verir.
3. **Kazanma.** Her yarenin kazanılma yolu farklıdır: kimi bir iyilik ister, kimi bir bilmece, kimi ise ancak dövüşle ikna olur.
4. **Dövüş.** Yolda karşılaşılan eğitmenlerle yaren dövüşleri yapılır.
5. **Gelişim.** Yarenler kullanıldıkça güçlenir, yeni güçler öğrenir ve evrilir. Eğitmenin kendi becerileri de gelişir.
6. **Mühürler.** Her bölgenin ustası yenilince bir mühür kazanılır.
7. **Doruk Turnuvası.** Üç mühür ve yeterli seviye ile turnuvaya girilir; rakipler tur tur güçlenir.

## 4. Yaren sistemi

### 4.1 Elementler

Altı element bir çark oluşturur. Her element çarkta kendinden sonraki iki elemente güçlüdür, önceki iki elemente zayıftır.

| Element | Güçlü olduğu | Zayıf olduğu |
|---|---|---|
| Kor (ateş) | Ayaz, Filiz | Dalga, Kaya |
| Ayaz (buz) | Filiz, Fırtına | Kaya, Kor |
| Filiz (bitki) | Fırtına, Dalga | Kor, Ayaz |
| Fırtına (rüzgâr, şimşek) | Dalga, Kaya | Ayaz, Filiz |
| Dalga (su) | Kaya, Kor | Filiz, Fırtına |
| Kaya (taş) | Kor, Ayaz | Fırtına, Dalga |

### 4.2 Özellikler

| Özellik | Etkisi | Nasıl gelişir |
|---|---|---|
| Can | Dayanabileceği toplam hasar | Dövüşte geçirilen süre |
| Saldırı | Güçlerin verdiği hasar | Verilen hasar |
| Savunma | Alınan hasarı azaltır | Alınan ve atlatılan hasar |
| Hız | Hareket, kaçınma ve güç hazırlama süresi | Başarılı kaçınmalar |
| Enerji | Güç atmak için harcanan havuz ve dolma hızı | Atılan güç sayısı |

Seviye, dövüşlerden gelen deneyimle artar. Özellikler ise kullanıma göre gelişir: çok saldıran yarenin Saldırısı, çok darbe yiyen yarenin Savunması daha hızlı büyür. Böylece aynı türden iki yaren, nasıl oynandığına göre farklılaşır.

Kazanılan dövüş tam deneyim ve bağ puanı verir. Kaybedilen dövüş daha az deneyim verir ama o dövüşte yapılan çalışmanın özellik kazancı yine sayılır; yani yenilmek de geliştirir, sadece daha yavaş.

### 4.3 Mizaç

Mizaç, yarenin nasıl kazanılacağını belirler.

| Mizaç | Davranış | Kazanma yolu |
|---|---|---|
| Uysal | Yaklaşılınca kaçmaz | Bir iyilik ya da hediye: sevdiği yiyeceği bulmak, yuvasını onarmak |
| Ürkek | Görünce kaçar, saklanır | Gizlice yaklaşmak, iz sürmek, doğru saati ve havayı beklemek |
| İnatçı | Yerinden kıpırdamaz, meydan okur | Bilmece ya da sınav: kaya düzeni, itiş düellosu, yankı sırası |
| Yırtıcı | Görünce saldırır | Kristali kırıp çıkar; önce dövüşte zayıflatılmalı |
| Dev | Çok büyük, yavaş, güçlü | Çok aşamalı görev; kristale sığmaz, dışarıda yaşar |

### 4.4 Boy ve taşınma

- **Kristalde yaşayanlar.** Çoğu yaren Yuva Kristali'nde taşınır, dövüşte dışarı çağrılır.
- **Yoldaş.** Oyuncu takımdan bir yareni dışarıda, yanında yürütebilir. Bazı yarenler kristali sevmez ve her zaman dışarıda durur.
- **Devler.** Kristale sığmaz. Açık dünyada oyuncunun peşinden gelir, dar yerlerin (mağara, ev) girişinde bekler, ıslıkla dövüşe çağrılır.

### 4.5 Binekler

Yalnızca uçabilen ve yüzebilen büyük yarenlere binilir. Bineğin yanında `R` tuşuna basılır.

- **Yüzme ve dalış bineği** göl ve nehirleri, su altı geçitlerini açar.
- **Uçuş bineği** uçurumları, zirveleri ve bölgeler arası hızlı yolculuğu açar.

Binmek için eğitmenin Binicilik becerisinin o türe yetmesi gerekir. Böylece dünya, kazanılan yarenlerle kademe kademe açılır.

### 4.6 Evrim

Evrim için üç şart birlikte aranır: belirli bir seviye, yeterli bağ ve o türe özgü bir özellik eşiği (örneğin Savunma ya da Hız). Sadece seviye atlamak yetmez; yarenin gerçekten kullanılarak gelişmiş olması gerekir. Şartlar tabletten görülür.

## 5. Güçler

### 5.1 Dört yuva

Her yarenin dövüşte kullanabileceği dört güç yuvası vardır. Yaren zamanla dörtten fazla güç öğrenir; hangi dördünün takılı olacağını oyuncu dövüş dışında seçer.

### 5.2 Güçlerin gelişmesi

- **Ustalık.** Bir güç kullanıldıkça ustalığı artar (I, II, III). Her kademede hasarı artar ya da bekleme süresi kısalır.
- **Gelişmiş hal.** Ustalık III olunca gücün gelişmiş hali açılır ve aynı yuvaya onun yerine takılabilir.
- **Yeni güçler.** Seviye ve özellik eşikleriyle açılır.

Yani yeni güçler satın alınmaz; yaren kullanıldıkça kazanılır.

### 5.3 Örnek: Su Çarkı

Çarkıl'ın imza gücü. Çarkıl kuyruğunu döndürür, etrafında su halkaları belirir, halkalar birleşip dönen bir çarka dönüşür ve hedefe doğru yuvarlanır. Çarptığında hasar verir ve hedefi kısa süre yavaşlatır.

| Kademe | Ad | Fark |
|---|---|---|
| Temel | Su Çarkı | Tek çark, düz gider |
| Gelişmiş | Çifte Çark | İki çark, iki yandan kıskaca alır |
| Usta | Girdap Çarkı | Çarptığı yerde girdap bırakır, alan hasarı verir |

### 5.4 Güç tipleri

| Tip | Davranış |
|---|---|
| Mermi | Hedefe doğru giden etki (Su Çarkı gibi) |
| Alan | Bir bölgeyi kaplar, içindekilere hasar verir |
| Atılma | Yaren hedefe hızla atılır, yakın darbe vurur |
| Kalkan | Kısa süre hasarı azaltır ya da yansıtır |
| Tuzak | Yerde kalır, üstüne basanı etkiler |

Her gücün şu değerleri vardır: element, güç, enerji bedeli, hazırlama süresi, bekleme süresi, menzil.

## 6. Savaş

### 6.1 Akış

Savaş ayrı bir ekrana geçmez; açık dünyada, olduğu yerde başlar. Eğitmen dövüşlerinde yerde bir düello halkası belirir, yabani yarenlerle dövüş serbest alanda olur.

Oyuncu eğitmeni yönetir. Eğitmen dövüşte hasar almaz; işi iyi görebileceği bir yerde durup komut vermektir.

Sahada her taraftan tek yaren bulunur. Yaren kendi başına hareket eder: rakibe göre konum alır, menzilini korur ve zayıf temel vuruşlar yapar. Dört gücünü ise yalnızca komut gelince kullanır. Oyuncunun komutları:

| Komut | Tuş | Ne olur |
|---|---|---|
| Güç at | `1` `2` `3` `4` | Yaren kilitli hedefe o gücü hazırlayıp atar |
| Kaçın | `Boşluk` | Yaren yana sıçrar; tam zamanında verilirse hasar almaz ve enerji kazanır |
| Duruş değiştir | `Z` | Saldırgan (yakına girer) ile Temkinli (mesafe korur) arasında geçer |
| Hedef değiştir | Fare tekerleği | Kilitli hedefi değiştirir |
| Yaren değiştir | `Tab` | Sahadakini geri çağırır, başkasını gönderir (bekleme süreli) |
| Kristal at | `Q` | Yabani yarene Yuva Kristali fırlatır |

Enerji zamanla dolar; her gücün ayrıca kendi bekleme süresi vardır. Dövüşü kazandıran şey doğru gücü doğru anda seçmek, rakibin büyük saldırısını görüp kaçın komutunu zamanında vermek ve element üstünlüğünü kullanmaktır.

### 6.2 Hasar (taslak)

Hasar = gücün değeri × (saldıranın Saldırısı ÷ savunanın Savunması) × element çarpanı × ustalık çarpanı.

Element çarpanı: güçlüyse 1,5; nötrse 1; zayıfsa 0,67.

### 6.3 Dövüşe giren yaren sayısı

- **Eğitmen dövüşleri:** rakibe göre değişir. Yol eğitmenleri 1 ya da 2, bölge ustaları ve turnuva rakipleri 3 yarenle dövüşür. Oyuncu dövüş başında aynı sayıda yaren seçer.
- **Yabani yarenler:** oyuncu, o an dinlenmede olmayan bütün yarenlerini sırayla kullanabilir.

### 6.4 Bitiş, yenilgi ve dinlenme

Canı biten yaren bayılır ve kristaline döner; sıradaki yaren çıkar. Bir tarafın o dövüşteki bütün yarenleri bayılınca dövüş biter.

Yenilince oyuncu bir yere gönderilmez, olduğu yerde kalır. Yabani yaren uzaklaşır; rakip eğitmenle daha sonra yeniden dövüşülebilir. Yenilginin bedeli dinlenmedir:

- Bayılan yaren bir süre dinlenmek zorundadır. Süre bitene kadar dövüşe çağrılamaz.
- Dinlenme gerçek zamanlı işler ve yaren ekranında geri sayım olarak görünür. Konak ocağının yanında daha hızlı ilerler.
- Dinlenen yaren binek olarak kullanılabilir. Böylece oyuncu bir adada ya da zirvede mahsur kalmaz.
- Bayılmamış ama yaralı yarenin canı dövüş dışında yavaşça dolar; ocakta ya da şifa eşyasıyla hızlı dolar.

Bu kural takımı geniş tutmayı ödüllendirir: tek bir güçlü yarene yaslanan oyuncu, o bayılınca beklemek zorunda kalır.

### 6.5 Söz dinleme

Yarenin komutu ne kadar iyi dinlediği bağına bağlıdır. Bağı düşük olan (yeni kazanılmış ya da eğitmenin seviyesine göre çok güçlü) yaren bazen komutu geç uygular, bazen de kendi seçtiği gücü atar. Bağ arttıkça bu kaybolur.

Bağ; birlikte dövüşmekle, yareni yoldaş olarak yanında yürütmekle ve sevdiği yiyeceği vermekle artar. Yaren ekranında kalp olarak görünür.

### 6.6 Eşyalar

Dövüş sırasında eşya kullanılmaz. Şifa gibi eşyalar yalnızca dövüş dışında işe yarar; dövüşün sonucunu yarenin gücü ve oyuncunun komutları belirler.

## 7. Yaren kazanma

Yuva Kristali `Q` ile nişan alınarak atılır. Sonuç mizaca bağlıdır:

- **Uysal, ürkek, inatçı:** önce yarenin şartı yerine getirilir. Şart tamamlanmadan atılan kristal işe yaramaz; yaren kristalden çıkar ve uzaklaşır. Şart tamamlanınca kristal tutar.
- **Yırtıcı:** kristal atılınca içine girer, kristal sarsılır ve yaren kırıp dışarı çıkar. Dövüşte canı belirli bir eşiğin altına indirilince kristal tutar. Eşik yarenin gücüne göre değişir: güçlü yırtıcı daha çok zayıflatılmalıdır. Eğitmenin Yakalama becerisi yükseldikçe eşik kolaylaşır.
- **Dev:** kristal kullanılmaz. Çok aşamalı görev bitince yaren kendi isteğiyle katılır.

Tablet, taranan yarenin mizacını ve kazanma ipucunu gösterir (yeterli tablet kademesinde).

## 8. İzci Tableti

`T` tuşuyla bakılan yaren taranır. Görülen bilgi, tablet kademesine bağlıdır:

| Kademe | Gösterdiği |
|---|---|
| 1 | Ad, element, seviye |
| 2 | Özellikler: Can, Saldırı, Savunma, Hız, Enerji |
| 3 | Güçleri ve her gücün sahadaki yarenine vereceği tahmini hasar |
| 4 | Zayıf olduğu elementler, mizaç ve kazanma ipucu |

`C` tuşu oyuncunun kendi yaren ekranını açar: özellikler, dört güç yuvası, her gücün hasarı, enerji bedeli ve bekleme süresi, ustalık çubukları, öğrenilmiş diğer güçler ve evrim şartları.

## 9. Eğitmenin becerileri

Eğitmen görevlerden, yeni yaren kazanmaktan, dövüşlerden ve keşiften deneyim kazanır. Her eğitmen seviyesinde bir beceri puanı gelir.

| Beceri | Etkisi |
|---|---|
| Komut | Komutların uygulanma gecikmesi azalır, kaçın komutu daha sık verilebilir |
| Yakalama | Kristal daha isabetli gider, yırtıcılar daha erken ikna olur |
| Bağ | Yarenlerle bağ daha hızlı kurulur, evrim şartı kolaylaşır |
| Takım | Taşınan yaren sayısı 3'ten 6'ya çıkar |
| Tablet | Tablet kademesini yükseltir |
| Binicilik | Sırasıyla yüzme, dalış ve uçuş bineklerini açar |

## 10. Dünya ve ilerleme

| Yer | Tema | Burada öğrenilen | Kapı |
|---|---|---|---|
| Usta Ocağı | Başlangıç odası ve köy | Hareket, tablet, ilk yaren | Yok |
| Çayırova | Çayırlar, taş ocağı, kuru dere | Kazanma yolları, ilk dövüşler, ilk yırtıcı | Yok |
| Sisli Koru ve Ayna Göl | Orman, sis, göl adaları | Gece yarenleri, yüzme bineği | Çayırova mührü |
| Yalçın Dağlar | Kar, buz mağarası, zirve | Uçuş bineği, dev yaren | Koru mührü, uçuş bineği |
| Doruk Arenası | Turnuva şehri | Turnuva | Üç mühür |

Rakip eğitmenler (9): yol boyunca tekrar tekrar karşılaşılan bir baş rakip, üç bölge ustası ve beş yol eğitmeni. Hepsinin kendi takımı ve tarzı vardır; çoğu turnuvada yeniden karşımıza çıkar.

### Doruk Turnuvası

- **Giriş şartı:** üç mühür, yeterli eğitmen seviyesi ve belirli seviyede en az üç yaren.
- **Düzen:** 16 eğitmen, tek maçlık eleme, dört tur.
- **Kural:** üçer yarenle, sahada bire bir dövüş. Turlar arasında bütün yarenler tamamen dinlenmiş sayılır; dinlenme süresi turnuvada işlemez.
- **Zorluk:** her turda rakibin seviyesi, element çeşitliliği ve yapay zekâsı artar. Finalde son şampiyon bekler.

## 11. Yaren kadrosu (taslak, 30 form)

| Evrim zinciri | Element | Mizaç | Yer | Kazanma yolu | Not |
|---|---|---|---|---|---|
| Korpul → Korzırh → Volzırh | Kor | Başlangıç | Usta Ocağı | Seçilir | Kor pullu; top olup yuvarlanır |
| Çarkıl → Çarkbent → Çağlabent | Dalga | Başlangıç | Usta Ocağı | Seçilir | Çark kuyruklu; imza gücü Su Çarkı |
| Tomur → Sürgüç → Ulukök | Filiz | Başlangıç | Usta Ocağı | Seçilir | Sırtında tomurcuk taşır |
| Pıtrak → Dikenek | Filiz | Uysal | Çayırova | En sevdiği yaban böğürtlenini bulup önüne bırak | İlk kazanılan yaren |
| Yelpir → Borakan | Fırtına | Ürkek | Çayırova tepeleri | Rüzgârı karşına alıp fark edilmeden yaklaş | Borakan uçuş bineğidir |
| Tıkır → Gümbür | Kaya | İnatçı | Taş ocağı | Kaya düzeni bilmecesini çöz, itiş düellosunda halkadan çıkar | |
| Çıngı → Alazkır | Kor | Yırtıcı | Kuru dere | Dövüşte zayıflat, sonra kristal at | İlk yırtıcı |
| Şıpır → Çisenek | Dalga | Uysal | Ayna Göl kıyısı | Bulanan pınarı temizle | |
| Yüzgen → Derinsırt | Dalga | Uysal | Ayna Göl | Ağa takılan yavrusunu kurtar | Derinsırt yüzme ve dalış bineğidir |
| Mantarık → Sisbaş | Filiz | Ürkek | Sisli Koru | Yalnız gece ve sisli havada çıkar; ışığını söndürüp bekle | |
| Çakar → Yıldırak | Fırtına | Yırtıcı | Koru derinleri | Pusudan saldırır; dövüşte zayıflat | |
| Kırçıl → Buzyele | Ayaz | Ürkek | Yalçın Dağlar | Karda izini sür, sığınağında ateş yakıp ısıt | |
| Sarkıt | Ayaz | İnatçı | Buz mağarası | Yankı bilmecesi: sarkıtlara doğru sırayla vur | Tek form |
| Yalçın | Kaya | Dev | Yalçın Dağlar | Üç eski taşı getir, dayanma sınavını geç, bağ kur | Kristale sığmaz |
| Karayel | Fırtına | Yırtıcı | Zirve | Havada kovalamaca, ardından dövüş | En güçlü uçuş bineği |

## 12. Kontroller

| Tuş | İş |
|---|---|
| `W` `A` `S` `D` | Eğitmeni yürüt |
| Fare | Kamera |
| `Shift` | Koş |
| `E` | Etkileşim (konuş, topla, incele) |
| `T` | Tabletle tara |
| `C` | Yaren ekranı |
| `Q` | Yuva Kristali at |
| `F` | Yoldaşı çağır ya da geri gönder |
| `R` | Bineğe bin, bineğinden in |
| `1`–`4`, `Boşluk`, `Z`, `Tab` | Dövüş komutları (bkz. 6.1) |
| `M` | Harita |
| `Esc` | Menü |

## 13. Teknik plan

- **Motor:** Babylon.js, TypeScript, Vite. Bilgisayar tarayıcısında çalışır; ileride indirilebilir sürüm olarak da paketlenebilir.
- **Çarpışma ve hareket:** kendi yalın sistemimiz. Zemin bir yükseklik ızgarasıdır, ağaç ve kaya gibi engeller yatay düzlemde dairelerdir; eğitmen ve yarenler aynı kurallarla yürür. Tam bir fizik motoru (Havok) ancak gerçekten gerekirse eklenecek. Bu yaklaşım üst üste binen katlara (köprü altı, çok katlı mağara) izin vermez; öyle bir yer tasarlanırsa yeniden ele alınır.
- **Arayüz:** HTML/CSS katmanı (tablet, yaren ekranı, menüler). Türkçe karakterler ve keskin yazı için en sağlam yol.
- **Çevre modelleri:** CC0 lisanslı hazır paketler (ör. Kenney, Quaternius). Her paketin lisansı eklenirken tek tek doğrulanır ve `LISANSLAR.md` içinde listelenir.
- **Yarenler ve karakterler:** kodla üretilir. Her yaren, gövde parçalarını ve renklerini tarif eden bir veri kaydından oluşturulur; yürüme, sıçrama, kanat çırpma gibi hareketler de kodla verilir. İleride elle yapılmış modellerle değiştirilebilir.
- **Güç efektleri:** parçacık sistemleri ve basit shader'lar (su, kor, buz, şimşek).
- **Veri odaklı yapı:** yarenler, güçler, görevler, eğitmenler ve bölgeler veri dosyalarında tutulur. Yeni yaren eklemek kod yazmayı değil, veri eklemeyi gerektirir.
- **Kurallar ayrı katmanda:** hasar, deneyim, yakalama ve evrim hesapları görüntüden bağımsız yazılır ve otomatik testlerle (Vitest) doğrulanır.
- **Kayıt:** tarayıcıda üç kayıt yuvası, konak yerlerinde otomatik kayıt, kaydı dosyaya alma ve geri yükleme.
- **Başarım hedefi:** orta seviye bir dizüstünde 60 kare/saniye. Bölgeler ayrı ayrı yüklenir, bitki örtüsü kopyalanarak (instancing) çizilir.

Önerilen klasör yapısı:

```
src/
  cekirdek/    oyun döngüsü, girdi, kayıt
  kurallar/    hasar, deneyim, yakalama, evrim (saf mantık, testli)
  veri/        yarenler, güçler, görevler, eğitmenler, bölgeler
  dunya/       bölge yükleme, arazi, etkileşimler
  varliklar/   eğitmen, yaren üretici, yapay zekâ
  savas/       komutlar, güç davranışları, efektler
  arayuz/      tablet, yaren ekranı, menüler
public/
  modeller/    CC0 çevre modelleri
```

## 14. Yol haritası

Her aşama, oynanıp denenebilen bir sürümle biter.

| Aşama | İçerik | Bitti sayılır |
|---|---|---|
| A0 İskelet (tamamlandı) | Proje kurulumu, üçüncü şahıs eğitmen, kamera, deneme alanı | Eğitmen alanda yürüyüp koşuyor |
| A1 İlk yaren (tamamlandı) | Yaren üretici, Usta Ocağı, üç başlangıç yareni, seçim, yoldaş takibi | Seçilen yaren peşimizden geliyor |
| A2 Savaş çekirdeği | Komutlar, dört güç, enerji, kaçınma, rakip yapay zekâsı, element çarpanı, Su Çarkı ve benzeri efektler | Bir yabani yarenle baştan sona dövüşülüyor |
| A3 Kazanma | Kristal atma, beş mizaç, üç görev tipi, yırtıcının kristali kırması | Dört farklı yolla yaren kazanılıyor |
| A4 Tablet ve yaren ekranı | Tarama, kademeler, güç yuvalarını değiştirme, ustalık | Bütün bilgiler ekranda doğru |
| A5 Gelişim | Seviye, kullanıma göre özellik, evrim, eğitmen becerileri, kayıt | Bir yaren evriliyor, kayıt geri yükleniyor |
| A6 Çayırova | Birinci bölgenin bütün içeriği: görevler, üç rakip, bölge ustası, mühür | Bölge baştan sona oynanıyor |
| A7 Koru ve Göl | İkinci bölge, yüzme ve dalış bineği, gece ve sis | İkinci mühür alınıyor |
| A8 Yalçın Dağlar | Üçüncü bölge, uçuş bineği, dev yaren | Üçüncü mühür alınıyor |
| A9 Turnuva | Doruk Arenası, 16'lı eleme, şampiyon | Oyun baştan sona bitiyor |
| A10 Cila | Ses, müzik, denge, ayarlar, yayın | Yayına hazır |

A1'de yapılanlar:

- Usta Ocağı: tek odalı ev, ocak, eşyalar ve üç minder. Oyuncu içerideyken çatı ve kameranın önündeki duvar kaybolur.
- Üç başlangıç yareni koddan kurulur: Korpul (Kor), Çarkıl (Dalga), Tomur (Filiz). Görünümleri `src/veri/yarenler.ts` içinde veri olarak durur; yeni tür eklemek için model dosyası gerekmez.
- Tanışma: yarene yaklaşınca `E`, kartta `Enter` ile yoldaş seçilir, `Esc` ile vazgeçilir.
- Yoldaş takibi: yaren, eğitmenin geçtiği yolu izler (kapıdan geçer, engelin çevresinden dolanır), yanına gelince durur, çok geride kalırsa yanına ışınlanır.
- Element çarkı kuralı yazıldı ve sınandı; savaşta A2'de kullanılacak.

Aşamalardan kalanlar:

- Ağaç, kaya, çalı ve Usta Ocağı şimdilik kodla üretiliyor. Hazır çevre için iki Kenney paketi indirildi (ikisi de CC0): Nature Kit 2.1 (329 model: ağaç, kaya, çit, çiçek, köprü, çadır) ve Fantasy Town Kit 2.0 (167 model: duvar, çatı, çeşme, tezgâh, değirmen). Arşivler `indirilenler/` klasöründe duruyor, depoya girmiyor; modeller henüz dünyaya yerleştirilmedi.
- Seçilmeyen iki yaren odada minderlerinde kalıyor. Onlara ne olacağı (usta mı bakacak, rakip eğitmenler mi alacak) hikâyeyle birlikte belirlenecek.
- Eğitmenle yoldaş birbirine çarpmıyor; eğitmen yoldaşın içinden geçebiliyor.
- Usta Ocağı'nda henüz usta yok; tanışmayı ve ilk görevi verecek karakter A6'da eklenecek.
- Yayın derlemesi tek parça ve büyük (yaklaşık 7,3 MB, sıkıştırılmış 1,6 MB), çünkü Babylon.js'in tamamı pakete giriyor. Yayından önce yalnızca kullanılan parçalar alınacak biçimde küçültülecek.

A0–A6 birlikte oyunun "dikey dilimi"dir: bütün sistemlerin tek bölgede çalıştığı sürüm. Kalan bölgeler bunun üzerine içerik eklemektir.

**En büyük risk kapsamdır.** 3D, gerçek zamanlı savaş ve 30 yaren birlikte büyük bir iştir. Bu yüzden önce dikey dilim bitirilecek, sistemler orada oturduktan sonra içerik çoğaltılacak.

## 15. Açık kararlar

Bunlar ilerleyen adımlarda soru-cevapla netleştirilecek:

1. **Sayılar.** Başlangıç özellikleri, kullanıma göre artış hızı, evrim eşikleri, dinlenme süresinin uzunluğu, turnuvaya giriş seviyesi. Bunlar savaş çekirdeği (A2) oynanırken denenerek ayarlanacak.
2. **Eşyalar ve ekonomi.** Dövüş dışı şifa eşyaları, farklı kristal türleri, dükkân ve para olsun mu?
3. **İsimler.** Oyunun adı, yaren ve yer adları.
4. **Görsel stil.** Renk paleti, yarenlerin ne kadar sade ya da ayrıntılı olacağı.
5. **Gece-gündüz ve hava.** Bütün dünyada mı, yalnızca gereken bölgelerde mi?
6. **Ses ve müzik.** Kaynağı (özgün ya da CC0) ve tarzı.
