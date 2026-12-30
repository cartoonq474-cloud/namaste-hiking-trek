// Weather Onboarding Visualizer State Management

const monthData = [
  { name: "January", min: -15, max: 9 },
  { name: "February", min: -20, max: 11 },
  { name: "March", min: -2, max: 15 },
  { name: "April", min: 1, max: 18 },
  { name: "May", min: 4, max: 19 },
  { name: "June", min: 9, max: 20 },
  { name: "July", min: 10, max: 19 },
  { name: "August", min: 10, max: 19 },
  { name: "September", min: 9, max: 18 },
  { name: "October", min: 2, max: 16 },
  { name: "November", min: -5, max: 12 },
  { name: "December", min: -10, max: 10 }
];

const abcMonthData = [
  { name: "January", min: -12, max: 12 },
  { name: "February", min: -10, max: 14 },
  { name: "March", min: -3, max: 17 },
  { name: "April", min: 1, max: 20 },
  { name: "May", min: 4, max: 22 },
  { name: "June", min: 8, max: 23 },
  { name: "July", min: 9, max: 22 },
  { name: "August", min: 9, max: 22 },
  { name: "September", min: 7, max: 21 },
  { name: "October", min: 1, max: 19 },
  { name: "November", min: -4, max: 15 },
  { name: "December", min: -9, max: 13 }
];

const langtangMonthData = [
  { name: "January", min: -10, max: 11 },
  { name: "February", min: -8, max: 13 },
  { name: "March", min: -2, max: 16 },
  { name: "April", min: 2, max: 19 },
  { name: "May", min: 5, max: 21 },
  { name: "June", min: 9, max: 22 },
  { name: "July", min: 10, max: 21 },
  { name: "August", min: 10, max: 21 },
  { name: "September", min: 8, max: 20 },
  { name: "October", min: 2, max: 18 },
  { name: "November", min: -4, max: 14 },
  { name: "December", min: -8, max: 12 }
];

const transHimalayanMonthData = [
  { name: "January", min: -16, max: 8 },
  { name: "February", min: -14, max: 10 },
  { name: "March", min: -5, max: 14 },
  { name: "April", min: 0, max: 17 },
  { name: "May", min: 4, max: 20 },
  { name: "June", min: 8, max: 22 },
  { name: "July", min: 10, max: 22 },
  { name: "August", min: 10, max: 21 },
  { name: "September", min: 6, max: 19 },
  { name: "October", min: 0, max: 16 },
  { name: "November", min: -7, max: 11 },
  { name: "December", min: -13, max: 9 }
];

const valleyMonthData = [
  { name: "January", min: 2, max: 18 },
  { name: "February", min: 4, max: 21 },
  { name: "March", min: 8, max: 25 },
  { name: "April", min: 11, max: 28 },
  { name: "May", min: 15, max: 29 },
  { name: "June", min: 19, max: 29 },
  { name: "July", min: 20, max: 28 },
  { name: "August", min: 20, max: 28 },
  { name: "September", min: 18, max: 27 },
  { name: "October", min: 13, max: 26 },
  { name: "November", min: 7, max: 22 },
  { name: "December", min: 3, max: 19 }
];

const teraiMonthData = [
  { name: "January", min: 8, max: 23 },
  { name: "February", min: 10, max: 26 },
  { name: "March", min: 14, max: 31 },
  { name: "April", min: 19, max: 36 },
  { name: "May", min: 22, max: 36 },
  { name: "June", min: 24, max: 35 },
  { name: "July", min: 25, max: 33 },
  { name: "August", min: 25, max: 33 },
  { name: "September", min: 23, max: 33 },
  { name: "October", min: 19, max: 31 },
  { name: "November", min: 13, max: 27 },
  { name: "December", min: 9, max: 24 }
];

const trekMonthlyWeather = {
  "abc": abcMonthData,
  "abc_luxury": abcMonthData,
  "annapurna_sanctuary": abcMonthData,
  "poon_hill_abc": abcMonthData,
  "mardi_himal": abcMonthData,
  "khopra": abcMonthData,
  "poonhill": abcMonthData,
  "mohare_danda": abcMonthData,
  "panchase": abcMonthData,
  "annapurna_circuit": transHimalayanMonthData,
  "annapurna_circuit_tilicho": transHimalayanMonthData,
  "tilicho_circuit": transHimalayanMonthData,
  "dhaulagiri_circuit": transHimalayanMonthData,
  "manaslu": transHimalayanMonthData,
  "manaslu-circuit": transHimalayanMonthData,
  "manaslu_tsum": transHimalayanMonthData,
  "tsum_valley": transHimalayanMonthData,
  "nar_phu": transHimalayanMonthData,
  "mustang": transHimalayanMonthData,
  "lower_mustang": transHimalayanMonthData,
  "langtang": langtangMonthData,
  "langtang_gosaikunda": langtangMonthData,
  "langtang-gosaikunda": langtangMonthData,
  "gosaikunda": langtangMonthData,
  "helambu": langtangMonthData,
  "tamang_heritage": langtangMonthData,
  "ruby_valley": langtangMonthData,
  "rara_lake": langtangMonthData,
  "pikey_peak": langtangMonthData,
  "ebc": monthData,
  "ebc_luxury": monthData,
  "ebc_gokyo": monthData,
  "ebc_cho_la": monthData,
  "three-passes": monthData,
  "everest-view": monthData,
  "gokyo": monthData,
  "gokyo_chola": monthData,
  "mera-peak": monthData,
  "rolwaling": monthData,
  "kanchenjunga": monthData,
  "makalu": monthData,
  "chitwan": teraiMonthData,
  "lumbini": teraiMonthData,
  "ktm-heritage": valleyMonthData,
  "nagarkot": valleyMonthData,
  "pokhara": valleyMonthData,
  "golden-triangle": teraiMonthData,
  "heli-tour": valleyMonthData
};

const trekAverageTitles = {
  "ebc": "Everest Averages",
  "ebc_luxury": "Everest Luxury Averages",
  "ebc_gokyo": "EBC & Gokyo Averages",
  "ebc_cho_la": "EBC & Cho La Averages",
  "three-passes": "Three High Passes Averages",
  "everest-view": "Everest View Averages",
  "gokyo": "Gokyo Lakes Averages",
  "gokyo_chola": "Gokyo & Cho La Averages",
  "mera-peak": "Mera Peak Averages",
  "pikey_peak": "Pikey Peak Averages",
  "rolwaling": "Rolwaling Averages",
  "abc": "Annapurna Base Camp Averages",
  "abc_luxury": "Annapurna Base Camp Averages",
  "annapurna_sanctuary": "Annapurna Sanctuary Averages",
  "poon_hill_abc": "Poon Hill & ABC Averages",
  "annapurna_circuit": "Annapurna Circuit Averages",
  "annapurna_circuit_tilicho": "Annapurna & Tilicho Averages",
  "tilicho_circuit": "Annapurna & Tilicho Averages",
  "dhaulagiri_circuit": "Dhaulagiri Circuit Averages",
  "mardi_himal": "Mardi Himal Averages",
  "khopra": "Khopra Ridge Averages",
  "poonhill": "Ghorepani Poon Hill Averages",
  "mohare_danda": "Mohare Danda Averages",
  "panchase": "Panchase Hill Averages",
  "manaslu": "Manaslu Circuit Averages",
  "manaslu-circuit": "Manaslu Circuit Averages",
  "manaslu_tsum": "Manaslu & Tsum Averages",
  "tsum_valley": "Tsum Valley Averages",
  "nar_phu": "Nar Phu Valley Averages",
  "mustang": "Upper Mustang Averages",
  "lower_mustang": "Lower Mustang Averages",
  "langtang": "Langtang Valley Averages",
  "langtang_gosaikunda": "Langtang & Gosaikunda Averages",
  "langtang-gosaikunda": "Langtang & Gosaikunda Averages",
  "gosaikunda": "Gosaikunda Lake Averages",
  "helambu": "Helambu Circuit Averages",
  "tamang_heritage": "Tamang Heritage Averages",
  "ruby_valley": "Ruby Valley Averages",
  "kanchenjunga": "Kanchenjunga Base Camp Trek Averages",
  "makalu": "Makalu Base Camp Averages",
  "rara_lake": "Rara Lake Averages",
  "chitwan": "Chitwan Terai Averages",
  "ktm-heritage": "Kathmandu Valley Averages",
  "golden-triangle": "Golden Triangle Averages",
  "nagarkot": "Nagarkot & Bhaktapur Averages",
  "heli-tour": "Himalayan Heli Tour Averages",
  "pokhara": "Pokhara Valley Averages",
  "lumbini": "Lumbini Plains Averages"
};

