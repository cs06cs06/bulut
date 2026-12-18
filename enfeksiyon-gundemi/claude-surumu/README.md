# Enfeksiyon Gündemi · anahtarsız sürüm

Eski düzen (GitHub Actions + Cloudflare + Claude API) Claude API anahtarı geçersiz olduğu için
her çalıştırmada "Değerlendir" adımında düşüyordu. Bu klasördeki tek sayfa aynı işi API anahtarı olmadan yapar:

- **Yayınlar:** claude.ai'daki PubMed ve bioRxiv/medRxiv bağlayıcıları üzerinden, sayfa her açıldığında canlı çekilir
  (1. ve 2. katman enfeksiyon dergileri, genel tıp dergilerinde enfeksiyonla ilgili olanlar, Türkiye adresli yayınlar,
  medRxiv'de enfeksiyon/HIV/epidemiyoloji ön baskıları).
- **Yapay zekâ editörü:** sayfayı açan kişinin kendi Claude hesabıyla çalışır (artifact `sample` yeteneği); triyaj,
  Türkçe başlık ve not, "Editörün notu", istek üzerine editör yazısı ve "Akışa sor".
- **Yapay zekâ yokken:** dergi katmanı, yayın türü ve Türkiye bağlantısına göre kural tabanlı sıralama.
- **Barındırma:** claude.ai artifact olarak (ücretsiz, varsayılan olarak yalnızca sahibine açık).

Eski `pipeline/`, `web/` ve iş akışlarına dokunulmadı.
