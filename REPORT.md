# Teknik proje raporu — AkademikSearch
## 1. Amaç
Proje 3.1: VSM ve TF-IDF ile sıralı bilgi erişimi. Kullanıcı sorgusu ve belgeler aynı terim uzayında temsil edilir. Arayüz üç model ve L2 seçeneği sunar.
## 2. Veri ve yöntem
Demo 10 kategoride 30 sentetik eğitim metni kullanır. Bunlar yayınlanmış akademik makaleler değildir. Türkçe küçük harfe dönüştürme ve Unicode kelime ayrıştırma uygulanır. Her satır yalnızca mevcut terimleri saklayan sözlük biçiminde seyrek matristir. df, terimin bulunduğu belge sayısıdır; IDF=log10(N/df).
## 3. Algoritmalar
SMART üç karakteri TF, IDF ve normalizasyonu belirtir. n doğal frekans (IDF konumunda ağırlık yok), l=1+log10(tf), a=0.5+0.5*tf/max(tf), t=IDF, c=L2. ltc.ntc belgeye log TF ve IDF, sorguya doğal TF ve IDF uygular. nnc.atc belgede doğal TF ve IDF yok, sorguda artırılmış TF ve IDF kullanır. Baseline ntc.ntc her iki tarafa doğal TF*IDF uygular. Nokta çarpımı, iki vektör birim normluysa kosinüs benzerliğidir. Sıfır normlu vektörler güvenle işlenir. Normalizasyon kapalıysa uzun belgelerin tekrarları skoru yükseltebilir.
## 4. Mimari
docs/data.js veri; docs/engine.js seyrek vektör ve sıralama; docs/app.js arayüz; src/vsm.py Python referansı; experiments/run.js değerlendirme. Harici API veya ücretli servis gerekmez.
## 5. Deney tasarımı
On kategori sorgusu için ilk 10 sonuçta Precision@10, Recall@10 ve MAP@10 hesaplanır; kategori eşitliği alakalılık varsayımıdır. Her model hem normalizasyon açık hem kapalı denenir. Çalıştırma: node experiments/run.js. Bağımsız JavaScript hesaplamasıyla aynı koleksiyon ve formüller üzerinde elde edilen sonuçlar aşağıdadır. Otomatik test komutları README.md içindedir. Küçük ve sentetik veri gerçek dünya başarısını kanıtlamaz.
## 6. Ekip
Ahmet Berat Üstüntürk ve Ali Aşkın. Kod ve rapor hazırlığında yapay zekâ desteği kullanıldı.
## 7. Sınırlılıklar ve sonraki çalışma
Kök bulma, semantik eşleşme ve büyük ölçekli indeks optimizasyonu yoktur. Cranfield ile gerçek etiketli doğrulama bölüm 10’da sunulmuştur.
## 8. Kaynak
Ders proje kataloğu, Proje 3.1, s. 6. Manning, Raghavan ve Schütze, Introduction to Information Retrieval, 2008, bölüm 6.

## 9. Deney sonuçları

| Model | L2 | P@10 | R@10 | MAP@10 |
|---|---|---:|---:|---:|
| ltc.ntc | Açık | 0.300 | 1.000 | 1.000 |
| ltc.ntc | Kapalı | 0.300 | 1.000 | 1.000 |
| nnc.atc | Açık | 0.300 | 1.000 | 1.000 |
| nnc.atc | Kapalı | 0.300 | 1.000 | 1.000 |
| basic | Açık | 0.300 | 1.000 | 1.000 |
| basic | Kapalı | 0.300 | 1.000 | 1.000 |

Kategori temelli sorgular kolaydır; eşit veya yakın sonuçlar modellerin eşdeğerliğini kanıtlamaz. Deney verisi ve sorgular experiments/results.json dosyasındadır.

## 10. Gerçek akademik benchmark
Cranfield: 1.400 İngilizce havacılık dokümanı, 225 sorgu, 1.612 pozitif qrel, 7.472 terim. Türkçe demo ayrıdır. İngilizce küçük harf dönüşümü kullanılır. Qrel dosyası ardışık sorgu numaralarıyla eşleştirilir; orijinal XML kimliği saklanır. MAP@10 paydası min(10, ilgili belge sayısı). Deney: `node experiments/cranfield.js`. Kaynak: docs/cranfield/SOURCE.md.

