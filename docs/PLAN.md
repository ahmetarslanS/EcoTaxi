# EcoTaxi Yol Haritası

Rapordaki artımlı (incremental) model korunuyor: her faz kendi başına çalışan, test edilebilir bir sürüm.
Her fazın sonunda `npm run check` ve `npm run db:smoke` yeşil olmalı; mümkünse TestFlight / Internal Testing'e çıkılır.

Durum: ✅ bitti · 🟡 devam ediyor · ⬜ başlanmadı

İlgili belgeler: [Tasarım ilkeleri](DESIGN.md) · [Mağaza uyumu](STORE_COMPLIANCE.md) · [Teknoloji kararı](adr/0001-stack.md)

---

## Faz 0 — Altyapı ✅

- [x] Expo SDK 57 + TypeScript + Expo Router, feature tabanlı yapı
- [x] Supabase şeması, RLS + trigger'larla iş kuralları, `scripts/db-smoke` (kendini doğrulayan SQL senaryoları)
- [x] ESLint, Prettier, Jest, GitHub Actions CI
- [x] TR/EN i18n, açık/koyu tema

## Faz 1 — Kimlik, Profil, Çok Üniversite 🟡

- [x] **Çok üniversiteli şema:** `universities`, `university_domains`, `allowed_emails`; kullanıcı, nokta ve yolculuk
      üniversiteye bağlı; RLS ile üniversiteler birbirini görmez. İlk kiracı: İEÜ (`std.ieu.edu.tr`, `ieu.edu.tr`)
- [x] **Şifresiz giriş:** e-postaya 6 haneli kod (SMS yok). Şifreyle giriş ikincil yol (mağaza demo hesabı için)
- [x] Kayıtta Kullanım Koşulları + KVKK onayı (sürümüyle kaydediliyor)
- [x] Profil: kişisel bilgiler (ad, isteğe bağlı telefon ve cinsiyet), hesap silme, yasal metinler
- [x] Gizlilik: telefon/cinsiyet başkalarına kapalı (sütun yetkisi), telefon yalnızca aynı yolculuktaki onaylı üyelere
- [x] Marka ikonu, splash, tasarım sistemi ([DESIGN.md](DESIGN.md))
- [ ] **(Sen)** Hosted Supabase'e migration'ları uygula — komutlar aşağıda
- [ ] **(Sen)** Özel SMTP: hosted Supabase'in varsayılan e-postası yalnızca proje ekibine mail atar; öğrencilere
      kod gitmesi için Resend (ücretsiz katman) + alan adı gerekli
- [ ] Profil fotoğrafı (Supabase Storage) — isteğe bağlı, sonra
- [x] iOS simülatörde arayüzden uçtan uca kayıt (AXe ile)
- [ ] Android emülatör + gerçek cihaz testi

## Faz 2 — Yolculuklar ✅ (ilk sürüm)

Rapor FR-3, FR-4 · Mockup: Şekil 12, 13, 14

