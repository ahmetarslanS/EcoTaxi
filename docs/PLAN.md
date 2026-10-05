# EcoTaxi Yol Haritası

Rapordaki artımlı (incremental) model korunuyor: her faz kendi başına çalışan, test edilebilir bir sürüm.
Her fazın sonunda `npm run check` ve `npm run db:smoke` yeşil olmalı; mümkünse TestFlight / Internal Testing'e çıkılır.

Durum: ✅ bitti · 🟡 devam ediyor · ⬜ başlanmadı

---

## Faz 0 — Altyapı ✅

- [x] Expo SDK 57 + TypeScript + Expo Router iskeleti, feature tabanlı klasör yapısı
- [x] Supabase CLI, `supabase/config.toml` (e-posta doğrulama açık, OTP şablonları)
- [x] İlk migration: profiller, yolculuklar, üyelikler, mesajlar, puanlar, şikâyet/engelleme, push token, `search_rides`, hesap silme
- [x] RLS + trigger'larla iş kuralları; `scripts/db-smoke` senaryo testleri
- [x] ESLint, Prettier, Jest, GitHub Actions CI
- [x] TR/EN i18n, açık/koyu tema, marka rengi

## Faz 1 — Kimlik ve Profil 🟡

Rapor FR-1, FR-2 · Hedef: Üniversite e-postasıyla kayıt olup giriş yapabilmek.

