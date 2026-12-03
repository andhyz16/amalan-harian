export type DzikirPeriod = 'pagi' | 'petang' | 'sholat';

export interface DzikirItem {
  id: string;
  title: string;
  count: number;
  countLabel: string;
  arabic: string;
  latin: string;
  translation: string;
  faedah: string;
  source?: string;
}

const AYAT_KURSI: Omit<DzikirItem, 'id' | 'faedah'> = {
  title: 'Ayat Kursi',
  count: 1,
  countLabel: 'Dibaca 1x',
  arabic:
    'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\nاللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
  latin:
    'Allahu laa ilaaha illaa huwal hayyul qayyuum, laa ta’khudzuhu sinatuw wa laa naum. Lahu maa fis-samaawaati wa maa fil-ardh. Man dzalladzii yasyfa’u ‘indahu illaa bi-idznih. Ya’lamu maa baina aidiihim wa maa khalfahum, wa laa yuhiithuuna bi-syai-im min ‘ilmihi illaa bimaa syaa’. Wasi’a kursiyyuhus-samaawaati wal-ardh, wa laa ya-uuduhu hifzhuhumaa, wa huwal ‘aliyyul ‘azhiim.',
  translation:
    'Allah, tidak ada ilah (yang berhak disembah) melainkan Dia Yang Hidup kekal lagi terus-menerus mengurus makhluk-Nya; tidak mengantuk dan tidak tidur. Kepunyaan-Nya apa yang di langit dan di bumi. Tiada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang di hadapan mereka dan di belakang mereka, dan mereka tidak mengetahui apa pun dari ilmu-Nya melainkan apa yang dikehendaki-Nya. Kursi Allah meliputi langit dan bumi. Dan Dia tidak merasa berat memelihara keduanya, dan Dia Maha Tinggi lagi Maha Besar.',
  source: 'QS. Al-Baqarah: 255 · HR. Al-Hakim',
};

const AL_IKHLAS: Omit<DzikirItem, 'id'> = {
  title: 'Surah Al-Ikhlas',
  count: 3,
  countLabel: 'Dibaca 3x',
  arabic:
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ ﴿٤﴾',
  latin:
    'Qul huwallaahu ahad. Allaahush-shamad. Lam yalid wa lam yuulad. Wa lam yakul lahu kufuwan ahad.',
  translation:
    'Katakanlah: Dialah Allah, Yang Maha Esa. Allah adalah tempat bergantung segala sesuatu. Dia tiada beranak dan tidak pula diperanakkan. Dan tidak ada seorang pun yang setara dengan Dia.',
  faedah:
    'Siapa yang membaca Al-Ikhlas, Al-Falaq, dan An-Nas masing-masing 3x di pagi dan petang, maka dicukupkan baginya dari segala keburukan.',
  source: 'HR. Abu Daud & Tirmidzi',
};

const AL_FALAQ: Omit<DzikirItem, 'id'> = {
  title: 'Surah Al-Falaq',
  count: 3,
  countLabel: 'Dibaca 3x',
  arabic:
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِنْ شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾',
  latin:
    'Qul a’uudzu bi-rabbil falaq. Min syarri maa khalaq. Wa min syarri ghaasiqin idzaa waqab. Wa min syarrin-naffaatsaati fil ‘uqad. Wa min syarri haasidin idzaa hasad.',
  translation:
    'Katakanlah: Aku berlindung kepada Rabb yang menguasai subuh, dari kejahatan makhluk-Nya, dan dari kejahatan malam apabila telah gelap gulita, dan dari kejahatan wanita-wanita tukang sihir yang mengembus pada buhul-buhul, dan dari kejahatan pendengki apabila ia dengki.',
  faedah: 'Perlindungan menyeluruh dari kejahatan makhluk, sihir, dan hasad.',
  source: 'HR. Abu Daud & Tirmidzi',
};

const AN_NAS: Omit<DzikirItem, 'id'> = {
  title: 'Surah An-Nas',
  count: 3,
  countLabel: 'Dibaca 3x',
  arabic:
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾',
  latin:
    'Qul a’uudzu bi-rabbin-naas. Malikin-naas. Ilaahin-naas. Min syarril waswaasil khannaas. Alladzii yuwaswisu fii shuduurin-naas. Minal jinnati wan-naas.',
  translation:
    'Katakanlah: Aku berlindung kepada Rabb manusia, Raja manusia, Sembahan manusia, dari kejahatan bisikan setan yang biasa bersembunyi, yang membisikkan kejahatan ke dalam dada manusia, dari golongan jin dan manusia.',
  faedah: 'Perlindungan dari bisikan was-was setan dari kalangan jin dan manusia.',
  source: 'HR. Abu Daud & Tirmidzi',
};

