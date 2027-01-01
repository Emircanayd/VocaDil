## v1.7 — PWA uygulama simgesi

- Uygulama simgesi, dış çerçevesiz mor arka plan ve açık kitap sembolüyle yenilendi.
- PWA simgeleri 192×192, 512×512 ve 180×180 Apple Touch Icon boyutlarında aynı görselden üretildi.
- Açılış ve Uygulama Hakkında sürüm etiketleri `v1.7` olarak güncellendi. Service Worker önbellek anahtarı `vocadil-shell-v1.7-app-icon` oldu.
- Bu sürümde yalnızca simge ve sürüm/önbellek tanımları değiştirildi; uygulama işlevleri, IndexedDB, kelime kayıtları, çalışma geçmişi ve GitHub Pages workflow'u korundu.

## v1.6 — kalp animasyonu görünürlük kontrolü

- Açılış ekranı kapanmaya başladığı anda açılış kalbinin animasyonu durdurulur; splash DOM'dan kaldırılana kadar görünmeyen animasyon çalışmaz.
- Uygulama arka plana alındığında veya sekme görünmez olduğunda açılış ve Hakkında kalp animasyonları duraklatılır; uygulama tekrar görünür olduğunda devam eder.
- Hakkında penceresi kapatıldığında içeriği DOM'dan kaldırıldığı için kalp animasyonu tamamen sonlanır.
- Uygulama sürümü v1.6 olarak kalır; IndexedDB ve kullanıcı verileri değişmez.

# VocaDil v1.7 — iPhone ve iPad PWA

## v1.6 — açılış ve Uygulama Hakkında kalp animasyonu

- Açılış ekranındaki geliştirici satırındaki ❤️ emojisi de Uygulama Hakkında bölümündekiyle aynı yumuşak çift atım animasyonunu kullanır.
- Her iki ekrandaki kalp çevresine daha belirgin, çok katmanlı kırmızı ışık yansıması eklendi; hareket ve parlama mevcut mavi/teal/mor arka plan atmosferini bastırmaz.
- Açılış ekranı kitap sayfası çevirme animasyonu, uygulama düzeni ve v1.5 performans optimizasyonları korunur.
- `prefers-reduced-motion` tercihi etkin cihazlarda kalp hareketi durur; statik kırmızı yansıma kalır.
- Açılış ve Uygulama Hakkında sürüm etiketleri `v1.6` olarak güncellendi. Service Worker önbellek anahtarı `vocadil-shell-v1.6-dual-heart-red-reflections` oldu.
- IndexedDB, kelime listeleri, çalışma geçmişi, puanlama, başlangıç yedeği ve GitHub Pages yayınlama yöntemi değiştirilmedi.

## v1.5 — Uygulama Hakkında kalp animasyonu düzeltmesi

- Geliştirici bilgisinin sonundaki kalp emojisine ait `heart-pulse` animasyon anahtar kareleri eklendi. Kalp, önceki tasarım niyetindeki yumuşak çift atım ve hafif parlama hareketini sürdürür.
- `prefers-reduced-motion` kullanan cihazlarda sistemin hareket azaltma tercihi korunur.
- Bu düzeltme yalnızca Uygulama Hakkında bölümündeki kalp animasyonunu ve Service Worker önbellek anahtarını etkiler; performans optimizasyonları, sayfa görünümü ve uygulama verileri değiştirilmez.

# Önceki sürüm notları

## v1.5 — sekme geçişleri ve büyük liste performansı