const baseDailyData = [
  { label: "Day 1 (1300 m / 4265 ft)", min: 5, max: 19 },
  { label: "Day 2 (2651 m / 8697 ft)", min: -10, max: 11 },
  { label: "Day 3 (3440 m / 11286 ft)", min: -15, max: 6 },
  { label: "Day 4 (3700 m / 12139 ft)", min: -15, max: 6 },
  { label: "Day 5 (3956 m / 12979 ft)", min: -17, max: 5 },
  { label: "Day 6 (4380 m / 14370 ft)", min: -25, max: -5 },
  { label: "Day 7 (4380 m / 14370 ft)", min: -25, max: -5 },
  { label: "Day 8 (4938 m / 16200 ft)", min: -20, max: 0 },
  { label: "Day 9 (5160 m / 16929 ft)", min: -20, max: -3 },
  { label: "Day 10 (4371 m / 14340 ft)", min: -15, max: 4 },
  { label: "Day 11 (3440 m / 11286 ft)", min: -15, max: 6 },
  { label: "Day 12 (2860 m / 9383 ft)", min: -10, max: 11 },
  { label: "Day 13 (1300 m / 4265 ft)", min: 5, max: 19 }
];

const annapurnaDailyData = [
  { label: "Day 1 (Kathmandu 1300 m)", min: 5, max: 19 },
  { label: "Day 2 (Chame 2710 m)", min: -4, max: 12 },
  { label: "Day 3 (Lower Pisang 3185 m)", min: -8, max: 8 },
  { label: "Day 4 (Manang 3500 m)", min: -12, max: 6 },
  { label: "Day 5 (Manang Acclim 3500 m)", min: -12, max: 6 },
  { label: "Day 6 (Yak Kharka 4018 m)", min: -16, max: 2 },
  { label: "Day 7 (Thorong Phedi 4450 m)", min: -20, max: -2 },
  { label: "Day 8 (Thorong La 5416 m / Muktinath)", min: -24, max: -4 },
  { label: "Day 9 (Jomsom 2720 m)", min: -2, max: 14 },
  { label: "Day 10 (Tatopani 1190 m)", min: 8, max: 23 },
  { label: "Day 11 (Ghorepani 2860 m)", min: -4, max: 12 },
  { label: "Day 12 (Poon Hill 3210 m / Pokhara)", min: 10, max: 24 },
  { label: "Day 13 (Kathmandu 1300 m)", min: 5, max: 19 },
  { label: "Day 14 (Departure 1300 m)", min: 5, max: 19 }
];