const AAFINII_BADANII: Omit<DzikirItem, 'id'> = {
  title: 'Meminta Keselamatan kepada Allah',
  count: 3,
  countLabel: 'Dibaca 3x',
  arabic:
    'اَللَّهُمَّ عَافِنِيْ فِيْ بَدَنِيْ، اَللَّهُمَّ عَافِنِيْ فِيْ سَمْعِيْ، اَللَّهُمَّ عَافِنِيْ فِيْ بَصَرِيْ، لَا إِلَٰهَ إِلَّا أَنْتَ. اَللَّهُمَّ إِنِّيْ أَعُوْذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوْذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ',
  latin:
    'Allaahumma ‘aafinii fii badanii, Allaahumma ‘aafinii fii sam’ii, Allaahumma ‘aafinii fii basharii, laa ilaaha illaa anta. Allaahumma innii a’uudzu bika minal kufri wal faqr, wa a’uudzu bika min ‘adzaabil qabri, laa ilaaha illaa anta.',
  translation:
    'Ya Allah, selamatkanlah tubuhku (dari penyakit dan dari apa yang tidak aku inginkan). Ya Allah, selamatkanlah pendengaranku. Ya Allah, selamatkanlah penglihatanku. Tidak ada Ilah yang berhak diibadahi dengan benar kecuali Engkau. Ya Allah, sesungguhnya aku berlindung kepada-Mu dari kekufuran dan kefakiran. Aku berlindung kepada-Mu dari siksa kubur. Tidak ada Ilah yang berhak diibadahi dengan benar kecuali Engkau.',
  faedah:
    'Memohon kesehatan lahir batin, perlindungan dari kekufuran, kefakiran, serta siksa kubur.',
  source: 'HR. Abu Daud & Ahmad',
};

const BISMILLAH_LA_YADHURRU: Omit<DzikirItem, 'id'> = {
  title: 'Penjagaan dari Segala Bahaya',
  count: 3,
  countLabel: 'Dibaca 3x',
  arabic:
    'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
  latin:
    'Bismillaahilladzii laa yadhurru ma’asmihi syai-un fil-ardhi wa laa fis-samaa-i wa huwas-samii’ul ‘aliim.',
  translation:
    'Dengan nama Allah yang bila disebut, segala sesuatu di bumi dan langit tidak akan berbahaya. Dialah Yang Maha Mendengar lagi Maha Mengetahui.',
  faedah:
    'Barangsiapa membacanya 3x di pagi dan petang hari, maka tidak ada sesuatu pun yang membahayakannya.',
  source: 'HR. Abu Daud & Tirmidzi',
};

const RADHITU_BILLAH: Omit<DzikirItem, 'id'> = {
  title: 'Ikrar Ridha kepada Allah, Islam, dan Rasul',
  count: 3,
  countLabel: 'Dibaca 3x',
  arabic:
    'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
  latin:
    'Radhiitu billaahi rabbaa, wa bil-islaami diinaa, wa bi-muhammadin shallallaahu ‘alaihi wa sallama nabiyyaa.',
  translation:
    'Aku ridha Allah sebagai Rabb, Islam sebagai agama, dan Muhammad ﷺ sebagai nabi.',
  faedah:
    'Barangsiapa membacanya 3x di pagi dan petang hari, maka pantas baginya mendapatkan keridhaan Allah pada hari kiamat.',
  source: 'HR. Ahmad & Tirmidzi',
};

const YA_HAYYU_YA_QAYYUM: Omit<DzikirItem, 'id'> = {
  title: 'Memohon Perbaikan Seluruh Urusan',
  count: 1,
  countLabel: 'Dibaca 1x',
  arabic:
    'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
  latin:
    'Yaa Hayyu yaa Qayyuum, bi-rahmatika astaghiits, ashlih lii sya’nii kullah, wa laa takilnii ilaa nafsii tharfata ‘ain.',
  translation:
    'Wahai Yang Maha Hidup lagi terus-menerus mengurus makhluk-Nya, dengan rahmat-Mu aku memohon pertolongan, perbaikilah segala urusanku dan janganlah Engkau serahkan aku kepada diriku sendiri walau sekejap mata.',
  faedah:
    'Wasiat Rasulullah ﷺ kepada putrinya Fathimah radhiyallahu ‘anha agar dibaca di pagi dan petang hari.',
  source: 'HR. An-Nasa’i & Al-Hakim',
};