- Defter, Alıştırma, İstatistik ve Profil sayfalarının DOM ağaçları sekmeler arasında korunur. Sekme değiştirirken mevcut sayfa silinip yeniden oluşturulmaz; aktif olmayan sayfalar `display:none` ile çizim ağacından çıkarılır. Böylece binlerce kelimelik listeyi her geçişte söküp yeniden kurma maliyeti kaldırılır.
- Bir veri veya görünüm değişikliği olduğunda etkin olmayan sayfa ağaçları temizlenir ve sonraki açılışta güncel durumdan yeniden oluşturulur. Bu, eski içerik gösterilmesini önler. İlk ekran çizildikten sonra Alıştırma, İstatistik ve Profil sayfaları tarayıcı boşta kaldığında gizli olarak önceden hazırlanır; ilk ziyaretin DOM oluşturma maliyeti kullanıcı etkileşimi sırasında oluşmaz.
- Sekmeler arasında gezinirken her sekmenin kaydırma konumu korunur; Defter'e geri dönüldüğünde aynı kelime satırları ve mevcut liste konumu geri yüklenir.
- Koleksiyon kelimeleri, veri yüklenirken bir kez liste bazında indekslenir. Liste sayımları tekrar tekrar tüm kayıtları filtrelemek yerine indeks özeti üzerinden alınır.
- İstatistik sayfasındaki kelime ve çalışma kayıtları tek geçişte özetlenir; aynı çalışma günleri takvim ve günlük seri için tekrar hesaplanmaz.
- Kelime listesi v1.5'te gerçek sanal kaydırma kullanır: yalnızca görünür alanın yaklaşık 640 px çevresindeki satırlar DOM'da tutulur; üst/alt boşluk elemanları toplam kaydırma yüksekliğini korur. Satır yükseklikleri ölçülür ve kaydırma konumu sabitlenerek düzeltme yapılır. iPad'in daha geniş ekrandaki 9 px satır aralığı ile telefonların 3 px aralığı ayrı hesaplanır. İlk ve son kelimelere erişim korunur; satır tasarımı değiştirilmez.
- Sabit sekme ikonlarının SVG içerikleri her geçişte yeniden yazılmaz. Sekme geçişi yalnızca kısa opacity animasyonu kullanır; renkler ve sayfa tasarımı korunur.
- Arama yazımı 90 ms kısa aralıkla gruplanır; hızlı tuş girişlerinde liste gereksiz yere yeniden oluşturulmaz.
- Görünen sürüm `v1.5`; Service Worker önbellek anahtarı `vocadil-shell-v1.5-navigation-render-optimization` olarak yenilendi.
- IndexedDB adı/sürümü, tablo yapısı, kişisel veriler, başlangıç yedeği, CSV/JSON formatları, kelime durumları, istatistik/XP ve alıştırma puanlama kuralları değiştirilmedi.

## v1.5 performans doğrulaması

- Chromium tabanlı mobil görünüm testleri iPhone 12 (390×844), iPad (820×1180) ve küçük Android (360×640) ölçülerinde çalıştırıldı.
- Testlerde 3.108 kelimelik sentetik koleksiyon, sekme geçişi, kaydırma konumunu geri yükleme, listenin ilk/orta/son kayıtlarına erişim, arama/temizleme, Hakkında panelini açıp kapatma, kart/quiz/eşleştirme akışları ve istatistik sayfası kontrol edildi.
- 3.108 satırlık liste testinde ekranda cihaz ölçüsüne göre yaklaşık 15–22 kelime satırı tutulur; listenin ortasına, en altına ve en üstüne gidilebilir. Sekmeler arasında geçişte Defter sayfasının DOM ağacı ve kaydırma konumu korunur.
- Bu testler gerçek iPhone/iPad cihazında FPS ölçümü yerine tarayıcı otomasyonudur. Fiziksel cihazdaki son his kontrolü ayrıca yapılmalıdır.

## v1.4 — alıştırma ekranı ve son arayüz düzeltmeleri

