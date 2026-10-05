# EcoTaxi Tasarım İlkeleri

Hedef: Uygulama, iOS'ta iOS'un, Android'de Android'in parçası gibi hissettirmeli. "Template / AI üretimi"
görüntüsünden kaçınmanın en etkili yolu, platformun kendi bileşenlerini kullanmak ve süsü değil içeriği öne çıkarmaktır.

## İlkeler

1. **Önce native.** Tab bar (`NativeTabs`; iOS 26'da Liquid Glass), büyük başlıklı native header, native sheet
   (`presentation: 'formSheet'`, `Modal presentationStyle="pageSheet"`), native tarih seçici, native switch,
   iOS'ta SF Symbols / Android'de Material Symbols (`components/ui/icon.tsx`). Bunları JS'te taklit etme.
2. **Tek vurgu rengi.** Turuncu yalnızca birincil aksiyonlarda (Yayınla, Kod gönder, Kabul et) ve seçili
   durumlarda. Geri kalan her şey nötr. Gradyan, gölgeli kart yığını, emoji, "✨" yok.
3. **İçerik hiyerarşisi tipografiyle kurulur,** kutularla değil. Sistem fontu (SF Pro / Roboto) ve
   `Type` rampası (`constants/theme.ts`). Saat, fiyat ve sayaçlarda `tabular` rakamlar.
4. **Gruplu listeler.** Formlar ve ayarlar iOS Ayarlar düzeninde: `ListSection` + `ListRow`, ince ayraçlar.
5. **Erişilebilirlik varsayılan.** Turuncu dolgu üstünde metin koyu (`onPrimary`, 6.3:1); turuncu metin
   için `accentText` (açıkta 4.8:1, koyuda 8.5:1). Her dokunulabilir öğede `accessibilityRole`/`Label`.
   Dokunma hedefleri ≥ 44pt. Dinamik yazı boyutuna saygı (sabit `allowFontScaling={false}` yok).
6. **Karanlık mod birinci sınıf.** Renkler yalnızca `useTheme()` ile; sabit hex yok.
7. **Az ama anlamlı geri bildirim.** Birincil butonda hafif haptik, seçimlerde `selectionAsync`.

## Token'lar

| Token                | Açık                  | Koyu                  | Kullanım                            |
| -------------------- | --------------------- | --------------------- | ----------------------------------- |
| `primary`            | `#EE7D00`             | `#FF8A1F`             | Birincil buton dolgusu, seçili chip |
| `onPrimary`          | `#1A1205`             | `#1A1205`             | Turuncu üstü metin                  |
| `accentText`         | `#B84A00`             | `#FF9533`             | Link, tab tint, vurgulu metin       |
| `background`         | `#F6F5F3`             | `#000000`             | Ekran zemini (sıcak gri)            |
| `surface`            | `#FFFFFF`             | `#1C1C1E`             | Kart, liste grubu                   |
| `eco` / `ecoSurface` | `#2F7D4F` / `#E7F2EA` | `#5BC17F` / `#14261B` | Yalnızca CO₂ / tasarruf             |

Boşluk: 4pt ızgara (`Spacing`). Köşe: liste grubu 12, kart 16, buton/chip tam yuvarlak.

## Bileşenler (`src/components/ui`)

`Text` (variant/tone/tabular) · `Button` (primary/secondary/plain/destructive, large/small) · `TextField` ·
`ListSection`/`ListRow`/`SwitchRow` · `DateField` (platform native) · `SegmentedControl` · `Chip` ·
`Stepper` · `Avatar` (baş harf, sakin palet) · `Badge` · `EmptyState` · `Screen` (header/bare, sabit footer).

Yeni ekran yazarken önce bunları kullan; yeni bir görsel desen gerekiyorsa buraya ekle.

## Marka

İşaret: turuncu zemin üzerinde dolu başlangıç noktası → kıvrımlı rota → halka varış noktası. Aynı metafor
yolculuk kartındaki rota çizelgesinde de kullanılıyor. İkon dosyaları `assets/images/`, kaynak script'i
yok — ileride bir tasarımcı vektör hâlini çizerse buradan değiştirilir.