const AFWA_WA_AFIYAH: Omit<DzikirItem, 'id'> = {
  title: 'Memohon Keselamatan Dunia & Akhirat',
  count: 1,
  countLabel: 'Dibaca 1x',
  arabic:
    'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي',
  latin:
    'Allahumma innii as-alukal ‘afwa wal ‘aafiyah fid-dunyaa wal aakhirah. Allahumma innii as-alukal ‘afwa wal ‘aafiyah fii diinii wa dun-yaaya wa ahlii wa maalii. Allahummastur ‘auraatii wa aamin rau’aatii. Allahummahfazhnii mim baini yadayya wa min khalfii wa ‘an yamiinii wa ‘an syimaalii wa min fauqii, wa a’uudzu bi-‘azhamatika an ughtaala min tahtii.',
  translation:
    'Ya Allah, sesungguhnya aku memohon kebajikan dan keselamatan di dunia dan akhirat. Ya Allah, sesungguhnya aku memohon kebajikan dan keselamatan dalam agama, dunia, keluarga, dan hartaku. Ya Allah, tutupilah auratku (aib dan sesuatu yang tidak layak dilihat orang) dan tenteramkanlah aku dari rasa takut. Ya Allah, peliharalah aku dari depan, belakang, kanan, kiri, dan atasku. Aku berlindung dengan kebesaran-Mu agar tidak disambar dari bawahku.',
  faedah: 'Rasulullah ﷺ tidak pernah meninggalkan doa ini pada pagi dan petang hari.',
  source: 'HR. Abu Daud & Ibnu Majah',
};

const ALIMAL_GHAIB: Omit<DzikirItem, 'id'> = {
  title: 'Berlindung dari Keburukan Diri & Setan',
  count: 1,
  countLabel: 'Dibaca 1x',
  arabic:
    'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ',
  latin:
    'Allahumma ‘aalimal ghaibi wasy-syahaadah, faathiras-samaawaati wal-ardh, rabba kulli syai-in wa maliikah. Asyhadu allaa ilaaha illaa anta. A’uudzu bika min syarri nafsii, wa min syarrisy-syaithaani wa syirkih, wa an aqtarifa ‘alaa nafsii suu-an au ajurrahu ilaa muslim.',
  translation:
    'Ya Allah, Yang Maha Mengetahui yang ghaib dan yang nyata, Pencipta langit dan bumi, Rabb segala sesuatu dan yang merajainya. Aku bersaksi bahwa tidak ada ilah yang berhak disembah kecuali Engkau. Aku berlindung kepada-Mu dari kejahatan diriku, dari kejahatan setan dan sekutunya, dan agar aku tidak berbuat kejelekan terhadap diriku atau menyeretnya kepada seorang muslim.',
  faedah:
    'Doa yang diajarkan Nabi ﷺ kepada Abu Bakar Ash-Shiddiq radhiyallahu ‘anhu untuk dibaca pagi, petang, dan sebelum tidur.',
  source: 'HR. Tirmidzi & Abu Daud',
};

const SAYYIDUL_ISTIGHFAR_BASE: Omit<DzikirItem, 'id' | 'faedah'> = {
  title: 'Sayyidul Istighfar (Penghulu Istighfar)',
  count: 1,
  countLabel: 'Dibaca 1x',
  arabic:
    'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
  latin:
    'Allahumma anta rabbii laa ilaaha illaa anta, khalaqtanii wa anaa ‘abduka, wa anaa ‘alaa ‘ahdika wa wa’dika mas-tatha’tu. A’uudzu bika min syarri maa shana’tu, abuu-u laka bi-ni’matika ‘alayya, wa abuu-u bi-dzambii faghfir lii, fa-innahu laa yaghfirudz-dzunuuba illaa anta.',
  translation:
    'Ya Allah, Engkau adalah Rabbku, tidak ada ilah yang berhak disembah kecuali Engkau. Engkaulah yang menciptakanku dan aku adalah hamba-Mu. Aku akan setia pada perjanjianku dengan-Mu semampuku. Aku berlindung kepada-Mu dari kejelekan yang kuperbuat. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku, maka ampunilah aku. Sesungguhnya tiada yang mengampuni dosa kecuali Engkau.',
  source: 'HR. Bukhari',
};

