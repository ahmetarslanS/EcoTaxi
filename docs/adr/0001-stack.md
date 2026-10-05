# ADR 0001 — Teknoloji yığını: Expo + Supabase

- **Durum:** Kabul edildi (2026-10-05)
- **Önceki karar:** Proje raporu (FENG 497) Flutter/Dart + Firebase (Firestore, Auth, FCM) + MVC öneriyordu.

## Bağlam

- Tek kod tabanıyla iOS ve Android; ekip TypeScript/React tarafında daha üretken.
- Veri doğası **ilişkisel**: kullanıcı ↔ yolculuk ↔ üyelik ↔ mesaj ↔ puan. Ana sorgu
  "şu noktaya X metre yakın, şu saat aralığında kalkan, dolu olmayan yolculuklar" — yani **coğrafi + zaman + join**.
- Bütçe ≈ 0. Kullanıcı kitlesi tek üniversite (birkaç bin kişi).
- Kapasite, katılım onayı, puanlama hakkı gibi kuralların istemciden bağımsız güvenilir olması gerekiyor.

## Karar

**Mobil:** Expo (React Native) + TypeScript + Expo Router. EAS ile bulut build/submit ve OTA güncelleme.

**Backend:** Supabase (Postgres + PostGIS, Auth, Realtime, Storage, Edge Functions).

**Bildirim:** Expo Push Service (ücretsiz; FCM/APNs'i arkada kendisi yönetir).

## Neden Firebase değil?

| Kriter                                   | Firestore                                                         | Supabase (Postgres)                                    |
| ---------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------ |
| Konum + zaman aralığı sorgusu            | Geohash hilesi gerekir, çok alanlı aralık sorgusu kısıtlı         | PostGIS `ST_DWithin` + index, tek SQL                  |
| İlişkisel veri (üyelik, puan ortalaması) | Denormalizasyon, Cloud Function ile senkron                       | Foreign key, trigger, transaction                      |
| Kural güvenliği                          | Security Rules (sınırlı mantık)                                   | RLS + PL/pgSQL trigger'lar                             |
| Maliyet modeli                           | Okuma/yazma başına — chat ve liste ekranları sayacı hızla artırır | Ücretsiz katmanda sabit; istek başına ücret yok        |
| Vendor lock-in                           | Yüksek                                                            | Açık kaynak Postgres; gerekirse kendi sunucuna taşınır |

## Maliyet (tahmini)

| Kalem         | Ücret                                                                                                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase Free | 0 ₺ — 500 MB DB, 50k aylık aktif kullanıcı. **Not:** 7 gün hareketsiz kalan free proje duraklatılır; canlıya çıkınca Pro ($25/ay) değerlendirilmeli.                                        |
| E-posta (OTP) | Supabase'in yerleşik SMTP'si saatte birkaç maille sınırlı → Resend vb. ücretsiz katman (≈3.000 mail/ay) bağlanmalı                                                                          |
| Expo EAS Free | 0 ₺ — aylık sınırlı build; yerel build (`expo run:ios`) sınırsız                                                                                                                            |
| Expo Push     | 0 ₺                                                                                                                                                                                         |
| Harita        | iOS: Apple Maps ücretsiz. Android: Google Maps SDK mobil haritası ücretsiz, API key gerekli. **Places Autocomplete ücretli** → yerine `places` tablosunda seçilmiş noktalar + haritadan pin |
| Mağaza        | Apple Developer $99/yıl, Google Play $25 tek sefer                                                                                                                                          |

## Raporla diğer farklar

- **Telefon doğrulaması kaldırıldı (MVP):** SMS ücretli. Üniversite e-postası + OTP kimlik için yeterli
  ve daha güçlü bir sinyal. Telefon, isteğe bağlı profil alanı.
- **Passenger/Driver alt sınıfları yok:** Rol yolculuk bazında (oluşturan / üye). Yolculuk tipi `taxi_share`
  veya `carpool` (özel araç).
- **MVC yerine** feature modülleri + TanStack Query (sunucu durumu) — React ekosisteminin doğal yapısı.
- **Admin use-case'leri** başlangıçta Supabase Dashboard + `reports` tablosu ile; ayrı admin paneli sonra.
- **Platform minimumları** raporda iOS 15+/Android 13+ idi; artık Expo SDK'nın desteklediği minimumlar
  geçerli (Android'de daha geniş cihaz desteği öğrenciler için önemli).

## Sonuçlar

- Şema ve iş kuralları `supabase/migrations/` içinde SQL olarak versiyonlanır; `scripts/db-smoke` ile test edilir.
- TS tipleri DB'den üretilir (`npm run db:types`).
- Supabase'in free katman duraklatma ve SMTP sınırları yayın öncesi ele alınmalı (PLAN Faz 6).
