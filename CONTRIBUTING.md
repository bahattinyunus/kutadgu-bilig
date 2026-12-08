# Katkı Rehberi (Contributing Guide)

**Kutadgu Bilig: Devlet Aklı, Adalet ve Erdem Külliyatı** deposuna yapacağınız her türlü filolojik düzeltme, beyit eklemesi, kavramsal yorum ve teknik geliştirme katkısını memnuniyetle karşılıyoruz. Depo bütünlüğünü ve akademik güvenilirliği korumak için lütfen aşağıdaki kurallara uyun.

---

## 1. Filolojik Doğruluk ve Kaynak Standardı

Kutadgu Bilig metinleri üzerinde çalışırken bilimsel titizlik esastır:

1. **Temel Neşir Esası:** Karahanlı Türkçesi metinler, beyit numaraları ve anlam aktarımları için **Reşit Rahmeti Arat** neşri (*Kutadgu Bilig I: Metin*, TDK 1947; *Kutadgu Bilig II: Çeviri*, TTK 1959; *Kutadgu Bilig III: İndeks*, TKAE 1979) esas alınır.
2. **Kesin Olmayan Beyit Numarası Yazmama Kuralı:**
   * Arat neşrinden bizzat doğrulamadığınız hiçbir beyte **kesin beyit numarası yazmayın** veya numarayı tahmini olarak uydurmayın.
   * Henüz tek tek beyit numarası doğrulanmamış seçkilerde numara alanını boş bırakın ya da açıkça `Arat neşrinde doğrulama bekliyor` / yaklaşık aralık biçiminde belirtin; yanlış beyit numarası vermektense numarasız bırakmak tercih edilir.
3. **Transkripsiyon Tutarlılığı:** Karahanlıca metinlerde depo içi yazım birliğini koruyun (bkz. [Karahanlı Türkçesi Seçme Beyitler](beyitler/karahanli-turkcesi/secme-beyitler.md) ve [05 — Kavram Sözlüğü](docs/05-kavram-sozlugu.md)).
4. **Akademik Kaynak Gösterimi:** Tarihsel veya karşılaştırmalı yorum eklerken [Akademik Referanslar](kaynakca/akademik-referanslar.md) içindeki standart eserlere atıf yapın.

---

## 2. Yeni Beyit ve Yorum Ekleme Kuralları

* **Günümüz Türkçesi Seçkileri (`beyitler/gunumuz-turkcesi/`):** Yeni beyitleri konusuna uygun dosyaya ekleyin; aktarımı sade, anlaşılır ve Arat çevirisine sadık tutun.
* **Karahanlıca Seçki (`beyitler/karahanli-turkcesi/secme-beyitler.md`):** Her eklemede şu üç katmanı birlikte verin:
  1. Doğrulanmış beyit numarası ve tema başlığı,
  2. Karahanlı Türkçesi (Hakaniye Lehçesi) iki dize metin,
  3. Günümüz Türkçesi aktarımı (gerekirse kısa kavramsal not).
* **Analiz Belgeleri (`docs/`):** Mevcut anlatım tonunu (akademik, sistem odaklı, anlaşılır Türkçe) ve göreceli markdown bağlantılarını koruyun. Yeni bir dosya veya görsel eklendiğinde yalnızca depoda gerçekten var olan dosyalara bağlantı verin.
* **Karakter Kodlaması:** Tüm metin, veri ve SVG dosyalarını mutlaka **UTF-8** olarak kaydedin.

---

## 3. Depo Doğrulama ve Testleri Çalıştırma

Değişikliklerinizi göndermeden (Pull Request açmadan) önce depo bütünlüğü doğrulama betiğini ve birim testlerini çalıştırın:

```bash
python tools/validate_repo.py
python -m unittest discover -s tests
```

Kontrol etmeniz gereken başlıca noktalar:
* Markdown dosyalarındaki göreceli bağlantıların kırık olmaması,
* Veri dosyalarındaki (`data/`) şema ve beyit tutarlılığının korunması,
* SVG görsellerinin (`assets/`) geçerli XML yapısında olması (`&` yerine `&amp;` kullanımı, kapalı etiketler ve `xmlns="http://www.w3.org/2000/svg"`).

---

## 4. Çekme İsteği (Pull Request) Süreci

1. Depoyu forklayın ve anlamlı bir dal (*branch*) oluşturun (ör. `feat/yeni-beyitler` veya `fix/kaynakca-duzeltme`).
2. Değişikliklerinizi yapın ve yukarıdaki doğrulama komutlarını çalıştırıp tüm testlerin geçtiğinden emin olun.
3. PR açıklamanızda eklediğiniz veya düzenlediğiniz beyitlerin kaynağını (ör. *Arat, Metin, s. ..., b. ...*) kısaca belirtin.
4. Lisans uyumluluğu için [LICENSE](LICENSE) ve atıf bilgisi için [CITATION.cff](CITATION.cff) dosyalarını inceleyin.

---

**Ana Sayfa:** [README.md](README.md)