const SUBHANALLAH_100: Omit<DzikirItem, 'id'> = {
  title: 'Tasbih & Tahmid',
  count: 100,
  countLabel: 'Dibaca 100x',
  arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
  latin: 'Subhaanallaahi wa bi-hamdih.',
  translation: 'Maha Suci Allah, aku memuji-Nya.',
  faedah:
    'Barangsiapa mengucapkannya 100x di pagi dan petang, tidak ada seorang pun di hari kiamat yang datang membawa amalan lebih baik darinya, kecuali orang yang membaca semisalnya atau lebih banyak.',
  source: 'HR. Muslim',
};

const TAHLIL_10: Omit<DzikirItem, 'id'> = {
  title: 'Dzikir Tauhid',
  count: 10,
  countLabel: 'Dibaca 10x (atau 1x)',
  arabic:
    'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
  latin:
    'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir.',
  translation:
    'Tidak ada ilah yang berhak disembah selain Allah semata, tidak ada sekutu bagi-Nya. Bagi-Nya kerajaan dan segala pujian. Dia-lah yang berkuasa atas segala sesuatu.',
  faedah:
    'Dicatat baginya kebaikan, dihapuskan keburukan, setara memerdekakan budak, serta dijaga dari gangguan setan hingga sore/pagi.',
  source: 'HR. Bukhari, Muslim & Abu Daud',
};

