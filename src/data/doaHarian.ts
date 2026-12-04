export type DoaGroup = 'semua' | 'nabi' | 'aktivitas';

export interface DoaHarianItem {
  id: string;
  group: Exclude<DoaGroup, 'semua'>;
  title: string;
  arabic: string;
  latin: string;
  meaning: string;
  source: string;
}

export const DOA_HARIAN_LINKS = [
  {
    url: 'https://rumaysho.com/41788-doa-paling-lengkap-meminta-semua-kebaikan-dan-cinta-allah.html',
    label: 'Rumaysho #41788',
  },
  {
    url: 'https://almanhaj.or.id/83989-doa-doa-nabi-shallallahu-alaihi-wa-sallam.html',
    label: 'Almanhaj #83989',
  },
  {
    url: 'https://muslim.or.id/category/doa-dan-zikir',
    label: 'Muslim.or.id',
  },
];

export const DOA_HARIAN_LIST: DoaHarianItem[] = [
  // Doa-doa Nabi Shallallahu 'Alaihi wa Sallam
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

  // Doa Aktivitas Sehari-hari
  {
    id: 'doa-sebelum-tidur',
    group: 'aktivitas',
    title: 'Doa Sebelum Tidur',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    latin: 'Bismikallaahumma amuutu wa ahyaa.',
    meaning: 'Dengan nama-Mu ya Allah aku mati (tidur) dan aku hidup (bangun).',
    source: 'HR. Bukhari no. 6324 · Muslim.or.id',
  },
  {
    id: 'doa-bangun-tidur',
    group: 'aktivitas',
    title: 'Doa Bangun Tidur',
    arabic:
      'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    latin: 'Alhamdulillaahilladzii ahyaanaa ba’da maa amaatanaa wa ilaihin-nusyuur.',
    meaning:
      'Segala puji bagi Allah yang menghidupkan kami kembali setelah mematikan kami, dan hanya kepada-Nya kami dibangkitkan.',
    source: 'HR. Bukhari no. 6312 · Muslim.or.id',
  },
  {
    id: 'doa-keluar-rumah',
    group: 'aktivitas',
    title: 'Doa Keluar Rumah',
    arabic:
      'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    latin: 'Bismillaahi tawakkaltu ‘alallaahi, laa haula wa laa quwwata illaa billaah.',
    meaning:
      'Dengan menyebut nama Allah, aku bertawakal kepada Allah; tiada daya dan upaya melainkan dengan pertolongan Allah.',
    source: 'HR. Abu Daud no. 5095 & Tirmidzi',
  },
  {
    id: 'doa-masuk-kamar-mandi',
    group: 'aktivitas',
    title: 'Doa Masuk & Keluar Kamar Mandi',
    arabic:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ\n\nغُفْرَانَكَ',
    latin: 'Masuk: Allaahumma innii a’uudzu bika minal khubutsi wal khabaa-its. · Keluar: Ghufraanak.',
    meaning:
      'Masuk: Ya Allah, aku berlindung kepada-Mu dari gangguan setan laki-laki dan perempuan. Keluar: Aku memohon ampunan-Mu.',
    source: 'HR. Bukhari, Muslim & Abu Daud',
  },
  {
    id: 'doa-masuk-keluar-masjid',
    group: 'aktivitas',
    title: 'Doa Masuk & Keluar Masjid',
    arabic:
      'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ\n\nاللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin:
      'Masuk: Allaahummaftah lii abwaaba rahmatik. · Keluar: Allaahumma innii as-aluka min fadhlik.',
    meaning:
      'Masuk: Ya Allah, bukakanlah bagiku pintu-pintu rahmat-Mu. Keluar: Ya Allah, sesungguhnya aku memohon sebagian dari karunia-Mu.',
    source: 'HR. Muslim no. 713',
  },
  {
    id: 'doa-makan',
    group: 'aktivitas',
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
    id: 'doa-kendaraan',
    group: 'aktivitas',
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
    id: 'doa-kaffaratul-majelis',
    group: 'aktivitas',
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
