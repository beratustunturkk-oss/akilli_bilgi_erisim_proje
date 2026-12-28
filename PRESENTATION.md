# AkademikSearch — Sunum akışı

1. Problem: metin koleksiyonundan ilgili belgeleri sıralamak.
2. VSM: belge ve sorgu aynı terim uzayındadır.
3. TF-IDF: yerel frekans ve koleksiyon nadirliği.
4. SMART: ltc.ntc, nnc.atc ve ntc.ntc karşılaştırması.
5. L2: vektör uzunluğu etkisini azaltır; açıkken nokta çarpımı kosinüstür.
6. Canlı demo: sorgu, model seçimi, ilk 10 sonuç.
7. Deney laboratuvarı: MAP@10 grafiği, CSV ve uzun belge deneyi.
8. Sonuç: Cranfield üzerinde L2 açık ntc.ntc, 113 sorguda ltc.ntc modelini geçti, 44 eşitlik ve 68 kayıp görüldü.

## Sözlü savunma
- IDF neden kullanılır? Yaygın terimlerin etkisini azaltmak için.
- Seyrek vektör nedir? Sadece sıfır olmayan terim ağırlıkları saklanır.
- Normalizasyon neden önemlidir? Belge uzunluğunun tek başına skoru büyütmesini sınırlar.
- MAP nedir? Sorgu başına hesaplanan AP değerlerinin aritmetik ortalamasıdır.
- Veri gerçek mi? Türkçe demo sentetik. İngilizce Cranfield koleksiyonunda 1.400 belge ve 225 etiketli sorgu var.