// Urutan Dzikir Pagi (1 - 19 sesuai urutan yang disesuaikan)
export const DZIKIR_PAGI: DzikirItem[] = [
  // 1
  {
    id: 'pagi-ayat-kursi',
    ...AYAT_KURSI,
    faedah: 'Siapa yang membacanya di pagi hari, maka ia akan dilindungi dari gangguan jin hingga sore hari.',
  },
  // 2, 3, 4
  { id: 'pagi-ikhlas', ...AL_IKHLAS },
  { id: 'pagi-falaq', ...AL_FALAQ },
  { id: 'pagi-nas', ...AN_NAS },
  // 5
  { id: 'pagi-aafini', ...AAFINII_BADANII },
  // 6
  { id: 'pagi-bismillah', ...BISMILLAH_LA_YADHURRU },
  // 7
  { id: 'pagi-radhitu', ...RADHITU_BILLAH },
  // 8 (khusus pagi)
  {
    id: 'pagi-subhanallah-adada',
    title: 'Tasbih Berpahala Besar (Khusus Pagi)',
    count: 3,
    countLabel: 'Dibaca 3x',
    arabic:
      'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',
    latin:
      'Subhaanallaahi wa bi-hamdihi ‘adada khalqih, wa ridhaa nafsih, wa zinata ‘arsyih, wa midaada kalimaatih.',
    translation:
      'Maha Suci Allah, aku memuji-Nya sebanyak bilangan makhluk-Nya, seridha diri-Nya, seberat timbangan ‘Arsy-Nya, dan sebanyak tinta kalimat-kalimat-Nya.',
    faedah: 'Kalimat ringkas yang pahalanya mengungguli dzikir panjang sejak Subuh hingga Dhuha.',
    source: 'HR. Muslim',
  },
  // 9
  { id: 'pagi-ya-hayyu', ...YA_HAYYU_YA_QAYYUM },
  // 10 (khusus pagi)
  {
    id: 'pagi-ilman-nafian',
    title: 'Memohon Ilmu, Rezeki, dan Amal (Khusus Pagi)',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    latin:
      'Allahumma innii as-aluka ‘ilman naafi’aa, wa rizqan thayyibaa, wa ‘amalan mutaqabbalaa.',
    translation:
      'Ya Allah, sungguh aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang halal lagi baik, dan amal yang diterima.',
    faedah: 'Doa yang selalu dibaca Nabi ﷺ setelah salam sholat Subuh.',
    source: 'HR. Ibnu Majah & Ahmad',
  },
  // 11
  { id: 'pagi-afwa', ...AFWA_WA_AFIYAH },
  // 12
  { id: 'pagi-alimal-ghaib', ...ALIMAL_GHAIB },
  // 13
  {
    id: 'pagi-bika-ashbahna',
    title: 'Tawakal di Pagi Hari',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    latin:
      'Allahumma bika ashbahnaa, wa bika amsaynaa, wa bika nahyaa, wa bika namuutu, wa ilaikan-nusyuur.',
    translation:
      'Ya Allah, dengan rahmat dan pertolongan-Mu kami memasuki waktu pagi, dan dengan rahmat dan pertolongan-Mu kami memasuki waktu petang. Dengan rahmat dan kehendak-Mu kami hidup dan kami mati. Dan kepada-Mu kebangkitan bagi semua makhluk.',
    faedah: 'Mengawali pagi dengan penuh ketergantungan hanya kepada Allah Ta’ala.',
    source: 'HR. Tirmidzi & Abu Daud',
  },
  // 14
  {
    id: 'pagi-sayyidul-istighfar',
    ...SAYYIDUL_ISTIGHFAR_BASE,
    faedah:
      'Barangsiapa membacanya di pagi hari dengan penuh keyakinan lalu meninggal sebelum petang, maka ia termasuk penghuni surga.',
  },
  // 15
  {
    id: 'pagi-fithrah',
    title: 'Meneguhkan Fitrah Islam',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
    latin:
      'Ashbahnaa ‘alaa fithratil islaam, wa ‘alaa kalimatil ikhlaash, wa ‘alaa diini nabiyyinaa Muhammadin shallallaahu ‘alaihi wa sallam, wa ‘alaa millati abiinaa Ibraahiima haniifam muslimaa, wa maa kaana minal musyrikiin.',
    translation:
      'Di waktu pagi kami memegang agama Islam, kalimat ikhlas (kalimat syahadat), agama Nabi kami Muhammad ﷺ, dan agama bapak kami Ibrahim yang berdiri di atas jalan yang lurus, muslim, dan tidak tergolong orang-orang musyrik.',
    faedah: 'Memperbarui komitmen tauhid dan keislaman setiap memulai pagi.',
    source: 'HR. Ahmad',
  },
  // 16
  {
    id: 'pagi-ashbahna',
    title: 'Doa Memasuki Waktu Pagi',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
    latin:
      'Ashbahnaa wa ashbahal mulku lillaah, walhamdulillaah, laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir. Rabbi as-aluka khaira maa fii haadzal yaumi wa khaira maa ba’dah, wa a’uudzu bika min syarri maa fii haadzal yaumi wa syarri maa ba’dah. Rabbi a’uudzu bika minal kasali wa suu-il kibar. Rabbi a’uudzu bika min ‘adzaabin fin-naari wa ‘adzaabin fil-qabr.',
    translation:
      'Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada ilah yang berhak disembah kecuali Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan bagi-Nya pujian, dan Dia Mahakuasa atas segala sesuatu. Wahai Rabbku, aku mohon kepada-Mu kebaikan di hari ini dan kebaikan sesudahnya. Aku berlindung kepada-Mu dari kejahatan hari ini dan kejahatan sesudahnya. Wahai Rabbku, aku berlindung kepada-Mu dari kemalasan dan kejelekan di hari tua. Wahai Rabbku, aku berlindung kepada-Mu dari siksaan di neraka dan siksaan di kubur.',
    faedah: 'Memohon kebaikan sepanjang hari dan berlindung dari sifat malas serta keburukan.',
    source: 'HR. Muslim',
  },
  // 17
  { id: 'pagi-subhanallah-100', ...SUBHANALLAH_100 },
  // 18
  {
    id: 'pagi-istighfar-100',
    title: 'Istighfar & Taubat Harian',
    count: 100,
    countLabel: 'Dibaca 100x sehari',
    arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    latin: 'Astaghfirullaaha wa atuubu ilaih.',
    translation: 'Aku memohon ampun kepada Allah dan bertaubat kepada-Nya.',
    faedah: 'Rasulullah ﷺ beristighfar dan bertaubat kepada Allah lebih dari 70 hingga 100 kali dalam sehari.',
    source: 'HR. Bukhari & Muslim',
  },
  // 19
  { id: 'pagi-tahlil', ...TAHLIL_10 },
];

