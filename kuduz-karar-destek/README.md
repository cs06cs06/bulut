# Kuduz temas karar desteği

Kuduz riskli temasla başvuran hastada kategoriye göre kuduz aşısı, immünglobulin, tetanoz, antibiyotik ve yara bakımı önerisi veren, aksayan aşı dozlarını yeniden planlayan web uygulaması.

**Kullanım:** `index.html` dosyasını tarayıcıda açın. Kurulum ve internet gerekmez (`motor.js` ve `arayuz.js` aynı klasörde olmalı). Girilen bilgiler kaydedilmez ve gönderilmez.

| Dosya | İçerik |
|---|---|
| `motor.js` | Tıbbi kuralların tamamı; arayüzden bağımsız |
| `arayuz.js`, `index.html` | Form, sonuç ekranı, rehber özeti |
| `test/motor.test.js` | Kural testleri: `node --test kuduz-karar-destek/test/motor.test.js` |

**Kaynak:** T.C. Sağlık Bakanlığı HSGM, *Kuduz Profilaksi Rehberi*, 2019 (Yayın No 1134). Koddaki sayfa ve SSS numaraları bu baskıya aittir. Geciken dozda aralıkların korunması için ACIP 2008 ve DSÖ 2018 kullanıldı. Rehberin çelişkili veya sessiz kaldığı yerler uygulamanın "Rehber özeti" bölümünde listelidir.

Rehber değişirse önce testleri, sonra `motor.js`'i güncelleyin. Uygulama hekim kararını destekler, yerine geçmez; klinik kullanımdan önce bir uzman tarafından gözden geçirilmelidir.