- Tüm alıştırma oturumlarında `Bitir` düğmesinin içerik hizası, yüksekliği ve genişliği ses/bilgi düğmeleriyle aynı çizgiye alınır; metin hücrenin tam ortasında görünür.
- Kelime Eşleştirme turu tamamlandığında görünen `Devam` düğmesi kartlardan hafifçe ayrılır; aralık küçük tutulur ve sabit ekrana sığma korunur.
- Alıştırmalar seçim sayfasında içerik altı boşken oluşan gereksiz dikey kaydırma kapatılır. Bu kural yalnızca alıştırma seçici sayfasına uygulanır; Kelime Kartları, Quiz ve Eşleştirme oturumlarının davranışı etkilenmez.
- Puzzle simgesi üst üste binmiş parçalardan oluşan eski çizim yerine, örnek görsele uygun tek ve temiz ana hatlı yapboz parçası olarak yenilenir.
- Uygulama Hakkında panelindeki başlık ve içerik arka planları şeffaflaştırılır; alt panelin tek parça renk geçişi kesintisiz görünür.
- Görünen uygulama sürümü `v1.4`; Service Worker önbellek anahtarı `vocadil-shell-v1.4-match-spacing-scroll-lock-puzzle-about` olarak yenilenir.
- IndexedDB adı/sürümü, tablo yapısı, kişisel veriler, başlangıç yedeği, kelime kayıtları, puanlama/alıştırma mantığı ve GitHub Pages workflow'u değiştirilmez.

## v1.3 — açılış, eşleştirme ve görünüm son düzeltmeleri

- Kitap açılış ekranındaki sayfa çevirme animasyonu, ilk açılış gecikmesinden bağımsız olarak CSS üzerinden hemen başlar ve uygulama veritabanı hazırlanırken de yumuşak biçimde devam eder. Önceki sürekli sayfa çevirme davranışı geri getirildi.
- Kelime Eşleştirme ekranında İngilizce/Türkçe sütun başlıkları kaldırıldı; anlamlı erişilebilir grup etiketleri korundu.
- Eşleştirme kutuları yeniden düzenlendi: beş satır iki sütun halinde cihazın kullanılabilir ekran yüksekliğine sığar. 4:3 büyük kutular kaldırıldı; yazı boyutu, satır aralığı ve dokunma alanı iPhone 12 ve iPad ölçülerine göre dengelendi.
- Eşleştirme oturumu kendi ekran alanında sabitlenir; kartlar ve devam düğmesi görünürken sayfa kaydırması oluşmaz. Kısa ekranlarda kart aralıkları ve düğme boyu otomatik sıkıştırılır.
- Liste görünümündeki select kontrollerinde yerel işletim sistemi okunun farklı konumlarda görünmesi kaldırıldı; tek tip, ortalanmış aşağı ok kullanılır.
- Uygulama Hakkında penceresindeki sert renkli dikdörtgen kaldırıldı. Renk atmosferi alt panelin tamamına yumuşak biçimde dağıtıldı; simge ve metinler aynı düzen içinde korunur.
- Görünen uygulama sürümü `v1.3`; Service Worker önbellek anahtarı `vocadil-shell-v1.3-bookflip-match-fit-about-blend` olarak güncellendi.
- IndexedDB adı/sürümü, tablo yapısı, kişisel veriler, başlangıç yedeği, liste/alıştırma kayıtları ve puanlama mantığı değiştirilmedi.

## v1.2 — önceki sürüm notları

- Açılış animasyonu ilk ekran çiziminden sonra başlatılacak şekilde düzenlenmişti.
- Açılış arka planındaki geniş karışım katmanları sadeleştirilmiş; animasyonlar ağırlıklı olarak `transform` ve `opacity` üzerinden çalışacak şekilde hafifletilmişti.
- Kelime Eşleştirme kutucukları yaklaşık 4:3 oranında büyütülmüştü. Bu yerleşim, v1.3'te iPhone 12 ve iPad ekranlarına daha iyi sığacak şekilde yeniden dengelendi.
- Eşleştirme turu tamamlandığında yalnızca `Devam` düğmesi gösterilmişti; son turda aynı düğme sonuç ekranını açıyordu.
- Geliştirici bilgisi penceresi, Görünüm ve Tema penceresiyle aynı kaydırılabilir alt panel yapısına geçirilmişti.
- v1.2 Service Worker önbellek anahtarı `vocadil-shell-v1.2-smooth-launch-match-sheet` idi; v1.3 bu anahtarı yeniler.