// Urutan Dzikir Petang (menyesuaikan urutan Dzikir Pagi, doa khusus petang menggantikan khusus pagi)
export const DZIKIR_PETANG: DzikirItem[] = [
  // 1
  {
    id: 'petang-ayat-kursi',
    ...AYAT_KURSI,
    faedah: 'Siapa yang membacanya di petang hari, maka ia akan dilindungi dari gangguan jin hingga pagi hari.',
  },
  // 2, 3, 4
  { id: 'petang-ikhlas', ...AL_IKHLAS },
  { id: 'petang-falaq', ...AL_FALAQ },
  { id: 'petang-nas', ...AN_NAS },
  // 5
  { id: 'petang-aafini', ...AAFINII_BADANII },
  // 6
  { id: 'petang-bismillah', ...BISMILLAH_LA_YADHURRU },
  // 7
  { id: 'petang-radhitu', ...RADHITU_BILLAH },
  // 8 (khusus petang — pengganti bacaan khusus pagi)
  {
    id: 'petang-audzu-kalimatillah',
    title: 'Berlindung dengan Kalimat Allah (Khusus Petang)',
    count: 3,
    countLabel: 'Dibaca 3x',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    latin: 'A’uudzu bi-kalimaatillaahit-taammaati min syarri maa khalaq.',
    translation:
      'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang diciptakan-Nya.',
    faedah:
      'Barangsiapa membacanya 3x di petang hari, maka tidak akan terkena mudharat racun atau gangguan binatang berbisa pada malam itu.',
    source: 'HR. Ahmad & Muslim',
  },
  // 9
  { id: 'petang-ya-hayyu', ...YA_HAYYU_YA_QAYYUM },
  // 10
  { id: 'petang-afwa', ...AFWA_WA_AFIYAH },
  // 11
  { id: 'petang-alimal-ghaib', ...ALIMAL_GHAIB },
  // 12
  {
    id: 'petang-bika-amsayna',
    title: 'Tawakal di Waktu Petang',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
    latin:
      'Allahumma bika amsaynaa, wa bika ashbahnaa, wa bika nahyaa, wa bika namuutu, wa ilaikal mashiir.',
    translation:
      'Ya Allah, dengan rahmat dan pertolongan-Mu kami memasuki waktu petang, dan dengan rahmat dan pertolongan-Mu kami memasuki waktu pagi. Dengan rahmat dan kehendak-Mu kami hidup dan kami mati. Dan kepada-Mu tempat kembali.',
    faedah: 'Menyerahkan urusan hidup dan mati hanya kepada Allah di penghujung hari.',
    source: 'HR. Tirmidzi & Abu Daud',
  },
  // 13
  {
    id: 'petang-sayyidul-istighfar',
    ...SAYYIDUL_ISTIGHFAR_BASE,
    faedah:
      'Barangsiapa membacanya di petang hari dengan penuh keyakinan lalu meninggal pada malam itu, maka ia termasuk penghuni surga.',
  },
  // 14
  {
    id: 'petang-fithrah',
    title: 'Meneguhkan Fitrah Islam di Waktu Petang',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
    latin:
      'Amsaynaa ‘alaa fithratil islaam, wa ‘alaa kalimatil ikhlaash, wa ‘alaa diini nabiyyinaa Muhammadin shallallaahu ‘alaihi wa sallam, wa ‘alaa millati abiinaa Ibraahiima haniifam muslimaa, wa maa kaana minal musyrikiin.',
    translation:
      'Di waktu petang kami memegang agama Islam, kalimat ikhlas (kalimat syahadat), agama Nabi kami Muhammad ﷺ, dan agama bapak kami Ibrahim yang berdiri di atas jalan yang lurus, muslim, dan tidak tergolong orang-orang musyrik.',
    faedah: 'Menutup hari di atas fitrah tauhid dan agama Islam.',
    source: 'HR. Ahmad',
  },
  // 15
  {
    id: 'petang-amsayna',
    title: 'Doa Memasuki Waktu Petang',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
    latin:
      'Amsaynaa wa amsal mulku lillaah, walhamdulillaah, laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir. Rabbi as-aluka khaira maa fii haadzihil lailati wa khaira maa ba’dahaa, wa a’uudzu bika min syarri maa fii haadzihil lailati wa syarri maa ba’dahaa. Rabbi a’uudzu bika minal kasali wa suu-il kibar. Rabbi a’uudzu bika min ‘adzaabin fin-naari wa ‘adzaabin fil-qabr.',
    translation:
      'Kami telah memasuki waktu petang dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada ilah yang berhak disembah kecuali Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan bagi-Nya pujian, dan Dia Mahakuasa atas segala sesuatu. Wahai Rabbku, aku mohon kepada-Mu kebaikan di malam ini dan kebaikan sesudahnya. Aku berlindung kepada-Mu dari kejahatan malam ini dan kejahatan sesudahnya. Wahai Rabbku, aku berlindung kepada-Mu dari kemalasan dan kejelekan di hari tua. Wahai Rabbku, aku berlindung kepada-Mu dari siksaan di neraka dan siksaan di kubur.',
    faedah: 'Memohon kebaikan sepanjang malam dan perlindungan dari segala keburukan.',
    source: 'HR. Muslim',
  },
  // 16
  { id: 'petang-subhanallah-100', ...SUBHANALLAH_100 },
  // 17
  { id: 'petang-tahlil', ...TAHLIL_10 },
];

