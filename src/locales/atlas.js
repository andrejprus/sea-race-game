"use strict";

// Short CLDR region names shipped with the game, including for offline WebViews
// without Intl.DisplayNames. Keep them separate from homonymous course names.
SeaRace.countryName = (() => {
  const languages = ["ru","en","zh","ja","es","pt","fr","de","id","vi","sw","ha","ar","arz","ur","hi","mr","bn","te","pcm"];
  const regions = {
    ae: [
      "ОАЭ", "United Arab Emirates", "阿拉伯联合酋长国", "アラブ首長国連邦", "Emiratos Árabes Unidos", "Emirados Árabes Unidos",
      "Émirats arabes unis", "Vereinigte Arabische Emirate", "Uni Emirat Arab", "Các Tiểu Vương quốc Ả Rập Thống nhất",
      "Falme za Kiarabu", "Haɗaɗɗiyar Daular Larabawa", "الإمارات العربية المتحدة", "الإمارات العربية المتحدة", "متحدہ عرب امارات",
      "संयुक्त अरब अमीरात", "संयुक्त अरब अमिराती", "সংযুক্ত আরব আমিরাত", "యునైటెడ్ అరబ్ ఎమిరేట్స్", "United Arab Emirates",
    ],
    ag: [
      "Антигуа и Барбуда", "Antigua & Barbuda", "安提瓜和巴布达", "アンティグア・バーブーダ", "Antigua y Barbuda", "Antígua e Barbuda",
      "Antigua-et-Barbuda", "Antigua und Barbuda", "Antigua dan Barbuda", "Antigua và Barbuda", "Antigua na Barbuda",
      "Antigua da Barbuda", "أنتيغوا وبربودا", "أنتيغوا وبربودا", "انٹیگوا اور باربودا", "एंटिगुआ और बरबुडा", "अँटिग्वा आणि बर्बुडा",
      "অ্যান্টিগুয়া ও বারবুডা", "ఆంటిగ్వా & బార్బుడా", "Antigua & Barbuda",
    ],
    ar: [
      "Аргентина", "Argentina", "阿根廷", "アルゼンチン", "Argentina", "Argentina", "Argentine", "Argentinien", "Argentina", "Argentina",
      "Ajentina", "Ajentina", "الأرجنتين", "الأرجنتين", "ارجنٹینا", "अर्जेंटीना", "अर्जेंटिना", "আর্জেন্টিনা", "అర్జెంటీనా",
      "Argentina",
    ],
    au: [
      "Австралия", "Australia", "澳大利亚", "オーストラリア", "Australia", "Austrália", "Australie", "Australien", "Australia", "Úc",
      "Australia", "Ostareliya", "أستراليا", "أستراليا", "آسٹریلیا", "ऑस्ट्रेलिया", "ऑस्ट्रेलिया", "অস্ট্রেলিয়া", "ఆస్ట్రేలియా",
      "Australia",
    ],
    bb: [
      "Барбадос", "Barbados", "巴巴多斯", "バルバドス", "Barbados", "Barbados", "Barbade", "Barbados", "Barbados", "Barbados", "Babadosi",
      "Barbadas", "بربادوس", "بربادوس", "بارباڈوس", "बारबाडोस", "बार्बाडोस", "বার্বাডোজ", "బార్బడోస్", "Barbados",
    ],
    br: [
      "Бразилия", "Brazil", "巴西", "ブラジル", "Brasil", "Brasil", "Brésil", "Brasilien", "Brasil", "Brazil", "Brazil", "Birazil",
      "البرازيل", "البرازيل", "برازیل", "ब्राज़ील", "ब्राझिल", "ব্রাজিল", "బ్రెజిల్", "Brazil",
    ],
    ca: [
      "Канада", "Canada", "加拿大", "カナダ", "Canadá", "Canadá", "Canada", "Kanada", "Kanada", "Canada", "Kanada", "Kanada", "كندا",
      "كندا", "کینیڈا", "कनाडा", "कॅनडा", "কানাডা", "కెనడా", "Canada",
    ],
    ch: [
      "Швейцария", "Switzerland", "瑞士", "スイス", "Suiza", "Suíça", "Suisse", "Schweiz", "Swiss", "Thụy Sĩ", "Uswisi", "Suwizalan",
      "سويسرا", "سويسرا", "سوئٹزر لینڈ", "स्विट्ज़रलैंड", "स्वित्झर्लंड", "সুইজারল্যান্ড", "స్విట్జర్లాండ్", "Switzerland",
    ],
    cl: [
      "Чили", "Chile", "智利", "チリ", "Chile", "Chile", "Chili", "Chile", "Cile", "Chile", "Chile", "Chile", "تشيلي", "تشيلي", "چلی",
      "चिली", "चिली", "চিলি", "చిలీ", "Chile",
    ],
    cn: [
      "Китай", "China", "中国", "中国", "China", "China", "Chine", "China", "Tiongkok", "Trung Quốc", "Uchina", "Sin", "الصين", "الصين",
      "چین", "चीन", "चीन", "চীন", "చైనా", "China",
    ],
    cw: [
      "Кюрасао", "Curaçao", "库拉索", "キュラソー", "Curazao", "Curaçao", "Curaçao", "Curaçao", "Curaçao", "Curaçao", "Curacao",
      "Ƙasar Curaçao", "كوراساو", "كوراساو", "کیوراکاؤ", "कुरासाओ", "क्युरासाओ", "কুরাসাও", "క్యూరసో", "Curaçao",
    ],
    de: [
      "Германия", "Germany", "德国", "ドイツ", "Alemania", "Alemanha", "Allemagne", "Deutschland", "Jerman", "Đức", "Ujerumani", "Jamus",
      "ألمانيا", "ألمانيا", "جرمنی", "जर्मनी", "जर्मनी", "জার্মানি", "జర్మనీ", "Germany",
    ],
    eg: [
      "Египет", "Egypt", "埃及", "エジプト", "Egipto", "Egito", "Égypte", "Ägypten", "Mesir", "Ai Cập", "Misri", "Misira", "مصر", "مصر",
      "مصر", "मिस्र", "इजिप्त", "মিশর", "ఈజిప్ట్", "Egypt",
    ],
    es: [
      "Испания", "Spain", "西班牙", "スペイン", "España", "Espanha", "Espagne", "Spanien", "Spanyol", "Tây Ban Nha", "Uhispania", "Sipen",
      "إسبانيا", "إسبانيا", "ہسپانیہ", "स्पेन", "स्पेन", "স্পেন", "స్పెయిన్", "Spain",
    ],
    fi: [
      "Финляндия", "Finland", "芬兰", "フィンランド", "Finlandia", "Finlândia", "Finlande", "Finnland", "Finlandia", "Phần Lan", "Ufini",
      "Finlan", "فنلندا", "فنلندا", "فن لینڈ", "फ़िनलैंड", "फिनलंड", "ফিনল্যান্ড", "ఫిన్లాండ్", "Finland",
    ],
    fj: [
      "Фиджи", "Fiji", "斐济", "フィジー", "Fiyi", "Fiji", "Fidji", "Fidschi", "Fiji", "Fiji", "Fiji", "Fiji", "فيجي", "فيجي", "فجی",
      "फ़िजी", "फिजी", "ফিজি", "ఫిజీ", "Fiji",
    ],
    fr: [
      "Франция", "France", "法国", "フランス", "Francia", "França", "France", "Frankreich", "Prancis", "Pháp", "Ufaransa", "Faransa",
      "فرنسا", "فرنسا", "فرانس", "फ़्रांस", "फ्रान्स", "ফ্রান্স", "ఫ్రాన్స్‌", "France",
    ],
    gb: [
      "Британия", "UK", "英国", "英国", "RU", "Reino Unido", "R.-U.", "UK", "UK", "Vương quốc Anh", "Ufalme wa Muungano", "Biritaniya",
      "المملكة المتحدة", "المملكة المتحدة", "یو کے", "यू॰के॰", "यू.के.", "ইউ কে", "UK", "UK",
    ],
    gr: [
      "Греция", "Greece", "希腊", "ギリシャ", "Grecia", "Grécia", "Grèce", "Griechenland", "Yunani", "Hy Lạp", "Ugiriki", "Girka",
      "اليونان", "اليونان", "یونان", "यूनान", "ग्रीस", "গ্রীস", "గ్రీస్", "Greece",
    ],
    id: [
      "Индонезия", "Indonesia", "印度尼西亚", "インドネシア", "Indonesia", "Indonésia", "Indonésie", "Indonesien", "Indonesia", "Indonesia",
      "Indonesia", "Indunusiya", "إندونيسيا", "إندونيسيا", "انڈونیشیا", "इंडोनेशिया", "इंडोनेशिया", "ইন্দোনেশিয়া", "ఇండోనేషియా",
      "Indonesia",
    ],
    in: [
      "Индия", "India", "印度", "インド", "India", "Índia", "Inde", "Indien", "India", "Ấn Độ", "India", "Indiya", "الهند", "الهند",
      "بھارت", "भारत", "भारत", "ভারত", "భారతదేశం", "India",
    ],
    is: [
      "Исландия", "Iceland", "冰岛", "アイスランド", "Islandia", "Islândia", "Islande", "Island", "Islandia", "Iceland", "Aisilandi",
      "Aisalan", "آيسلندا", "آيسلندا", "آئس لینڈ", "आइसलैंड", "आइसलँड", "আইসল্যান্ড", "ఐస్లాండ్", "Iceland",
    ],
    it: [
      "Италия", "Italy", "意大利", "イタリア", "Italia", "Itália", "Italie", "Italien", "Italia", "Italy", "Italia", "Italiya", "إيطاليا",
      "إيطاليا", "اٹلی", "इटली", "इटली", "ইতালি", "ఇటలీ", "Italy",
    ],
    jm: [
      "Ямайка", "Jamaica", "牙买加", "ジャマイカ", "Jamaica", "Jamaica", "Jamaïque", "Jamaika", "Jamaika", "Jamaica", "Jamaika", "Jamaika",
      "جامايكا", "جامايكا", "جمائیکا", "जमैका", "जमैका", "জামাইকা", "జమైకా", "Jamaica",
    ],
    jo: [
      "Иордания", "Jordan", "约旦", "ヨルダン", "Jordania", "Jordânia", "Jordanie", "Jordanien", "Yordania", "Jordan", "Jordan", "Jordan",
      "الأردن", "الأردن", "اردن", "जॉर्डन", "जॉर्डन", "জর্ডন", "జోర్డాన్", "Jordan",
    ],
    jp: [
      "Япония", "Japan", "日本", "日本", "Japón", "Japão", "Japon", "Japan", "Jepang", "Nhật Bản", "Japani", "Japan", "اليابان",
      "اليابان", "جاپان", "जापान", "जपान", "জাপান", "జపాన్", "Japan",
    ],
    lc: [
      "Сент-Люсия", "St. Lucia", "圣卢西亚", "セントルシア", "Santa Lucía", "Santa Lúcia", "Sainte-Lucie", "St. Lucia", "Saint Lucia",
      "St. Lucia", "St. Lucia", "San Lusiya", "سانت لوسيا", "سانت لوسيا", "سینٹ لوسیا", "सेंट लूसिया", "सेंट ल्यूसिया",
      "সেন্ট লুসিয়া", "సెయింట్ లూసియా", "St Lucia",
    ],
    lt: [
      "Литва", "Lithuania", "立陶宛", "リトアニア", "Lituania", "Lituânia", "Lituanie", "Litauen", "Lituania", "Litva", "Lithuania",
      "Lituweniya", "ليتوانيا", "ليتوانيا", "لیتھونیا", "लिथुआनिया", "लिथुआनिया", "লিথুয়ানিয়া", "లిథువేనియా", "Lithuania",
    ],
    mc: [
      "Монако", "Monaco", "摩纳哥", "モナコ", "Mónaco", "Mônaco", "Monaco", "Monaco", "Monako", "Monaco", "Monaco", "Monako", "موناكو",
      "موناكو", "موناکو", "मोनाको", "मोनॅको", "মোনাকো", "మొనాకో", "Monaco",
    ],
    mu: [
      "Маврикий", "Mauritius", "毛里求斯", "モーリシャス", "Mauricio", "Maurício", "Maurice", "Mauritius", "Mauritius", "Mauritius", "Morisi",
      "Moritus", "موريشيوس", "موريشيوس", "ماریشس", "मॉरीशस", "मॉरिशस", "মরিশাস", "మారిషస్", "Mauritius",
    ],
    mv: [
      "Мальдивы", "Maldives", "马尔代夫", "モルディブ", "Maldivas", "Maldivas", "Maldives", "Malediven", "Maladewa", "Maldives", "Maldivi",
      "Maldibi", "جزر المالديف", "جزر المالديف", "مالدیپ", "मालदीव", "मालदीव", "মালদ্বীপ", "మాల్దీవులు", "Maldives",
    ],
    mx: [
      "Мексика", "Mexico", "墨西哥", "メキシコ", "México", "México", "Mexique", "Mexiko", "Meksiko", "Mexico", "Meksiko", "Mesiko",
      "المكسيك", "المكسيك", "میکسیکو", "मैक्सिको", "मेक्सिको", "মেক্সিকো", "మెక్సికో", "Mexico",
    ],
    nl: [
      "Нидерланды", "Netherlands", "荷兰", "オランダ", "Países Bajos", "Países Baixos", "Pays-Bas", "Niederlande", "Belanda", "Hà Lan",
      "Uholanzi", "Holan", "هولندا", "هولندا", "نیدر لینڈز", "नीदरलैंड", "नेदरलँड", "নেদারল্যান্ডস", "నెదర్లాండ్స్", "Netherlands",
    ],
    no: [
      "Норвегия", "Norway", "挪威", "ノルウェー", "Noruega", "Noruega", "Norvège", "Norwegen", "Norwegia", "Na Uy", "Norway", "Norwe",
      "النرويج", "النرويج", "ناروے", "नॉर्वे", "नॉर्वे", "নরওয়ে", "నార్వే", "Norway",
    ],
    nz: [
      "Новая Зеландия", "New Zealand", "新西兰", "ニュージーランド", "Nueva Zelanda", "Nova Zelândia", "Nouvelle-Zélande", "Neuseeland",
      "Selandia Baru", "New Zealand", "Nyuzilandi", "Nuzilan", "نيوزيلندا", "نيوزيلندا", "نیوزی لینڈ", "न्यूज़ीलैंड", "न्यूझीलंड",
      "নিউজিল্যান্ড", "న్యూజిలాండ్", "New Zealand",
    ],
    pl: [
      "Польша", "Poland", "波兰", "ポーランド", "Polonia", "Polônia", "Pologne", "Polen", "Polandia", "Ba Lan", "Poland", "Polan", "بولندا",
      "بولندا", "پولینڈ", "पोलैंड", "पोलंड", "পোল্যান্ড", "పోలాండ్", "Poland",
    ],
    pt: [
      "Португалия", "Portugal", "葡萄牙", "ポルトガル", "Portugal", "Portugal", "Portugal", "Portugal", "Portugal", "Bồ Đào Nha", "Ureno",
      "Portugal", "البرتغال", "البرتغال", "پرتگال", "पुर्तगाल", "पोर्तुगाल", "পর্তুগাল", "పోర్చుగల్", "Portugal",
    ],
    sa: [
      "Саудовская Аравия", "Saudi Arabia", "沙特阿拉伯", "サウジアラビア", "Arabia Saudí", "Arábia Saudita", "Arabie saoudite", "Saudi-Arabien",
      "Arab Saudi", "Ả Rập Xê-út", "Saudia", "Saudiyya", "المملكة العربية السعودية", "المملكة العربية السعودية", "سعودی عرب",
      "सऊदी अरब", "सौदी अरब", "সৌদি আরব", "సౌదీ అరేబియా", "Saudi Arabia",
    ],
    sc: [
      "Сейшельские о-ва", "Seychelles", "塞舌尔", "セーシェル", "Seychelles", "Seicheles", "Seychelles", "Seychellen", "Seychelles",
      "Seychelles", "Ushelisheli", "Seychelles", "سيشل", "سيشل", "سشلیز", "सेशेल्स", "सेशेल्स", "সিসিলি", "సీషెల్స్", "Seychelles",
    ],
    se: [
      "Швеция", "Sweden", "瑞典", "スウェーデン", "Suecia", "Suécia", "Suède", "Schweden", "Swedia", "Thụy Điển", "Uswidi", "Suwedan",
      "السويد", "السويد", "سویڈن", "स्वीडन", "स्वीडन", "সুইডেন", "స్వీడన్", "Sweden",
    ],
    sg: [
      "Сингапур", "Singapore", "新加坡", "シンガポール", "Singapur", "Singapura", "Singapour", "Singapur", "Singapura", "Singapore",
      "Singapore", "Singapur", "سنغافورة", "سنغافورة", "سنگاپور", "सिंगापुर", "सिंगापूर", "সিঙ্গাপুর", "సింగపూర్", "Singapore",
    ],
    si: [
      "Словения", "Slovenia", "斯洛文尼亚", "スロベニア", "Eslovenia", "Eslovênia", "Slovénie", "Slowenien", "Slovenia", "Slovenia", "Slovenia",
      "Sulobeniya", "سلوفينيا", "سلوفينيا", "سلووینیا", "स्लोवेनिया", "स्लोव्हेनिया", "স্লোভানিয়া", "స్లోవేనియా", "Slovenia",
    ],
    th: [
      "Таиланд", "Thailand", "泰国", "タイ", "Tailandia", "Tailândia", "Thaïlande", "Thailand", "Thailand", "Thái Lan", "Tailandi",
      "Tailan", "تايلاند", "تايلاند", "تھائی لینڈ", "थाईलैंड", "थायलंड", "থাইল্যান্ড", "థాయిలాండ్", "Thailand",
    ],
    tr: [
      "Турция", "Türkiye", "土耳其", "トルコ", "Turquía", "Turquia", "Turquie", "Türkei", "Turki", "Thổ Nhĩ Kỳ", "Uturuki", "Turkiyya",
      "تركيا", "تركيا", "ترکیہ", "तुर्किये", "तुर्किये", "তুরস্ক", "తుర్కియె", "Türkiye",
    ],
    tz: [
      "Танзания", "Tanzania", "坦桑尼亚", "タンザニア", "Tanzania", "Tanzânia", "Tanzanie", "Tansania", "Tanzania", "Tanzania", "Tanzania",
      "Tanzaniya", "تنزانيا", "تنزانيا", "تنزانیہ", "तंज़ानिया", "टांझानिया", "তাঞ্জানিয়া", "టాంజానియా", "Tanzania",
    ],
    us: [
      "США", "US", "美国", "アメリカ", "EE. UU.", "EUA", "É.-U.", "USA", "AS", "Mỹ", "Marekani", "Amurka", "الولايات المتحدة",
      "الولايات المتحدة", "امریکا", "अमेरिका", "यू.एस.", "ইউ এস", "యు.ఎస్.", "US",
    ],
    vn: [
      "Вьетнам", "Vietnam", "越南", "ベトナム", "Vietnam", "Vietnã", "Viêt Nam", "Vietnam", "Vietnam", "Việt Nam", "Vietnamu", "Biyetinam",
      "فيتنام", "فيتنام", "ویتنام", "वियतनाम", "व्हिएतनाम", "ভিয়েতনাম", "వియత్నాం", "Vietnam",
    ],
    vu: [
      "Вануату", "Vanuatu", "瓦努阿图", "バヌアツ", "Vanuatu", "Vanuatu", "Vanuatu", "Vanuatu", "Vanuatu", "Vanuatu", "Vanuatu", "Banuwatu",
      "فانواتو", "فانواتو", "وینوآٹو", "वनुआतू", "वानुआतु", "ভানুয়াটু", "వనాటు", "Vanuatu",
    ],
    ws: [
      "Самоа", "Samoa", "萨摩亚", "サモア", "Samoa", "Samoa", "Samoa", "Samoa", "Samoa", "Samoa", "Samoa", "Samoa", "ساموا", "ساموا",
      "ساموآ", "समोआ", "सामोआ", "সামোয়া", "సమోవా", "Samoa",
    ],
  };
  return (code, lang = SeaRace.i18n.language) => regions[code]?.[languages.indexOf(lang)] ?? "";
})();