const trekDailyWeather = {
  "dhaulagiri_circuit": [
    { label: "Day 1 (Kathmandu 1355m)", min: 5, max: 20 },
    { label: "Day 2 (Kathmandu 1355m)", min: 5, max: 20 },
    { label: "Day 3 (Beni 836m)", min: 10, max: 24 },
    { label: "Day 4 (Babiyachaur 970m)", min: 9, max: 23 },
    { label: "Day 5 (Dharapani 1560m)", min: 6, max: 20 },
    { label: "Day 6 (Muri 1850m)", min: 4, max: 18 },
    { label: "Day 7 (Boghara 2080m)", min: 2, max: 16 },
    { label: "Day 8 (Dobang 2520m)", min: -1, max: 13 },
    { label: "Day 9 (Choriban Khola 3110m)", min: -4, max: 10 },
    { label: "Day 10 (Italian BC 3660m)", min: -8, max: 7 },
    { label: "Day 11 (Italian BC Rest 3660m)", min: -8, max: 7 },
    { label: "Day 12 (Glacier Camp 4200m)", min: -13, max: 3 },
    { label: "Day 13 (Dhaulagiri BC 4750m)", min: -18, max: -1 },
    { label: "Day 14 (DBC Rest 4750m)", min: -18, max: -1 },
    { label: "Day 15 (French Pass 5360m / Hidden Valley 5200m)", min: -24, max: -6 },
    { label: "Day 16 (Dhampus Pass 5250m / Yak Kharka 3680m)", min: -15, max: 5 },
    { label: "Day 17 (Jomsom 2720m)", min: -2, max: 15 },
    { label: "Day 18 (Pokhara 822m)", min: 11, max: 25 },
    { label: "Day 19 (Kathmandu 1355m)", min: 5, max: 20 },
    { label: "Day 20 (Departure 1355m)", min: 5, max: 20 }
  ],
  "dhaulagiri-circuit-trek": [
    { label: "Day 1 (Kathmandu 1355m)", min: 5, max: 20 },
    { label: "Day 2 (Kathmandu 1355m)", min: 5, max: 20 },
    { label: "Day 3 (Beni 836m)", min: 10, max: 24 },
    { label: "Day 4 (Babiyachaur 970m)", min: 9, max: 23 },
    { label: "Day 5 (Dharapani 1560m)", min: 6, max: 20 },
    { label: "Day 6 (Muri 1850m)", min: 4, max: 18 },
    { label: "Day 7 (Boghara 2080m)", min: 2, max: 16 },
    { label: "Day 8 (Dobang 2520m)", min: -1, max: 13 },
    { label: "Day 9 (Choriban Khola 3110m)", min: -4, max: 10 },
    { label: "Day 10 (Italian BC 3660m)", min: -8, max: 7 },
    { label: "Day 11 (Italian BC Rest 3660m)", min: -8, max: 7 },
    { label: "Day 12 (Glacier Camp 4200m)", min: -13, max: 3 },
    { label: "Day 13 (Dhaulagiri BC 4750m)", min: -18, max: -1 },
    { label: "Day 14 (DBC Rest 4750m)", min: -18, max: -1 },
    { label: "Day 15 (French Pass 5360m / Hidden Valley 5200m)", min: -24, max: -6 },
    { label: "Day 16 (Dhampus Pass 5250m / Yak Kharka 3680m)", min: -15, max: 5 },
    { label: "Day 17 (Jomsom 2720m)", min: -2, max: 15 },
    { label: "Day 18 (Pokhara 822m)", min: 11, max: 25 },
    { label: "Day 19 (Kathmandu 1355m)", min: 5, max: 20 },
    { label: "Day 20 (Departure 1355m)", min: 5, max: 20 }
  ],
  "dhaulagiri": [
    { label: "Day 1 (Kathmandu 1355m)", min: 5, max: 20 },
    { label: "Day 2 (Kathmandu 1355m)", min: 5, max: 20 },
    { label: "Day 3 (Beni 836m)", min: 10, max: 24 },
    { label: "Day 4 (Babiyachaur 970m)", min: 9, max: 23 },
    { label: "Day 5 (Dharapani 1560m)", min: 6, max: 20 },
    { label: "Day 6 (Muri 1850m)", min: 4, max: 18 },
    { label: "Day 7 (Boghara 2080m)", min: 2, max: 16 },
    { label: "Day 8 (Dobang 2520m)", min: -1, max: 13 },
    { label: "Day 9 (Choriban Khola 3110m)", min: -4, max: 10 },
    { label: "Day 10 (Italian BC 3660m)", min: -8, max: 7 },
    { label: "Day 11 (Italian BC Rest 3660m)", min: -8, max: 7 },
    { label: "Day 12 (Glacier Camp 4200m)", min: -13, max: 3 },
    { label: "Day 13 (Dhaulagiri BC 4750m)", min: -18, max: -1 },
    { label: "Day 14 (DBC Rest 4750m)", min: -18, max: -1 },
    { label: "Day 15 (French Pass 5360m / Hidden Valley 5200m)", min: -24, max: -6 },
    { label: "Day 16 (Dhampus Pass 5250m / Yak Kharka 3680m)", min: -15, max: 5 },
    { label: "Day 17 (Jomsom 2720m)", min: -2, max: 15 },
    { label: "Day 18 (Pokhara 822m)", min: 11, max: 25 },
    { label: "Day 19 (Kathmandu 1355m)", min: 5, max: 20 },
    { label: "Day 20 (Departure 1355m)", min: 5, max: 20 }
  ],
  "pikey_peak": [
    {
        "label": "Day 1 (Kathmandu 1400m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 2 (Dhap Bazaar 2850m)",
        "min": -2,
        "max": 14
    },
    {
        "label": "Day 3 (Jhapre 2920m)",
        "min": -3,
        "max": 13
    },
    {
        "label": "Day 4 (Pikey Base Camp 3640m)",
        "min": -8,
        "max": 8
    },
    {
        "label": "Day 5 (Pikey Peak 4065m / Jasmane)",
        "min": -12,
        "max": 5
    },
    {
        "label": "Day 6 (Junbesi 2700m)",
        "min": -1,
        "max": 15
    },
    {
        "label": "Day 7 (Phaplu 2469m)",
        "min": 1,
        "max": 16
    },
    {
        "label": "Day 8 (Kathmandu 1400m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 9 (Departure 1400m)",
        "min": 5,
        "max": 20
    }
],
  "pikey-peak": [
    {
        "label": "Day 1 (Kathmandu 1400m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 2 (Dhap Bazaar 2850m)",
        "min": -2,
        "max": 14
    },
    {
        "label": "Day 3 (Jhapre 2920m)",
        "min": -3,
        "max": 13
    },
    {
        "label": "Day 4 (Pikey Base Camp 3640m)",
        "min": -8,
        "max": 8
    },
    {
        "label": "Day 5 (Pikey Peak 4065m / Jasmane)",
        "min": -12,
        "max": 5
    },
    {
        "label": "Day 6 (Junbesi 2700m)",
        "min": -1,
        "max": 15
    },
    {
        "label": "Day 7 (Phaplu 2469m)",
        "min": 1,
        "max": 16
    },
    {
        "label": "Day 8 (Kathmandu 1400m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 9 (Departure 1400m)",
        "min": 5,
        "max": 20
    }
],
  "pikey-peak-trek": [
    {
        "label": "Day 1 (Kathmandu 1400m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 2 (Dhap Bazaar 2850m)",
        "min": -2,
        "max": 14
    },
    {
        "label": "Day 3 (Jhapre 2920m)",
        "min": -3,
        "max": 13
    },
    {
        "label": "Day 4 (Pikey Base Camp 3640m)",
        "min": -8,
        "max": 8
    },
    {
        "label": "Day 5 (Pikey Peak 4065m / Jasmane)",
        "min": -12,
        "max": 5
    },
    {
        "label": "Day 6 (Junbesi 2700m)",
        "min": -1,
        "max": 15
    },
    {
        "label": "Day 7 (Phaplu 2469m)",
        "min": 1,
        "max": 16
    },
    {
        "label": "Day 8 (Kathmandu 1400m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 9 (Departure 1400m)",
        "min": 5,
        "max": 20
    }
],
  "pikey": [
    {
        "label": "Day 1 (Kathmandu 1400m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 2 (Dhap Bazaar 2850m)",
        "min": -2,
        "max": 14
    },
    {
        "label": "Day 3 (Jhapre 2920m)",
        "min": -3,
        "max": 13
    },
    {
        "label": "Day 4 (Pikey Base Camp 3640m)",
        "min": -8,
        "max": 8
    },
    {
        "label": "Day 5 (Pikey Peak 4065m / Jasmane)",
        "min": -12,
        "max": 5
    },
    {
        "label": "Day 6 (Junbesi 2700m)",
        "min": -1,
        "max": 15
    },
    {
        "label": "Day 7 (Phaplu 2469m)",
        "min": 1,
        "max": 16
    },
    {
        "label": "Day 8 (Kathmandu 1400m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 9 (Departure 1400m)",
        "min": 5,
        "max": 20
    }
],
  "mera_peak": [
    {
        "label": "Day 1 (Kathmandu 1350m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 2 (Kathmandu 1350m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 3 (Chutanga 3450m)",
        "min": -5,
        "max": 10
    },
    {
        "label": "Day 4 (Thuli Kharka 4300m)",
        "min": -12,
        "max": 4
    },
    {
        "label": "Day 5 (Kothe 3600m)",
        "min": -6,
        "max": 9
    },
    {
        "label": "Day 6 (Thangnak 4350m)",
        "min": -12,
        "max": 5
    },
    {
        "label": "Day 7 (Thangnak 4350m)",
        "min": -12,
        "max": 5
    },
    {
        "label": "Day 8 (Khare 5045m)",
        "min": -16,
        "max": 2
    },
    {
        "label": "Day 9 (Khare Training 5045m)",
        "min": -16,
        "max": 2
    },
    {
        "label": "Day 10 (Mera High Camp 5780m)",
        "min": -22,
        "max": -5
    },
    {
        "label": "Day 11 (Mera Summit 6476m)",
        "min": -28,
        "max": -12
    },
    {
        "label": "Day 12 (Contingency Khare 5045m)",
        "min": -16,
        "max": 2
    },
    {
        "label": "Day 13 (Kothe 3600m)",
        "min": -6,
        "max": 9
    },
    {
        "label": "Day 14 (Thuli Kharka 4250m)",
        "min": -11,
        "max": 5
    },
    {
        "label": "Day 15 (Lukla 2850m)",
        "min": -2,
        "max": 13
    },
    {
        "label": "Day 16 (Kathmandu 1350m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 17 (Kathmandu Buffer 1350m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 18 (Kathmandu Departure 1350m)",
        "min": 5,
        "max": 20
    }
],
  "mera-peak": [
    {
        "label": "Day 1 (Kathmandu 1350m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 2 (Kathmandu 1350m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 3 (Chutanga 3450m)",
        "min": -5,
        "max": 10
    },
    {
        "label": "Day 4 (Thuli Kharka 4300m)",
        "min": -12,
        "max": 4
    },
    {
        "label": "Day 5 (Kothe 3600m)",
        "min": -6,
        "max": 9
    },
    {
        "label": "Day 6 (Thangnak 4350m)",
        "min": -12,
        "max": 5
    },
    {
        "label": "Day 7 (Thangnak 4350m)",
        "min": -12,
        "max": 5
    },
    {
        "label": "Day 8 (Khare 5045m)",
        "min": -16,
        "max": 2
    },
    {
        "label": "Day 9 (Khare Training 5045m)",
        "min": -16,
        "max": 2
    },
    {
        "label": "Day 10 (Mera High Camp 5780m)",
        "min": -22,
        "max": -5
    },
    {
        "label": "Day 11 (Mera Summit 6476m)",
        "min": -28,
        "max": -12
    },
    {
        "label": "Day 12 (Contingency Khare 5045m)",
        "min": -16,
        "max": 2
    },
    {
        "label": "Day 13 (Kothe 3600m)",
        "min": -6,
        "max": 9
    },
    {
        "label": "Day 14 (Thuli Kharka 4250m)",
        "min": -11,
        "max": 5
    },
    {
        "label": "Day 15 (Lukla 2850m)",
        "min": -2,
        "max": 13
    },
    {
        "label": "Day 16 (Kathmandu 1350m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 17 (Kathmandu Buffer 1350m)",
        "min": 5,
        "max": 20
    },
    {
        "label": "Day 18 (Kathmandu Departure 1350m)",
        "min": 5,
        "max": 20
    }
],

  "everest-view": [
    { label: "Day 1 (Phakding 2610 m)", min: -2, max: 14 },
    { label: "Day 2 (Namche Bazaar 3440 m)", min: -6, max: 10 },
    { label: "Day 3 (Namche Acclimatization 3440 m)", min: -6, max: 10 },
    { label: "Day 4 (Everest View Hotel 3880 m)", min: -8, max: 8 },
    { label: "Day 5 (Phakding 2610 m)", min: -2, max: 14 },
    { label: "Day 6 (Lukla 2860 m)", min: -3, max: 13 },
    { label: "Day 7 (Kathmandu 1400 m)", min: 5, max: 20 }
  ],

  "mustang": [
    { label: "Day 1 (Kathmandu 1355 m)", min: 5, max: 19 },
    { label: "Day 2 (Kathmandu Prep 1355 m)", min: 5, max: 19 },
    { label: "Day 3 (Pokhara 822 m)", min: 10, max: 24 },
    { label: "Day 4 (Kagbeni 2743 m)", min: 2, max: 16 },
    { label: "Day 5 (Chele 3050 m)", min: 0, max: 14 },
    { label: "Day 6 (Gheling 3570 m)", min: -4, max: 12 },
    { label: "Day 7 (Charang 3630 m)", min: -6, max: 11 },
    { label: "Day 8 (Lo Manthang 3840 m)", min: -8, max: 10 },
    { label: "Day 9 (Namgyal & Tingkhar 3920 m)", min: -8, max: 10 },
    { label: "Day 10 (Drakmar 3810 m)", min: -7, max: 11 },
    { label: "Day 11 (Sangboche 3800 m)", min: -7, max: 11 },
    { label: "Day 12 (Chhusang 2980 m)", min: 1, max: 15 },
    { label: "Day 13 (Muktinath 3710 m)", min: -5, max: 11 },
    { label: "Day 14 (Jomsom 2720 m)", min: 2, max: 16 },
    { label: "Day 15 (Pokhara 822 m)", min: 10, max: 24 },
    { label: "Day 16 (Kathmandu 1355 m)", min: 5, max: 19 },
    { label: "Day 17 (Departure 1355 m)", min: 5, max: 19 }
  ],
  "upper-mustang": [
    { label: "Day 1 (Kathmandu 1355 m)", min: 5, max: 19 },
    { label: "Day 2 (Kathmandu Prep 1355 m)", min: 5, max: 19 },
    { label: "Day 3 (Pokhara 822 m)", min: 10, max: 24 },
    { label: "Day 4 (Kagbeni 2743 m)", min: 2, max: 16 },
    { label: "Day 5 (Chele 3050 m)", min: 0, max: 14 },
    { label: "Day 6 (Gheling 3570 m)", min: -4, max: 12 },
    { label: "Day 7 (Charang 3630 m)", min: -6, max: 11 },
    { label: "Day 8 (Lo Manthang 3840 m)", min: -8, max: 10 },
    { label: "Day 9 (Namgyal & Tingkhar 3920 m)", min: -8, max: 10 },
    { label: "Day 10 (Drakmar 3810 m)", min: -7, max: 11 },
    { label: "Day 11 (Sangboche 3800 m)", min: -7, max: 11 },
    { label: "Day 12 (Chhusang 2980 m)", min: 1, max: 15 },
    { label: "Day 13 (Muktinath 3710 m)", min: -5, max: 11 },
    { label: "Day 14 (Jomsom 2720 m)", min: 2, max: 16 },
    { label: "Day 15 (Pokhara 822 m)", min: 10, max: 24 },
    { label: "Day 16 (Kathmandu 1355 m)", min: 5, max: 19 },
    { label: "Day 17 (Departure 1355 m)", min: 5, max: 19 }
  ],

  "ebc": baseDailyData,
  "gokyo": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 3 (Phakding 2610 m)", min: -10, max: 11 },
    { label: "Day 4 (Namche Bazaar 3440 m)", min: -15, max: 6 },
    { label: "Day 5 (Namche Acclim 3900 m)", min: -16, max: 5 },
    { label: "Day 6 (Dole 4000 m)", min: -18, max: 4 },
    { label: "Day 7 (Machhermo 4470 m)", min: -22, max: 0 },
    { label: "Day 8 (Machhermo Acclim 4470 m)", min: -22, max: 0 },
    { label: "Day 9 (Gokyo Lakes 4790 m)", min: -25, max: -3 },
    { label: "Day 10 (Gokyo Ri Summit 5357 m)", min: -28, max: -6 },
    { label: "Day 11 (Dole 4000 m)", min: -18, max: 4 },
    { label: "Day 12 (Namche Bazaar 3440 m)", min: -15, max: 6 },
    { label: "Day 13 (Lukla 2850 m)", min: -10, max: 11 },
    { label: "Day 14 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 15 (Departure 1400 m)", min: 5, max: 19 }
  ],
  "abc": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Pokhara 910 m)", min: 8, max: 22 },
    { label: "Day 3 (Ulleri 1960 m)", min: 4, max: 17 },
    { label: "Day 4 (Ghorepani 2850 m)", min: 0, max: 13 },
    { label: "Day 5 (Tadapani 2500 m)", min: 2, max: 15 },
    { label: "Day 6 (Sinuwa 2360 m)", min: 2, max: 15 },
    { label: "Day 7 (Deurali 3230 m)", min: -6, max: 8 },
    { label: "Day 8 (ABC 4130 m)", min: -14, max: 2 },
    { label: "Day 9 (Bamboo 2310 m)", min: 2, max: 15 },
    { label: "Day 10 (Pokhara 910 m)", min: 8, max: 22 },
    { label: "Day 11 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 12 (Departure 1400 m)", min: 5, max: 19 }
  ],
  "abc_luxury": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Pokhara 820 m)", min: 8, max: 22 },
    { label: "Day 3 (Ghandruk 2000 m)", min: 4, max: 17 },
    { label: "Day 4 (Chhomrong 2150 m)", min: 3, max: 16 },
    { label: "Day 5 (Bamboo 2300 m)", min: 2, max: 15 },
    { label: "Day 6 (Dovan 2600 m)", min: 0, max: 13 },
    { label: "Day 7 (Himalaya 2870 m)", min: -2, max: 11 },
    { label: "Day 8 (Deurali 3200 m)", min: -6, max: 8 },
    { label: "Day 9 (MBC 3700 m)", min: -10, max: 5 },
    { label: "Day 10 (ABC 4130 m)", min: -14, max: 2 },
    { label: "Day 11 (Bamboo 2300 m)", min: 2, max: 15 },
    { label: "Day 12 (Pokhara 820 m)", min: 8, max: 22 },
    { label: "Day 13 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 14 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 15 (Departure 1400 m)", min: 5, max: 19 }
  ],
  "tilicho_circuit": annapurnaDailyData,
  "tilicho": annapurnaDailyData,
  "annapurna_circuit": annapurnaDailyData,
  "manaslu": [
    { label: "Day 1 (Machha Khola 900 m)", min: 10, max: 24 },
    { label: "Day 2 (Jagat 1340 m)", min: 8, max: 22 },
    { label: "Day 3 (Deng 1860 m)", min: 5, max: 19 },
    { label: "Day 4 (Namrung 2630 m)", min: 0, max: 14 },
    { label: "Day 5 (Lho 3180 m)", min: -4, max: 10 },
    { label: "Day 6 (Samagaon 3530 m)", min: -8, max: 7 },
    { label: "Day 7 (Samagaon Acclim 3530 m)", min: -8, max: 7 },
    { label: "Day 8 (Samdo 3860 m)", min: -12, max: 4 },
    { label: "Day 9 (Samdo Acclim 3860 m)", min: -12, max: 4 },
    { label: "Day 10 (Dharamsala 4460 m)", min: -18, max: -2 },
    { label: "Day 11 (Larkya La 5106 m / Bimthang)", min: -22, max: -4 },
    { label: "Day 12 (Dharapani 1860 m)", min: 5, max: 19 },
    { label: "Day 13 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 14 (Departure 1400 m)", min: 5, max: 19 }
  ],
  "manaslu-circuit": [
    { label: "Day 1 (Machha Khola 900 m)", min: 10, max: 24 },
    { label: "Day 2 (Jagat 1340 m)", min: 8, max: 22 },
    { label: "Day 3 (Deng 1860 m)", min: 5, max: 19 },
    { label: "Day 4 (Namrung 2630 m)", min: 0, max: 14 },
    { label: "Day 5 (Lho 3180 m)", min: -4, max: 10 },
    { label: "Day 6 (Samagaon 3530 m)", min: -8, max: 7 },
    { label: "Day 7 (Samagaon Acclim 3530 m)", min: -8, max: 7 },
    { label: "Day 8 (Samdo 3860 m)", min: -12, max: 4 },
    { label: "Day 9 (Samdo Acclim 3860 m)", min: -12, max: 4 },
    { label: "Day 10 (Dharamsala 4460 m)", min: -18, max: -2 },
    { label: "Day 11 (Larkya La 5106 m / Bimthang)", min: -22, max: -4 },
    { label: "Day 12 (Dharapani 1860 m)", min: 5, max: 19 },
    { label: "Day 13 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 14 (Departure 1400 m)", min: 5, max: 19 }
  ],
  "langtang-gosaikunda": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Syabrubesi 1450 m)", min: 6, max: 20 },
    { label: "Day 3 (Lama Hotel 2480 m)", min: 1, max: 15 },
    { label: "Day 4 (Langtang Village 3430 m)", min: -4, max: 10 },
    { label: "Day 5 (Kyanjin Gompa 3800 m)", min: -8, max: 7 },
    { label: "Day 6 (Tserko Ri 4984 m)", min: -16, max: 0 },
    { label: "Day 7 (Lama Hotel 2480 m)", min: 1, max: 15 },
    { label: "Day 8 (Thulo Syabru 2210 m)", min: 3, max: 17 },
    { label: "Day 9 (Sing Gompa 3330 m)", min: -4, max: 11 },
    { label: "Day 10 (Gosaikunda 4380 m)", min: -12, max: 4 },
    { label: "Day 11 (Laurebina La 4610 m / Ghopte)", min: -15, max: 2 },
    { label: "Day 12 (Kutumsang 2470 m)", min: 2, max: 16 },
    { label: "Day 13 (Chisapani 2165 m)", min: 3, max: 17 },
    { label: "Day 14 (Sundarijal / KTM 1400 m)", min: 5, max: 19 }
  ],
  "langtang_gosaikunda": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Syabrubesi 1450 m)", min: 6, max: 20 },
    { label: "Day 3 (Lama Hotel 2480 m)", min: 1, max: 15 },
    { label: "Day 4 (Langtang Village 3430 m)", min: -4, max: 10 },
    { label: "Day 5 (Kyanjin Gompa 3800 m)", min: -8, max: 7 },
    { label: "Day 6 (Tserko Ri 4984 m)", min: -16, max: 0 },
    { label: "Day 7 (Lama Hotel 2480 m)", min: 1, max: 15 },
    { label: "Day 8 (Thulo Syabru 2210 m)", min: 3, max: 17 },
    { label: "Day 9 (Sing Gompa 3330 m)", min: -4, max: 11 },
    { label: "Day 10 (Gosaikunda 4380 m)", min: -12, max: 4 },
    { label: "Day 11 (Laurebina La 4610 m / Ghopte)", min: -15, max: 2 },
    { label: "Day 12 (Kutumsang 2470 m)", min: 2, max: 16 },
    { label: "Day 13 (Chisapani 2165 m)", min: 3, max: 17 },
    { label: "Day 14 (Sundarijal / KTM 1400 m)", min: 5, max: 19 }
  ],
  "langtang": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Kathmandu Valley 1400 m)", min: 5, max: 19 },
    { label: "Day 3 (Syabrubesi 1450 m)", min: 6, max: 20 },
    { label: "Day 4 (Lama Hotel 2480 m)", min: 1, max: 15 },
    { label: "Day 5 (Langtang Village 3430 m)", min: -4, max: 10 },
    { label: "Day 6 (Kyanjin Gompa 3830 m)", min: -8, max: 7 },
    { label: "Day 7 (Tserko Ri 4984 m)", min: -16, max: 0 },
    { label: "Day 8 (Lama Hotel 2480 m)", min: 1, max: 15 },
    { label: "Day 9 (Syabrubesi 1450 m)", min: 6, max: 20 },
    { label: "Day 10 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 11 (Departure 1400 m)", min: 5, max: 19 }
  ],
  "three-passes": [
    { label: "Day 1 (Kathmandu 1355 m)", min: 5, max: 19 },
    { label: "Day 3 (Phakding 2650 m)", min: -8, max: 12 },
    { label: "Day 4 (Namche 3443 m)", min: -14, max: 7 },
    { label: "Day 6 (Tengboche 3860 m)", min: -16, max: 5 },
    { label: "Day 7 (Dingboche 4450 m)", min: -20, max: 1 },
    { label: "Day 9 (Chhukung 4700 m)", min: -22, max: -1 },
    { label: "Day 10 (Kongma La 5535 m / Lobuche)", min: -27, max: -5 },
    { label: "Day 11 (Everest BC 5364 m / Gorak Shep)", min: -26, max: -4 },
    { label: "Day 12 (Kala Patthar 5545 m / Dzongla)", min: -25, max: -3 },
    { label: "Day 13 (Cho La 5420 m / Thangnak)", min: -26, max: -4 },
    { label: "Day 15 (Gokyo Ri 5357 m)", min: -25, max: -3 },
    { label: "Day 16 (Renjo La 5360 m / Lungden)", min: -24, max: -2 },
    { label: "Day 17 (Namche 3443 m)", min: -14, max: 7 },
    { label: "Day 18 (Lukla 2850 m)", min: -10, max: 11 },
    { label: "Day 21 (Kathmandu 1355 m)", min: 5, max: 19 }
  ],
  "ebc_gokyo": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Phakding 2610 m)", min: -8, max: 12 },
    { label: "Day 3 (Namche 3440 m)", min: -14, max: 7 },
    { label: "Day 5 (Dole 4110 m)", min: -18, max: 3 },
    { label: "Day 7 (Gokyo 4790 m)", min: -24, max: -2 },
    { label: "Day 8 (Gokyo Ri 5357 m)", min: -26, max: -4 },
    { label: "Day 10 (Cho La 5420 m / Lobuche)", min: -27, max: -5 },
    { label: "Day 12 (Everest BC 5364 m)", min: -26, max: -4 },
    { label: "Day 13 (Kala Patthar 5545 m)", min: -26, max: -4 },
    { label: "Day 15 (Namche 3440 m)", min: -14, max: 7 },
    { label: "Day 16 (Lukla 2860 m)", min: -10, max: 11 },
    { label: "Day 18 (Kathmandu 1400 m)", min: 5, max: 19 }
  ],
  "mardi_himal": [
    { label: "Day 1 (Kathmandu 1355 m)", min: 5, max: 19 },
    { label: "Day 2 (Pitam Deurali 2100 m)", min: 4, max: 16 },
    { label: "Day 3 (Rest Camp 2650 m)", min: 1, max: 13 },
    { label: "Day 4 (High Camp 3550 m)", min: -7, max: 7 },
    { label: "Day 5 (Base Camp 4500 m / Badal Danda 3210 m)", min: -14, max: 2 },
    { label: "Day 6 (Sidhing / Pokhara 822 m)", min: 9, max: 23 },
    { label: "Day 7 (Kathmandu 1355 m)", min: 5, max: 19 },
    { label: "Day 8 (Departure 1355 m)", min: 5, max: 19 }
  ],
  "khopra": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Pokhara 822 m)", min: 9, max: 23 },
    { label: "Day 3 (Ghandruk 1940 m)", min: 4, max: 17 },
    { label: "Day 4 (Tadapani 2630 m)", min: 1, max: 14 },
    { label: "Day 5 (Bayeli Kharka 3420 m)", min: -5, max: 9 },
    { label: "Day 7 (Khopra Ridge 3660 m)", min: -8, max: 7 },
    { label: "Day 8 (Khayer Lake 4660 m)", min: -15, max: 1 },
    { label: "Day 10 (Ghorepani 2880 m)", min: 0, max: 13 },
    { label: "Day 11 (Mohare Hill 3300 m)", min: -3, max: 10 },
    { label: "Day 13 (Pokhara 822 m)", min: 9, max: 23 },
    { label: "Day 15 (Kathmandu 1400 m)", min: 5, max: 19 }
  ],
  "poonhill": [
    { label: "Day 1 (Ulleri 1960 m)", min: 4, max: 17 },
    { label: "Day 2 (Ghorepani 2874 m)", min: 0, max: 13 },
    { label: "Day 3 (Poon Hill 3210 m / Tadapani)", min: -2, max: 12 },
    { label: "Day 4 (Ghandruk 1940 m)", min: 4, max: 17 },
    { label: "Day 5 (Pokhara 822 m)", min: 9, max: 23 }
  ],
  "mohare_danda": [
    { label: "Day 1 (Bans Kharka 1526 m)", min: 6, max: 19 },
    { label: "Day 2 (Nangi 2300 m)", min: 2, max: 15 },
    { label: "Day 3 (Mohare Danda 3300 m)", min: -3, max: 10 },
    { label: "Day 4 (Deurali 2070 m)", min: 4, max: 17 },
    { label: "Day 5 (Pokhara 822 m)", min: 9, max: 23 }
  ],
  "panchase": [
    { label: "Day 1 (Bumdi 1520 m)", min: 7, max: 20 },
    { label: "Day 2 (Panchase Bhanjyang 2065 m)", min: 4, max: 17 },
    { label: "Day 3 (Panchase Peak 2500 m)", min: 2, max: 15 },
    { label: "Day 4 (Bhadaure 1670 m)", min: 6, max: 19 },
    { label: "Day 5 (Pokhara 822 m)", min: 9, max: 23 }
  ],
  "nar_phu": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 3 (Dharapani 1960 m)", min: 3, max: 16 },
    { label: "Day 5 (Meta 3560 m)", min: -6, max: 8 },
    { label: "Day 6 (Phu Village 4080 m)", min: -12, max: 4 },
    { label: "Day 9 (Nar Village 4110 m)", min: -12, max: 4 },
    { label: "Day 10 (Kang La 5320 m / Ngawal)", min: -22, max: -2 },
    { label: "Day 13 (Thorong Phedi 4450 m)", min: -18, max: 0 },
    { label: "Day 14 (Thorong La 5416 m / Muktinath)", min: -24, max: -4 },
    { label: "Day 16 (Kathmandu 1400 m)", min: 5, max: 19 }
  ],
  "gosaikunda": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Dhunche 1960 m)", min: 4, max: 17 },
    { label: "Day 3 (Sing Gompa 3330 m)", min: -4, max: 11 },
    { label: "Day 4 (Gosaikunda 4380 m)", min: -12, max: 4 },
    { label: "Day 5 (Laurebina La 4610 m)", min: -15, max: 2 },
    { label: "Day 6 (Kutumsang 2470 m)", min: 2, max: 16 },
    { label: "Day 7 (Kathmandu 1400 m)", min: 5, max: 19 }
  ],
  "helambu": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 3 (Chisapani 2165 m)", min: 3, max: 17 },
    { label: "Day 4 (Kutumsang 2470 m)", min: 2, max: 16 },
    { label: "Day 5 (Thadepati 3650 m)", min: -5, max: 9 },
    { label: "Day 6 (Tarkeghyang 2600 m)", min: 1, max: 15 },
    { label: "Day 7 (Shermathang 2590 m)", min: 1, max: 15 },
    { label: "Day 8 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 9 (Departure 1400 m)", min: 5, max: 19 }
  ],
  "tamang_heritage": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Syabrubesi 1460 m)", min: 6, max: 20 },
    { label: "Day 3 (Gatlang 2238 m)", min: 3, max: 16 },
    { label: "Day 4 (Tatopani 2607 m)", min: 1, max: 14 },
    { label: "Day 5 (Nagthali 3165 m)", min: -2, max: 11 },
    { label: "Day 6 (Briddim 2229 m)", min: 3, max: 16 },
    { label: "Day 8 (Kathmandu 1400 m)", min: 5, max: 19 }
  ],
  "ruby_valley": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 3 (Gatlang 2238 m)", min: 3, max: 16 },
    { label: "Day 4 (Somdang 3270 m)", min: -3, max: 10 },
    { label: "Day 5 (Pangsang Pass 3842 m)", min: -8, max: 6 },
    { label: "Day 6 (Tipling 2078 m)", min: 4, max: 17 },
    { label: "Day 8 (Darkha 1380 m)", min: 7, max: 21 },
    { label: "Day 9 (Kathmandu 1400 m)", min: 5, max: 19 }
  ],
  "kanchenjunga": [
    { label: "Day 1 (Kathmandu 1355 m)", min: 5, max: 19 },
    { label: "Day 4 (Chirwa 1270 m)", min: 8, max: 21 },
    { label: "Day 8 (Ghunsa 3475 m)", min: -6, max: 8 },
    { label: "Day 10 (Khambachen 4050 m)", min: -12, max: 4 },
    { label: "Day 13 (Pangpema 5143 m)", min: -22, max: -3 },
    { label: "Day 16 (Sele Le 4290 m)", min: -15, max: 2 },
    { label: "Day 18 (Ramche 4580 m)", min: -18, max: 0 },
    { label: "Day 20 (Yamphudin 2100 m)", min: 4, max: 16 },
    { label: "Day 24 (Kathmandu 1355 m)", min: 5, max: 19 }
  ],
  "makalu": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 4 (Seduwa 1500 m)", min: 7, max: 20 },
    { label: "Day 8 (Khongma Danda 3500 m)", min: -5, max: 9 },
    { label: "Day 9 (Shipton La 4210 m)", min: -12, max: 3 },
    { label: "Day 11 (Yangri Kharka 3557 m)", min: -7, max: 7 },
    { label: "Day 13 (Makalu BC 4870 m)", min: -19, max: -1 },
    { label: "Day 17 (Num 1560 m)", min: 7, max: 20 },
    { label: "Day 18 (Kathmandu 1400 m)", min: 5, max: 19 }
  ],
  "rolwaling": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 3 (Simigaon 2019 m)", min: 4, max: 17 },
    { label: "Day 6 (Beding 3690 m)", min: -7, max: 7 },
    { label: "Day 8 (Na Gaon 4180 m)", min: -12, max: 3 },
    { label: "Day 10 (Tsho Rolpa 4540 m)", min: -16, max: 1 },
    { label: "Day 13 (Tashi Lapcha 5755 m)", min: -28, max: -6 },
    { label: "Day 15 (Thame 3820 m)", min: -9, max: 6 },
    { label: "Day 16 (Namche 3440 m)", min: -6, max: 9 },
    { label: "Day 19 (Kathmandu 1400 m)", min: 5, max: 19 }
  ],
  "rara_lake": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 3 (Nepalgunj 150 m)", min: 14, max: 29 },
    { label: "Day 4 (Jumla 2370 m)", min: 2, max: 16 },
    { label: "Day 5 (Jaljala Pass 3585 m)", min: -5, max: 9 },
    { label: "Day 6 (Sinja / Botan 2600 m)", min: 1, max: 15 },
    { label: "Day 8 (Rara Lake 2990 m)", min: -2, max: 13 },
    { label: "Day 10 (Chuchemara 4039 m)", min: -9, max: 6 },
    { label: "Day 12 (Ghurchi Lagna 3480 m)", min: -4, max: 10 },
    { label: "Day 13 (Tharamara 3280 m)", min: -3, max: 11 },
    { label: "Day 16 (Kathmandu 1400 m)", min: 5, max: 19 }
  ],
  "chitwan": [
    { label: "Day 1 AM (Kathmandu 1400 m)", min: 13, max: 25 },
    { label: "Day 1 PM (Sauraha 150 m)", min: 19, max: 31 },
    { label: "Day 2 AM (Rapti River 150 m)", min: 19, max: 32 },
    { label: "Day 2 PM (Core Safari 165 m)", min: 20, max: 32 },
    { label: "Day 3 AM (Bird Walk 155 m)", min: 18, max: 31 },
    { label: "Day 3 PM (Kathmandu 1400 m)", min: 13, max: 25 }
  ],
  "ktm-heritage": [
    { label: "Day 1 (Kathmandu 1355 m)", min: 13, max: 25 },
    { label: "Day 2 AM (Swayambhu 1420 m)", min: 12, max: 25 },
    { label: "Day 2 PM (Pashupati 1325 m)", min: 13, max: 26 },
    { label: "Day 3 AM (Patan 1350 m)", min: 13, max: 26 },
    { label: "Day 3 PM (Bhaktapur 1401 m)", min: 12, max: 25 },
    { label: "Day 4 (Departure 1355 m)", min: 13, max: 25 }
  ],
  "golden-triangle": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 13, max: 25 },
    { label: "Day 2 (Valley Heritage 1401 m)", min: 13, max: 25 },
    { label: "Day 3 (Chitwan 150 m)", min: 19, max: 31 },
    { label: "Day 4 (Jungle Safari 165 m)", min: 19, max: 32 },
    { label: "Day 5 (Pokhara 822 m)", min: 16, max: 28 },
    { label: "Day 6 (Sarangkot 1600 m)", min: 11, max: 24 },
    { label: "Day 7 (Kathmandu 1400 m)", min: 13, max: 25 },
    { label: "Day 8 (Departure 1400 m)", min: 13, max: 25 }
  ],
  "nagarkot": [
    { label: "Day 1 AM (Bhaktapur 1401 m)", min: 12, max: 25 },
    { label: "Day 1 Eve (Nagarkot 2175 m)", min: 8, max: 19 },
    { label: "Day 2 AM (Sunrise Tower 2195 m)", min: 7, max: 18 },
    { label: "Day 2 PM (Changu Narayan 1541 m)", min: 11, max: 23 },
    { label: "Day 3 (Kathmandu 1355 m)", min: 13, max: 25 }
  ],
  "heli-tour": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 13, max: 25 },
    { label: "Day 2 AM (Kala Patthar 5545 m)", min: -12, max: 1 },
    { label: "Day 2 Brunch (Everest View 3880 m)", min: 0, max: 12 },
    { label: "Day 3 AM (Annapurna BC 4130 m)", min: -2, max: 10 },
    { label: "Day 4 (Pokhara Spa 822 m)", min: 16, max: 28 },
    { label: "Day 5 (Kathmandu 1400 m)", min: 13, max: 25 }
  ],
  "pokhara": [
    { label: "Day 1 AM (Kathmandu 1400 m)", min: 13, max: 25 },
    { label: "Day 1 PM (Pokhara 822 m)", min: 16, max: 28 },
    { label: "Day 2 AM (Sarangkot 1600 m)", min: 11, max: 23 },
    { label: "Day 2 PM (Phewa Lake 822 m)", min: 16, max: 28 },
    { label: "Day 3 (Peace Pagoda 1113 m)", min: 14, max: 26 },
    { label: "Day 4 (Kathmandu 1400 m)", min: 13, max: 25 }
  ],
  "tsum_valley": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Kathmandu Prep 1400 m)", min: 5, max: 19 },
    { label: "Day 3 (Soti Khola 710 m)", min: 11, max: 25 },
    { label: "Day 4 (Machha Khola 900 m)", min: 10, max: 24 },
    { label: "Day 5 (Jagat 1340 m)", min: 8, max: 22 },
    { label: "Day 6 (Lokpa 2240 m)", min: 2, max: 16 },
    { label: "Day 7 (Chumling 2386 m)", min: 1, max: 15 },
    { label: "Day 8 (Chhokang Paro 3010 m)", min: -3, max: 11 },
    { label: "Day 9 (Nile 3361 m)", min: -6, max: 8 },
    { label: "Day 10 (Mu Gompa 3700 m)", min: -10, max: 5 },
    { label: "Day 11 (Rachen Gompa 3240 m)", min: -5, max: 9 },
    { label: "Day 12 (Chumling 2386 m)", min: 1, max: 15 },
    { label: "Day 13 (Lokpa 2240 m)", min: 2, max: 16 },
    { label: "Day 14 (Jagat 1340 m)", min: 8, max: 22 },
    { label: "Day 15 (Lapubesi 880 m)", min: 10, max: 24 },
    { label: "Day 16 (Arughat Bazar 608 m)", min: 11, max: 25 },
    { label: "Day 17 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 18 (Departure 1400 m)", min: 5, max: 19 }
  ],
  "lower_mustang": [
    { label: "Day 1 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 2 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 3 (Pokhara 822 m)", min: 10, max: 24 },
    { label: "Day 4 (Tikhedhunga 1540 m)", min: 5, max: 19 },
    { label: "Day 5 (Ghorepani 2874 m)", min: 0, max: 13 },
    { label: "Day 6 (Poon Hill / Tatopani 1190 m)", min: 8, max: 22 },
    { label: "Day 7 (Ghasa 2010 m)", min: 3, max: 17 },
    { label: "Day 8 (Tukuche 2590 m)", min: 1, max: 15 },
    { label: "Day 9 (Kagbeni 2810 m)", min: 0, max: 14 },
    { label: "Day 10 (Muktinath 3800 m)", min: -6, max: 10 },
    { label: "Day 11 (Jomsom 2720 m)", min: 1, max: 15 },
    { label: "Day 12 (Pokhara 822 m)", min: 10, max: 24 },
    { label: "Day 13 (Kathmandu 1400 m)", min: 5, max: 19 },
    { label: "Day 14 (Farewell 1400 m)", min: 5, max: 19 }
  ],
  "lumbini": [
    { label: "Day 1 AM (Kathmandu 1400 m)", min: 13, max: 25 },
    { label: "Day 1 PM (Lumbini 150 m)", min: 19, max: 32 },
    { label: "Day 2 AM (Maya Devi 150 m)", min: 19, max: 32 },
    { label: "Day 2 PM (Monastic Zone 150 m)", min: 19, max: 32 },
    { label: "Day 3 (Tilaurakot 165 m)", min: 18, max: 31 },
    { label: "Day 4 (Kathmandu 1400 m)", min: 13, max: 25 }
  ]
};