// Dzikir Setelah Sholat Fardhu (Rumaysho #1997 & Muslim.or.id #7043)
export const DZIKIR_SHOLAT: DzikirItem[] = [
  {
    id: 'sholat-istighfar-3',
    title: 'Istighfar Setelah Salam',
    count: 3,
    countLabel: 'Dibaca 3x',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    latin: 'Astaghfirullaah.',
    translation: 'Aku memohon ampun kepada Allah.',
    faedah: 'Rasulullah ﷺ selalu beristighfar 3 kali tepat setelah salam sholat fardhu.',
    source: 'HR. Muslim no. 591',
  },
  {
    id: 'sholat-antas-salam',
    title: 'Doa Keselamatan',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'اَللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    latin: 'Allaahumma antas-salaam wa minkas-salaam, tabaarakta yaa dzal jalaali wal ikraam.',
    translation:
      'Ya Allah, Engkau pemberi keselamatan, dan dari-Mu keselamatan, Maha Suci Engkau, wahai Tuhan Pemilik Keagungan dan Kemuliaan.',
    faedah: 'Dibaca langsung setelah istighfar 3 kali.',
    source: 'HR. Muslim no. 591',
  },
  {
    id: 'sholat-laa-maania',
    title: 'Dzikir Tauhid & Penyerahan',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. اَللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ',
    latin:
      'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir. Allaahumma laa maani’a limaa a’thaita, wa laa mu’thiya limaa mana’ta, wa laa yanfa’u dzal jaddi minkal jadd.',
    translation:
      'Tidak ada ilah yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan segala puji, dan Dia Mahakuasa atas segala sesuatu. Ya Allah, tidak ada yang dapat menghalangi apa yang Engkau berikan dan tidak ada yang dapat memberi apa yang Engkau halangi. Tidak berguna kekayaan dan kemuliaan pemiliknya di sisi-Mu, karena hanya dari-Mu kekayaan dan kemuliaan.',
    faedah: 'Pengakuan mutlak atas kekuasaan dan ketetapan Allah Ta’ala.',
    source: 'HR. Bukhari no. 6615 & Muslim no. 593',
  },
  {
    id: 'sholat-laa-haula',
    title: 'Dzikir Pengagungan & Keikhlasan',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَٰهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ',
    latin:
      'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir. Laa haula wa laa quwwata illaa billaah, laa ilaaha illallaah, wa laa na’budu illaa iyyaah, lahun-ni’mah wa lahul fadhl wa lahuts-tsanaa-ul hasan, laa ilaaha illallaahu mukhlishiina lahud-diina walau karihal kaafiruun.',
    translation:
      'Tiada ilah yang berhak disembah selain Allah Yang Maha Esa, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan pujian, Dia Mahakuasa atas segala sesuatu. Tiada daya dan upaya melainkan dengan pertolongan Allah. Tiada ilah selain Allah, kami tidak menyembah kecuali kepada-Nya. Bagi-Nya nikmat, anugerah, dan pujian yang baik. Tiada ilah selain Allah dengan memurnikan ibadah hanya kepada-Nya meskipun orang-orang kafir membencinya.',
    faedah: 'Dzikir agung yang selalu diucapkan Rasulullah ﷺ setelah sholat wajib.',
    source: 'HR. Muslim no. 594',
  },
  {
    id: 'sholat-subhanallah-33',
    title: 'Tasbih',
    count: 33,
    countLabel: 'Dibaca 33x',
    arabic: 'سُبْحَانَ اللَّهِ',
    latin: 'Subhaanallaah.',
    translation: 'Maha Suci Allah.',
    faedah:
      'Membaca tasbih 33x, tahmid 33x, takbir 33x, dan digenapkan 100 dengan tahlil akan diampuni dosa-dosanya walaupun sebanyak buih di lautan.',
    source: 'HR. Muslim no. 597',
  },
  {
    id: 'sholat-alhamdulillah-33',
    title: 'Tahmid',
    count: 33,
    countLabel: 'Dibaca 33x',
    arabic: 'الْحَمْدُ لِلَّهِ',
    latin: 'Alhamdulillaah.',
    translation: 'Segala puji bagi Allah.',
    faedah: 'Bagian dari rangkaian 33x tasbih, tahmid, dan takbir setelah sholat.',
    source: 'HR. Muslim no. 597',
  },
  {
    id: 'sholat-allahuakbar-33',
    title: 'Takbir',
    count: 33,
    countLabel: 'Dibaca 33x',
    arabic: 'اللَّهُ أَكْبَرُ',
    latin: 'Allaahu Akbar.',
    translation: 'Allah Maha Besar.',
    faedah: 'Bagian dari rangkaian 33x tasbih, tahmid, dan takbir setelah sholat.',
    source: 'HR. Muslim no. 597',
  },
  {
    id: 'sholat-tahlil-100',
    title: 'Tahlil Penggenap Seratus',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    latin:
      'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir.',
    translation:
      'Tidak ada ilah yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan segala pujian, dan Dia Mahakuasa atas segala sesuatu.',
    faedah: 'Menggenapkan hitungan 99 menjadi 100 dengan keutamaan ampunan dosa.',
    source: 'HR. Muslim no. 597',
  },
  {
    id: 'sholat-ayat-kursi',
    ...AYAT_KURSI,
    faedah:
      'Siapa yang membaca Ayat Kursi setiap selesai sholat wajib, maka tidak ada yang menghalanginya masuk surga kecuali kematian.',
    source: 'HR. An-Nasa’i',
  },
  {
    id: 'sholat-muawwidzat',
    title: 'Surah Al-Ikhlas, Al-Falaq, dan An-Nas',
    count: 1,
    countLabel: '1x (Subuh & Maghrib 3x)',
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ ﴿٤﴾\n\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِنْ شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾\n\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾',
    latin:
      'Membaca Surah Al-Ikhlas, Al-Falaq, dan An-Nas masing-masing 1x setelah Dzuhur, Ashar, dan Isya; serta 3x setelah Subuh dan Maghrib.',
    translation:
      'Tiga surah perlindungan (Al-Mu’awwidzat) yang sangat dianjurkan dibaca setiap selesai sholat fardhu.',
    faedah:
      'Wasiat Rasulullah ﷺ kepada ‘Uqbah bin ‘Amir agar membaca Al-Mu’awwidzat setiap selesai sholat.',
    source: 'HR. Abu Daud & Tirmidzi',
  },
  {
    id: 'sholat-ainni',
    title: 'Doa Memohon Pertolongan dalam Ibadah',
    count: 1,
    countLabel: 'Dibaca 1x',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    latin: 'Allaahumma a’innii ‘alaa dzikrika, wa syukrika, wa husni ‘ibaadatik.',
    translation:
      'Ya Allah, tolonglah aku agar senantiasa berdzikir kepada-Mu, bersyukur kepada-Mu, dan memperbagus ibadah kepada-Mu.',
    faedah:
      'Wasiat langsung Rasulullah ﷺ kepada Mu’adz bin Jabal agar tidak meninggalkannya di setiap penghujung sholat.',
    source: 'HR. Abu Daud & Ahmad',
  },
  {
    id: 'sholat-subuh-ilman',
    title: 'Doa Khusus Setelah Sholat Subuh',
    count: 1,
    countLabel: 'Khusus Subuh · 1x',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    latin:
      'Allaahumma innii as-aluka ‘ilman naafi’aa, wa rizqan thayyibaa, wa ‘amalan mutaqabbalaa.',
    translation:
      'Ya Allah, sungguh aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang halal lagi baik, dan amal yang diterima.',
    faedah: 'Dibaca khusus setelah salam sholat Subuh.',
    source: 'HR. Ibnu Majah',
  },
];

