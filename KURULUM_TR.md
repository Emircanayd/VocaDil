# VocaDil v1.1 — güncelleme paketi

Bu paket, mevcut `Emircanayd/VocaDil` GitHub deposundaki v1.0 sürümünü v1.1’e güncellemek içindir. Yeni repo oluşturmayın ve GitHub Pages ayarlarını değiştirmeyin.

## Güncelleme

1. Önce uygulamada **Profil → Yedekle ve Geri Yükle → Yedek Oluştur** üzerinden JSON yedeği alın.
2. ZIP'i geçici bir klasöre çıkartın.
3. ZIP içindeki tüm dosya ve klasörleri mevcut yerel `VocaDil` repo klasörünün köküne kopyalayın; Windows'un aynı adlı dosyaları değiştirme sorusunu onaylayın.
4. Yerel repo klasöründeki `.git` klasörüne dokunmayın. ZIP bu klasörü içermez.
5. GitHub Desktop → **Changes** bölümünde değişiklikleri kontrol edin. `.git` klasörü değişiklik olarak görünmemelidir.
6. Commit mesajı olarak `VocaDil v1.1 - matching practice and usability updates` yazıp **Commit to main** seçin.
7. **Push origin** yapın.

## v1.1 değişiklikleri

- Alıştırmalar ana ekranı ve aktif kart/quiz oturumları için daha canlı ama koyu temayı bozmayan mavi–turkuaz–mor LED/aurora arka plan animasyonu eklendi.
- Üstteki aktif liste adı tek satıra alındı; `Reading Passages 16` iPhone genişliğinde tam görünecek şekilde yazı ve boşluklar ayarlandı.
- Liste ayarları düğmesinin simgesi, paylaşılan örnekteki gibi 10 dişli çark siluetiyle değiştirildi.
- Alıştırmalar sayfasındaki `VOCADIL · STUDY` etiketi kaldırıldı.
- Büyük kelime listeleri için kademeli ön yükleme eklendi: ilk satırlar hemen çizilir, sıradaki 160 satır kaydırma konumuna yaklaşmadan DOM'a eklenir. Bu, 2.207 kelimelik İngilizce listesi gibi büyük listelerde ilk çizim yükünü düşürür.
- v0.4 ve v0.5 paketlerindeki önceki arayüz, performans ve hareket düzenlemeleri de pakete dahildir; bu pakette sürüm numarası `v1.1` ve Service Worker önbellek anahtarı `vocadil-shell-v1.1-matching-inline-checks` olarak güncellenmiştir.

## Yayınlama kontrolü

1. GitHub → `Emircanayd/VocaDil` → **Actions** sekmesini açın.
2. `VocaDil PWA Yayınla` çalışmasının başarılı (yeşil tik) olduğunu doğrulayın.
3. Yayın adresi: `https://emircanayd.github.io/VocaDil/`.
4. iPhone/iPad'de uygulamayı tamamen kapatıp yeniden açın. Yeni Service Worker cache adı `vocadil-shell-v1.1-matching-inline-checks` olduğu için yeni dosyalar eski önbellekten ayrılır.

## Veri güvenliği

- IndexedDB adı ve sürümü değiştirilmedi; mevcut kelime listeleri ve çalışma geçmişi aynı tarayıcı veritabanında kalır.
- `db.js` içindeki IndexedDB adı, sürümü ve mevcut kayıt şeması değiştirilmedi; yalnızca başlangıç yedeği aktarımındaki aynı-liste birebir tekrar yönetimi düzeltildi.
- Başlangıç yedeği `data/vocadil-initial-backup.json` değiştirilmedi. Daha önce aktarım işareti bulunan cihazlarda başlangıç aktarımı tekrar çalışmaz; temiz kurulumda aynı-liste birebir tekrarlar birleştirilerek aktarılır.
- GitHub Pages dağıtım yöntemi ve workflow yapısı değiştirilmedi. Pages kaynağı **GitHub Actions** kalmalıdır; **Deploy from a branch** seçilmemelidir.


### v1.1 ek iyileştirmeleri

- Defter, Alıştırma, İstatistik ve Profil sekmeleri arasında daha doğal ve yumuşak geçiş: kısa opaklık geçişi ve hafif dikey giriş; yatay kayma veya bulanıklık yok.
- Kelime satırlarının arkasında koyu temayı bozmayan hareketli mavi/teal ışık katmanları.
- Alıştırma menüsünde, kelime kartında ve quiz çalışma alanında daha görünür fakat düşük kontrastlı LED/aurora geçişleri.
- Android sistem alt çubuğunun açık renkli görünmesini önlemeye yardımcı olacak şekilde `theme-color`, manifest `theme_color` ve `background_color` koyu uygulama zeminiyle eşitlendi; `color-scheme` koyu olarak tanımlandı.
- Service Worker cache anahtarı `vocadil-shell-v1.1-matching-inline-checks` olarak güncellendi.


## v1.1 — Uygulama Hakkında teması

- Uygulama Hakkında alt paneline lacivert/teal tabanlı, mavi ve mor neon vurgulu cyberpunk/aurora tema eklendi. Ana uygulamanın renk dili korunur.
- Hafif animasyonlu ışık ve ince teknik ızgara desenleri yalnızca bu panele uygulanır.
- Açılış ekranı ve uygulama bilgisi sürümü `v1.1` olarak güncellendi.
- Service Worker önbellek anahtarı `vocadil-shell-v1.1-matching-inline-checks` olarak yenilendi. IndexedDB verileri ve başlangıç yedeği korunur.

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



## v1.1 — son arayüz ve alıştırma güncellemeleri

- Yeni Kelime Eşleştirme modu eklendi. Ekranda beşerli gruplar hâlinde iki sütun bulunur; İngilizce kelime ve Türkçe karşılık seçilir. Yanlış eşleşme kısa süre vurgulanır, doğru eşleşme öğrenme kaydını günceller.
- Kelime giriş alanında otomatik büyük harf kapatıldı. Kelime yazılırken aynı listede veya başka listelerde mevcutsa küçük satır içi uyarı gösterilir; farklı listede ekleme engellenmez.
- Kelimeye özel simge seçimi kaldırıldı. Liste simgeleri ve eski kayıtların verileri korunur.
- Uygulama Hakkında ekranı sadeleştirildi; başlık şeridi ve dekoratif kare çerçeveler kaldırıldı, daha doğal mavi/mor renk katmanları kullanıldı.
- Kelime listesi seçici üzerindeki açıklama metni kaldırıldı. Aktif liste adı tek satırda daha iyi sığacak ve dikey kesilmeyecek şekilde düzenlendi.
- Alıştırma kartlarına farklı renklerde yavaş ve hafif geçiş animasyonları eklendi.
- Uygulama sürümü v1.1 olarak güncellendi; Service Worker anahtarı `vocadil-shell-v1.1-matching-inline-checks` yapıldı. IndexedDB ve başlangıç yedeği değiştirilmedi.