- [x] Kayıt (ad, üniversite e-postası, şifre) — yalnızca `@std.ieu.edu.tr` / `@ieu.edu.tr` (DB'de zorunlu)
- [x] 6 haneli kodla e-posta doğrulama, kodu tekrar gönderme
- [x] Giriş, şifremi unuttum (kod + yeni şifre), çıkış
- [x] Profil ekranı, uygulama içi hesap silme
- [ ] **(Sen)** Supabase'de hosted proje aç, `.env.local` doldur, migration'ları `supabase db push` ile uygula
- [ ] Özel SMTP (Resend free) — Supabase yerleşik SMTP canlı kullanım için yetersiz
- [ ] Profil düzenleme + avatar (Supabase Storage, boyut sınırlı bucket + RLS)
- [ ] KVKK aydınlatma metni + kayıt ekranında onay kutusu
- [ ] Gerçek cihazda dev build ile uçtan uca test (`npm run ios` / `npm run android`)

## Faz 2 — Yolculuk Oluşturma ve Listeleme ⬜

Rapor FR-3, FR-4 · Mockup: Şekil 12, 13, 14

- [ ] `places` koordinatlarını sahada/haritada doğrula, gerekirse nokta ekle
- [ ] Yolculuk oluştur: **IEU'ya / IEU'dan** geçişi (mockup'taki "TO IUE / FROM IUE"), kayıtlı noktadan seç veya haritadan pin, tarih-saat, kapasite, tahmini ücret, not
- [ ] Kişi başı ücret gösterimi (toplam ücret ÷ dolu koltuk)
- [ ] Liste: yaklaşan yolculuklar, yön ve gün filtresi (mockup'taki tarih şeridi), çek-yenile
- [ ] Detay: rota haritası (`react-native-maps`), üyeler, oluşturanın puanı
- [ ] Katılma isteği → oluşturan onaylar/reddeder; üye ayrılabilir; oluşturan düzenler/iptal eder
- [ ] "Yolculuklarım" (oluşturduklarım + katıldıklarım)

## Faz 3 — Arama ve Eşleştirme ⬜

Rapor FR-7, "Effective Search and Matchmaking"

- [ ] `search_rides` RPC ile konum + zaman aralığı araması, mesafe gösterimi
- [ ] Eşleşme yoksa "Bu rota için yolculuk açılınca haber ver" (kayıtlı arama → bildirim)
- [ ] Yaygın rotalar için tek dokunuşla arama (son aramalar)

## Faz 4 — Sohbet ve Bildirimler ⬜

Rapor FR-5 · Mockup: Şekil 15

- [ ] Yolculuk başına grup sohbeti (Supabase Realtime), yalnızca onaylı üyeler
- [ ] Mesajlar sekmesi: yolculuk sohbetleri, okunmamış rozeti
- [ ] Push bildirimleri (Expo Push + DB webhook → Edge Function): katılma isteği, onay/ret, yeni mesaj, kalkıştan 30 dk önce hatırlatma
- [ ] Arama/e-posta: telefon yalnızca kullanıcı paylaşırsa (`tel:` / `mailto:` link)

## Faz 5 — Puanlama, Güvenlik, Geçmiş ⬜

Rapor FR-6, "Feedback and Ratings", "User Verification and Safety"

- [ ] Kalkıştan sonra yolculuğun otomatik "tamamlandı" olması (pg_cron) — oluşturan elle de kapatabilir
- [ ] Tamamlanan yolculuk sonrası üyeleri 1–5 yıldız + yorumla puanlama
- [ ] Kullanıcı şikâyet etme / engelleme (App Store kuralı 1.2 için zorunlu)
- [ ] Yolculuk geçmişi
- [ ] Moderasyon: başlangıçta Supabase Dashboard'dan `reports` takibi

## Faz 6 — Yayına Hazırlık ⬜

- [ ] Uygulama ikonu, splash, mağaza görselleri
- [ ] EAS Build profilleri (development / preview / production), TestFlight + Play Internal Testing
- [ ] Gizlilik politikası sayfası, mağaza veri beyanları
- [ ] Hata takibi (Sentry free tier)
- [ ] Supabase: free projenin 7 gün hareketsizlikte duraklaması → canlıda Pro planı kararı
- [ ] **Hukuki kontrol:** Özel araçla ücret karşılığı yolcu taşıma Türkiye'de ticari taşımacılık
      sayılabilir. `carpool` tipi yalnızca "masraf paylaşımı" olarak sunulmalı veya hukuki görüş alınana
      kadar kapalı tutulmalı (raporun risk analizindeki "Legal and regulatory compliances" maddesi).

## Sonrası (fikir havuzu)

- **CO₂ / para tasarrufu sayacı** — "Bu dönem paylaşarak X kg CO₂ ve Y ₺ tasarruf ettin" (projenin "eco" vurgusu)
- **Tekrarlayan yolculuklar** — "Her Pzt/Çar 08:15 Üçkuyular → IEU"
- **Ders programına göre öneri** — kullanıcının ders saatlerine uygun yolculukları öne çıkarma
- **Kadınlara özel yolculuk** — şema alanı (`women_only`) hazır; profil cinsiyet beyanı ve kurallar netleşince açılır
- Kampüs kapısı/otopark doluluk bilgisi, diğer üniversitelere açılma (`allowed_email_domains` tablosu hazır)

---

## Rapora göre güncellenen kararlar

Ayrıntı: [`docs/adr/0001-stack.md`](adr/0001-stack.md)

| Rapor                            | Şimdi                                                | Neden                                              |
| -------------------------------- | ---------------------------------------------------- | -------------------------------------------------- |
| Flutter / Dart                   | Expo (React Native) + TypeScript                     | Ekip tercihi, EAS ile OTA güncelleme               |
| Firebase (Firestore, Auth, FCM)  | Supabase (Postgres + PostGIS) + Expo Push            | Konum/zaman sorgusu, ilişkisel veri, sabit maliyet |
| MVC                              | Feature modülleri + TanStack Query                   | React ekosisteminin doğal yapısı                   |
| E-posta **ve** telefon doğrulama | Yalnızca üniversite e-postası (OTP)                  | SMS ücretli; e-posta zaten üniversite kimliği      |
| Passenger / Driver sınıfları     | Yolculuk bazında rol + `taxi_share` / `carpool` tipi | Aynı kişi bir gün yolcu, ertesi gün sürücü         |
| Gantt 2023–2024                  | Bu dosyadaki fazlar                                  | —                                                  |