export const DZIKIR_META: Record<
  DzikirPeriod,
  {
    title: string;
    timeHint: string;
    links: { url: string; label: string }[];
  }
> = {
  pagi: {
    title: 'Dzikir Pagi',
    timeHint: 'Waktu utama: setelah Subuh hingga terbit matahari / waktu Dhuha (19 bacaan)',
    links: [
      {
        url: 'https://rumaysho.com/1636-bacaan-dzikir-pagi.html',
        label: 'Sumber: Rumaysho — Dzikir Pagi',
      },
    ],
  },
  petang: {
    title: 'Dzikir Petang',
    timeHint: 'Waktu utama: setelah Ashar hingga tenggelam matahari / malam hari (17 bacaan)',
    links: [
      {
        url: 'https://rumaysho.com/1638-bacaan-dzikir-petang.html',
        label: 'Sumber: Rumaysho — Dzikir Petang',
      },
    ],
  },
  sholat: {
    title: 'Dzikir Setelah Sholat Fardhu',
    timeHint: 'Dibaca rutin setiap selesai salam sholat wajib 5 waktu sesuai sunnah Nabi ﷺ',
    links: [
      {
        url: 'https://rumaysho.com/1997-dzikir-setelah-shalat.html',
        label: 'Rumaysho #1997',
      },
      {
        url: 'https://muslim.or.id/7043-bacaan-dzikir-setelah-shalat.html',
        label: 'Muslim.or.id #7043',
      },
    ],
  },
};
