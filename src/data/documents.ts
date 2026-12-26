export interface GuideItem {
  id: string;
  title: string;
  subtitle: string;
  steps: { heading: string; body: string }[];
}

export const TENANT_GUIDE: GuideItem = {
  id: 'tenant-guide',
  title: 'Ijarachi uchun xavfsiz ijara qo‘llanmasi',
  subtitle: 'Uy tanlashdan shartnoma imzolashgacha bo‘lgan asosiy qadamlar',
  steps: [
    {
      heading: '01. Uy va hujjatlarni shaxsan ko‘ring',
      body: 'Xonadonni oldindan ko‘rmasdan turib hech qachon zaklat yoki komissiya o‘tkazmang. Mulk egasining pasporti va kadastr hujjatidagi ism-sharifni solishtiring.',
    },
    {
      heading: '02. Bozordan keskin past narxdan ehtiyot bo‘ling',
      body: 'Tuman o‘rtacha narxidan 35–50% arzon ko‘rinadigan e’lonlar ko‘pincha soxta yoki oldindan to‘lov undirishga qaratilgan bo‘ladi.',
    },
    {
      heading: '03. Kommunal qarzlarni tekshiring',
      body: 'Elektr, gaz, suv, chiqindi va internet bo‘yicha oldingi qarzdorlik yo‘qligini hisoblagich raqamlari bilan dalolatnomaga kiriting.',
    },
    {
      heading: '04. Depozit shartlarini yozma belgilang',
      body: 'Kafolat puli qancha muddatda va qaysi holatlarda to‘liq qaytarilishini shartnomada aniq ko‘rsating. Kvartira holatini suratga olib saqlang.',
    },
  ],
};

export const LANDLORD_GUIDE: GuideItem = {
  id: 'landlord-guide',
  title: 'Uy egasi uchun qo‘llanma',
  subtitle: 'Mulkni ishonchli va shaffof tartibda ijaraga berish',
  steps: [
    {
      heading: '01. Aniq tavsif va haqiqiy suratlar qo‘ying',
      body: 'Xonadonning yorug‘ va haqiqiy rasmlari, kommunal to‘lovlar tartibi hamda oilaviy cheklovlar (agar bo‘lsa) oldindan ko‘rsatilishi vaqtingizni tejaydi.',
    },
    {
      heading: '02. Ijarachi bilan yozma shartnoma tuzing',
      body: 'To‘lov sanasi, ijara muddati, mebel va texnika ro‘yxati (topshirish-qabul qilish dalolatnomasi) ikkala tomonni himoya qiladi.',
    },
    {
      heading: '03. Rasmiy ro‘yxatga olish tartibiga amal qiling',
      body: 'O‘zbekistonda jismoniy shaxslar o‘rtasidagi ijara shartnomasini soliq organlari portali (ijara.soliq.uz) orqali rasmiylashtirish tavsiya etiladi.',
    },
    {
      heading: '04. To‘lovlarni tasdiqlab boring',
      body: 'Har oylik ijara to‘lovi karta orqali izoh bilan yoki kvitansiya asosida qayd etilsa, kelishmovchiliklar oldi olinadi.',
    },
  ],
};

export const REQUIRED_DOCUMENTS = [
  {
    name: 'Mulk egasining shaxsini tasdiqlovchi hujjat',
    note: 'Pasport yoki ID-karta (asl nusxasi bilan solishtirish uchun)',
    forWhom: 'Uy egasi',
  },
  {
    name: 'Kadastr hujjati (ko‘chirma)',
    note: 'Uy haqiqatdan ham ijaraga beruvchiga tegishli ekanini tasdiqlaydi',
    forWhom: 'Uy egasi',
  },
  {
    name: 'Ijarachining pasporti / ID-kartasi',
    note: 'Shartnoma va vaqtinchalik ro‘yxatdan o‘tkazish uchun',
    forWhom: 'Ijarachi',
  },
  {
    name: 'Ishonchnoma (agar vakil bo‘lsa)',
    note: 'Notarial tasdiqlangan ishonchnoma talab etiladi',
    forWhom: 'Vakil / Agent',
  },
  {
    name: 'Topshirish-qabul qilish dalolatnomasi',
    note: 'Mebel, texnika va hisoblagich ko‘rsatkichlari ro‘yxati',
    forWhom: 'Har ikkala tomon',
  },
];

export const SAFETY_TIPS = [
  {
    title: 'Oldindan pul o‘tkazmang',
    description: 'Uyni o‘z ko‘zingiz bilan ko‘rib, egasi bilan shartnoma imzolamasdan turib hech qanday karta raqamiga zaklat yubormang.',
  },
  {
    title: 'Shartnomani rasmiy kanaldan ro‘yxatdan o‘tkazing',
    description: 'Og‘zaki kelishuv o‘rniga yozma shartnoma va soliq organida ro‘yxatdan o‘tkazish ikkala tomon huquqini himoya qiladi.',
  },
  {
    title: 'Juda arzon takliflarni solishtiring',
    description: 'Agar bir hududdagi o‘xshash uylar $600–700 bo‘lib, bitta e’lon $230 deb ko‘rsatilgan bo‘lsa, uni alohida tekshiring.',
  },
  {
    title: 'Mulk fotosuratlarini tekshiring',
    description: 'Xonadondagi ko‘rinish va manzil bir-biriga mosligini xarita va video qo‘ng‘iroq orqali solishtirib ko‘ring.',
  },
];
