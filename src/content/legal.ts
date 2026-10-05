import { SUPPORT_EMAIL } from '@/config/app';

/**
 * DRAFT legal texts (TERMS_VERSION in config/app.ts). Must be reviewed by a lawyer before launch
 * and published at a public URL for the App Store / Google Play listings (docs/STORE_COMPLIANCE.md).
 */
export type LegalDoc = { title: string; updated: string; sections: { heading: string; body: string }[] };

const tr: Record<'terms' | 'privacy', LegalDoc> = {
  terms: {
    title: 'Kullanım Koşulları',
    updated: 'Ekim 2026',
    sections: [
      {
        heading: '1. Hizmet',
        body: 'EcoTaxi, aynı üniversitedeki öğrenci ve personelin kampüse/kampüsten ortak taksi veya özel araç yolculuklarını planlamasını sağlayan bir buluşma platformudur. EcoTaxi bir taşımacılık şirketi değildir; taksi çağırmaz, sürücü istihdam etmez ve yolculukların taraflarından biri değildir.',
      },
      {
        heading: '2. Kimler kullanabilir',
        body: 'Desteklenen bir üniversiteye ait e-posta adresi olan ve 18 yaşını doldurmuş kişiler hesap açabilir. Hesabın kişiseldir; başkasıyla paylaşamazsın.',
      },
      {
        heading: '3. Yolculuklar ve ücretler',
        body: 'Taksi paylaşımlarında tahmini ücret yalnızca bilgi amaçlıdır; ödeme katılımcılar arasında, uygulama dışında yapılır. Özel araçla yapılan yolculuklar ücretsizdir: sürücü yolculardan ücret, “benzin parası” veya başka bir bedel talep edemez. Bu kurala uymayan ilanlar kaldırılır.',
      },
      {
        heading: '4. Davranış kuralları',
        body: 'Saygılı ol, söz verdiğin yolculuğa zamanında gel ya da önceden ayrıl. Taciz, hakaret, nefret söylemi, cinsel içerik, tehdit, sahte ilan, spam ve yasa dışı her türlü içerik ve davranış yasaktır. EcoTaxi bu tür içeriklere ve kullanıcılara karşı sıfır tolerans uygular.',
      },
      {
        heading: '5. Şikâyet, engelleme ve yaptırımlar',
        body: 'Uygunsuz bir kullanıcıyı veya ilanı uygulama içinden şikâyet edebilir ve engelleyebilirsin. Şikâyetler 24 saat içinde incelenir; kurallara aykırı içerik kaldırılır, ilgili hesap uyarılabilir, askıya alınabilir veya kapatılabilir.',
      },
      {
        heading: '6. Sorumluluk',
        body: 'Yolculuk sırasında trafik kurallarına ve araç içi güvenliğe uymak katılımcıların sorumluluğundadır. EcoTaxi, kullanıcılar arasındaki anlaşmazlıklardan, gecikmelerden ve yolculuk sırasında doğan zararlardan yasal olarak izin verilen ölçüde sorumlu değildir.',
      },
      {
        heading: '7. Hesabın silinmesi',
        body: 'Hesabını dilediğin an Profil > Hesabımı sil adımıyla kalıcı olarak silebilirsin.',
      },
      {
        heading: '8. Değişiklikler ve iletişim',
        body: `Bu koşullar güncellenebilir; önemli değişikliklerde uygulama içinde bilgilendirilirsin. Türkiye Cumhuriyeti hukuku uygulanır. Sorular için: ${SUPPORT_EMAIL}`,
      },
    ],
  },
  privacy: {
    title: 'Gizlilik Politikası ve KVKK Aydınlatma Metni',
    updated: 'Ekim 2026',
    sections: [
      {
        heading: 'Veri sorumlusu',
        body: `EcoTaxi proje ekibi. İletişim: ${SUPPORT_EMAIL}`,
      },
      {
        heading: 'Hangi verileri işliyoruz',
        body: '• Hesap: ad soyad, üniversite e-posta adresi, üniversite ve rol (öğrenci/personel).\n• İsteğe bağlı: telefon numarası, cinsiyet.\n• Kullanım: oluşturduğun ve katıldığın yolculuklar (kalkış/varış noktası, zaman), yolculuk mesajları, verdiğin ve aldığın puanlar, şikâyet ve engellemeler.\n• Teknik: oturum bilgileri ve bildirim izni verirsen cihaz bildirim anahtarı.\nKonumunu arka planda takip etmiyoruz; reklam veya izleme amaçlı veri toplamıyoruz.',
      },
      {
        heading: 'Neden işliyoruz',
        body: 'Hesabını oluşturmak ve üniversite üyeliğini doğrulamak, yolculukları eşleştirmek, katılımcıların iletişim kurmasını sağlamak, güvenliği korumak (şikâyet ve moderasyon) ve tasarruf istatistiklerini hesaplamak için. Hukuki sebepler: sözleşmenin kurulması ve ifası (KVKK m.5/2-c), meşru menfaat (m.5/2-f) ve isteğe bağlı alanlar için açık rızan.',
      },
      {
        heading: 'Kimler görebilir',
        body: 'Adın, rolün ve puanın yalnızca aynı üniversitedeki kullanıcılara görünür. Telefon numaran yalnızca aynı yolculukta onaylanmış katılımcılara, yolculuk mesajları yalnızca o yolculuğun katılımcılarına görünür. Cinsiyetin kimseye gösterilmez; yalnızca kadınlara özel yolculuklara erişimi belirlemek için kullanılır.',
      },
      {
        heading: 'Hizmet sağlayıcılar ve yurt dışı aktarım',
        body: 'Veriler, barındırma ve kimlik doğrulama hizmeti sunan Supabase altyapısında; bildirimler Expo/Apple/Google bildirim servisleri üzerinden işlenir. Bu sağlayıcıların sunucuları yurt dışında olabilir; aktarım KVKK m.9 kapsamındaki güvencelere dayanır.',
      },
      {
        heading: 'Saklama süresi',
        body: 'Veriler hesabın açık olduğu sürece saklanır. Hesabını sildiğinde profilin, yolculukların, mesajların ve puanların kalıcı olarak silinir; yasal yükümlülükler gerektirmedikçe yedeklerden de makul sürede temizlenir.',
      },
      {
        heading: 'Hakların',
        body: `KVKK m.11 uyarınca verilerine erişme, düzeltilmesini veya silinmesini isteme, işlemeye itiraz etme ve diğer haklarını kullanmak için ${SUPPORT_EMAIL} adresine yazabilirsin. Hesabını uygulama içinden de silebilirsin.`,
      },
    ],
  },
};

