# EcoTaxi

İzmir Ekonomi Üniversitesi öğrenci ve personeli için kampüse/kampüsten **taksi paylaşımı ve araç paylaşımı** uygulaması.
Aynı yöne gidenler yolculuk ilanı açar, diğerleri katılma isteği gönderir, grup sohbetinde buluşur, ücreti bölüşür ve
yolculuk sonrası birbirini puanlar.

- Yol haritası: [`docs/PLAN.md`](docs/PLAN.md)
- Teknoloji kararı: [`docs/adr/0001-stack.md`](docs/adr/0001-stack.md)
- Geliştirme kuralları: [`CLAUDE.md`](CLAUDE.md)

**Yığın:** Expo (React Native) · TypeScript · Expo Router · Supabase (Postgres + PostGIS, Auth, Realtime) · TanStack Query

## Kurulum

Gereksinimler: Node 22 (`nvm use`), Docker Desktop (yerel Supabase için), iOS için Xcode / Android için Android Studio.

```bash
npm install
npm run db:start            # yerel Supabase'i başlatır, API URL ve publishable key'i yazdırır
npm run db:demo             # yerel demo kullanıcılar ve yolculuklar (şifre: demo-password)
cp .env.example .env.local  # yazdırılan değerleri buraya gir
npm run ios                 # veya: npm run android (ilk seferde dev build derler)
```

Giriş şifresizdir: e-postaya 6 haneli kod gelir. Yerel ortamda e-postalar gönderilmez; http://127.0.0.1:54324 adresindeki yerel e-posta kutusundan okunur.

Belgeler: [Yol haritası](docs/PLAN.md) · [Tasarım](docs/DESIGN.md) · [Mağaza uyumu](docs/STORE_COMPLIANCE.md)

## Komutlar

| Komut              | Ne yapar                                                      |
| ------------------ | ------------------------------------------------------------- |
| `npm run check`    | Typecheck + lint + birim testler                              |
| `npm run db:reset` | Migration ve seed'i yerel DB'ye baştan uygular                |
| `npm run db:types` | `src/types/database.ts` dosyasını DB şemasından üretir        |
| `npm run db:smoke` | SQL iş kurallarını geçici bir PostGIS konteynerinde test eder |

## Ekip

Ege Can Gürcan · Pelin Tunç · Ahmet Arslan — Danışman: Dr. Kaan Kurtel
