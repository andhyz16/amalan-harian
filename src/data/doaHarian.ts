export type DoaGroup = 'semua' | 'nabi' | 'rumah' | 'ibadah' | 'harian';

export interface DoaHarianItem {
  id: string;
  group: Exclude<DoaGroup, 'semua'>;
  title: string;
  arabic: string;
  latin: string;
  meaning: string;
  source: string;
}

export const DOA_GROUP_LABELS: Record<DoaGroup, string> = {
  semua: 'Semua',
  nabi: 'Doa Nabi & Hati',
  rumah: 'Tidur & Rumah',
  ibadah: 'Wudhu & Masjid',
  harian: 'Makan, Safar & Harian',
};

export const DOA_HARIAN_LINKS = [
  {
    url: 'https://muslim.or.id/category/doa-dan-zikir',
    label: 'Muslim.or.id (Doa & Dzikir)',
  },
  {
    url: 'https://rumaysho.com/41788-doa-paling-lengkap-meminta-semua-kebaikan-dan-cinta-allah.html',
    label: 'Rumaysho #41788',
  },
  {
    url: 'https://almanhaj.or.id/83989-doa-doa-nabi-shallallahu-alaihi-wa-sallam.html',
    label: 'Almanhaj #83989',
  },
];

export const DOA_HARIAN_LIST: DoaHarianItem[] = [
  // =====================
  // 1. DOA NABI & HATI
  // =====================
  {
    id: 'doa-cinta-allah',
    group: 'nabi',
    title: 'Doa Paling Lengkap: Semua Kebaikan & Cinta Allah',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ فِعْلَ الْخَيْرَاتِ، وَتَرْكَ الْمُنْكَرَاتِ، وَحُبَّ الْمَسَاكِينِ، وَأَنْ تَغْفِرَ لِي وَتَرْحَمَنِي، وَإِذَا أَرَدْتَ فِتْنَةَ قَوْمٍ فَتَوَفَّنِي غَيْرَ مَفْتُونٍ، وَأَسْأَلُكَ حُبَّكَ، وَحُبَّ مَنْ يُحِبُّكَ، وَحُبَّ عَمَلٍ يُقَرِّبُنِي إِلَى حُبِّكَ',
    latin:
      'Allaahumma innii as-aluka fi’lal khairaat, wa tarkal munkaraat, wa hubbal masaakiin, wa an taghfira lii wa tarhamanii, wa idzaa aradta fitnata qaumin fatawaffanii ghaira maftuun. Wa as-aluka hubbaka, wa hubba man yuhibbuka, wa hubba ‘amalin yuqarribunii ilaa hubbik.',
    meaning:
      'Ya Allah, anugerahkanlah kepadaku kemampuan mengerjakan kebaikan, meninggalkan kemungkaran, mencintai kaum miskin, serta ampunan dan rahmat-Mu. Bila Engkau menimpakan ujian kesesatan pada suatu kaum, wafatkanlah aku dalam keadaan selamat darinya. Aku memohon cinta-Mu, cinta orang-orang yang mencintai-Mu, serta cinta pada amal yang mendekatkanku kepada cinta-Mu.',
    source: 'HR. Tirmidzi no. 3235 & Ahmad · Rumaysho #41788',
  },
  {
    id: 'doa-sapu-jagat',
    group: 'nabi',
    title: 'Doa Kebaikan Dunia & Akhirat',
    arabic:
      'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    latin: 'Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanatan wa qinaa ‘adzaaban-naar.',
    meaning:
      'Wahai Rabb kami, karuniakanlah kepada kami kebaikan di dunia dan kebaikan di akhirat, serta lindungilah kami dari azab neraka.',
    source: 'QS. Al-Baqarah: 201 · HR. Bukhari & Muslim',
  },
  {
    id: 'doa-tetap-hati',
    group: 'nabi',
    title: 'Doa Keteguhan Hati di Atas Agama',
    arabic: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',
    latin: 'Yaa muqallibal quluubi tsabbit qalbii ‘alaa diinik.',
    meaning: 'Wahai Dzat yang membolak-balikkan hati, teguhkanlah hatiku di atas agama-Mu.',
    source: 'HR. Tirmidzi no. 2140 · Almanhaj #83989',
  },
  {
    id: 'doa-huda-tuqa',
    group: 'nabi',
    title: 'Memohon Petunjuk, Ketakwaan & Kecukupan',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
    latin: 'Allaahumma innii as-alukal hudaa wat-tuqaa wal-‘afaafa wal-ghinaa.',
    meaning:
      'Ya Allah, aku memohon kepada-Mu petunjuk, ketakwaan, terjaganya kehormatan diri, dan rasa cukup dalam hati.',
    source: 'HR. Muslim no. 2721',
  },
  {
    id: 'doa-hammi-hazan',
    group: 'nabi',
    title: 'Berlindung dari Gundah, Malas & Lilitan Utang',
    arabic:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    latin:
      'Allaahumma innii a’uudzu bika minal hammi wal hazan, wal-‘ajzi wal kasal, wal bukhli wal jubn, wa dhala’id-daini wa ghalabatir-rijaal.',
    meaning:
      'Ya Allah, aku berlindung kepada-Mu dari rasa cemas dan kesedihan, sifat lemah dan malas, sifat kikir dan pengecut, serta beratnya beban utang dan tekanan manusia.',
    source: 'HR. Bukhari no. 6369 · Almanhaj #83989',
  },
  {
    id: 'doa-quran-penyejuk',
    group: 'nabi',
    title: 'Doa Penenang Hati & Al-Qur’an sebagai Cahaya',
    arabic:
      'اللَّهُمَّ اجْعَلِ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلَاءَ حُزْنِي، وَذَهَابَ هَمِّي',
    latin:
      'Allaahummaj’alil qur-aana rabii’a qalbii, wa nuura shadrii, wa jalaa-a huznii, wa dzahaaba hammii.',
    meaning:
      'Ya Allah, jadikanlah Al-Qur’an sebagai penyejuk hatiku, cahaya di dadaku, pelipur kesedihanku, dan penghilang kegundahanku.',
    source: 'Potongan HR. Ahmad no. 3712 · Almanhaj #83989',
  },
  {
    id: 'doa-kemudahan',
    group: 'nabi',
    title: 'Doa Kemudahan Saat Menghadapi Urusan Sulit',
    arabic:
      'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
    latin:
      'Allaahumma laa sahla illaa maa ja’altahu sahlaa, wa anta taj’alul hazna idzaa syi’ta sahlaa.',
    meaning:
      'Ya Allah, tidak ada kemudahan kecuali yang Engkau jadikan mudah, dan Engkau menjadikan kesedihan atau kesulitan itu mudah apabila Engkau menghendaki.',
    source: 'HR. Ibnu Hibban · Muslim.or.id',
  },
  {
    id: 'doa-kesulitan-besar',
    group: 'nabi',
    title: 'Dzikir Saat Menghadapi Kesedihan & Kesulitan Berat',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ',
    latin:
      'Laa ilaaha illallaahul ‘azhiimul haliim, laa ilaaha illallaahu rabbul ‘arsyil ‘azhiim, laa ilaaha illallaahu rabbus-samaawaati wa rabbul ardhi wa rabbul ‘arsyil kariim.',
    meaning:
      'Tiada ilah selain Allah Yang Maha Agung lagi Maha Penyantun; tiada ilah selain Allah Pemilik Arsy yang agung; tiada ilah selain Allah Rabb langit, Rabb bumi, dan Rabb Arsy yang mulia.',
    source: 'HR. Bukhari no. 6346 & Muslim no. 2730',
  },
  {
    id: 'doa-hilang-nikmat',
    group: 'nabi',
    title: 'Berlindung dari Hilangnya Nikmat & Kesehatan',
    arabic:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ',
    latin:
      'Allaahumma innii a’uudzu bika min zawaali ni’matik, wa tahawwuli ‘aafiyatik, wa fujaa-ati niqmatik, wa jamii’i sakhathik.',
    meaning:
      'Ya Allah, aku berlindung kepada-Mu dari hilangnya nikmat-Mu, berubahnya kesehatan yang Engkau berikan, datangnya azab-Mu secara tiba-tiba, dan segala bentuk kemurkaan-Mu.',
    source: 'HR. Muslim no. 2739 · Muslim.or.id',
  },
  {
    id: 'doa-keluarga-orangtua',
    group: 'nabi',
    title: 'Doa Kebaikan Keluarga & Ampunan Orang Tua',
    arabic:
      'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا\n\nرَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    latin:
      'Rabbanaa hab lanaa min azwaajinaa wa dzurriyyaatinaa qurrata a’yuniw waj’alnaa lil-muttaqiina imaamaa. Rabbighfir lii wa li-waalidayya warhamhumaa kamaa rabbayaanii shaghiiraa.',
    meaning:
      'Wahai Rabb kami, anugerahkanlah pasangan dan keturunan yang menjadi penyejuk mata, serta jadikan kami teladan bagi orang bertakwa. Wahai Rabbku, ampunilah aku dan kedua orang tuaku serta sayangilah mereka sebagaimana mereka mendidikku waktu kecil.',
    source: 'QS. Al-Furqan: 74 & Al-Isra’: 24',
  },

  // =====================
  // 2. TIDUR & RUMAH
  // =====================
  {
    id: 'doa-sebelum-tidur',
    group: 'rumah',
    title: 'Doa Sebelum Tidur',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    latin: 'Bismikallaahumma amuutu wa ahyaa.',
    meaning: 'Dengan nama-Mu ya Allah aku mati (tidur) dan aku hidup (bangun).',
    source: 'HR. Bukhari no. 6324 · Muslim.or.id',
  },
  {
    id: 'doa-bangun-tidur',
    group: 'rumah',
    title: 'Doa Bangun Tidur',
    arabic:
      'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    latin: 'Alhamdulillaahilladzii ahyaanaa ba’da maa amaatanaa wa ilaihin-nusyuur.',
    meaning:
      'Segala puji bagi Allah yang menghidupkan kami kembali setelah mematikan kami, dan hanya kepada-Nya kami dibangkitkan.',
    source: 'HR. Bukhari no. 6312 · Muslim.or.id',
  },
  {
    id: 'doa-terbangun-malam',
    group: 'rumah',
    title: 'Dzikir Saat Terbangun di Malam Hari',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، الْحَمْدُ لِلَّهِ، وَسُبْحَانَ اللَّهِ، وَلَا إِلَٰهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، اللَّهُمَّ اغْفِرْ لِي',
    latin:
      'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir. Alhamdulillaah, wa subhaanallaah, wa laa ilaaha illallaah, wallaahu akbar, wa laa haula wa laa quwwata illaa billaah. Allaahummaghfir lii.',
    meaning:
      'Tiada ilah selain Allah semata, milik-Nya kerajaan dan pujian, Dia Mahakuasa atas segala sesuatu. Segala puji bagi Allah, Maha Suci Allah, tiada ilah selain Allah, Allah Maha Besar, tiada daya upaya kecuali dengan Allah. Ya Allah ampunilah aku. (Siapa membacanya lalu berdoa, doanya dikabulkan).',
    source: 'HR. Bukhari no. 1154 · Muslim.or.id',
  },
  {
    id: 'doa-keluar-rumah',
    group: 'rumah',
    title: 'Doa Keluar Rumah',
    arabic:
      'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    latin: 'Bismillaahi tawakkaltu ‘alallaahi, laa haula wa laa quwwata illaa billaah.',
    meaning:
      'Dengan menyebut nama Allah, aku bertawakal kepada Allah; tiada daya dan upaya melainkan dengan pertolongan Allah.',
    source: 'HR. Abu Daud no. 5095 & Tirmidzi · Muslim.or.id',
  },
  {
    id: 'doa-masuk-rumah',
    group: 'rumah',
    title: 'Dzikir Masuk Rumah & Mengucap Salam',
    arabic: 'بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى رَبِّنَا تَوَكَّلْنَا',
    latin: 'Bismillaahi walajnaa, wa bismillaahi kharajnaa, wa ‘alaa rabbinaa tawakkalnaa (lalu mengucap salam).',
    meaning:
      'Dengan nama Allah kami masuk, dengan nama Allah kami keluar, dan hanya kepada Rabb kami kami bertawakal — kemudian mengucap salam kepada penghuni rumah.',
    source: 'HR. Muslim no. 2018 & Abu Daud · Muslim.or.id',
  },
  {
    id: 'doa-masuk-kamar-mandi',
    group: 'rumah',
    title: 'Doa Masuk & Keluar Kamar Mandi',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ\n\nغُفْرَانَكَ',
    latin: 'Masuk: Allaahumma innii a’uudzu bika minal khubutsi wal khabaa-its. · Keluar: Ghufraanak.',
    meaning:
      'Masuk: Ya Allah, aku berlindung kepada-Mu dari gangguan setan laki-laki dan perempuan. Keluar: Aku memohon ampunan-Mu.',
    source: 'HR. Bukhari, Muslim & Abu Daud',
  },
  {
    id: 'doa-berpakaian',
    group: 'rumah',
    title: 'Doa Mengenakan Pakaian',
    arabic:
      'الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَٰذَا الثَّوْبَ وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    latin:
      'Alhamdulillaahilladzii kasaanii haadzats-tsauba wa razaqaniihi min ghairi haulin minnii wa laa quwwah.',
    meaning:
      'Segala puji bagi Allah yang memakaikan pakaian ini kepadaku dan mengaruniakannya tanpa daya dan kekuatanku.',
    source: 'HR. Abu Daud no. 4023 & Tirmidzi · Muslim.or.id',
  },

  // =====================
  // 3. WUDHU, ADZAN & MASJID
  // =====================
  {
    id: 'doa-setelah-wudhu',
    group: 'ibadah',
    title: 'Doa Setelah Wudhu',
    arabic:
      'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ. اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
    latin:
      'Asyhadu allaa ilaaha illallaahu wahdahu laa syariika lah, wa asyhadu anna Muhammadan ‘abduhu wa rasuuluh. Allaahummaj’alnii minat-tawwaabiina waj’alnii minal mutathahhiriin.',
    meaning:
      'Aku bersaksi tiada ilah selain Allah semata, tiada sekutu bagi-Nya, dan Muhammad adalah hamba serta utusan-Nya. Ya Allah, jadikanlah aku termasuk orang-orang yang bertaubat dan menyucikan diri.',
    source: 'HR. Muslim no. 234 & Tirmidzi · Muslim.or.id',
  },
  {
    id: 'doa-menuju-masjid',
    group: 'ibadah',
    title: 'Doa Berjalan Menuju Masjid',
    arabic:
      'اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا، وَفِي لِسَانِي نُورًا، وَفِي سَمْعِي نُورًا، وَفِي بَصَرِي نُورًا',
    latin:
      'Allaahummaj’al fii qalbii nuuraa, wa fii lisaanii nuuraa, wa fii sam’ii nuuraa, wa fii basharii nuuraa.',
    meaning:
      'Ya Allah, jadikanlah cahaya dalam hatiku, cahaya pada lisanku, cahaya pada pendengaranku, dan cahaya pada penglihatanku.',
    source: 'HR. Bukhari & Muslim no. 763 · Muslim.or.id',
  },
  {
    id: 'doa-masuk-keluar-masjid',
    group: 'ibadah',
    title: 'Doa Masuk & Keluar Masjid',
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ\n\nاللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin:
      'Masuk: Allaahummaftah lii abwaaba rahmatik. · Keluar: Allaahumma innii as-aluka min fadhlik.',
    meaning:
      'Masuk: Ya Allah, bukakanlah bagiku pintu-pintu rahmat-Mu. Keluar: Ya Allah, sesungguhnya aku memohon sebagian dari karunia-Mu.',
    source: 'HR. Muslim no. 713 · Muslim.or.id',
  },
  {
    id: 'doa-setelah-adzan',
    group: 'ibadah',
    title: 'Doa Setelah Mendengar Adzan',
    arabic:
      'اللَّهُمَّ رَبَّ هَٰذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
    latin:
      'Allaahumma rabba haadzihid-da’watit-taammah, wash-shalaatil qaa-imah, aati Muhammadanil wasiilata wal fadhiilah, wab’atshu maqaamam mahmuudanil-ladzii wa’adtah.',
    meaning:
      'Ya Allah, Rabb seruan yang sempurna dan sholat yang akan ditegakkan ini, berikanlah kepada Nabi Muhammad wasilah dan keutamaan, serta bangkitkanlah beliau pada kedudukan terpuji yang telah Engkau janjikan.',
    source: 'HR. Bukhari no. 614 · Muslim.or.id',
  },
  {
    id: 'doa-lailatul-qadar',
    group: 'ibadah',
    title: 'Doa Memohon Ampunan (Khususnya Malam-Malam Mulia)',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    latin: 'Allaahumma innaka ‘afuwwun tuhibbul ‘afwa fa’fu ‘annii.',
    meaning:
      'Ya Allah, sesungguhnya Engkau Maha Pemaaf lagi menyukai pemaafan, maka maafkanlah aku.',
    source: 'HR. Tirmidzi no. 3513 & Ibnu Majah · Muslim.or.id',
  },

  // =====================
  // 4. MAKAN, SAFAR & KEADAAN HARIAN
  // =====================
  {
    id: 'doa-makan',
    group: 'harian',
    title: 'Doa Sebelum & Sesudah Makan',
    arabic:
      'بِسْمِ اللَّهِ\n\nالْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    latin:
      'Sebelum: Bismillaah. · Sesudah: Alhamdulillaahilladzii ath’amanii haadzaa wa razaqaniihi min ghairi haulin minnii wa laa quwwah.',
    meaning:
      'Sebelum: Dengan nama Allah. Sesudah: Segala puji bagi Allah yang memberi makanan ini dan menganugerahkannya kepadaku tanpa daya dan kekuatanku.',
    source: 'HR. Tirmidzi no. 3458 & Abu Daud',
  },
  {
    id: 'doa-berbuka-puasa',
    group: 'harian',
    title: 'Doa Berbuka Puasa (Sesuai Sunnah)',
    arabic:
      'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
    latin: 'Dzahabazh-zhama-u, wabtallatil ‘uruuqu, wa tsabatal ajru in syaa-Allaah.',
    meaning:
      'Telah hilang rasa dahaga, urat-urat telah basah, dan pahala telah tetap insyaAllah.',
    source: 'HR. Abu Daud no. 2357 · Muslim.or.id',
  },
  {
    id: 'doa-pemberi-makan',
    group: 'harian',
    title: 'Doa untuk Orang yang Menjamu Makanan',
    arabic:
      'اللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ، وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ',
    latin: 'Allaahumma baarik lahum fiimaa razaqtahum, waghfir lahum warhamhum.',
    meaning:
      'Ya Allah, berkahilah rezeki yang telah Engkau karuniakan kepada mereka, ampunilah mereka, dan rahmatilah mereka.',
    source: 'HR. Muslim no. 2042 · Muslim.or.id',
  },
  {
    id: 'doa-kendaraan',
    group: 'harian',
    title: 'Doa Naik Kendaraan / Safar',
    arabic:
      'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    latin:
      'Subhaanalladzii sakhkhara lanaa haadzaa wa maa kunnaa lahu muqriniin, wa innaa ilaa rabbinaa lamunqalibuun.',
    meaning:
      'Maha Suci Allah yang telah menundukkan kendaraan ini bagi kami, padahal kami sebelumnya tidak mampu menguasainya, dan sungguh hanya kepada Rabb kami tempat kami kembali.',
    source: 'QS. Az-Zukhruf: 13–14 · HR. Muslim',
  },
  {
    id: 'doa-masuk-pasar',
    group: 'harian',
    title: 'Dzikir Saat Masuk Pasar / Pusat Belanja',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ حَيٌّ لَا يَمُوتُ، بِيَدِهِ الْخَيْرُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    latin:
      'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu, yuhyii wa yumiitu, wa huwa hayyun laa yamuut, bi-yadihil khair, wa huwa ‘alaa kulli syai-in qadiir.',
    meaning:
      'Tiada ilah selain Allah semata, milik-Nya kerajaan dan pujian, Dia menghidupkan dan mematikan, Dia Maha Hidup dan tidak mati, di tangan-Nya segala kebaikan, dan Dia Mahakuasa atas segala sesuatu.',
    source: 'HR. Tirmidzi no. 3428 · Muslim.or.id',
  },
  {
    id: 'doa-turun-hujan',
    group: 'harian',
    title: 'Doa Ketika Turun Hujan & Setelah Hujan',
    arabic: 'اللَّهُمَّ صَيِّبًا نَافِعًا\n\nمُطِرْنَا بِفَضْلِ اللَّهِ وَرَحْمَتِهِ',
    latin: 'Saat hujan: Allaahumma shayyiban naafi’aa. · Setelah hujan: Muthirnaa bi-fadhlillaahi wa rahmatih.',
    meaning:
      'Saat hujan: Ya Allah, turunkanlah hujan yang membawa manfaat. Setelah hujan: Kita diberi hujan berkat karunia dan rahmat Allah.',
    source: 'HR. Bukhari no. 1032 & 846 · Muslim.or.id',
  },
  {
    id: 'doa-petir',
    group: 'harian',
    title: 'Dzikir Ketika Mendengar Petir',
    arabic: 'سُبْحَانَ الَّذِي يُسَبِّحُ الرَّعْدُ بِحَمْدِهِ وَالْمَلَائِكَةُ مِنْ خِيفَتِهِ',
    latin: 'Subhaanalladzii yusabbihur-ra’du bi-hamdihi wal malaa-ikatu min khiifatih.',
    meaning:
      'Maha Suci Allah yang petir bertasbih dengan memuji-Nya dan para malaikat pun bertasbih karena takut kepada-Nya.',
    source: 'HR. Malik dalam Al-Muwaththa’ · Muslim.or.id',
  },
  {
    id: 'doa-jenguk-sakit',
    group: 'harian',
    title: 'Doa Menjenguk Orang Sakit (Dibaca 7x)',
    arabic:
      'أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ\n\nلَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ',
    latin:
      'As-alullaahal ‘azhiima rabbal ‘arsyil ‘azhiimi an yasyfiyak (7x). · Laa ba’sa thahuurun in syaa-Allaah.',
    meaning:
      'Aku memohon kepada Allah Yang Maha Agung, Pemilik Arsy yang agung, agar menyembuhkanmu (7x). Tidak mengapa, semoga menjadi penggugur dosa insyaAllah.',
    source: 'HR. Tirmidzi, Abu Daud & Bukhari · Muslim.or.id',
  },
  {
    id: 'doa-musibah',
    group: 'harian',
    title: 'Doa Saat Tertimpa Musibah',
    arabic:
      'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ، اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي، وَأَخْلِفْ لِي خَيْرًا مِنْهَا',
    latin:
      'Innaa lillaahi wa innaa ilaihi raaji’uun. Allaahumma’jurnii fii mushiibatii, wa akhlif lii khairan minhaa.',
    meaning:
      'Sesungguhnya kami milik Allah dan hanya kepada-Nya kami kembali. Ya Allah, berilah aku pahala atas musibahku ini dan gantilah untukku dengan yang lebih baik darinya.',
    source: 'HR. Muslim no. 918 · Muslim.or.id',
  },
  {
    id: 'doa-kaffaratul-majelis',
    group: 'harian',
    title: 'Doa Penutup Majelis (Kaffaratul Majelis)',
    arabic:
      'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ',
    latin:
      'Subhaanakallaahumma wa bi-hamdika, asyhadu allaa ilaaha illaa anta, astaghfiruka wa atuubu ilaik.',
    meaning:
      'Maha Suci Engkau ya Allah beserta segala pujian-Mu, aku bersaksi tiada ilah selain Engkau, aku memohon ampun dan bertaubat kepada-Mu.',
    source: 'HR. Tirmidzi no. 3433 & Abu Daud',
  },
];