## Yayınlama yöntemi

Proje, GitHub Actions + GitHub Pages akışını kullanır. `.github/workflows/deploy-pwa.yml` dosyası `main` dalına her push yapıldığında çalışır. GitHub deposunda **Settings → Pages → Build and deployment → Source → GitHub Actions** seçili kalmalıdır. **Deploy from a branch** yöntemine geçmeyin.

## Temel özellikler

- Birden fazla kelime listesi; liste ve kelimeler için özelleştirilebilir simgeler ve renkler.
- Kelime ekleme, düzenleme, arama, filtreleme ve liste yönetimi.
- Kelime Kartları: “Tekrar Et” seçilen kelime birkaç kart sonra yeniden gösterilir.
- Dört seçenekli çoktan seçmeli quiz.
- Öğrenme istatistikleri, günlük seri ve çalışma takvimi.
- PDF yazdırma/PDF'ye kaydetme, CSV dışa aktarma, JSON yedekleme ve geri yükleme.
- IndexedDB ile cihazda saklanan veriler ve Service Worker ile çevrimdışı uygulama kabuğu.

## Önceki arayüz ve performans iyileştirmeleri

- Alıştırmalar sekmesinin arka planına daha görünür, yavaş hareket eden mavi, turkuaz ve mor LED/aurora ışık geçişleri eklendi. Koyu tema ve kartların mevcut renkleri korunur.
- Aynı hareketli ışık arka planı aktif kelime kartı ve quiz oturumlarında da görünür.
- Aktif liste adı tek satırda gösterilir. `Reading Passages 16` iPhone genişliğine uygun yazı ve başlık ölçüleriyle tam sığar; daha uzun adlar alanı taşırmaz.
- Liste ayarları düğmesindeki simge, gönderilen örneğe benzer 10 dişli bir çark siluetiyle değiştirildi.
- Alıştırmalar sayfasındaki `VOCADIL · STUDY` üst etiketi kaldırıldı.
- v1.1–v1.4 sürümlerinde büyük listeler 160 satırlık progressive gruplarla ekleniyordu. v1.5 bu yöntemi, görünür aralığı DOM'da tutan gerçek sanal kaydırmayla değiştirdi; eski yöntemin sınırsız DOM biriktirmesi artık kullanılmıyor.
- Bu arayüz ve performans iyileştirmeleri ilk olarak v1.1’de eklendi ve sonraki sürümlerde korunur.

## Verilerin korunması

Kelime kayıtları `kelime-defterim-pwa` adlı mevcut IndexedDB veritabanında saklanır. Bu v1.5 güncellemesi veritabanını silmez veya yeniden oluşturmaz. `data/vocadil-initial-backup.json` başlangıç yedeği aynı kalır. Bir kez tamamlanmış aktarım yeniden çalıştırılmaz; temiz kurulumda aynı-liste birebir tekrarlar birleştirilerek içe alınır. Böylece kişisel kelime listeleri ve çalışma geçmişi korunur. Yine de güncellemeden önce uygulamadaki **Profil → Yedekle ve Geri Yükle → Yedek Oluştur** seçeneğiyle JSON yedeği alınması önerilir.

## Güncelleme ve yayınlama

1. ZIP'i geçici bir klasöre çıkartın.
2. ZIP içindeki dosyaları mevcut yerel `VocaDil` repo klasörünün köküne kopyalayın ve aynı adlı dosyaların üzerine yazın.
3. Yerel repodaki `.git` klasörünü silmeyin veya değiştirmeyin.
4. GitHub Desktop'ta **Changes** listesini kontrol edin, `VocaDil v1.5 - faster tab navigation and large-list rendering` mesajıyla commit oluşturun.
5. **Push origin** yapın.
6. GitHub → **Actions** bölümünde `VocaDil PWA Yayınla` işinin yeşil tik ile tamamlandığını doğrulayın.
7. `https://emircanayd.github.io/VocaDil/` adresini iPhone/iPad Safari'de açın. Çevrimdışı kullanım için ilk açılışın internet bağlantısı açıkken tamamlanması gerekir.

