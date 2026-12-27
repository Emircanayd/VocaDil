# VocaDil v0.3 — güncelleme kurulumu

Bu paket, mevcut `Emircanayd/VocaDil` GitHub deposundaki v0.2 uygulamasını v0.3'e güncellemek içindir. Yeni repo oluşturmayın ve Pages ayarlarını değiştirmeyin.

## Güncellemeden önce

1. Uygulamada kişisel kelimeler eklediyseniz **Profil → Yedekle ve Geri Yükle → Yedek Oluştur** ile JSON yedeği alın.
2. Bilgisayarda GitHub Desktop'ın kullandığı yerel `VocaDil` repo klasörünü bulun.
3. Bu klasördeki `.git` klasörünü silmeyin. Paket zaten `.git` içermez.

## v0.3 dosyalarını uygulama

1. ZIP'i geçici bir klasöre çıkartın.
2. ZIP içindeki tüm dosya ve klasörleri (ör. `app.js`, `index.html`, `styles.css`, `sw.js`, `data`, `icons`, `.github`) yerel `VocaDil` repo klasörünün köküne kopyalayın.
3. Windows'un aynı adlı dosyaların üzerine yazma sorusunu onaylayın. `.git` klasörüne dokunmayın.
4. `.github/workflows/deploy-pwa.yml` dosyasının yerinde kaldığını ve `cp -R data _site/data` satırını içerdiğini doğrulayın.
5. GitHub Desktop → **Changes** bölümünde değişen dosyaları kontrol edin. Özellikle `.git` klasörünün değişiklik olarak görünmemesi gerekir.
6. Summary alanına `VocaDil v0.3 - practice UI and visual polish` yazın ve **Commit to main** butonuna basın.
7. **Push origin** yapın.

## Yayınlama kontrolü

1. GitHub → `Emircanayd/VocaDil` → **Actions** bölümünü açın.
2. `VocaDil PWA Yayınla` çalışmasının `deploy` adımının yeşil tik aldığını doğrulayın.
3. Yayın adresi: `https://emircanayd.github.io/VocaDil/`.
4. iPhone veya iPad'de uygulamayı tamamen kapatıp yeniden açın. `sw.js` önbellek anahtarı `vocadil-shell-v0.3-seed2` olarak güncellendiği için yeni uygulama dosyaları eski önbellekten ayrılır.

## v0.3'teki değişiklikler

- Alıştırma bitirme onayı artık tarayıcının standart confirm kutusu yerine VocaDil tasarımına uygun uygulama içi alt paneldir. **Devam Et** oturuma geri döner; **Bitir ve Kaydet** sonucu kaydeder.
- Kelime Kartları'nda **Tekrar Et** seçildiğinde kelime birkaç kart sonra yeniden sıraya girer. Bu işlem için toast/bildirim gösterilmez; üst üste mesajlar ekranı kaplamaz. Aynı kelimeye arka arkaya üçüncü kez tekrar denildiğinde o oturumda zor olarak işaretlenir.
- Açılış ekranındaki halka çizgileri kaldırıldı; mevcut mavi-yeşil arka planda yavaş ve düşük yoğunluklu LED ışık dalgaları bulunur.
- Aktif kelime listesi adı iPhone gibi dar ekranlarda üç nokta ile kesilmez; gerekirse satır kırarak tam gösterilir.
- Liste ayarları düğmesinde daha anlaşılır, standart dişli simgesi kullanılır.
- Ana ekran ve alıştırma alanında hafif geçiş/etkileşim animasyonları iyileştirildi.
- Service Worker cache adı `vocadil-shell-v0.3-seed2` olarak güncellendi.

## Verileri koruma

Kelime listeleri ve öğrenme kayıtları tarayıcının IndexedDB veritabanında saklanır. Bu güncelleme IndexedDB veritabanını silmez, sıfırlamaz veya başlangıç yedeğini yeniden içe aktarmaya zorlamaz. Başlangıç yedeği aktarım işareti aynı bırakılmıştır; böylece 3.242 kelime yeniden eklenmez. Safari/site verilerini silmek kişisel kelimeleri silebilir; düzenli yedek alın.

## Sonraki sürümlerde güncelleme yöntemi

1. Yeni sürüm ZIP'ini geçici klasöre çıkarın.
2. ZIP içeriğini mevcut yerel `VocaDil` repo klasörünün köküne kopyalayın; `.git` klasörünü koruyun.
3. GitHub Desktop'ta değişiklikleri inceleyin.
4. **Commit to main → Push origin** yapın.
5. GitHub Actions'ta `VocaDil PWA Yayınla` işinin başarılı olduğunu doğrulayın.

Pages kaynağı daima **GitHub Actions** kalır. **Deploy from a branch** yöntemine geçmeyin; workflow dosyasını silmeyin veya değiştirmeyin. Workflow, Compass'ta başarıyla kullanılan `configure-pages@v5` → `upload-pages-artifact@v3` → `deploy-pages@v4` akışını korur; `enablement: true` kullanmaz.

## Ek görsel iyileştirmeler

- Liste simgesi kataloğu 24 modern SVG simgeye çıkarıldı; liste düzenleme ekranında simgeler kısa Türkçe adlarıyla gösterilir.
- Kelime ekleme/düzenleme formuna 18 seçenekli kelime simgesi alanı eklendi. Eski kayıtlar otomatik olarak yer imi simgesiyle görünür; kelime verileri silinmez.
- Kelime ve liste renk paletleri genişletildi. Eski Android yedek renk indeksleri aynı renkleri korur.
- Ana sekmeler arasında Apple arayüzlerine benzer, kısa ve yönlü sayfa geçişleri; liste menülerinde yumuşak panel ve satır animasyonları eklendi.
- Service Worker cache anahtarı son v0.3 görsel güncellemesi için `vocadil-shell-v0.3-seed2` olarak artırıldı.
