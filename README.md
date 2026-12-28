# AkademikSearch — VSM ve TF-IDF Arama Motoru

Akıllı Bilgi Erişim Sistemleri ve Metin Analitiği • Proje 3.1

Seyrek vektör uzayı modeli, TF-IDF, SMART (ltc.ntc, nnc.atc ve ntc.ntc) ve kosinüs benzerliğiyle sıralı arama. Türkçe demo ve Cranfield İngilizce benchmark koleksiyonu ayrı ayrı kullanılabilir.

## 1. Gereksinimler

- Git, Python 3.10+ (3.12 ile doğrulandı), güncel Chrome/Edge/Firefox.
- Node.js 20+ yalnızca JavaScript testleri ve deneyleri için gereklidir.
- Uygulama herhangi bir harici Python/npm paketi, API anahtarı, .env, veritabanı veya GPU gerektirmez.
- Küçük benchmark (~1,7 MB) ve demo metinleri depoya dahildir; ayrı veri indirme zorunlu değildir.

## 2. İndirme ve kurulum

```bash
git clone https://github.com/beratustunturkk-oss/akilli_bilgi_eri-im_proje.git
cd akilli_bilgi_eri-im_proje
```

Windows PowerShell:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m http.server 8000 --bind 127.0.0.1 --directory docs
```

macOS / Linux:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Tarayıcıda **http://127.0.0.1:8000/** adresini açın. Deney paneli: http://127.0.0.1:8000/analysis.html . Sunucuyu Ctrl+C ile kapatabilirsiniz. 8000 portu doluysa örneğin 8001 kullanın ve adresi değiştirin. HTML dosyasını çift tıklamak yerine HTTP sunucusu kullanın; Cranfield JSON dosyaları fetch ile yüklenir.

## 3. Demo

1. Türkçe demo veri setinde `arama motoru tf idf` sorgusunu yazın.
2. Cranfield veri setini seçip `wing aerodynamics` sorgusunu deneyin.
3. Modeli ve L2 normalizasyonunu değiştirerek ilk 10 sonucu karşılaştırın.
4. Deney laboratuvarında Cranfield sonuçları, Türkçe demo ölçümleri, CSV ve uzun belge karşılaştırmasını inceleyin.

## 4. Otomatik testler ve deneyleri yeniden üretme

Proje kökünde ayrı bir terminal açıp Node.js 20+ ile:

```bash
node --test tests/*.test.js
node experiments/run.js
node experiments/cranfield.js --save
node experiments/verify.js
node experiments/length.js
```

PowerShell'de wildcard genişletme sorunu yaşanırsa `node --test tests/engine.test.js tests/cranfield.test.js tests/weights.test.js tests/metrics.test.js` komutunu kullanın.

Python testi (Windows: `.\.venv\Scripts\python.exe`; macOS/Linux: `.venv/bin/python`):

```bash
python -m unittest discover -s tests
```

Bu komutta python yerine yukarıdaki sanal ortam yürütülebilir dosyasını kullanabilirsiniz. Cranfield çalıştırması 225 sorgu × üç model × iki L2 koşulu ölçer. `--save` kaydedilmiş JSON'u yeniler; verify.js Git'teki referans değerlerle 1e-9 toleransta karşılaştırır. Türkçe demo sonuçları gerçek dünya performansının kanıtı değildir.

## 5. Depo yapısı

| Konum | İşlev |
|---|---|
| docs/index.html, docs/app.js | Arama arayüzü |
| docs/engine.js | Seyrek VSM, SMART ağırlıkları ve sıralama |
| docs/analysis.html, docs/analysis.js | Deney paneli |
| docs/cranfield | Benchmark verisi, kaynak bilgisi ve sonuçlar |
| src/vsm.py | Bağımsız Python referans motoru |
| experiments/ | Tekrarlanabilir deneyler |
| tests/ | Otomatik birim ve veri bütünlüğü testleri |
| REPORT.md | Teknik yöntem ve sonuçlar |

## 6. Ekip ve teslim

Ahmet Berat Üstüntürk • Ali Aşkın. Öğrenci numaraları öğretim elemanına sunulan teknik rapordadır. Proje 3.1. Son teslim: 30 Aralık 2026.

Teknik raporun kaynakları: REPORT.md ve docs/cranfield/SOURCE.md. Kaynak kod ve rapor hazırlığında yapay zekâ desteği kullanılmıştır.

## 7. Sorgu bazında analiz

İlk sonucun altındaki “Bu skor nasıl hesaplandı?” bölümünde ortak terimlerin sorgu ve belge ağırlıklarını inceleyin. Deney panelindeki [Cranfield CSV](docs/cranfield/per-query.csv) dosyasında query sorgunun sıra numarasıdır. basic, ntc.ntc modelidir. norm L2 ayarını, tokens ilk on belgenin ortalama terim sayısını, ids sıralı belge kimliklerini gösterir. `node experiments/cranfield.js --save` hem CSV'yi hem de karşılaştırma tablosunu yeniden üretir.