Workflow dosyası mevcut başarılı akışı korur: `actions/checkout@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3` ve `actions/deploy-pages@v4`. `configure-pages` adımına `enablement: true` eklenmemiştir.


## v1.1 görsel ve Android uyum güncellemeleri

- Ana sekmeler arası geçişler daha yumuşak hale getirildi: kısa opacity geçişi ve çok hafif dikey giriş hareketi kullanılır. Yatay kayma ve blur efekti yoktur.
- Kelime listesi satırlarının arkasına koyu mavi/teal tonlarında, yavaşça hareket eden LED/aurora ışık alanları eklendi. Metin kontrastı ve mevcut kelime renkleri korunur.
- Alıştırma seçim ekranı ve kelime kartı/quiz çalışma yüzeylerinde hareketli renk geçişleri belirginleştirildi; koyu zemin korunur.
- Android'deki alt sistem çubuğunda görülebilecek açık renkli şerit riskini azaltmak için sayfa, PWA manifesti ve tarayıcı tema rengi aynı koyu arka plan rengine eşitlendi. CSS viewport arka planı da bu rengi kullanır.
- Uygulama sürümü `v1.1`, Service Worker cache anahtarı `vocadil-shell-v1.1-matching-inline-checks` olarak güncellendi.


## v1.1 — Uygulama Hakkında ekranı

- Uygulama Hakkında alt paneli, ana uygulamanın lacivert ve teal renkleriyle uyumlu özel bir cyberpunk/aurora görünümü aldı.
- Kontrollü camgöbeği, mavi ve mor ışık alanları, ince devre ızgarası ve düşük yoğunluklu animasyon eklendi.
- VocaDil simgesi yumuşak neon çerçeveyle vurgulandı; geliştirici bilgisi korundu.
- Açılış ekranı ve Uygulama Hakkında ekranındaki sürüm bilgisi `v1.1` olarak güncellendi.
- Service Worker önbelleği `vocadil-shell-v1.1-matching-inline-checks` olarak yenilendi. IndexedDB ve başlangıç yedeği değiştirilmedi.

## v1.1 — Son doğrulama düzeltmeleri