const en: typeof tr = {
  terms: {
    title: 'Terms of Use',
    updated: 'October 2026',
    sections: [
      {
        heading: '1. The service',
        body: 'EcoTaxi helps students and staff of the same university plan shared taxi or private-car rides to and from campus. EcoTaxi is not a transport company: it does not call taxis, employ drivers or take part in rides.',
      },
      {
        heading: '2. Who can use it',
        body: 'Anyone aged 18+ with an e-mail address from a supported university. Your account is personal and may not be shared.',
      },
      {
        heading: '3. Rides and fares',
        body: 'Fares shown for shared taxis are estimates; riders settle payment among themselves outside the app. Private-car rides are free: drivers may not ask riders for money, “fuel money” or any other payment. Listings that break this rule are removed.',
      },
      {
        heading: '4. Conduct',
        body: 'Be respectful and show up on time, or leave the ride in advance. Harassment, abuse, hate speech, sexual content, threats, fake listings, spam and anything illegal are forbidden. EcoTaxi has zero tolerance for objectionable content and abusive users.',
      },
      {
        heading: '5. Reporting, blocking and enforcement',
        body: 'You can report and block users or listings in the app. Reports are reviewed within 24 hours; violating content is removed and accounts may be warned, suspended or closed.',
      },
      {
        heading: '6. Liability',
        body: 'Riders are responsible for traffic rules and safety during the ride. To the extent permitted by law, EcoTaxi is not liable for disputes between users, delays or damages arising during rides.',
      },
      {
        heading: '7. Deleting your account',
        body: 'You can permanently delete your account at any time from Profile > Delete my account.',
      },
      {
        heading: '8. Changes and contact',
        body: `These terms may change; you will be notified in the app about material changes. Turkish law applies. Questions: ${SUPPORT_EMAIL}`,
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'October 2026',
    sections: [
      { heading: 'Controller', body: `The EcoTaxi project team. Contact: ${SUPPORT_EMAIL}` },
      {
        heading: 'What we process',
        body: '• Account: name, university e-mail, university and role (student/staff).\n• Optional: phone number, gender.\n• Usage: rides you create and join (pickup/drop-off, time), ride messages, ratings, reports and blocks.\n• Technical: session data and, if you allow notifications, a device push token.\nWe do not track your location in the background and collect no data for advertising or tracking.',
      },
      {
        heading: 'Why',
        body: 'To create your account and verify university membership, match rides, let riders communicate, keep the community safe (reports and moderation) and compute savings statistics. Legal bases: performance of a contract, legitimate interest and, for optional fields, your consent.',
      },
      {
        heading: 'Who can see it',
        body: 'Your name, role and rating are visible only to users of your university. Your phone number is visible only to accepted riders on the same ride; ride messages only to that ride’s riders. Your gender is never shown; it only controls access to women-only rides.',
      },
      {
        heading: 'Processors and international transfer',
        body: 'Data is hosted on Supabase (database and authentication); notifications go through Expo/Apple/Google push services. These providers may store data outside Türkiye under appropriate safeguards.',
      },
      {
        heading: 'Retention',
        body: 'We keep data while your account exists. When you delete your account, your profile, rides, messages and ratings are permanently deleted and purged from backups within a reasonable time unless the law requires otherwise.',
      },
      {
        heading: 'Your rights',
        body: `To access, correct or delete your data or object to processing, write to ${SUPPORT_EMAIL}. You can also delete your account in the app.`,
      },
    ],
  },
};

export function getLegalDoc(doc: 'terms' | 'privacy', language: string): LegalDoc {
  return (language === 'en' ? en : tr)[doc];
}