| Model | L2 | P@10 | R@10 | MAP@10 | MRR@10 |
|---|---|---:|---:|---:|---:|
| ltc.ntc | Açık | 0.1996 | 0.3376 | 0.2048 | 0.4565 |
| ltc.ntc | Kapalı | 0.1924 | 0.3400 | 0.1934 | 0.4429 |
| nnc.atc | Açık | 0.2009 | 0.3362 | 0.2118 | 0.4561 |
| nnc.atc | Kapalı | 0.1751 | 0.2964 | 0.1793 | 0.4589 |
| basic | Açık | 0.2249 | 0.3730 | 0.2334 | 0.4882 |
| basic | Kapalı | 0.1969 | 0.3360 | 0.1971 | 0.4670 |

Basit TF-IDF en yüksek MAP@10 değerini verdi. Üç modelde de normalizasyon MAP@10'u artırdı. Sonuçlar bu koleksiyona özgüdür; kök bulma ve stop-word filtreleme uygulanmadı. Node betiği tüm deney koşullarını yeniden üretir; 28 Aralık 2026 yerel klon testinde sayısal sonuçlar referansla eşleşti.

## 11. Kontrollü uzun belge deneyi
`node experiments/length.js` sorgusu robot sensör. A kısa belge; B sorgu terimlerini 30 kez ve ek bilgi terimlerini 20 kez tekrar eden uzun belge; C ilgisiz belge. A ve B başlık etiketleri de indekslenir.

| SMART | L2 | A skoru | B skoru | B/A oranı | İlk |
|---|---|---:|---:|---:|---|
| ltc.ntc | Kapalı | 0.0620 | 0.1536 | 2.48 | B |
| ltc.ntc | Açık | 0.4627 | 0.3550 | 0.77 | A |
| nnc.atc | Kapalı | 0.3522 | 10.5655 | 30.00 | B |
| nnc.atc | Açık | 0.8165 | 0.8319 | 1.02 | B |
| ntc.ntc | Kapalı | 0.0620 | 1.8605 | 30.00 | B |
| ntc.ntc | Açık | 0.4627 | 0.4841 | 1.05 | B |

L2, tekrar kaynaklı avantajı büyük ölçüde azaltır. Log TF ile birleştiğinde A öne geçer; diğer modellerde B az farkla öndedir. L2'nin her zaman kısa belgeyi öne çıkaracağı veya alakalılığı artıracağı söylenemez. Cranfield'de MAP@10 ltc.ntc için 0.0114, nnc.atc için 0.0325, ntc.ntc için 0.0363 artmıştır. Baseline L2 açıkken ltc.ntc'ye göre 0.0286 MAP@10 puanı öndedir; veri seti ve ön işleme yöntemiyle sınırlı bulgulardır.

## 12. Teslim bilgileri
Ahmet Berat Üstüntürk ve Ali Aşkın. Öğrenci numaraları öğretim elemanına sunulan teknik rapordadır.
GitHub: https://github.com/beratustunturkk-oss/akilli_bilgi_eri-im_proje
Teslim tarihi: 30 Aralık 2026.

## 13. Sorgu bazında karşılaştırma ve uzunluk etkisi

Aynı sorgudaki AP@10 farkını ölçtük. İlk üç satırda L2 açık ve kapalı koşullarını karşılaştırdık. Son satırda her iki modelde L2 açıktır.

| Karşılaştırma | Kazanç | Eşit | Kayıp | MAP@10 farkı |
|---|---:|---:|---:|---:|
| ltc.ntc açık / kapalı | 91 | 42 | 92 | +0,0114 |
| nnc.atc açık / kapalı | 94 | 39 | 92 | +0,0325 |
| ntc.ntc açık / kapalı | 112 | 36 | 77 | +0,0363 |
| ntc.ntc / ltc.ntc | 113 | 44 | 68 | +0,0286 |

İlk 10 sonuçtaki ortalama belge uzunluğu L2 açılınca ltc.ntc için 238,7 terimden 146,1'e, nnc.atc için 286,2'den 135,1'e ve ntc.ntc için 251,5'ten 161,7'ye düştü. Başlık ve gövde tekrarları sayıldı. ltc.ntc'de kayıp sayısı kazanç sayısını bir aşıyor. Buna rağmen ortalama artıyor çünkü kazanılan toplam AP kaybedilenden fazla. Uzunluğun azalması tek başına alakalılığı kanıtlamaz.

[1.350 sorgu ölçümü ve sıralı belge kimlikleri](docs/cranfield/per-query.csv). AP farkı 1e-12 veya altındaysa mutlak değerde eşit saydık. Bu karşılaştırma betimseldir.