- [x] Keşfet: Kampüse/Kampüsten, 7 günlük gün şeridi, yolculuk kartları, çek-yenile, boş durum
- [x] Oluştur: yön, kayıtlı noktadan seçim, native tarih/saat, kişi sayısı, taksi/özel araç, tahmini ücret ve kişi başı pay
- [x] **Özel araçta ücret yok** (DB kısıtı + koşullar + şikâyet nedeni)
- [x] **Kadınlara özel yolculuk:** yalnızca profilinde "Kadın" olanlar oluşturur, görür, katılır (RLS + trigger)
- [x] **Tekrarlayan yolculuk:** gün seçimi + bitiş tarihi (en çok 120 gün); pg_cron önümüzdeki 7 günü sürekli üretir; seriyi durdurma
- [x] Detay: rota, ayrıntılar, düzenleyen ve katılımcılar (puanlarıyla), katılma isteği → kabul/ret, ayrılma, iptal
- [x] Yolculuklarım: yaklaşan/geçmiş, bekleyen istek rozeti
- [x] Şikâyet ve engelleme
- [x] Geçmiş yolculukların otomatik kapanması (pg_cron, 15 dk'da bir)
- [ ] `places` koordinatlarını haritada doğrula, nokta listesini genişlet

## Faz 3 — Arama ve Harita ⬜

- [ ] Harita (`expo-maps`; Android için Google Maps API anahtarı) — detayda rota, oluştururken pin
- [ ] Konuma yakın yolculuk araması (`search_rides` RPC hazır)
- [ ] "Bu rota için yolculuk açılınca haber ver" (kayıtlı arama → bildirim)

## Faz 4 — Sohbet ve Bildirimler 🟡

Rapor FR-5 · Mockup: Şekil 15

- [x] Yolculuk başına gerçek zamanlı grup sohbeti (Supabase Realtime), yalnızca onaylı üyeler
- [x] Sistem mesajları (katıldı / ayrıldı / iptal), okunmamış sayacı, "Yolculuklarım" sekmesinde rozet
- [x] Mesajı şikâyet etme / göndereni engelleme (uzun bas), engellenenin mesajları gizli
- [x] Onaylı üyeleri telefonla arama (`ride_contacts`)
- [x] Bildirim kuyruğu (`notifications`): katılma isteği, kabul/ret, yeni mesaj (yolculuk başına dakikada 1),
      iptal, kalkıştan ~30 dk önce hatırlatma; metin alıcının diline göre
- [x] Push teslimi: DB → Expo Push API (pg_net), sunucu/secret yok; bildirime dokununca ilgili ekran açılır
- [x] İzin, ilk yolculuk oluşturma/katılma anında kendi açıklamamızla isteniyor
- [ ] **(Sen)** Expo hesabı + `npx eas-cli init` → `projectId` (ücretsiz). Bu olmadan cihaz push token'ı alınamaz
- [ ] **(Sen)** Android push: Firebase projesi (yalnızca FCM, ücretsiz) → `google-services.json` + FCM V1 anahtarını EAS'a yükle
- [ ] **(Sen)** iOS push: Apple Developer hesabı ($99/yıl) → APNs anahtarı EAS'a. iOS simülatörü uzak push almaz
- [ ] Uygulama içi bildirim listesi (tablo hazır)

## Faz 5 — Puanlama ⬜

- [ ] Tamamlanan yolculuktan sonra 1–5 yıldız + yorum (tablo, RLS ve ortalama trigger'ı hazır)
- [ ] Engellenenler listesi ve engeli kaldırma

## Faz 6 — Yayına Hazırlık ⬜

Ayrıntılı liste: [STORE_COMPLIANCE.md](STORE_COMPLIANCE.md)

- [ ] Alan adı → destek e-postası, gizlilik/koşullar/hesap silme sayfaları
- [ ] Yasal metinlerin hukuki incelemesi
- [ ] Mağaza demo hesabı (`allowed_emails`)
- [ ] EAS Build profilleri, TestFlight, Play kapalı test (≥12 kişi, 14 gün)
- [ ] App Privacy / Data safety formları, yaş derecelendirmesi
- [ ] Sentry (free) hata takibi
- [ ] Supabase Free'nin 7 gün hareketsizlikte duraklaması → canlıda Pro planı kararı

## Fikir havuzu

- Ders programına göre yolculuk önerisi
- Kampüs liderlik tablosu (en çok CO₂ tasarrufu sağlayan bölümler)
- Diğer üniversitelerin eklenmesi: `universities` + `university_domains` + `places` için tek bir migration yeter

---

## Hosted Supabase kurulumu (bir kez)

```bash
npx supabase login                                      # tarayıcıda onay
npx supabase link --project-ref blijvanliuevpollgaoj    # veritabanı şifresini sorar
npx supabase db push                                    # şema + İEÜ verisi
```

Ardından Dashboard'da:

1. **Authentication > Sign In / Providers > Email:** "Confirm email" açık olmalı.
2. **Authentication > Emails > Templates:** "Confirm signup" ve "Magic Link" şablonlarında link yerine
   `{{ .Token }}` olmalı — içerik `supabase/templates/*.html` dosyalarında. (Alternatif: `npx supabase config push`.)
3. **Authentication > Emails > SMTP Settings:** Resend bilgileri (bkz. Faz 1).

## Rapora göre güncellenen kararlar

| Rapor                        | Şimdi                                           | Neden                                                 |
| ---------------------------- | ----------------------------------------------- | ----------------------------------------------------- |
| Flutter / Dart               | Expo (React Native) + TypeScript                | Ekip tercihi, EAS ile OTA güncelleme                  |
| Firebase                     | Supabase (Postgres + PostGIS) + Expo Push       | Konum/zaman sorgusu, ilişkisel veri, sabit maliyet    |
| MVC                          | Feature modülleri + TanStack Query              | React ekosisteminin doğal yapısı                      |
| E-posta + telefon doğrulama  | Şifresiz e-posta kodu                           | SMS ücretli; üniversite e-postası zaten kimlik kanıtı |
| Passenger / Driver sınıfları | Yolculuk bazında rol + `taxi_share` / `carpool` | Aynı kişi bir gün yolcu, ertesi gün sürücü            |
| Tek üniversite               | Çok üniversiteli (kiracı = üniversite)          | Diğer kampüslere açılabilmek için                     |
