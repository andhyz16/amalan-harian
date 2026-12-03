export interface SholatVariant {
  label?: string;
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

export const SHOLAT_REFERENCE_URL =
  'https://muslim.or.id/108524-bacaan-salat-sesuai-sunnah-nabi.html';

export const BACAAN_SHOLAT_STEPS: SholatStep[] = [
  {
    id: 'takbir',
    stepNumber: 1,
    title: 'Takbiratul Ihram',
    summary: 'Menghadap kiblat, berniat dalam hati, lalu mengangkat kedua tangan sejajar bahu atau telinga.',
    variants: [
      {
        arabic: 'اللَّهُ أَكْبَرُ',
        latin: 'Allaahu Akbar',
        meaning: 'Allah Maha Besar.',
      },
    ],
  },
  {
    id: 'iftitah',
    stepNumber: 2,
    title: 'Doa Iftitah (Pembuka)',
    summary: 'Dibaca pelan pada rakaat pertama setelah takbiratul ihram sebelum membaca Al-Fatihah. Pilih salah satu lafaz yang shahih:',
    variants: [
      {
        label: 'Pilihan 1 (HR. Bukhari & Muslim)',
        arabic:
          'اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ، اللَّهُمَّ نَقِّنِي مِنْ خَطَايَايَ كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ، اللَّهُمَّ اغْسِلْنِي مِنْ خَطَايَايَ بِالثَّلْجِ وَالْمَاءِ وَالْبَرَدِ',
        latin:
          'Allaahumma baa’id bainii wa baina khathaayaaya kamaa baa’adta bainal masyriqi wal maghrib. Allaahumma naqqinii min khathaayaaya kamaa yunaqqats-tsaubul abyadhu minad-danas. Allaahummaghsilnii min khathaayaaya bits-tsalji wal maa-i wal barad.',
        meaning:
          'Ya Allah, jauhkanlah diriku dari segala kesalahanku sejauh jarak timur dan barat; sucikanlah aku dari dosa seperti pakaian putih yang dibersihkan dari noda; dan basuhlah kesalahanku dengan salju, air, serta embun.',
      },
      {
        label: 'Pilihan 2 (HR. Abu Daud & Tirmidzi)',
        arabic:
          'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَٰهَ غَيْرُكَ',
        latin:
          'Subhaanakallaahumma wa bi-hamdika, wa tabaarakasmuka, wa ta’aalaa jadduka, wa laa ilaaha ghairuk.',
        meaning:
          'Maha Suci Engkau ya Allah beserta segala pujian-Mu, penuh berkah nama-Mu, Maha Tinggi keagungan-Mu, dan tiada sesembahan yang hak selain Engkau.',
      },
    ],
  },
  {
    id: 'fatihah',
    stepNumber: 3,
    title: 'Ta’awudz, Al-Fatihah & Surah',
    summary:
      'Sebelum Al-Fatihah dianjurkan membaca ta’awudz secara lirih. Al-Fatihah wajib dibaca pada setiap rakaat, lalu ditutup dengan "Aamiin", kemudian membaca ayat atau surah Al-Qur’an pada rakaat ke-1 dan ke-2.',
    openFatihahLink: true,
    variants: [
      {
        label: 'Ta’awudz sebelum membaca Al-Fatihah',
        arabic: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
        latin: 'A’uudzu billaahi minasy-syaithaanir-rajiim',
        meaning: 'Aku berlindung kepada Allah dari godaan setan yang terkutuk.',
      },
    ],
  },
  {
    id: 'rukuk',
    stepNumber: 4,
    title: 'Bacaan Rukuk',
    summary: 'Membungkuk dengan punggung rata, kedua tangan memegang lutut, dan tenang (tuma’ninah).',
    variants: [
      {
        label: 'Bacaan utama (dibaca 3x atau lebih)',
        arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
        latin: 'Subhaana rabbiyal ‘azhiim',
        meaning: 'Maha Suci Rabbku Yang Maha Agung.',
      },
      {
        label: 'Variasi tambahan yang shahih',
        arabic: 'سُبْحَانَكَ اللَّهُمَّ رَبَّنَا وَبِحَمْدِكَ، اللَّهُمَّ اغْفِرْ لِي',
        latin: 'Subhaanakallaahumma rabbanaa wa bi-hamdika, allaahummaghfir lii',
        meaning: 'Maha Suci Engkau ya Allah Rabb kami dengan memuji-Mu, ya Allah ampunilah aku.',
      },
    ],
  },
  {
    id: 'itidal',
    stepNumber: 5,
    title: 'Bacaan I’tidal (Bangkit dari Rukuk)',
    summary: 'Bangkit berdiri tegak hingga seluruh persendian kembali lurus dengan tuma’ninah.',
    variants: [
      {
        label: 'Saat bangkit dari rukuk',
        arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ',
        latin: 'Sami’allaahu liman hamidah',
        meaning: 'Allah mendengar orang yang memuji-Nya.',
      },
      {
        label: 'Saat sudah berdiri tegak',
        arabic: 'رَبَّنَا وَلَكَ الْحَمْدُ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ',
        latin: 'Rabbanaa wa lakal hamdu hamdan katsiiran thayyiban mubaarakan fiih',
        meaning: 'Wahai Rabb kami, segala puji bagi-Mu dengan pujian yang banyak, baik, lagi penuh berkah.',
      },
    ],
  },
  {
    id: 'sujud',
    stepNumber: 6,
    title: 'Bacaan Sujud',
    summary:
      'Bersujud bertumpu pada tujuh anggota tubuh (dahi beserta hidung, dua telapak tangan, dua lutut, dan ujung jari kedua kaki) dengan tenang.',
    variants: [
      {
        label: 'Bacaan utama (dibaca 3x atau lebih)',
        arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
        latin: 'Subhaana rabbiyal a’laa',
        meaning: 'Maha Suci Rabbku Yang Maha Tinggi.',
      },
      {
        label: 'Variasi tambahan (HR. Bukhari & Muslim)',
        arabic: 'سُبْحَانَكَ اللَّهُمَّ رَبَّنَا وَبِحَمْدِكَ، اللَّهُمَّ اغْفِرْ لِي',
        latin: 'Subhaanakallaahumma rabbanaa wa bi-hamdika, allaahummaghfir lii',
        meaning: 'Maha Suci Engkau ya Allah Rabb kami dengan memuji-Mu, ya Allah ampunilah aku.',
        note: 'Sujud adalah posisi paling dekat seorang hamba dengan Rabbnya; sangat dianjurkan memperbanyak doa.',
      },
    ],
  },
  {
    id: 'duduk-dua-sujud',
    stepNumber: 7,
    title: 'Duduk di Antara Dua Sujud',
    summary: 'Duduk iftirasy (menduduki telapak kaki kiri dan menegakkan kaki kanan) dengan tuma’ninah.',
    variants: [
      {
        label: 'Bacaan ringkas (HR. Abu Daud & Ibnu Majah)',
        arabic: 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي',
        latin: 'Rabbighfir lii, rabbighfir lii',
        meaning: 'Wahai Rabbku ampunilah aku, wahai Rabbku ampunilah aku.',
      },
      {
        label: 'Bacaan lengkap (HR. Tirmidzi & Abu Daud)',
        arabic:
          'اللَّهُمَّ اغْفِرْ لِي، وَارْحَمْنِي، وَاجْبُرْنِي، وَاهْدِنِي، وَارْزُقْنِي',
        latin: 'Allaahummaghfir lii, warhamnii, wajburnii, wahdinii, warzuqnii',
        meaning: 'Ya Allah ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, berilah petunjuk, dan limpahkan rezeki kepadaku.',
      },
    ],
  },
  {
    id: 'tasyahud',
    stepNumber: 8,
    title: 'Tasyahud (Awal & Akhir)',
    summary: 'Dibaca pada duduk tasyahud awal (iftirasy) dan tasyahud akhir (tawarruk) sambil mengisyaratkan telunjuk kanan.',
    variants: [
      {
        label: 'Bacaan Tasyahud (HR. Bukhari & Muslim)',
        arabic:
          'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
        latin:
          'At-tahiyyaatu lillaahi wash-shalawaatu wath-thayyibaat. As-salaamu ‘alaika ayyuhan-nabiyyu wa rahmatullaahi wa barakaatuh. As-salaamu ‘alainaa wa ‘alaa ‘ibaadillaahish-shaalihiin. Asyhadu allaa ilaaha illallaah, wa asyhadu anna Muhammadan ‘abduhu wa rasuuluh.',
        meaning:
          'Segala penghormatan, sholat, dan kebaikan hanya milik Allah. Keselamatan, rahmat, serta keberkahan Allah semoga tercurah kepadamu wahai Nabi. Semoga keselamatan terlimpah atas kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada ilah selain Allah dan Muhammad adalah hamba serta utusan-Nya.',
      },
    ],
  },
  {
    id: 'shalawat',
    stepNumber: 9,
    title: 'Shalawat Ibrahimiyah (Tasyahud Akhir)',
    summary: 'Dilanjutkan setelah bacaan tasyahud sebelum berdoa dan mengucap salam.',
    variants: [
      {
        label: 'HR. Bukhari & Muslim',
        arabic:
          'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
        latin:
          'Allaahumma shalli ‘alaa Muhammadin wa ‘alaa aali Muhammad, kamaa shallaita ‘alaa Ibraahiima wa ‘alaa aali Ibraahiim, innaka hamiidum majiid. Allaahumma baarik ‘alaa Muhammadin wa ‘alaa aali Muhammad, kamaa baarakta ‘alaa Ibraahiima wa ‘alaa aali Ibraahiim, innaka hamiidum majiid.',
        meaning:
          'Ya Allah, curahkan shalawat serta keberkahan kepada Nabi Muhammad dan keluarga beliau sebagaimana telah Engkau curahkan kepada Nabi Ibrahim beserta keluarga beliau; sungguh Engkau Maha Terpuji lagi Maha Mulia.',
      },
    ],
  },
  {
    id: 'doa-sebelum-salam',
    stepNumber: 10,
    title: 'Doa Perlindungan Sebelum Salam',
    summary: 'Sangat ditekankan untuk memohon perlindungan dari empat perkara sebelum mengakhiri sholat.',
    variants: [
      {
        label: 'HR. Muslim no. 588',
        arabic:
          'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ',
        latin:
          'Allaahumma innii a’uudzu bika min ‘adzaabi jahannam, wa min ‘adzaabil qabr, wa min fitnatil mahyaa wal mamaat, wa min syarri fitnatil masiihid-dajjaal.',
        meaning:
          'Ya Allah, aku berlindung kepada-Mu dari siksa Jahanam, siksa kubur, ujian hidup dan mati, serta keburukan fitnah Al-Masih Dajjal.',
      },
    ],
  },
  {
    id: 'salam',
    stepNumber: 11,
    title: 'Salam (Penutup Sholat)',
    summary: 'Menoleh ke kanan lalu ke kiri sambil mengucapkan salam.',
    variants: [
      {
        arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
        latin: 'As-salaamu ‘alaikum wa rahmatullaah',
        meaning: 'Semoga keselamatan dan rahmat Allah terlimpah kepada kalian.',
      },
    ],
  },
];