const dailyAliases = {
  annapurna_sanctuary: trekDailyWeather.abc,
  poon_hill_abc: trekDailyWeather.abc,
  annapurna_circuit_tilicho: trekDailyWeather.tilicho_circuit,
  ebc_luxury: baseDailyData,
  ebc_cho_la: trekDailyWeather.ebc_gokyo,
  gokyo_chola: trekDailyWeather.ebc_gokyo,
  manaslu_tsum: trekDailyWeather.manaslu
};

const monthOffsets = {
  "January": 0,
  "February": 2,
  "March": 7,
  "April": 10,
  "May": 12,
  "June": 15,
  "July": 16,
  "August": 16,
  "September": 14,
  "October": 9,
  "November": 4,
  "December": 1
};

let currentTab = "daily"; // "daily" or "monthly"
let tempUnit = localStorage.getItem("namaste-temp-unit") || "c"; // "c" or "f"
let currentMonth = "January";

function formatTemp(c) {
  if (tempUnit === "f") {
    const f = Math.floor((c * 9) / 5 + 32);
    return `${f}°F`;
  }
  return `${c}°C`;
}

function getSplinePath(points, includeM = true) {
  if (points.length === 0) return "";
  let d = includeM ? `M ${points[0].x},${points[0].y}` : `L ${points[0].x},${points[0].y}`;
  if (points.length === 1) return d;
  
  const tension = 0.15;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    
    const cpX1 = p1.x + (p2.x - p0.x) * tension;
    const cpY1 = p1.y + (p2.y - p0.y) * tension;
    
    const cpX2 = p2.x - (p3.x - p1.x) * tension;
    const cpY2 = p2.y - (p3.y - p1.y) * tension;
    
    d += ` C ${cpX1},${cpY1} ${cpX2},${cpY2} ${p2.x},${p2.y}`;
  }
  return d;
}