SeaRace.i18n.add(["en","zh","ja","es","pt","fr","de","id","vi","sw","ha","ar","arz","ur","hi","mr","bn","te","pcm"], [
  [
    "Вильнюс", "Vilnius", "维尔纽斯", "ヴィリニュス", "Vilnius", "Vilnius", "Vilnius", "Vilnius", "Vilnius", "Vilnius", "Vilnius", "Vilnius",
    "فيلنيوس", "فيلنيوس", "ویلنیئس", "विल्नियस", "विल्नियस", "ভিলনিয়াস", "విల్నియస్", "Vilnius",
  ],
  [
    "Каунас", "Kaunas", "考纳斯", "カウナス", "Kaunas", "Kaunas", "Kaunas", "Kaunas", "Kaunas", "Kaunas", "Kaunas", "Kaunas", "كاوناس",
    "كاوناس", "کاؤناس", "काउनस", "काउनस", "কাউনাস", "కౌనాస్", "Kaunas",
  ],
  [
    "Паневежис", "Panevėžys", "帕涅韦日斯", "パネヴェジース", "Panevėžys", "Panevėžys", "Panevėžys", "Panevėžys", "Panevėžys", "Panevėžys",
    "Panevėžys", "Panevėžys", "بانيفيجيس", "بانيفيجيس", "پانیویژس", "पानेवेज़िस", "पानेवेज़िस", "পানেভেঝিস", "పానెవెజిస్",
    "Panevėžys",
  ],
  [
    "Алитус", "Alytus", "阿利图斯", "アリートゥス", "Alytus", "Alytus", "Alytus", "Alytus", "Alytus", "Alytus", "Alytus", "Alytus", "أليتوس",
    "أليتوس", "الیتوس", "अलितुस", "अलितुस", "আলিতুস", "అలీటుస్", "Alytus",
  ],
  [
    "Друскининкай", "Druskininkai", "德鲁斯基宁凯", "ドルスキニンカイ", "Druskininkai", "Druskininkai", "Druskininkai", "Druskininkai",
    "Druskininkai", "Druskininkai", "Druskininkai", "Druskininkai", "دروسكينينكاي", "دروسكينينكاي", "دروسکیننکائی", "द्रुस्किनिंकाई",
    "द्रुस्किनिंकाई", "দ্রুসকিনিনকাই", "ద్రుస్కినింకై", "Druskininkai",
  ],
  [
    "Тракай", "Trakai", "特拉凯", "トラカイ", "Trakai", "Trakai", "Trakai", "Trakai", "Trakai", "Trakai", "Trakai", "Trakai", "تراكاي",
    "تراكاي", "تراکائی", "त्राकाई", "त्राकाई", "ত্রাকাই", "త్రాకై", "Trakai",
  ],
  [
    "Шяуляй", "Šiauliai", "希奥利艾", "シャウレイ", "Šiauliai", "Šiauliai", "Šiauliai", "Šiauliai", "Šiauliai", "Šiauliai", "Šiauliai",
    "Šiauliai", "شياولياي", "شياولياي", "شاؤلیائی", "शाउलियाई", "शाउलियाई", "শাউলিয়াই", "షౌలియై", "Šiauliai",
  ],
  [
    "Зарасай", "Zarasai", "扎拉赛", "ザラサイ", "Zarasai", "Zarasai", "Zarasai", "Zarasai", "Zarasai", "Zarasai", "Zarasai", "Zarasai",
    "زاراساي", "زاراساي", "زاراسائی", "ज़ारासाई", "ज़ारासाई", "জারাসাই", "జరసై", "Zarasai",
  ],
  [
    "Паланга", "Palanga", "帕兰加", "パランガ", "Palanga", "Palanga", "Palanga", "Palanga", "Palanga", "Palanga", "Palanga", "Palanga",
    "بالانغا", "بالانغا", "پالانگا", "पलांगा", "पलांगा", "পালাঙ্গা", "పలాంగా", "Palanga",
  ],
  [
    "Клайпеда", "Klaipėda", "克莱佩达", "クライペダ", "Klaipėda", "Klaipėda", "Klaipėda", "Klaipėda", "Klaipėda", "Klaipėda", "Klaipėda",
    "Klaipėda", "كلايبيدا", "كلايبيدا", "کلائیپیڈا", "क्लाइपेडा", "क्लाइपेडा", "ক্লাইপেডা", "క్లైపెడా", "Klaipėda",
  ],
  [
    "Реки Литвы", "Rivers of Lithuania", "立陶宛河流", "リトアニアの川", "Ríos de Lituania", "Rios da Lituânia", "Fleuves de Lituanie",
    "Flüsse Litauens", "Sungai Lituania", "Sông ngòi Litva", "Mito ya Lithuania", "Kogunan Lithuania", "أنهار ليتوانيا",
    "أنهار ليتوانيا", "لتھوانیا کے دریا", "लिथुआनिया की नदियाँ", "लिथुआनियाच्या नद्या", "লিথুয়ানিয়ার নদী", "లిథువేనియా నదులు",
    "Rivers for Lithuania",
  ],
  [
    "Озёра и Балтика", "Lakes & the Baltic", "湖泊与波罗的海", "湖とバルト海", "Lagos y Báltico", "Lagos e Báltico", "Lacs et Baltique",
    "Seen und Ostsee", "Danau dan Baltik", "Hồ và biển Baltic", "Maziwa na Baltiki", "Tafkuna da Baltik", "البحيرات والبلطيق",
    "البحيرات والبلطيق", "جھیلیں اور بالٹک", "झीलें और बाल्टिक", "तलाव आणि बाल्टिक", "হ্রদ ও বাল্টিক", "సరస్సులు, బాల్టిక్",
    "Lakes and Baltic",
  ],
  [
    "Выбор трассы", "Choose a course", "选择赛道", "コース選択", "Elige un circuito", "Escolher pista", "Choisir un circuit", "Strecke wählen",
    "Pilih lintasan", "Chọn đường đua", "Chagua njia", "Zaɓi hanya", "اختر المسار", "اختار المسار", "ٹریک منتخب کریں", "ट्रैक चुनें",
    "मार्ग निवडा", "ট্র্যাক বাছুন", "ట్రాక్ ఎంచుకోండి", "Choose track",
  ],
  [
    "Город, страна или номер", "City, country or number", "城市、国家或编号", "都市・国・番号", "Ciudad, país o número", "Cidade, país ou número",
    "Ville, pays ou numéro", "Stadt, Land oder Nummer", "Kota, negara atau nomor", "Thành phố, nước hoặc số", "Mji, nchi au namba",
    "Gari, ƙasa ko lamba", "مدينة أو بلد أو رقم", "مدينة أو بلد أو رقم", "شہر، ملک یا نمبر", "शहर, देश या नंबर",
    "शहर, देश किंवा क्रमांक", "শহর, দেশ বা নম্বর", "నగరం, దేశం లేదా సంఖ్య", "City, country or number",
  ],
  [
    "Ничего не найдено", "No courses found", "未找到赛道", "コースが見つかりません", "Sin resultados", "Nenhuma pista", "Aucun résultat",
    "Keine Treffer", "Tidak ditemukan", "Không tìm thấy", "Hakuna matokeo", "Babu sakamako", "لا توجد نتائج", "مفيش نتايج",
    "کوئی نتیجہ نہیں", "कोई नतीजा नहीं", "निकाल नाहीत", "ফল পাওয়া যায়নি", "ఫలితాలు లేవు", "No result",
  ],
  [
    "Страна проведения", "Host country", "主办国", "開催国", "País anfitrión", "País anfitrião", "Pays hôte", "Gastgeberland",
    "Negara tuan rumah", "Nước chủ nhà", "Nchi mwenyeji", "Ƙasa mai masauki", "البلد المضيف", "البلد المضيف", "میزبان ملک",
    "मेज़बान देश", "यजमान देश", "আয়োজক দেশ", "ఆతిథ్య దేశం", "Host country",
  ],
  [
    "Вымышленная трасса", "Fictional course", "虚构赛道", "架空のコース", "Circuito ficticio", "Pista fictícia", "Circuit fictif",
    "Fiktive Strecke", "Lintasan fiktif", "Đường đua hư cấu", "Njia ya kubuni", "Hanyar ƙirƙira", "مسار خيالي", "مسار خيالي",
    "خیالی ٹریک", "काल्पनिक ट्रैक", "काल्पनिक मार्ग", "কাল্পনিক ট্র্যাক", "కల్పిత ట్రాక్", "Fictional track",
  ],
  [
    "Сбросить поиск", "Clear search", "清除搜索", "検索をクリア", "Borrar búsqueda", "Limpar pesquisa", "Effacer la recherche", "Suche löschen",
    "Hapus pencarian", "Xóa tìm kiếm", "Futa utafutaji", "Share bincike", "مسح البحث", "امسح البحث", "تلاش صاف کریں", "खोज हटाएँ",
    "शोध साफ करा", "অনুসন্ধান মুছুন", "శోధనను తీసేయండి", "Clear search",
  ],
  [
    "из 24", "of 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24", "/ 24",
    "/ 24", "/ 24", "/ 24", "out of 24",
  ],
  [
    "из 110", "of 110", "/ 110", "/ 110", "/ 110", "/ 110", "/ 110", "/ 110", "/ 110", "/ 110", "/ 110", "/ 110", "/ 110", "/ 110",
    "/ 110", "/ 110", "/ 110", "/ 110", "/ 110", "out of 110",
  ],
  [
    "В следующем сезоне все 110 трасс меняют направление и погоду. Гараж и рекорды сохраняются.",
    "All 110 tracks change direction and weather next season. You keep your garage and records.",
    "下赛季全部 110 条赛道都会变更方向和天气。车库物品和纪录都会保留。", "次のシーズンでは全 110 コースの走行方向と天候が変わります。ガレージと記録は引き継がれます。",
    "La próxima temporada cambian el sentido y el clima de las 110 pistas. Conservas tu garaje y tus récords.",
    "Na próxima temporada, as 110 pistas mudam de sentido e clima. Você mantém a garagem e os recordes.",
    "La saison prochaine, le sens et la météo changent sur les 110 circuits. Tu gardes ton garage et tes records.",
    "Nächste Saison ändern sich auf allen 110 Strecken Fahrtrichtung und Wetter. Garage und Rekorde bleiben erhalten.",
    "Musim depan, arah dan cuaca di 110 lintasan berubah. Isi garasi dan rekormu tetap ada.",
    "Mùa tới, cả 110 đường đua đều đổi hướng và thời tiết. Ga ra và kỷ lục của bạn được giữ nguyên.",
    "Msimu ujao, mwelekeo na hali ya hewa zitabadilika kwenye njia zote 110. Vitu vya gerejini na rekodi zako vitabaki.",
    "Kaka mai zuwa, alkibla da yanayi za su canza a duk hanyoyi 110. Za ka riƙe kayan garejinka da tarihinka.",
    "في الموسم المقبل يتغيّر الاتجاه والطقس في الحلبات الـ110 كلها. تحتفظ بمحتويات المرآب وأرقامك القياسية.",
    "الموسم الجاي الاتجاه والجو هيتغيّروا في الـ110 حلبة كلهم. حاجتك في الجراج وأرقامك القياسية هتفضل زي ما هي.",
    "اگلے سیزن میں تمام 110 ٹریکس کی سمت اور موسم بدلیں گے۔ گیراج کا سامان اور ریکارڈ محفوظ رہیں گے۔",
    "अगले सीज़न में सभी 110 ट्रैक की दिशा और मौसम बदलेंगे। गैराज का सामान और रिकॉर्ड सुरक्षित रहेंगे।",
    "पुढच्या हंगामात सर्व 110 मार्गांची दिशा व हवामान बदलतील. गॅरेजमधील वस्तू व विक्रम कायम राहतील.",
    "আগামী মৌসুমে 110টি ট্র্যাকের দিক ও আবহাওয়া বদলাবে। গ্যারেজের জিনিসপত্র আর রেকর্ড রয়ে যাবে।",
    "తదుపరి సీజన్‌లో మొత్తం 110 ట్రాక్‌ల దిశ, వాతావరణం మారుతాయి. గ్యారేజీలోని వస్తువులు, రికార్డులు అలాగే ఉంటాయి.",
    "Direction and weather go change for all 110 tracks next season. Your garage and records go stay.",
  ],
]);
