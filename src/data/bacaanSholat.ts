export interface SholatVariant {
  label: string;
  source?: string;
  arabic: string;
  latin: string;
  meaning: string;
  note?: string;
}

export interface SholatStep {
  id: string;
  stepNumber: number;
  title: string;
  summary: string;
  openFatihahLink?: boolean;
  variants: SholatVariant[];
}

export const SHOLAT_REFERENCES = [
  {
    url: 'https://almanhaj.or.id/55706-belajar-shalat.html',
    label: 'Almanhaj #55706',
  },
  {
    url: 'https://almanhaj.or.id/97368-tata-cara-shalat-2.html',
    label: 'Almanhaj #97368',
  },
  {
    url: 'https://rumaysho.com/19896-manhajus-salikin-sifat-shalat-nabi-membaca-doa-iftitah.html',
    label: 'Rumaysho #19896',
  },
  {
    url: 'https://rumaysho.com/6994-sifat-shalat-nabi-3.html',
    label: 'Rumaysho #6994',
  },
  {
    url: 'https://muslim.or.id/108524-bacaan-salat-sesuai-sunnah-nabi.html',
    label: 'Muslim.or.id #108524',
  },
];

export const BACAAN_SHOLAT_STEPS: SholatStep[] = [
  {
    id: 'takbir',
    stepNumber: 1,
    title: 'Takbiratul Ihram',
    summary:
      'Menghadap kiblat dengan niat di dalam hati, mengangkat kedua tangan sejajar bahu atau telinga, lalu bersedekap di dada.',
    variants: [
      {
        label: 'Lafaz Takbir',
        source: 'HR. Bukhari no. 735 & Muslim no. 390',
        arabic: 'اللَّهُ أَكْبَرُ',
        latin: 'Allaahu Akbar',
        meaning: 'Allah Maha Besar.',
      },
    ],
  },
  {
    id: 'iftitah',
    stepNumber: 2,
    title: 'Doa Iftitah (5 Variasi Shahih)',
    summary:
      'Dibaca pelan pada rakaat pertama setelah takbiratul ihram. Cukup pilih salah satu variasi berikut setiap kali sholat dan boleh divariasikan di sholat lainnya:',
    variants: [
      {
        label: 'Variasi 1 — Doa Jarak Timur & Barat',
        source: 'HR. Bukhari no. 744 & Muslim no. 598',
        arabic:
          'اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ، اللَّهُمَّ نَقِّنِي مِنْ خَطَايَايَ كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ، اللَّهُمَّ اغْسِلْنِي مِنْ خَطَايَايَ بِالثَّلْجِ وَالْمَاءِ وَالْبَرَدِ',
        latin:
          'Allaahumma baa’id bainii wa baina khathaayaaya kamaa baa’adta bainal masyriqi wal maghrib. Allaahumma naqqinii min khathaayaaya kamaa yunaqqats-tsaubul abyadhu minad-danas. Allaahummaghsilnii min khathaayaaya bits-tsalji wal maa-i wal barad.',
        meaning:
          'Ya Allah, jauhkanlah aku dari segala kesalahanku sejauh jarak timur dan barat; bersihkanlah aku dari dosa seperti pakaian putih dibersihkan dari noda; dan basuhlah kesalahanku dengan salju, air, serta embun.',
      },
      {
        label: 'Variasi 2 — Subhaanakallaahumma (Ringkas)',
        source: 'HR. Abu Daud no. 775 & Tirmidzi no. 242',
        arabic:
          'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَٰهَ غَيْرُكَ',
        latin:
          'Subhaanakallaahumma wa bi-hamdika, wa tabaarakasmuka, wa ta’aalaa jadduka, wa laa ilaaha ghairuk.',
        meaning:
          'Maha Suci Engkau ya Allah beserta segala pujian-Mu, penuh berkah nama-Mu, Maha Tinggi keagungan-Mu, dan tiada ilah yang hak selain Engkau.',
      },
      {
        label: 'Variasi 3 — Allaahu Akbar Kabiiraa',
        source: 'HR. Muslim no. 601',
        arabic:
          'اللَّهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلَّهِ كَثِيرًا، وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا',
        latin:
          'Allaahu akbar kabiiraa, walhamdulillaahi katsiiraa, wa subhaanallaahi bukratan wa ashiilaa.',
        meaning:
          'Allah Maha Besar dengan sebesar-besarnya, segala puji bagi Allah dengan sebanyak-banyaknya, dan Maha Suci Allah di waktu pagi maupun petang.',
        note: 'Nabi ﷺ mengabarkan bahwa pintu-pintu langit dibuka karena kalimat ini.',
      },
      {
        label: 'Variasi 4 — Alhamdulillaahi Hamdan Katsiiran',
        source: 'HR. Muslim no. 600',
        arabic: 'الْحَمْدُ لِلَّهِ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ',
        latin: 'Alhamdulillaahi hamdan katsiiran thayyiban mubaarakan fiih.',
        meaning:
          'Segala puji hanya bagi Allah dengan pujian yang banyak, baik, lagi penuh keberkahan di dalamnya.',
        note: 'Nabi ﷺ melihat 12 malaikat berlomba mengangkat bacaan ini.',
      },
      {
        label: 'Variasi 5 — Wajjahtu Wajhiya (Lengkap)',
        source: 'HR. Muslim no. 771',
        arabic:
          'وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ، إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ، لَا شَرِيكَ لَهُ وَبِذَٰلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ، اللَّهُمَّ أَنْتَ الْمَلِكُ لَا إِلَٰهَ إِلَّا أَنْتَ، أَنْتَ رَبِّي وَأَنَا عَبْدُكَ، ظَلَمْتُ نَفْسِي وَاعْتَرَفْتُ بِذَنْبِي فَاغْفِرْ لِي ذُنُوبِي جَمِيعًا إِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، وَاهْدِنِي لِأَحْسَنِ الْأَخْلَاقِ لَا يَهْدِي لِأَحْسَنِهَا إِلَّا أَنْتَ، وَاصْرِفْ عَنِّي سَيِّئَهَا لَا يَصْرِفُ عَنِّي سَيِّئَهَا إِلَّا أَنْتَ، لَبَّيْكَ وَسَعْدَيْكَ وَالْخَيْرُ كُلُّهُ فِي يَدَيْكَ، وَالشَّرُّ لَيْسَ إِلَيْكَ، أَنَا بِكَ وَإِلَيْكَ، تَبَارَكْتَ وَتَعَالَيْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ',
        latin:
          'Wajjahtu wajhiya lilladzii fatharas-samaawaati wal-ardha haniifan wa maa anaa minal musyrikiin. Inna shalaatii wa nusukii wa mahyaaya wa mamaatii lillaahi rabbil ‘aalamiin, laa syariika lahu wa bi-dzaalika umirtu wa anaa minal muslimiin. Allaahumma antal maliku laa ilaaha illaa anta, anta rabbii wa anaa ‘abduka, zhalamtu nafsii wa’taraftu bi-dzambii faghfir lii dzunuubii jamii’an innahu laa yaghfirudz-dzunuuba illaa anta. Wahdinii li-ahsanil akhlaaqi laa yahdii li-ahsanihaa illaa anta, washrif ‘annii sayyi-ahaa laa yashrifu ‘annii sayyi-ahaa illaa anta. Labbaika wa sa’daika wal-khairu kulluhu fii yadaika, wasy-syarru laisa ilaika, anaa bika wa ilaika, tabaarakta wa ta’aalaita, astaghfiruka wa atuubu ilaik.',
        meaning:
          'Aku hadapkan wajahku kepada Pencipta langit dan bumi dengan lurus dan bukan termasuk orang musyrik. Sungguh sholatku, ibadahku, hidup dan matiku hanya untuk Allah Rabb semesta alam, tiada sekutu bagi-Nya. Ya Allah Engkaulah Raja, Rabbku, dan aku hamba-Mu; ampunilah seluruh dosaku, tunjukilah aku kepada akhlak terbaik dan palingkan dariku akhlak buruk, aku memohon ampun dan bertaubat kepada-Mu.',
      },
    ],
  },
  {
    id: 'fatihah',
    stepNumber: 3,
    title: 'Ta’awudz, Al-Fatihah & Surah (2 Variasi Ta’awudz)',
    summary:
      'Membaca ta’awudz lirih sebelum Al-Fatihah, membaca Al-Fatihah di setiap rakaat lalu mengucap "Aamiin", dilanjutkan membaca surah/ayat pada rakaat ke-1 dan ke-2.',
    openFatihahLink: true,
    variants: [
      {
        label: 'Variasi 1 — Ta’awudz Ringkas',
        source: 'QS. An-Nahl: 98',
        arabic: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
        latin: 'A’uudzu billaahi minasy-syaithaanir-rajiim',
        meaning: 'Aku berlindung kepada Allah dari godaan setan yang terkutuk.',
      },
      {
        label: 'Variasi 2 — Ta’awudz Lengkap',
        source: 'HR. Abu Daud no. 775 & Tirmidzi no. 242',
        arabic:
          'أَعُوذُ بِاللَّهِ السَّمِيعِ الْعَلِيمِ مِنَ الشَّيْطَانِ الرَّجِيمِ، مِنْ هَمْزِهِ وَنَفْخِهِ وَنَفْثِهِ',
        latin:
          'A’uudzu billaahis-samii’il ‘aliimi minasy-syaithaanir-rajiim, min hamzihi wa nafkhihi wa naftsih.',
        meaning:
          'Aku berlindung kepada Allah Yang Maha Mendengar lagi Maha Mengetahui dari setan yang terkutuk, dari bisikan, kesombongan, dan tiupan keburukannya.',
      },
    ],
  },
  {
    id: 'rukuk',
    stepNumber: 4,
    title: 'Bacaan Rukuk (5 Variasi Shahih)',
    summary:
      'Membungkuk dengan punggung lurus rata, kedua telapak tangan memegang lutut, tenang (tuma’ninah), lalu membaca salah satu variasi berikut:',
    variants: [
      {
        label: 'Variasi 1 — Paling Utama (3x atau lebih)',
        source: 'HR. Muslim no. 772 & Abu Daud no. 870',
        arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
        latin: 'Subhaana rabbiyal ‘azhiim',
        meaning: 'Maha Suci Rabbku Yang Maha Agung.',
      },
      {
        label: 'Variasi 2 — Dengan Tambahan Wa Bi-hamdih (3x)',
        source: 'HR. Abu Daud no. 870 (dishahihkan Al-Albani)',
        arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ',
        latin: 'Subhaana rabbiyal ‘azhiimi wa bi-hamdih',
        meaning: 'Maha Suci Rabbku Yang Maha Agung serta segala puji bagi-Nya.',
      },
      {
        label: 'Variasi 3 — Tasbih & Istighfar (Sering Dibaca Nabi ﷺ)',
        source: 'HR. Bukhari no. 794 & Muslim no. 484',
        arabic: 'سُبْحَانَكَ اللَّهُمَّ رَبَّنَا وَبِحَمْدِكَ، اللَّهُمَّ اغْفِرْ لِي',
        latin: 'Subhaanakallaahumma rabbanaa wa bi-hamdika, allaahummaghfir lii',
        meaning: 'Maha Suci Engkau ya Allah Rabb kami dengan memuji-Mu, ya Allah ampunilah aku.',
      },
      {
        label: 'Variasi 4 — Subbuuhun Qudduus',
        source: 'HR. Muslim no. 487',
        arabic: 'سُبُّوحٌ قُدُّوسٌ، رَبُّ الْمَلَائِكَةِ وَالرُّوحِ',
        latin: 'Subbuuhun qudduusun rabbul malaa-ikati war-ruuh',
        meaning: 'Maha Suci lagi Maha Kudus, Rabb para malaikat dan Jibril (Ar-Ruh).',
      },
      {
        label: 'Variasi 5 — Doa Penyerahan Diri Saat Rukuk',
        source: 'HR. Muslim no. 771',
        arabic:
          'اللَّهُمَّ لَكَ رَكَعْتُ، وَبِكَ آمَنْتُ، وَلَكَ أَسْلَمْتُ، خَشَعَ لَكَ سَمْعِي، وَبَصَرِي، وَمُخِّي، وَعَظْمِي، وَعَصَبِي',
        latin:
          'Allaahumma laka raka’tu, wa bika aamantu, wa laka aslamtu, khasya’a laka sam’ii, wa basharii, wa mukhkhii, wa ‘azhmii, wa ‘ashabii.',
        meaning:
          'Ya Allah, hanya kepada-Mu aku rukuk, kepada-Mu aku beriman, kepada-Mu aku berserah diri; pendengaranku, penglihatanku, otakku, tulangku, dan urat sarafku semuanya tunduk khusyuk kepada-Mu.',
      },
    ],
  },
  {
    id: 'itidal',
    stepNumber: 5,
    title: 'Bacaan I’tidal / Bangkit dari Rukuk (5 Variasi Shahih)',
    summary:
      'Mengangkat kedua tangan saat bangkit dari rukuk sambil membaca tasmi’ (bagi imam & munfarid), lalu saat berdiri tegak membaca tahmid:',
    variants: [
      {
        label: 'Saat Bangkit dari Rukuk (Tasmi’)',
        source: 'HR. Bukhari no. 735 & Muslim no. 392',
        arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ',
        latin: 'Sami’allaahu liman hamidah',
        meaning: 'Allah mendengar orang yang memuji-Nya.',
      },
      {
        label: 'Variasi 1 — Tahmid Ringkas (Saat Berdiri)',
        source: 'HR. Bukhari no. 795 & 796',
        arabic: 'رَبَّنَا وَلَكَ الْحَمْدُ\n(أَوْ: اللَّهُمَّ رَبَّنَا وَلَكَ الْحَمْدُ)',
        latin: 'Rabbanaa wa lakal hamdu (atau: Allaahumma rabbanaa wa lakal hamdu)',
        meaning: 'Wahai Rabb kami, hanya bagi-Mu segala pujian.',
      },
      {
        label: 'Variasi 2 — Hamdan Katsiiran Thayyiban',
        source: 'HR. Bukhari no. 799',
        arabic: 'رَبَّنَا وَلَكَ الْحَمْدُ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ',
        latin: 'Rabbanaa wa lakal hamdu hamdan katsiiran thayyiban mubaarakan fiih',
        meaning: 'Wahai Rabb kami, bagi-Mu segala puji dengan pujian yang banyak, baik, lagi penuh berkah.',
        note: 'Lebih dari 30 malaikat berlomba-lomba mencatat bacaan ini.',
      },
      {
        label: 'Variasi 3 — Sepenuh Langit & Bumi',
        source: 'HR. Muslim no. 476',
        arabic:
          'رَبَّنَا لَكَ الْحَمْدُ مِلْءَ السَّمَاوَاتِ، وَمِلْءَ الْأَرْضِ، وَمِلْءَ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ',
        latin:
          'Rabbanaa lakal hamdu mil-as-samaawaati, wa mil-al-ardhi, wa mil-a maa syi’ta min syai-in ba’d.',
        meaning:
          'Wahai Rabb kami, bagi-Mu pujian sepenuh langit, sepenuh bumi, dan sepenuh apa pun yang Engkau kehendaki sesudahnya.',
      },
      {
        label: 'Variasi 4 — Lanjutan Pujian Agung (Setelah Variasi 3)',
        source: 'HR. Muslim no. 477',
        arabic:
          'أَهْلَ الثَّنَاءِ وَالْمَجْدِ، أَحَقُّ مَا قَالَ الْعَبْدُ وَكُلُّنَا لَكَ عَبْدٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ',
        latin:
          'Ahlats-tsanaa-i wal-majd, ahaqqu maa qaalal ‘abdu wa kullunaa laka ‘abd. Allaahumma laa maani’a limaa a’thaita, wa laa mu’thiya limaa mana’ta, wa laa yanfa’u dzal jaddi minkal jadd.',
        meaning:
          'Wahai Pemilik segala pujian dan kemuliaan, itulah ucapan paling benar dari seorang hamba dan kami semua adalah hamba-Mu. Ya Allah, tiada yang bisa menghalangi pemberian-Mu, tiada yang bisa memberi apa yang Engkau tahan, dan kekayaan tidak berguna di sisi-Mu.',
      },
    ],
  },
  {
    id: 'sujud',
    stepNumber: 6,
    title: 'Bacaan Sujud (6 Variasi Shahih)',
    summary:
      'Bertumpu pada 7 anggota sujud (dahi & hidung, dua telapak tangan, dua lutut, ujung jari kedua kaki) dengan tenang. Perbanyaklah doa karena sujud adalah saat terdekat dengan Allah:',
    variants: [
      {
        label: 'Variasi 1 — Paling Utama (3x atau lebih)',
        source: 'HR. Muslim no. 772 & Abu Daud no. 870',
        arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
        latin: 'Subhaana rabbiyal a’laa',
        meaning: 'Maha Suci Rabbku Yang Maha Tinggi.',
      },
      {
        label: 'Variasi 2 — Dengan Tambahan Wa Bi-hamdih (3x)',
        source: 'HR. Abu Daud no. 870 (dishahihkan Al-Albani)',
        arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ',
        latin: 'Subhaana rabbiyal a’laa wa bi-hamdih',
        meaning: 'Maha Suci Rabbku Yang Maha Tinggi serta segala puji bagi-Nya.',
      },
      {
        label: 'Variasi 3 — Tasbih & Istighfar',
        source: 'HR. Bukhari no. 794 & Muslim no. 484',
        arabic: 'سُبْحَانَكَ اللَّهُمَّ رَبَّنَا وَبِحَمْدِكَ، اللَّهُمَّ اغْفِرْ لِي',
        latin: 'Subhaanakallaahumma rabbanaa wa bi-hamdika, allaahummaghfir lii',
        meaning: 'Maha Suci Engkau ya Allah Rabb kami dengan memuji-Mu, ya Allah ampunilah aku.',
      },
      {
        label: 'Variasi 4 — Subbuuhun Qudduus',
        source: 'HR. Muslim no. 487',
        arabic: 'سُبُّوحٌ قُدُّوسٌ، رَبُّ الْمَلَائِكَةِ وَالرُّوحِ',
        latin: 'Subbuuhun qudduusun rabbul malaa-ikati war-ruuh',
        meaning: 'Maha Suci lagi Maha Kudus, Rabb para malaikat dan Jibril (Ar-Ruh).',
      },
      {
        label: 'Variasi 5 — Doa Pengampunan Seluruh Dosa Saat Sujud',
        source: 'HR. Muslim no. 483',
        arabic:
          'اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ، دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ، وَعَلَانِيَتَهُ وَسِرَّهُ',
        latin:
          'Allaahummaghfir lii dzambii kullahu, diqqahu wa jillahu, wa awwalahu wa aakhirahu, wa ‘alaaniyatahu wa sirrahu.',
        meaning:
          'Ya Allah, ampunilah seluruh dosaku, yang kecil maupun yang besar, yang terdahulu maupun yang terakhir, serta yang tampak maupun yang tersembunyi.',
      },
      {
        label: 'Variasi 6 — Doa Penyerahan Diri Saat Sujud',
        source: 'HR. Muslim no. 771',
        arabic:
          'اللَّهُمَّ لَكَ سَجَدْتُ، وَبِكَ آمَنْتُ، وَلَكَ أَسْلَمْتُ، سَجَدَ وَجْهِيَ لِلَّذِي خَلَقَهُ وَصَوَّرَهُ، وَشَقَّ سَمْعَهُ وَبَصَرَهُ، تَبَارَكَ اللَّهُ أَحْسَنُ الْخَالِقِينَ',
        latin:
          'Allaahumma laka sajadtu, wa bika aamantu, wa laka aslamtu, sajada wajhiya lilladzii khalaqahu wa shawwarahu, wa syaqqa sam’ahu wa basharahu, tabaarakallaahu ahsanul khaaliqiin.',
        meaning:
          'Ya Allah, hanya kepada-Mu aku bersujud, beriman, dan berserah diri; wajahku bersujud kepada Dzat yang menciptakannya, membentuk rupanya, serta membuka pendengaran dan penglihatannya. Maha Suci Allah sebaik-baik Pencipta.',
      },
    ],
  },
  {
    id: 'duduk-dua-sujud',
    stepNumber: 7,
    title: 'Duduk di Antara Dua Sujud (2 Variasi Shahih)',
    summary: 'Duduk iftirasy (kaki kiri diduduki, telapak kaki kanan ditegakkan) dengan tenang:',
    variants: [
      {
        label: 'Variasi 1 — Ringkas (Dibaca 2x atau lebih)',
        source: 'HR. Abu Daud no. 874 & Ibnu Majah no. 897',
        arabic: 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي',
        latin: 'Rabbighfir lii, rabbighfir lii',
        meaning: 'Wahai Rabbku ampunilah aku, wahai Rabbku ampunilah aku.',
      },
      {
        label: 'Variasi 2 — Lengkap (6 Permohonan)',
        source: 'HR. Abu Daud no. 850, Tirmidzi no. 284 & Ibnu Majah no. 898',
        arabic:
          'اللَّهُمَّ اغْفِرْ لِي، وَارْحَمْنِي، وَاجْبُرْنِي، وَاهْدِنِي، وَعَافِنِي، وَارْزُقْنِي',
        latin:
          'Allaahummaghfir lii, warhamnii, wajburnii, wahdinii, wa ‘aafinii, warzuqnii.',
        meaning:
          'Ya Allah ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, berilah aku petunjuk, berilah keselamatan, dan limpahkan rezeki kepadaku.',
      },
    ],
  },
  {
    id: 'tasyahud',
    stepNumber: 8,
    title: 'Bacaan Tasyahud Awal & Akhir (3 Variasi Shahih)',
    summary:
      'Duduk iftirasy pada tasyahud awal dan tawarruk pada tasyahud akhir (pada sholat 3/4 rakaat) sambil berisyarat dengan jari telunjuk kanan:',
    variants: [
      {
        label: 'Variasi 1 — Riwayat Ibnu Mas’ud (Paling Masyhur)',
        source: 'HR. Bukhari no. 831 & Muslim no. 402',
        arabic:
          'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
        latin:
          'At-tahiyyaatu lillaahi wash-shalawaatu wath-thayyibaat. As-salaamu ‘alaika ayyuhan-nabiyyu wa rahmatullaahi wa barakaatuh. As-salaamu ‘alainaa wa ‘alaa ‘ibaadillaahish-shaalihiin. Asyhadu allaa ilaaha illallaah, wa asyhadu anna Muhammadan ‘abduhu wa rasuuluh.',
        meaning:
          'Segala penghormatan, sholat, dan kebaikan hanya milik Allah. Keselamatan, rahmat, serta keberkahan Allah semoga tercurah kepadamu wahai Nabi. Keselamatan semoga terlimpah atas kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada ilah selain Allah dan Muhammad adalah hamba serta utusan-Nya.',
      },
      {
        label: 'Variasi 2 — Riwayat Ibnu ‘Abbas',
        source: 'HR. Muslim no. 403',
        arabic:
          'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
        latin:
          'At-tahiyyaatul mubaarakaatush-shalawaatuth-thayyibaatu lillaah. As-salaamu ‘alaika ayyuhan-nabiyyu wa rahmatullaahi wa barakaatuh. As-salaamu ‘alainaa wa ‘alaa ‘ibaadillaahish-shaalihiin. Asyhadu allaa ilaaha illallaah, wa asyhadu anna Muhammadar rasuulullaah.',
        meaning:
          'Segala penghormatan yang penuh berkah, sholat, dan kebaikan hanya milik Allah. Keselamatan, rahmat, serta berkah Allah atasmu wahai Nabi, atas kami, dan atas hamba-hamba Allah yang saleh. Aku bersaksi tiada ilah selain Allah dan Muhammad adalah utusan Allah.',
      },
      {
        label: 'Variasi 3 — Riwayat Umar bin Khattab',
        source: 'HR. Malik dalam Al-Muwaththa’ (Shahih)',
        arabic:
          'التَّحِيَّاتُ لِلَّهِ، الزَّاكِيَاتُ لِلَّهِ، الطَّيِّبَاتُ وَالصَّلَوَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
        latin:
          'At-tahiyyaatu lillaah, az-zaakiyaatu lillaah, ath-thayyibaatu wash-shalawaatu lillaah. As-salaamu ‘alaika ayyuhan-nabiyyu wa rahmatullaahi wa barakaatuh. As-salaamu ‘alainaa wa ‘alaa ‘ibaadillaahish-shaalihiin. Asyhadu allaa ilaaha illallaah, wa asyhadu anna Muhammadan ‘abduhu wa rasuuluh.',
        meaning:
          'Segala penghormatan, amal yang suci, kebaikan, dan sholat hanya milik Allah. Keselamatan, rahmat, dan berkah Allah atasmu wahai Nabi, atas kami, dan atas hamba-hamba Allah yang saleh. Aku bersaksi tiada ilah selain Allah dan Muhammad adalah hamba serta utusan-Nya.',
      },
    ],
  },
  {
    id: 'shalawat',
    stepNumber: 9,
    title: 'Shalawat Ibrahimiyah (3 Variasi Shahih)',
    summary: 'Dibaca setelah tasyahud akhir (dan boleh juga dianjurkan sebagian ulama pada tasyahud awal):',
    variants: [
      {
        label: 'Variasi 1 — Riwayat Ka’ab bin ‘Ujrah (Paling Masyhur)',
        source: 'HR. Bukhari no. 3370 & Muslim no. 406',
        arabic:
          'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
        latin:
          'Allaahumma shalli ‘alaa Muhammadin wa ‘alaa aali Muhammad, kamaa shallaita ‘alaa Ibraahiima wa ‘alaa aali Ibraahiim, innaka hamiidum majiid. Allaahumma baarik ‘alaa Muhammadin wa ‘alaa aali Muhammad, kamaa baarakta ‘alaa Ibraahiima wa ‘alaa aali Ibraahiim, innaka hamiidum majiid.',
        meaning:
          'Ya Allah, limpahkan shalawat serta keberkahan kepada Nabi Muhammad dan keluarga beliau sebagaimana telah Engkau limpahkan kepada Nabi Ibrahim beserta keluarga beliau; sungguh Engkau Maha Terpuji lagi Maha Mulia.',
      },
      {
        label: 'Variasi 2 — Riwayat Abu Humaid As-Sa’idi',
        source: 'HR. Bukhari no. 3369 & Muslim no. 407',
        arabic:
          'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَأَزْوَاجِهِ وَذُرِّيَّتِهِ، كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَأَزْوَاجِهِ وَذُرِّيَّتِهِ، كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
        latin:
          'Allaahumma shalli ‘alaa Muhammadin wa azwaajihi wa dzurriyyatihi kamaa shallaita ‘alaa aali Ibraahiim, wa baarik ‘alaa Muhammadin wa azwaajihi wa dzurriyyatihi kamaa baarakta ‘alaa aali Ibraahiim, innaka hamiidum majiid.',
        meaning:
          'Ya Allah, curahkan shalawat dan berkah kepada Muhammad, istri-istri beliau, dan keturunan beliau sebagaimana Engkau curahkan kepada keluarga Ibrahim; sungguh Engkau Maha Terpuji lagi Maha Mulia.',
      },
      {
        label: 'Variasi 3 — Riwayat Abu Mas’ud Al-Anshari (Ringkas)',
        source: 'HR. Muslim no. 405',
        arabic:
          'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ فِي الْعَالَمِينَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
        latin:
          'Allaahumma shalli ‘alaa Muhammadin wa ‘alaa aali Muhammad, kamaa shallaita ‘alaa aali Ibraahiim, wa baarik ‘alaa Muhammadin wa ‘alaa aali Muhammad, kamaa baarakta ‘alaa aali Ibraahiim fil-‘aalamiina innaka hamiidum majiid.',
        meaning:
          'Ya Allah, curahkan shalawat dan keberkahan kepada Muhammad beserta keluarga beliau sebagaimana kepada keluarga Ibrahim di seluruh alam; sungguh Engkau Maha Terpuji lagi Maha Mulia.',
      },
    ],
  },
  {
    id: 'doa-sebelum-salam',
    stepNumber: 10,
    title: 'Doa Sebelum Salam (4 Variasi Shahih)',
    summary:
      'Setelah shalawat, sangat ditekankan membaca doa perlindungan dari 4 perkara, lalu boleh ditambah doa-doa shahih lainnya sesuai kebutuhan:',
    variants: [
      {
        label: 'Variasi 1 — Perlindungan dari 4 Perkara (Sangat Ditekankan)',
        source: 'HR. Muslim no. 588',
        arabic:
          'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ',
        latin:
          'Allaahumma innii a’uudzu bika min ‘adzaabi jahannam, wa min ‘adzaabil qabr, wa min fitnatil mahyaa wal mamaat, wa min syarri fitnatil masiihid-dajjaal.',
        meaning:
          'Ya Allah, aku berlindung kepada-Mu dari siksa Jahanam, siksa kubur, ujian hidup dan mati, serta keburukan fitnah Al-Masih Dajjal.',
      },
      {
        label: 'Variasi 2 — Doa yang Diajarkan kepada Abu Bakar Ash-Shiddiq',
        source: 'HR. Bukhari no. 834 & Muslim no. 2705',
        arabic:
          'اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي، إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ',
        latin:
          'Allaahumma innii zhalamtu nafsii zhulman katsiiran wa laa yaghfirudz-dzunuuba illaa anta, faghfir lii maghfiratan min ‘indika warhamnii, innaka antal ghafuurur-rahiim.',
        meaning:
          'Ya Allah, sungguh aku telah banyak menzalimi diriku sendiri dan tiada yang mengampuni dosa kecuali Engkau; karuniakanlah ampunan dari sisi-Mu dan rahmatilah aku, sungguh Engkau Maha Pengampun lagi Maha Penyayang.',
      },
      {
        label: 'Variasi 3 — Memohon Surga & Berlindung dari Neraka',
        source: 'HR. Abu Daud no. 792 (Shahih)',
        arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ وَأَعُوذُ بِكَ مِنَ النَّارِ',
        latin: 'Allaahumma innii as-alukal jannata wa a’uudzu bika minan-naar.',
        meaning: 'Ya Allah, sungguh aku memohon surga kepada-Mu dan aku berlindung kepada-Mu dari neraka.',
      },
      {
        label: 'Variasi 4 — Wasiat Nabi ﷺ kepada Mu’adz bin Jabal',
        source: 'HR. Abu Daud no. 1522 & An-Nasa’i no. 1303',
        arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
        latin: 'Allaahumma a’innii ‘alaa dzikrika, wa syukrika, wa husni ‘ibaadatik.',
        meaning:
          'Ya Allah, tolonglah aku agar senantiasa mengingat-Mu, bersyukur kepada-Mu, dan memperbagus ibadah kepada-Mu.',
      },
    ],
  },
  {
    id: 'salam',
    stepNumber: 11,
    title: 'Salam Penutup Sholat (3 Variasi Shahih)',
    summary: 'Menoleh ke kanan hingga pipi terlihat dari belakang, lalu menoleh ke kiri:',
    variants: [
      {
        label: 'Variasi 1 — Kanan & Kiri Sama (Paling Masyhur)',
        source: 'HR. Muslim no. 582',
        arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
        latin: 'Kanan & Kiri: As-salaamu ‘alaikum wa rahmatullaah',
        meaning: 'Semoga keselamatan dan rahmat Allah terlimpah atas kalian.',
      },
      {
        label: 'Variasi 2 — Tambahan Wa Barakaatuh di Sebelah Kanan',
        source: 'HR. Abu Daud no. 997 (Shahih)',
        arabic:
          'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ (يميناً)\nالسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ (يساراً)',
        latin:
          'Kanan: As-salaamu ‘alaikum wa rahmatullaahi wa barakaatuh · Kiri: As-salaamu ‘alaikum wa rahmatullaah',
        meaning:
          'Kanan: Semoga keselamatan, rahmat, dan keberkahan Allah atas kalian. Kiri: Semoga keselamatan dan rahmat Allah atas kalian.',
      },
      {
        label: 'Variasi 3 — Ringkas di Sebelah Kiri',
        source: 'HR. An-Nasa’i no. 1320 (Shahih)',
        arabic:
          'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ (يميناً)\nالسَّلَامُ عَلَيْكُمْ (يساراً)',
        latin: 'Kanan: As-salaamu ‘alaikum wa rahmatullaah · Kiri: As-salaamu ‘alaikum',
        meaning: 'Kanan: Semoga keselamatan dan rahmat Allah atas kalian. Kiri: Semoga keselamatan atas kalian.',
      },
    ],
  },
];
