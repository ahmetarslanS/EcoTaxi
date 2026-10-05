# App Store & Google Play Uyum Kontrol Listesi

✅ uygulandı · ⚠️ yayından önce yapılacak · ➖ geçerli değil

Kodda karşılığı olan maddeler "Nerede" sütununda; operasyonel maddeler (form doldurma, URL yayınlama)
Faz 6'da tamamlanır. Bu listeyi değiştiren bir özellik eklerken burayı güncelle.

## Ortak

| Gereksinim                                                            | Durum | Nerede / Not                                                                                                                                                                                 |
| --------------------------------------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Uygulama içi hesap silme                                              | ✅    | Profil > Hesabımı sil → `delete_my_account()` (Apple 5.1.1(v), Play hesap silme politikası)                                                                                                  |
| Kullanıcı içeriği: kullanım koşulları kabulü + sıfır tolerans maddesi | ✅    | Kayıtta onay kutusu, `profiles.terms_version` / `terms_accepted_at`, `src/content/legal.ts`                                                                                                  |
| Kullanıcı içeriği: şikâyet etme                                       | ✅    | Yolculuk detayı "…" menüsü → `report` sheet → `reports` tablosu                                                                                                                              |
| Kullanıcı içeriği: engelleme                                          | ✅    | "…" menüsü → `blocks`; engellenenin mesajları gizli, birbirinin yolculuğuna katılamaz                                                                                                        |
| Şikâyetlere 24 saat içinde müdahale                                   | ⚠️    | Süreç: Supabase Dashboard'da `reports` (status=open) takibi, gerekirse `profiles.is_suspended = true`. Bir ekip üyesi sorumlu olmalı                                                         |
| Gizlilik politikası uygulama içinde                                   | ✅    | Profil > Gizlilik Politikası, kayıt ekranı                                                                                                                                                   |
| Gizlilik politikası **herkese açık URL**                              | ⚠️    | Mağaza formları için gerekli. Alan adı alınınca statik sayfa olarak yayınla                                                                                                                  |
| Destek iletişim bilgisi                                               | ⚠️    | `SUPPORT_EMAIL` şu an yer tutucu (`destek@ecotaxi.app`)                                                                                                                                      |
| Veri minimizasyonu                                                    | ✅    | Telefon ve cinsiyet isteğe bağlı; konum takibi, reklam, analitik SDK yok                                                                                                                     |
| Hassas alanların gizliliği                                            | ✅    | Telefon/cinsiyet sütun yetkisiyle gizli; telefon yalnızca aynı yolculuktaki onaylı üyelere (`ride_contacts`)                                                                                 |
| Yasal metinlerin hukuki incelemesi                                    | ⚠️    | `src/content/legal.ts` taslak (KVKK aydınlatma dahil)                                                                                                                                        |
| İnceleme ekibi için demo hesap                                        | ⚠️    | İnceleyici üniversite e-postası alamaz → `allowed_emails`'e adres ekle, Dashboard'dan şifreli kullanıcı oluştur, "Şifreyle giriş yap" ile girilir. Bilgileri App Review / Play notlarına yaz |

## Apple App Store

| Gereksinim                                 | Durum | Not                                                                                                                                                                                                |
| ------------------------------------------ | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.2 Minimum işlevsellik                    | ✅    | Native ekranlar, gerçek iş akışı                                                                                                                                                                   |
| 4.8 / Sign in with Apple                   | ➖    | Üçüncü taraf sosyal giriş yok (yalnızca e-posta) → gerekmiyor                                                                                                                                      |
| 5.1.2 Takip / ATT                          | ➖    | Takip yok, ATT istemi gerekmiyor                                                                                                                                                                   |
| Export compliance                          | ✅    | `ios.config.usesNonExemptEncryption: false` (yalnızca HTTPS)                                                                                                                                       |
| App Privacy ("nutrition label")            | ⚠️    | Beyan: İletişim bilgisi (ad, e-posta, telefon), Kullanıcı içeriği (mesajlar, puanlar, yolculuklar), Tanımlayıcılar (kullanıcı ID), Diğer (cinsiyet). Hepsi "kullanıcıya bağlı", "takip için değil" |
| Privacy manifest (`PrivacyInfo.xcprivacy`) | ⚠️    | Expo modülleri kendi manifestlerini getiriyor; ilk production build'de Xcode "Privacy Report" ile doğrula                                                                                          |
| Yaş derecelendirmesi                       | ⚠️    | Kullanıcılar arası mesajlaşma var, hedef kitle üniversite → 18+ seç                                                                                                                                |
| Konum izni metinleri                       | ➖    | Şu an konum izni istenmiyor. Harita/“konumumu kullan” eklenince yalnızca "When In Use" + Türkçe açıklama                                                                                           |

## Google Play

| Gereksinim                         | Durum | Not                                                                                                                                            |
| ---------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Kullanıcı içeriği politikası (UGC) | ✅    | Koşullar, şikâyet, engelleme (yukarıda)                                                                                                        |
| Hesap silme **web bağlantısı**     | ⚠️    | Play, uygulama dışından silme talebi için URL de istiyor → gizlilik sayfasında "hesap silme talebi" bölümü + e-posta                           |
| Data safety formu                  | ⚠️    | Toplanan: ad, e-posta, telefon (ops.), cinsiyet (ops.), mesajlar, yolculuk bilgisi. Aktarım şifreli (HTTPS), silme talebi mümkün, paylaşım yok |
| Hedef API seviyesi                 | ✅    | Expo SDK 57 güncel `targetSdkVersion` ile derliyor; her SDK yükseltmesinde kontrol et                                                          |
| İzinler                            | ✅    | Yalnızca internet. Bildirim gelince `POST_NOTIFICATIONS` (Android 13+) çalışma anında istenir                                                  |
| İçerik derecelendirmesi (IARC)     | ⚠️    | Anketi doldur: kullanıcı etkileşimi var, satın alma yok                                                                                        |
| **Kapalı test şartı**              | ⚠️    | Yeni kişisel geliştirici hesaplarında üretime çıkmadan önce ≥12 test kullanıcısıyla 14 gün kapalı test gerekiyor → okuldan test grubu planla   |
| Aile politikası                    | ➖    | Çocuklara yönelik değil                                                                                                                        |

## Türkiye'ye özel

| Konu                           | Durum       | Not                                                                                                                                                                                              |
| ------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| KVKK aydınlatma metni          | ✅ (taslak) | Gizlilik Politikası ile birleşik                                                                                                                                                                 |
| Yurt dışı aktarım (KVKK m.9)   | ⚠️          | Supabase bölgesi seçimi ve aktarım dayanağı hukukçuyla netleşmeli                                                                                                                                |
| Ücretli özel araç taşımacılığı | ✅          | Özel araç (`carpool`) yolculuklarında ücret DB seviyesinde yasak (`check (type <> 'carpool' or estimated_fare is null)`), koşullarda açıkça belirtildi, şikâyet nedeni olarak "ücret istedi" var |