export function renderWeatherChart(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const isDaily = currentTab === "daily";
  const isFahrenheit = tempUnit === "f";

  // Data to render
  const trekKey = container.getAttribute('data-trek-key') || 'ebc';
  const monthlyData = trekMonthlyWeather[trekKey] || monthData;
  const averageTitle = trekAverageTitles[trekKey] || "Monthly Averages";

  let points = [];
  if (isDaily) {
    const offset = monthOffsets[currentMonth] || 0;
    const dailyData = trekDailyWeather[trekKey] || dailyAliases[trekKey] || baseDailyData;
    points = dailyData.map(d => ({
      label: d.label,
      min: d.min + offset,
      max: d.max + offset
    }));
  } else {
    points = monthlyData.map(m => ({
      label: m.name,
      min: m.min,
      max: m.max
    }));
  }

  // Dimensions
  const width = isDaily ? 1140 : 800; // Fits desktop column cleanly; scrollable on narrow viewports
  const height = 345;
  const paddingLeft = isDaily ? 120 : 60;
  const paddingRight = 52;
  const paddingTop = 50;
  const paddingBottom = 102;

  const allVals = points.flatMap(p => [p.min, p.max]);
  const maxVal = Math.max(...allVals) + 5;
  const minVal = Math.min(...allVals) - 5;

  const getX = (index) => paddingLeft + (index / (points.length - 1)) * (width - paddingLeft - paddingRight);
  const getY = (val) => height - paddingBottom - ((val - minVal) / (maxVal - minVal)) * (height - paddingTop - paddingBottom);

  // Generate Splines and Range Areas
  let pathHTML = "";
  let areaCoords = "";
  const colorTheme = isDaily ? "#00a8ff" : "#f59e0b"; // Blue for daily, Orange for monthly
  const fillOpacity = isDaily ? "0.15" : "0.12";

  if (isDaily) {
    // Range Area Chart with top/bottom lines
    const maxCoords = points.map((p, i) => ({ x: getX(i), y: getY(p.max) }));
    const minCoords = points.map((p, i) => ({ x: getX(i), y: getY(p.min) }));
    
    const maxSpline = getSplinePath(maxCoords, true);
    const minCoordsReversed = [...minCoords].reverse();
    const minSplineReversed = getSplinePath(minCoordsReversed, false);
    
    areaCoords = `${maxSpline} ${minSplineReversed} Z`;
    
    pathHTML = `
      <path d="${areaCoords}" fill="url(#weatherGradient)" />
      <path d="${maxSpline}" fill="none" stroke="${colorTheme}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="${getSplinePath(minCoords, true)}" fill="none" stroke="${colorTheme}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  } else {
    // Single Average Max Chart
    const maxCoords = points.map((p, i) => ({ x: getX(i), y: getY(p.max) }));
    const maxSpline = getSplinePath(maxCoords, true);
    
    areaCoords = `${maxSpline} L ${getX(points.length - 1)},${height - paddingBottom} L ${getX(0)},${height - paddingBottom} Z`;
    
    pathHTML = `
      <path d="${areaCoords}" fill="url(#weatherGradient)" />
      <path d="${maxSpline}" fill="none" stroke="${colorTheme}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  }

  // Draw grid lines
  const gridLines = [];
  const step = isFahrenheit ? 20 : 10;
  const startGrid = Math.ceil(minVal / step) * step;
  const endGrid = Math.floor(maxVal / step) * step;
  for (let val = startGrid; val <= endGrid; val += step) {
    gridLines.push(val);
  }

  const wrapperHTML = `
    <!-- Segmented Tab Group Switcher -->
    <div class="weather-tab-group">
      <button type="button" class="weather-tab-btn ${isDaily ? 'active' : ''}" data-tab="daily">Daily Temperature Variation</button>
      <button type="button" class="weather-tab-btn ${!isDaily ? 'active' : ''}" data-tab="monthly">Average Temperature (Month to Month)</button>
    </div>

    <!-- Interactive Sub-control Row -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
      <!-- Month Dropdown (Daily Tab Only) -->
      <div>
        ${isDaily ? `
          <select id="weather-month-selector" class="control-select" aria-label="Select month for weather data" style="background: #ffffff; color: var(--color-primary-navy); border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 16px; font-size: 0.95rem; font-weight: bold; cursor: pointer; outline: none;">
            ${monthlyData.map(m => `<option value="${m.name}" ${currentMonth === m.name ? 'selected' : ''}>${m.name}</option>`).join('')}
          </select>
        ` : `
          <span style="font-size: 1.1rem; font-weight: 700; color: var(--color-primary-navy);">${averageTitle}</span>
        `}
      </div>

      <!-- Unit Switcher -->
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 0.8rem; font-weight: 700; color: var(--color-neutral-400); text-transform: uppercase; letter-spacing: 0.05em; user-select: none;">Temperature in:</span>
        <div style="display: inline-flex; background: #f1f5f9; padding: 3px; border-radius: 30px; border: 1px solid #e2e8f0;">
          <button type="button" class="weather-unit-btn ${!isFahrenheit ? 'active' : ''}" data-unit="c">CELSIUS</button>
          <button type="button" class="weather-unit-btn ${isFahrenheit ? 'active' : ''}" data-unit="f">FAHRENHEIT</button>
        </div>
      </div>
    </div>

    <!-- Scrollable Chart Container -->
    <div class="weather-scroll-container">
      <svg viewBox="0 0 ${width} ${height}" style="width: 100%; max-width: 100%; min-width: ${isDaily ? '720px' : '580px'}; height: auto; display: block;">
        <defs>
          <linearGradient id="weatherGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${colorTheme}" stop-opacity="${fillOpacity}"/>
            <stop offset="100%" stop-color="${colorTheme}" stop-opacity="0.0"/>
          </linearGradient>
        </defs>

        <!-- Horizontal Grid Lines -->
        ${gridLines.map(val => `
          <line x1="${paddingLeft}" y1="${getY(val)}" x2="${width - paddingRight}" y2="${getY(val)}" stroke="#E2E8F0" stroke-dasharray="4"/>
          <text x="${paddingLeft - 8}" y="${getY(val) + 4}" font-size="10.5" font-weight="600" text-anchor="end" fill="#94A3B8">${isFahrenheit ? Math.round((val * 9)/5 + 32) : val}°</text>
        `).join('')}

        <!-- Spline Line and Shaded Areas -->
        ${pathHTML}

        <!-- Solid X-axis Base Line -->
        <line x1="${paddingLeft}" y1="${height - paddingBottom}" x2="${width - paddingRight}" y2="${height - paddingBottom}" stroke="#CBD5E1" stroke-width="1.5"/>

        <!-- Nodes, Anchors, and Labels -->
        ${points.map((p, i) => {
          const x = getX(i);
          const yMin = getY(p.min);
          const yMax = getY(p.max);

          const minLabel = formatTemp(p.min);
          const maxLabel = formatTemp(p.max);

          return `
            <!-- Vertical Anchor Line (Between Max and Min for daily, or to baseline for monthly) -->
            <line x1="${x}" y1="${yMax}" x2="${x}" y2="${isDaily ? yMin : height - paddingBottom}" stroke="${colorTheme}" stroke-dasharray="2" stroke-width="1.5" opacity="0.6"/>
            
            <!-- Nodes (Min/Max points) -->
            <circle cx="${x}" cy="${yMax}" r="4.5" fill="#FFFFFF" stroke="${colorTheme}" stroke-width="2"/>
            ${isDaily ? `<circle cx="${x}" cy="${yMin}" r="4.5" fill="#FFFFFF" stroke="${colorTheme}" stroke-width="2"/>` : ''}

            <!-- Min/Max Floating Label Box -->
            <g transform="translate(${x}, ${yMax - 22})">
              <!-- Label bubble background -->
              <rect x="-38" y="-12" width="76" height="24" rx="4" fill="${colorTheme}"/>
              <!-- Label texts -->
              <text x="0" y="-1" font-size="8.5" font-weight="700" text-anchor="middle" fill="#FFFFFF">Min: ${minLabel}</text>
              <text x="0" y="8" font-size="8.5" font-weight="700" text-anchor="middle" fill="#FFFFFF">Max: ${maxLabel}</text>
            </g>

            <!-- Slanted X-axis labels -->
            <g transform="translate(${x}, ${height - paddingBottom + 20})">
              <text transform="rotate(-15)" font-size="9" font-weight="600" text-anchor="end" fill="#64748B">${p.label}</text>
            </g>
          `;
        }).join('')}
      </svg>
    </div>

    <!-- Custom Navigation Scrollbar Bar -->
    <div class="weather-scroll-controls">
      <button type="button" class="weather-scroll-btn prev">◀</button>
      <div class="weather-scrollbar-track">
        <div class="weather-scrollbar-thumb"></div>
      </div>
      <button type="button" class="weather-scroll-btn next">▶</button>
    </div>
  `;

  container.innerHTML = wrapperHTML;

  // Bind Switch Tab click handlers
  const tabButtons = container.querySelectorAll('.weather-tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      currentTab = e.target.getAttribute('data-tab');
      renderWeatherChart(containerId);
    });
  });

  // Bind Month selector change handlers
  const monthSelector = container.querySelector('#weather-month-selector');
  if (monthSelector) {
    monthSelector.addEventListener('change', (e) => {
      currentMonth = e.target.value;
      renderWeatherChart(containerId);
    });
  }

  // Bind unit switcher button handlers
  const unitButtons = container.querySelectorAll('.weather-unit-btn');
  unitButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      tempUnit = e.target.getAttribute('data-unit');
      localStorage.setItem("namaste-temp-unit", tempUnit);
      renderWeatherChart(containerId);
    });
  });

  // Setup scrollbar thumb tracking and sync logic
  const scrollContainer = container.querySelector('.weather-scroll-container');
  const thumb = container.querySelector('.weather-scrollbar-thumb');
  const prevBtn = container.querySelector('.weather-scroll-btn.prev');
  const nextBtn = container.querySelector('.weather-scroll-btn.next');
  
  if (scrollContainer && thumb) {
    const updateThumb = () => {
      const maxScroll = scrollContainer.scrollWidth - scrollContainer.clientWidth;
      const controls = container.querySelector('.weather-scroll-controls');
      if (maxScroll <= 0) {
        thumb.style.width = '100%';
        thumb.style.left = '0%';
        if (controls) controls.style.display = 'none';
        return;
      }
      if (controls) controls.style.display = 'flex';
      const scrollRatio = scrollContainer.scrollLeft / maxScroll;
      const visibleRatio = scrollContainer.clientWidth / scrollContainer.scrollWidth;
      const thumbWidth = Math.max(20, visibleRatio * 100);
      thumb.style.width = `${thumbWidth}%`;
      thumb.style.left = `${scrollRatio * (100 - thumbWidth)}%`;
    };

    scrollContainer.addEventListener('scroll', updateThumb);
    window.addEventListener('resize', updateThumb);
    
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        scrollContainer.scrollBy({ left: -200, behavior: 'smooth' });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        scrollContainer.scrollBy({ left: 200, behavior: 'smooth' });
      });
    }
    
    // Call initially to size and position
    setTimeout(updateThumb, 50);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const wrapper = document.getElementById('weather-chart-wrapper');
  if (wrapper) {
    renderWeatherChart('weather-chart-wrapper');
  }
});