- Başlangıç yedeğinde 33 liste, 3.242 kaynak kelime kaydı ve 229 çalışma kaydı bulunur. Aynı listede aynı İngilizce kelime başlığına ait tekrarlar birleştirilip farklı Türkçe karşılıklar aynı kayıtta toplandığında 3.108 liste-içi benzersiz kelime kaydı kalır; diğer listelerdeki aynı kelimeler korunur.
- Başlangıç yedeğinde ve mevcut cihaz verilerinde aynı liste içindeki aynı İngilizce kelime başlığı tek kayıtta tutulur. Farklı Türkçe karşılıklar ` / ` ile birleştirilir; aynı anlam tekrar eklenmez. Farklı listelerdeki aynı kelimeler ayrı kalır. En son öğrenme durumu korunur; doğru/yanlış sayaçları birleştirilir.
- CSV dışa/içe aktarma dokuz alanı ortak kullanır; renk ve öğrenme durumu korunur. Tırnak, noktalı virgül, virgül ve satır sonu içeren hücreler doğru kaçışlanır. Aynı dosyada ve hedef listede aynı kelime başlığına ait farklı anlamlar mevcut kayda eklenir; tekrar anlamlar atlanır.
- JSON yedeği geri yüklenmeden önce kayıt kimlikleri, liste bağlantıları ve ayar anahtarları doğrulanır. Desteklenmeyen tema/sıralama/ses ayarları varsayılana alınır; bilinmeyen ayar anahtarları içe aktarılmaz. Güvensiz renk değerleri varsayılana alınır ve dinamik HTML özniteliklerinde kimlikler kaçışlanır.
- Daha önce v0.3.x sürümünü kullanmış cihazlarda başlangıç yedeği aktarım işareti zaten bulunuyorsa da çalışan bir defalık normalleştirme, mevcut kelimeleri aynı liste kuralına göre düzenler. İşlem tek IndexedDB transaction'ında yapılır; başarısızlıkta tüm değişiklikler geri alınır. İşaret sayesinde sonraki açılışlarda yeniden çalışmaz.
- Alıştırma kartı ve quiz cevaplarında hızlı çift dokunma engellenir. Veritabanı yazımı başarısız olursa sayaç artırılmaz ve kullanıcı aynı cevabı yeniden deneyebilir. Üçüncü `Tekrar Et` işleminde de sayaç, kayıt başarılı olduktan sonra tamamlanır.
- Kelime taşıma, CSV toplu aktarımı, yedek geri yükleme, liste istatistiği sıfırlama ve liste silme işlemleri tek IndexedDB transaction'ı içinde yürütülür; işlem başarısız olursa kısmi değişiklik bırakılmaz.
- Erken bitirilen alıştırmalarda başarı yüzdesi yalnızca cevaplanan sorular üzerinden hesaplanır; tamamlanmamış oturum tüm kelimeler tamamlanmış gibi gösterilmez.
- Görüntülenen uygulama sürümü `v1.1` olarak kalır. IndexedDB adı/sürümü, mevcut kayıt şeması, başlangıç yedeği ve GitHub Pages iş akışı değiştirilmez.

## v1.1 — kullanıcı uyarıları ve bilgilendirmeler

- Bir kelime başka bir listede de kayıtlıysa, ekleme engellenmeden küçük bir uyarı gösterilir; kayıt seçilen listeye de eklenir.
- CSV içe aktarmada başka listelerde zaten bulunan kelimeler tek bir kısa bildirimde belirtilir.
- Kelime taşıma sırasında hedefte bulunan tekrarlar kaynak listede bırakılır ve kullanıcıya bildirilir.
- Başlangıç yedeği yüklenemez veya çevrimdışı uygulama önbelleği kurulamazsa kullanıcıya küçük bir uyarı gösterilir.
- Kelime/listenin silinmesi, istatistiklerin sıfırlanması ve yedeğin mevcut verilerin yerine geri yüklenmesi gibi geri alınması zor işlemlerde koruyucu onaylar korunur.
- Uyarılar onay penceresi değildir; ekranı kaplamayan, kısa süre görünen bildirimlerdir.



## v1.1 — eşleştirme ve kullanım iyileştirmeleri

- Kelime Eşleştirme alıştırması eklendi. Beşerli gruplar hâlinde İngilizce kelime ve Türkçe karşılık eşleştirilir; son grupta tek eşleşme bırakılmaz.
- Kelime alanında otomatik büyük harf başlangıcı kapatıldı. Yazım sırasında aynı listedeki tekrar ve diğer listelerdeki mevcut kayıtlar küçük satır içi uyarıyla gösterilir.
- Kelimeye özel simge seçimi kaldırıldı; liste simgeleri korunur. Eski kayıtlardaki `wordIcon` alanları silinmez, görünümde varsayılan yer imi kullanılır.
- Uygulama Hakkında ekranından dekoratif kare çerçeveler, üst başlık şeridi ve “Digital Library” metni kaldırıldı; daha doğal mavi/mor arka plan kullanıldı.
- Liste seçici açıklama metni kaldırıldı ve aktif liste adının dikey kesilmesi önlendi.
- Alıştırma kartlarına her mod için ayrı, hafif renk geçişleri eklendi.
- Görüntülenen sürüm v1.1; Service Worker önbellek anahtarı `vocadil-shell-v1.1-matching-inline-checks` olarak güncellendi. IndexedDB adı, şeması ve başlangıç yedeği korunur.
