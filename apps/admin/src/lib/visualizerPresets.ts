// Auto-extracted preset datasets mirroring js/altitude-visualizer.js and js/weather-visualizer.js
export interface AltitudePoint {
  day: string;
  spot: string;
  altitudeM: number;
  altitudeFt?: number;
}

export interface AltitudeProfilePreset {
  name: string;
  points: AltitudePoint[];
}

export interface WeatherPoint {
  label?: string;
  name?: string;
  min: number;
  max: number;
}

export const ALTITUDE_PROFILES: Record<string, AltitudeProfilePreset> = {
  "dhaulagiri_circuit": {
    "name": "Dhaulagiri Circuit Trek (20 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Valley",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 3",
        "spot": "Beni",
        "altitudeM": 836,
        "altitudeFt": 2743
      },
      {
        "day": "Day 4",
        "spot": "Babiyachaur",
        "altitudeM": 970,
        "altitudeFt": 3182
      },
      {
        "day": "Day 5",
        "spot": "Dharapani",
        "altitudeM": 1560,
        "altitudeFt": 5118
      },
      {
        "day": "Day 6",
        "spot": "Muri",
        "altitudeM": 1850,
        "altitudeFt": 6070
      },
      {
        "day": "Day 7",
        "spot": "Boghara",
        "altitudeM": 2080,
        "altitudeFt": 6824
      },
      {
        "day": "Day 8",
        "spot": "Dobang",
        "altitudeM": 2520,
        "altitudeFt": 8268
      },
      {
        "day": "Day 9",
        "spot": "Choriban Khola",
        "altitudeM": 3110,
        "altitudeFt": 10203
      },
      {
        "day": "Day 10",
        "spot": "Italian Base Camp",
        "altitudeM": 3660,
        "altitudeFt": 12008
      },
      {
        "day": "Day 11",
        "spot": "Italian BC (Rest)",
        "altitudeM": 3660,
        "altitudeFt": 12008
      },
      {
        "day": "Day 12",
        "spot": "Glacier Camp",
        "altitudeM": 4200,
        "altitudeFt": 13780
      },
      {
        "day": "Day 13",
        "spot": "Dhaulagiri Base Camp",
        "altitudeM": 4750,
        "altitudeFt": 15584
      },
      {
        "day": "Day 14",
        "spot": "Dhaulagiri BC (Rest)",
        "altitudeM": 4750,
        "altitudeFt": 15584
      },
      {
        "day": "Day 15",
        "spot": "French Pass / Hidden Valley",
        "altitudeM": 5360,
        "altitudeFt": 17585
      },
      {
        "day": "Day 16",
        "spot": "Dhampus Pass / Yak Kharka",
        "altitudeM": 5250,
        "altitudeFt": 17224
      },
      {
        "day": "Day 17",
        "spot": "Jomsom",
        "altitudeM": 2720,
        "altitudeFt": 8924
      },
      {
        "day": "Day 18",
        "spot": "Pokhara",
        "altitudeM": 822,
        "altitudeFt": 2697
      },
      {
        "day": "Day 19",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 20",
        "spot": "Kathmandu Departure",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "dhaulagiri-circuit-trek": {
    "name": "Dhaulagiri Circuit Trek (20 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Valley",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 3",
        "spot": "Beni",
        "altitudeM": 836,
        "altitudeFt": 2743
      },
      {
        "day": "Day 4",
        "spot": "Babiyachaur",
        "altitudeM": 970,
        "altitudeFt": 3182
      },
      {
        "day": "Day 5",
        "spot": "Dharapani",
        "altitudeM": 1560,
        "altitudeFt": 5118
      },
      {
        "day": "Day 6",
        "spot": "Muri",
        "altitudeM": 1850,
        "altitudeFt": 6070
      },
      {
        "day": "Day 7",
        "spot": "Boghara",
        "altitudeM": 2080,
        "altitudeFt": 6824
      },
      {
        "day": "Day 8",
        "spot": "Dobang",
        "altitudeM": 2520,
        "altitudeFt": 8268
      },
      {
        "day": "Day 9",
        "spot": "Choriban Khola",
        "altitudeM": 3110,
        "altitudeFt": 10203
      },
      {
        "day": "Day 10",
        "spot": "Italian Base Camp",
        "altitudeM": 3660,
        "altitudeFt": 12008
      },
      {
        "day": "Day 11",
        "spot": "Italian BC (Rest)",
        "altitudeM": 3660,
        "altitudeFt": 12008
      },
      {
        "day": "Day 12",
        "spot": "Glacier Camp",
        "altitudeM": 4200,
        "altitudeFt": 13780
      },
      {
        "day": "Day 13",
        "spot": "Dhaulagiri Base Camp",
        "altitudeM": 4750,
        "altitudeFt": 15584
      },
      {
        "day": "Day 14",
        "spot": "Dhaulagiri BC (Rest)",
        "altitudeM": 4750,
        "altitudeFt": 15584
      },
      {
        "day": "Day 15",
        "spot": "French Pass / Hidden Valley",
        "altitudeM": 5360,
        "altitudeFt": 17585
      },
      {
        "day": "Day 16",
        "spot": "Dhampus Pass / Yak Kharka",
        "altitudeM": 5250,
        "altitudeFt": 17224
      },
      {
        "day": "Day 17",
        "spot": "Jomsom",
        "altitudeM": 2720,
        "altitudeFt": 8924
      },
      {
        "day": "Day 18",
        "spot": "Pokhara",
        "altitudeM": 822,
        "altitudeFt": 2697
      },
      {
        "day": "Day 19",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 20",
        "spot": "Kathmandu Departure",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "dhaulagiri": {
    "name": "Dhaulagiri Circuit Trek (20 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Valley",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 3",
        "spot": "Beni",
        "altitudeM": 836,
        "altitudeFt": 2743
      },
      {
        "day": "Day 4",
        "spot": "Babiyachaur",
        "altitudeM": 970,
        "altitudeFt": 3182
      },
      {
        "day": "Day 5",
        "spot": "Dharapani",
        "altitudeM": 1560,
        "altitudeFt": 5118
      },
      {
        "day": "Day 6",
        "spot": "Muri",
        "altitudeM": 1850,
        "altitudeFt": 6070
      },
      {
        "day": "Day 7",
        "spot": "Boghara",
        "altitudeM": 2080,
        "altitudeFt": 6824
      },
      {
        "day": "Day 8",
        "spot": "Dobang",
        "altitudeM": 2520,
        "altitudeFt": 8268
      },
      {
        "day": "Day 9",
        "spot": "Choriban Khola",
        "altitudeM": 3110,
        "altitudeFt": 10203
      },
      {
        "day": "Day 10",
        "spot": "Italian Base Camp",
        "altitudeM": 3660,
        "altitudeFt": 12008
      },
      {
        "day": "Day 11",
        "spot": "Italian BC (Rest)",
        "altitudeM": 3660,
        "altitudeFt": 12008
      },
      {
        "day": "Day 12",
        "spot": "Glacier Camp",
        "altitudeM": 4200,
        "altitudeFt": 13780
      },
      {
        "day": "Day 13",
        "spot": "Dhaulagiri Base Camp",
        "altitudeM": 4750,
        "altitudeFt": 15584
      },
      {
        "day": "Day 14",
        "spot": "Dhaulagiri BC (Rest)",
        "altitudeM": 4750,
        "altitudeFt": 15584
      },
      {
        "day": "Day 15",
        "spot": "French Pass / Hidden Valley",
        "altitudeM": 5360,
        "altitudeFt": 17585
      },
      {
        "day": "Day 16",
        "spot": "Dhampus Pass / Yak Kharka",
        "altitudeM": 5250,
        "altitudeFt": 17224
      },
      {
        "day": "Day 17",
        "spot": "Jomsom",
        "altitudeM": 2720,
        "altitudeFt": 8924
      },
      {
        "day": "Day 18",
        "spot": "Pokhara",
        "altitudeM": 822,
        "altitudeFt": 2697
      },
      {
        "day": "Day 19",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 20",
        "spot": "Kathmandu Departure",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "pikey_peak": {
    "name": "Pikey Peak Trek (9 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 2",
        "spot": "Dhap Bazaar",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 3",
        "spot": "Jhapre",
        "altitudeM": 2920,
        "altitudeFt": 9580
      },
      {
        "day": "Day 4",
        "spot": "Pikey Base Camp",
        "altitudeM": 3640,
        "altitudeFt": 11942
      },
      {
        "day": "Day 5",
        "spot": "Pikey Peak (4065m) / Jasmane",
        "altitudeM": 4065,
        "altitudeFt": 13337
      },
      {
        "day": "Day 6",
        "spot": "Junbesi",
        "altitudeM": 2700,
        "altitudeFt": 8858
      },
      {
        "day": "Day 7",
        "spot": "Phaplu",
        "altitudeM": 2469,
        "altitudeFt": 8100
      },
      {
        "day": "Day 8",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 9",
        "spot": "Kathmandu Departure",
        "altitudeM": 1400,
        "altitudeFt": 4593
      }
    ]
  },
  "pikey-peak": {
    "name": "Pikey Peak Trek (9 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 2",
        "spot": "Dhap Bazaar",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 3",
        "spot": "Jhapre",
        "altitudeM": 2920,
        "altitudeFt": 9580
      },
      {
        "day": "Day 4",
        "spot": "Pikey Base Camp",
        "altitudeM": 3640,
        "altitudeFt": 11942
      },
      {
        "day": "Day 5",
        "spot": "Pikey Peak (4065m) / Jasmane",
        "altitudeM": 4065,
        "altitudeFt": 13337
      },
      {
        "day": "Day 6",
        "spot": "Junbesi",
        "altitudeM": 2700,
        "altitudeFt": 8858
      },
      {
        "day": "Day 7",
        "spot": "Phaplu",
        "altitudeM": 2469,
        "altitudeFt": 8100
      },
      {
        "day": "Day 8",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 9",
        "spot": "Kathmandu Departure",
        "altitudeM": 1400,
        "altitudeFt": 4593
      }
    ]
  },
  "pikey-peak-trek": {
    "name": "Pikey Peak Trek (9 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 2",
        "spot": "Dhap Bazaar",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 3",
        "spot": "Jhapre",
        "altitudeM": 2920,
        "altitudeFt": 9580
      },
      {
        "day": "Day 4",
        "spot": "Pikey Base Camp",
        "altitudeM": 3640,
        "altitudeFt": 11942
      },
      {
        "day": "Day 5",
        "spot": "Pikey Peak (4065m) / Jasmane",
        "altitudeM": 4065,
        "altitudeFt": 13337
      },
      {
        "day": "Day 6",
        "spot": "Junbesi",
        "altitudeM": 2700,
        "altitudeFt": 8858
      },
      {
        "day": "Day 7",
        "spot": "Phaplu",
        "altitudeM": 2469,
        "altitudeFt": 8100
      },
      {
        "day": "Day 8",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 9",
        "spot": "Kathmandu Departure",
        "altitudeM": 1400,
        "altitudeFt": 4593
      }
    ]
  },
  "pikey": {
    "name": "Pikey Peak Trek (9 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 2",
        "spot": "Dhap Bazaar",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 3",
        "spot": "Jhapre",
        "altitudeM": 2920,
        "altitudeFt": 9580
      },
      {
        "day": "Day 4",
        "spot": "Pikey Base Camp",
        "altitudeM": 3640,
        "altitudeFt": 11942
      },
      {
        "day": "Day 5",
        "spot": "Pikey Peak (4065m) / Jasmane",
        "altitudeM": 4065,
        "altitudeFt": 13337
      },
      {
        "day": "Day 6",
        "spot": "Junbesi",
        "altitudeM": 2700,
        "altitudeFt": 8858
      },
      {
        "day": "Day 7",
        "spot": "Phaplu",
        "altitudeM": 2469,
        "altitudeFt": 8100
      },
      {
        "day": "Day 8",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 9",
        "spot": "Kathmandu Departure",
        "altitudeM": 1400,
        "altitudeFt": 4593
      }
    ]
  },
  "mera_peak": {
    "name": "Mera Peak Climbing (18 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1350,
        "altitudeFt": 4429
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Prep",
        "altitudeM": 1350,
        "altitudeFt": 4429
      },
      {
        "day": "Day 3",
        "spot": "Chutanga (via Lukla)",
        "altitudeM": 3450,
        "altitudeFt": 11319
      },
      {
        "day": "Day 4",
        "spot": "Thuli Kharka (via Zatrwa La)",
        "altitudeM": 4300,
        "altitudeFt": 14108
      },
      {
        "day": "Day 5",
        "spot": "Kothe",
        "altitudeM": 3600,
        "altitudeFt": 11811
      },
      {
        "day": "Day 6",
        "spot": "Thangnak",
        "altitudeM": 4350,
        "altitudeFt": 14272
      },
      {
        "day": "Day 7",
        "spot": "Thangnak (Acclimatization)",
        "altitudeM": 4350,
        "altitudeFt": 14272
      },
      {
        "day": "Day 8",
        "spot": "Khare",
        "altitudeM": 5045,
        "altitudeFt": 16552
      },
      {
        "day": "Day 9",
        "spot": "Khare (Climbing Practice)",
        "altitudeM": 5045,
        "altitudeFt": 16552
      },
      {
        "day": "Day 10",
        "spot": "Mera High Camp",
        "altitudeM": 5780,
        "altitudeFt": 18963
      },
      {
        "day": "Day 11",
        "spot": "Mera Peak Summit",
        "altitudeM": 6476,
        "altitudeFt": 21247
      },
      {
        "day": "Day 12",
        "spot": "Contingency Day (Khare)",
        "altitudeM": 5045,
        "altitudeFt": 16552
      },
      {
        "day": "Day 13",
        "spot": "Kothe",
        "altitudeM": 3600,
        "altitudeFt": 11811
      },
      {
        "day": "Day 14",
        "spot": "Thuli Kharka",
        "altitudeM": 4250,
        "altitudeFt": 13944
      },
      {
        "day": "Day 15",
        "spot": "Lukla (via Zatrwa La)",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 16",
        "spot": "Kathmandu",
        "altitudeM": 1350,
        "altitudeFt": 4429
      },
      {
        "day": "Day 17",
        "spot": "Kathmandu (Buffer)",
        "altitudeM": 1350,
        "altitudeFt": 4429
      },
      {
        "day": "Day 18",
        "spot": "Departure",
        "altitudeM": 1350,
        "altitudeFt": 4429
      }
    ]
  },
  "mera-peak": {
    "name": "Mera Peak Climbing (18 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1350,
        "altitudeFt": 4429
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Prep",
        "altitudeM": 1350,
        "altitudeFt": 4429
      },
      {
        "day": "Day 3",
        "spot": "Chutanga (via Lukla)",
        "altitudeM": 3450,
        "altitudeFt": 11319
      },
      {
        "day": "Day 4",
        "spot": "Thuli Kharka (via Zatrwa La)",
        "altitudeM": 4300,
        "altitudeFt": 14108
      },
      {
        "day": "Day 5",
        "spot": "Kothe",
        "altitudeM": 3600,
        "altitudeFt": 11811
      },
      {
        "day": "Day 6",
        "spot": "Thangnak",
        "altitudeM": 4350,
        "altitudeFt": 14272
      },
      {
        "day": "Day 7",
        "spot": "Thangnak (Acclimatization)",
        "altitudeM": 4350,
        "altitudeFt": 14272
      },
      {
        "day": "Day 8",
        "spot": "Khare",
        "altitudeM": 5045,
        "altitudeFt": 16552
      },
      {
        "day": "Day 9",
        "spot": "Khare (Climbing Practice)",
        "altitudeM": 5045,
        "altitudeFt": 16552
      },
      {
        "day": "Day 10",
        "spot": "Mera High Camp",
        "altitudeM": 5780,
        "altitudeFt": 18963
      },
      {
        "day": "Day 11",
        "spot": "Mera Peak Summit",
        "altitudeM": 6476,
        "altitudeFt": 21247
      },
      {
        "day": "Day 12",
        "spot": "Contingency Day (Khare)",
        "altitudeM": 5045,
        "altitudeFt": 16552
      },
      {
        "day": "Day 13",
        "spot": "Kothe",
        "altitudeM": 3600,
        "altitudeFt": 11811
      },
      {
        "day": "Day 14",
        "spot": "Thuli Kharka",
        "altitudeM": 4250,
        "altitudeFt": 13944
      },
      {
        "day": "Day 15",
        "spot": "Lukla (via Zatrwa La)",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 16",
        "spot": "Kathmandu",
        "altitudeM": 1350,
        "altitudeFt": 4429
      },
      {
        "day": "Day 17",
        "spot": "Kathmandu (Buffer)",
        "altitudeM": 1350,
        "altitudeFt": 4429
      },
      {
        "day": "Day 18",
        "spot": "Departure",
        "altitudeM": 1350,
        "altitudeFt": 4429
      }
    ]
  },
  "mustang": {
    "name": "Upper Mustang Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Pokhara",
        "altitudeM": 822
      },
      {
        "day": "Day 2",
        "spot": "Jomsom",
        "altitudeM": 2720
      },
      {
        "day": "Day 3",
        "spot": "Kagbeni",
        "altitudeM": 2810
      },
      {
        "day": "Day 4",
        "spot": "Chele",
        "altitudeM": 3050
      },
      {
        "day": "Day 5",
        "spot": "Syangboche",
        "altitudeM": 3800
      },
      {
        "day": "Day 6",
        "spot": "Tsarang",
        "altitudeM": 3560
      },
      {
        "day": "Day 7",
        "spot": "Lo Manthang",
        "altitudeM": 3840
      },
      {
        "day": "Day 8",
        "spot": "Lo Manthang (Exploration)",
        "altitudeM": 3840
      },
      {
        "day": "Day 9",
        "spot": "Dhakmar",
        "altitudeM": 3820
      },
      {
        "day": "Day 10",
        "spot": "Syangboche",
        "altitudeM": 3800
      },
      {
        "day": "Day 11",
        "spot": "Chhusang",
        "altitudeM": 2980
      },
      {
        "day": "Day 12",
        "spot": "Jomsom",
        "altitudeM": 2720
      },
      {
        "day": "Day 13",
        "spot": "Pokhara",
        "altitudeM": 822
      }
    ]
  },
  "upper-mustang": {
    "name": "Upper Mustang Trek (17 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Prep",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 3",
        "spot": "Pokhara",
        "altitudeM": 822,
        "altitudeFt": 2697
      },
      {
        "day": "Day 4",
        "spot": "Kagbeni (via Jomsom)",
        "altitudeM": 2743,
        "altitudeFt": 8999
      },
      {
        "day": "Day 5",
        "spot": "Chele",
        "altitudeM": 3050,
        "altitudeFt": 10006
      },
      {
        "day": "Day 6",
        "spot": "Gheling",
        "altitudeM": 3570,
        "altitudeFt": 11712
      },
      {
        "day": "Day 7",
        "spot": "Charang",
        "altitudeM": 3630,
        "altitudeFt": 11909
      },
      {
        "day": "Day 8",
        "spot": "Lo Manthang",
        "altitudeM": 3840,
        "altitudeFt": 12598
      },
      {
        "day": "Day 9",
        "spot": "Namgyal & Tingkhar",
        "altitudeM": 3920,
        "altitudeFt": 12860
      },
      {
        "day": "Day 10",
        "spot": "Drakmar",
        "altitudeM": 3810,
        "altitudeFt": 12500
      },
      {
        "day": "Day 11",
        "spot": "Sangboche",
        "altitudeM": 3800,
        "altitudeFt": 12467
      },
      {
        "day": "Day 12",
        "spot": "Chhusang",
        "altitudeM": 2980,
        "altitudeFt": 9776
      },
      {
        "day": "Day 13",
        "spot": "Muktinath",
        "altitudeM": 3710,
        "altitudeFt": 12172
      },
      {
        "day": "Day 14",
        "spot": "Jomsom",
        "altitudeM": 2720,
        "altitudeFt": 8924
      },
      {
        "day": "Day 15",
        "spot": "Pokhara",
        "altitudeM": 822,
        "altitudeFt": 2697
      },
      {
        "day": "Day 16",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 17",
        "spot": "Departure",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "everest-view": {
    "name": "Everest View Trek (7 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Phakding",
        "altitudeM": 2610
      },
      {
        "day": "Day 2",
        "spot": "Namche Bazaar",
        "altitudeM": 3440
      },
      {
        "day": "Day 3",
        "spot": "Namche Acclim",
        "altitudeM": 3440
      },
      {
        "day": "Day 4",
        "spot": "Everest View Hotel",
        "altitudeM": 3880
      },
      {
        "day": "Day 5",
        "spot": "Phakding",
        "altitudeM": 2610
      },
      {
        "day": "Day 6",
        "spot": "Lukla",
        "altitudeM": 2860
      },
      {
        "day": "Day 7",
        "spot": "Kathmandu",
        "altitudeM": 1300
      }
    ]
  },
  "ebc": {
    "name": "Everest Base Camp Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1300,
        "altitudeFt": 4265
      },
      {
        "day": "Day 2",
        "spot": "Phakding",
        "altitudeM": 2651,
        "altitudeFt": 8697
      },
      {
        "day": "Day 3",
        "spot": "Namche Bazaar",
        "altitudeM": 3440,
        "altitudeFt": 11286
      },
      {
        "day": "Day 4",
        "spot": "Namche Bazaar",
        "altitudeM": 3700,
        "altitudeFt": 12139
      },
      {
        "day": "Day 5",
        "spot": "Tengboche",
        "altitudeM": 3956,
        "altitudeFt": 12979
      },
      {
        "day": "Day 6",
        "spot": "Dingboche",
        "altitudeM": 4380,
        "altitudeFt": 14370
      },
      {
        "day": "Day 7",
        "spot": "Dingboche",
        "altitudeM": 4380,
        "altitudeFt": 14370
      },
      {
        "day": "Day 8",
        "spot": "Lobuche",
        "altitudeM": 4938,
        "altitudeFt": 16201
      },
      {
        "day": "Day 9",
        "spot": "Gorakshep",
        "altitudeM": 5160,
        "altitudeFt": 16929
      },
      {
        "day": "Day 10",
        "spot": "Pheriche",
        "altitudeM": 4371,
        "altitudeFt": 14340
      },
      {
        "day": "Day 11",
        "spot": "Namche Bazaar",
        "altitudeM": 3440,
        "altitudeFt": 11286
      },
      {
        "day": "Day 12",
        "spot": "Lukla",
        "altitudeM": 2860,
        "altitudeFt": 9383
      },
      {
        "day": "Day 13",
        "spot": "Kathmandu",
        "altitudeM": 1300,
        "altitudeFt": 4265
      }
    ]
  },
  "three_passes": {
    "name": "Everest Three High Passes Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 3",
        "spot": "Phakding",
        "altitudeM": 2650,
        "altitudeFt": 8694
      },
      {
        "day": "Day 4",
        "spot": "Namche Bazaar",
        "altitudeM": 3443,
        "altitudeFt": 11296
      },
      {
        "day": "Day 5",
        "spot": "Everest View Hotel",
        "altitudeM": 3880,
        "altitudeFt": 12730
      },
      {
        "day": "Day 6",
        "spot": "Tengboche",
        "altitudeM": 3860,
        "altitudeFt": 12664
      },
      {
        "day": "Day 7",
        "spot": "Dingboche",
        "altitudeM": 4450,
        "altitudeFt": 14600
      },
      {
        "day": "Day 8",
        "spot": "Nangkartshang Hill",
        "altitudeM": 5100,
        "altitudeFt": 16732
      },
      {
        "day": "Day 9",
        "spot": "Chhukung",
        "altitudeM": 4700,
        "altitudeFt": 15420
      },
      {
        "day": "Day 10",
        "spot": "Kongma La",
        "altitudeM": 5535,
        "altitudeFt": 18159
      },
      {
        "day": "Day 11",
        "spot": "Everest Base Camp",
        "altitudeM": 5364,
        "altitudeFt": 17598
      },
      {
        "day": "Day 12",
        "spot": "Kala Patthar",
        "altitudeM": 5545,
        "altitudeFt": 18192
      },
      {
        "day": "Day 13",
        "spot": "Cho La Pass",
        "altitudeM": 5420,
        "altitudeFt": 17782
      },
      {
        "day": "Day 14",
        "spot": "Gokyo Lakes",
        "altitudeM": 4750,
        "altitudeFt": 15584
      },
      {
        "day": "Day 15",
        "spot": "Gokyo Ri",
        "altitudeM": 5357,
        "altitudeFt": 17575
      },
      {
        "day": "Day 16",
        "spot": "Renjo La Pass",
        "altitudeM": 5360,
        "altitudeFt": 17585
      },
      {
        "day": "Day 17",
        "spot": "Namche Bazaar",
        "altitudeM": 3443,
        "altitudeFt": 11296
      },
      {
        "day": "Day 18",
        "spot": "Lukla",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 19",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 20",
        "spot": "Kathmandu (Buffer)",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 21",
        "spot": "Final Departure",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "three-passes": {
    "name": "Everest Three High Passes Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 3",
        "spot": "Phakding",
        "altitudeM": 2650,
        "altitudeFt": 8694
      },
      {
        "day": "Day 4",
        "spot": "Namche Bazaar",
        "altitudeM": 3443,
        "altitudeFt": 11296
      },
      {
        "day": "Day 5",
        "spot": "Everest View Hotel",
        "altitudeM": 3880,
        "altitudeFt": 12730
      },
      {
        "day": "Day 6",
        "spot": "Tengboche",
        "altitudeM": 3860,
        "altitudeFt": 12664
      },
      {
        "day": "Day 7",
        "spot": "Dingboche",
        "altitudeM": 4450,
        "altitudeFt": 14600
      },
      {
        "day": "Day 8",
        "spot": "Nangkartshang Hill",
        "altitudeM": 5100,
        "altitudeFt": 16732
      },
      {
        "day": "Day 9",
        "spot": "Chhukung",
        "altitudeM": 4700,
        "altitudeFt": 15420
      },
      {
        "day": "Day 10",
        "spot": "Kongma La",
        "altitudeM": 5535,
        "altitudeFt": 18159
      },
      {
        "day": "Day 11",
        "spot": "Everest Base Camp",
        "altitudeM": 5364,
        "altitudeFt": 17598
      },
      {
        "day": "Day 12",
        "spot": "Kala Patthar",
        "altitudeM": 5545,
        "altitudeFt": 18192
      },
      {
        "day": "Day 13",
        "spot": "Cho La Pass",
        "altitudeM": 5420,
        "altitudeFt": 17782
      },
      {
        "day": "Day 14",
        "spot": "Gokyo Lakes",
        "altitudeM": 4750,
        "altitudeFt": 15584
      },
      {
        "day": "Day 15",
        "spot": "Gokyo Ri",
        "altitudeM": 5357,
        "altitudeFt": 17575
      },
      {
        "day": "Day 16",
        "spot": "Renjo La Pass",
        "altitudeM": 5360,
        "altitudeFt": 17585
      },
      {
        "day": "Day 17",
        "spot": "Namche Bazaar",
        "altitudeM": 3443,
        "altitudeFt": 11296
      },
      {
        "day": "Day 18",
        "spot": "Lukla",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 19",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 20",
        "spot": "Kathmandu (Buffer)",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 21",
        "spot": "Final Departure",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "ebc_cho_la": {
    "name": "Everest Base Camp with Cho La Pass Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 3",
        "spot": "Phakding",
        "altitudeM": 2650,
        "altitudeFt": 8694
      },
      {
        "day": "Day 4",
        "spot": "Namche Bazaar",
        "altitudeM": 3443,
        "altitudeFt": 11296
      },
      {
        "day": "Day 5",
        "spot": "Everest View Hotel",
        "altitudeM": 3880,
        "altitudeFt": 12730
      },
      {
        "day": "Day 6",
        "spot": "Tengboche",
        "altitudeM": 3860,
        "altitudeFt": 12664
      },
      {
        "day": "Day 7",
        "spot": "Dingboche",
        "altitudeM": 4450,
        "altitudeFt": 14600
      },
      {
        "day": "Day 8",
        "spot": "Nangkartshang Hill",
        "altitudeM": 5100,
        "altitudeFt": 16732
      },
      {
        "day": "Day 9",
        "spot": "Lobuche",
        "altitudeM": 4910,
        "altitudeFt": 16109
      },
      {
        "day": "Day 10",
        "spot": "Everest Base Camp",
        "altitudeM": 5364,
        "altitudeFt": 17598
      },
      {
        "day": "Day 11",
        "spot": "Kala Patthar / Dzongla",
        "altitudeM": 5545,
        "altitudeFt": 18192
      },
      {
        "day": "Day 12",
        "spot": "Cho La Pass / Thangna",
        "altitudeM": 5420,
        "altitudeFt": 17782
      },
      {
        "day": "Day 13",
        "spot": "Gokyo",
        "altitudeM": 4750,
        "altitudeFt": 15584
      },
      {
        "day": "Day 14",
        "spot": "Gokyo Ri",
        "altitudeM": 5357,
        "altitudeFt": 17575
      },
      {
        "day": "Day 15",
        "spot": "Dole",
        "altitudeM": 4038,
        "altitudeFt": 13248
      },
      {
        "day": "Day 16",
        "spot": "Namche Bazaar",
        "altitudeM": 3443,
        "altitudeFt": 11296
      },
      {
        "day": "Day 17",
        "spot": "Lukla",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 18",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 19",
        "spot": "Kathmandu (Departure)",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "ebc_luxury": {
    "name": "Everest Base Camp Luxury Trek (16 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu (Prep / Rest)",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 3",
        "spot": "Phakding (via Lukla)",
        "altitudeM": 2610,
        "altitudeFt": 8563
      },
      {
        "day": "Day 4",
        "spot": "Namche Bazaar",
        "altitudeM": 3440,
        "altitudeFt": 11286
      },
      {
        "day": "Day 5",
        "spot": "Namche (Everest View Hike)",
        "altitudeM": 3880,
        "altitudeFt": 12730
      },
      {
        "day": "Day 6",
        "spot": "Deboche",
        "altitudeM": 3820,
        "altitudeFt": 12533
      },
      {
        "day": "Day 7",
        "spot": "Dingboche",
        "altitudeM": 4410,
        "altitudeFt": 14468
      },
      {
        "day": "Day 8",
        "spot": "Dingboche (Nagkartshang Hike)",
        "altitudeM": 5083,
        "altitudeFt": 16676
      },
      {
        "day": "Day 9",
        "spot": "Lobuche",
        "altitudeM": 4910,
        "altitudeFt": 16109
      },
      {
        "day": "Day 10",
        "spot": "Everest Base Camp / Gorak Shep",
        "altitudeM": 5364,
        "altitudeFt": 17598
      },
      {
        "day": "Day 11",
        "spot": "Kala Patthar / Pheriche",
        "altitudeM": 5545,
        "altitudeFt": 18192
      },
      {
        "day": "Day 12",
        "spot": "Namche Bazaar",
        "altitudeM": 3440,
        "altitudeFt": 11286
      },
      {
        "day": "Day 13",
        "spot": "Lukla",
        "altitudeM": 2860,
        "altitudeFt": 9383
      },
      {
        "day": "Day 14",
        "spot": "Kathmandu (via Ramechhap)",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 15",
        "spot": "Kathmandu (Leisure Day)",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 16",
        "spot": "Kathmandu (Farewell)",
        "altitudeM": 1400,
        "altitudeFt": 4593
      }
    ]
  },
  "gokyo": {
    "name": "Gokyo Lake Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu (Briefing)",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 3",
        "spot": "Phakding (via Lukla)",
        "altitudeM": 2610,
        "altitudeFt": 8563
      },
      {
        "day": "Day 4",
        "spot": "Namche Bazaar",
        "altitudeM": 3440,
        "altitudeFt": 11286
      },
      {
        "day": "Day 5",
        "spot": "Namche (Acclimatization)",
        "altitudeM": 3900,
        "altitudeFt": 12795
      },
      {
        "day": "Day 6",
        "spot": "Dole (via Mong La)",
        "altitudeM": 4000,
        "altitudeFt": 13123
      },
      {
        "day": "Day 7",
        "spot": "Machhermo",
        "altitudeM": 4470,
        "altitudeFt": 14665
      },
      {
        "day": "Day 8",
        "spot": "Machhermo (Acclimatization)",
        "altitudeM": 4470,
        "altitudeFt": 14665
      },
      {
        "day": "Day 9",
        "spot": "Gokyo (Dudh Pokhari)",
        "altitudeM": 4790,
        "altitudeFt": 15715
      },
      {
        "day": "Day 10",
        "spot": "Gokyo Ri & Lakes",
        "altitudeM": 5357,
        "altitudeFt": 17575
      },
      {
        "day": "Day 11",
        "spot": "Dole",
        "altitudeM": 4000,
        "altitudeFt": 13123
      },
      {
        "day": "Day 12",
        "spot": "Namche Bazaar",
        "altitudeM": 3440,
        "altitudeFt": 11286
      },
      {
        "day": "Day 13",
        "spot": "Lukla",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 14",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 15",
        "spot": "Kathmandu (Departure)",
        "altitudeM": 1400,
        "altitudeFt": 4593
      }
    ]
  },
  "abc": {
    "name": "Annapurna Base Camp Trek (12 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 2",
        "spot": "Pokhara",
        "altitudeM": 910,
        "altitudeFt": 2985
      },
      {
        "day": "Day 3",
        "spot": "Ulleri",
        "altitudeM": 1960,
        "altitudeFt": 6430
      },
      {
        "day": "Day 4",
        "spot": "Ghorepani",
        "altitudeM": 2850,
        "altitudeFt": 9350
      },
      {
        "day": "Day 5",
        "spot": "Tadapani",
        "altitudeM": 2500,
        "altitudeFt": 8202
      },
      {
        "day": "Day 6",
        "spot": "Sinuwa",
        "altitudeM": 2360,
        "altitudeFt": 7743
      },
      {
        "day": "Day 7",
        "spot": "Deurali",
        "altitudeM": 3230,
        "altitudeFt": 10597
      },
      {
        "day": "Day 8",
        "spot": "Annapurna BC",
        "altitudeM": 4130,
        "altitudeFt": 13550
      },
      {
        "day": "Day 9",
        "spot": "Bamboo",
        "altitudeM": 2310,
        "altitudeFt": 7579
      },
      {
        "day": "Day 10",
        "spot": "Pokhara",
        "altitudeM": 910,
        "altitudeFt": 2985
      },
      {
        "day": "Day 11",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 12",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      }
    ]
  },
  "abc_luxury": {
    "name": "Annapurna Base Camp Luxury Trek (13 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu (Sightseeing)",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 3",
        "spot": "Pokhara",
        "altitudeM": 820,
        "altitudeFt": 2690
      },
      {
        "day": "Day 4",
        "spot": "Ghorepani",
        "altitudeM": 2874,
        "altitudeFt": 9429
      },
      {
        "day": "Day 5",
        "spot": "Poon Hill / Chuile",
        "altitudeM": 3210,
        "altitudeFt": 10531
      },
      {
        "day": "Day 6",
        "spot": "Sinuwa",
        "altitudeM": 2360,
        "altitudeFt": 7743
      },
      {
        "day": "Day 7",
        "spot": "Deurali",
        "altitudeM": 3200,
        "altitudeFt": 10498
      },
      {
        "day": "Day 8",
        "spot": "Annapurna BC",
        "altitudeM": 4130,
        "altitudeFt": 13549
      },
      {
        "day": "Day 9",
        "spot": "Bamboo",
        "altitudeM": 2310,
        "altitudeFt": 7578
      },
      {
        "day": "Day 10",
        "spot": "Jhinu Danda",
        "altitudeM": 1780,
        "altitudeFt": 5840
      },
      {
        "day": "Day 11",
        "spot": "Pokhara",
        "altitudeM": 820,
        "altitudeFt": 2690
      },
      {
        "day": "Day 12",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 13",
        "spot": "Kathmandu (Departure)",
        "altitudeM": 1400,
        "altitudeFt": 4593
      }
    ]
  },
  "annapurna_circuit_tilicho": {
    "name": "Annapurna Circuit Trek with Tilicho Lake (15 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Dharapani (via Besisahar)",
        "altitudeM": 1960,
        "altitudeFt": 6430
      },
      {
        "day": "Day 3",
        "spot": "Chame",
        "altitudeM": 2630,
        "altitudeFt": 8628
      },
      {
        "day": "Day 4",
        "spot": "Upper Pisang",
        "altitudeM": 3300,
        "altitudeFt": 10826
      },
      {
        "day": "Day 5",
        "spot": "Manang",
        "altitudeM": 3500,
        "altitudeFt": 11482
      },
      {
        "day": "Day 6",
        "spot": "Manang (Acclimatization)",
        "altitudeM": 3500,
        "altitudeFt": 11482
      },
      {
        "day": "Day 7",
        "spot": "Tilicho Base Camp (via Khangsar)",
        "altitudeM": 4150,
        "altitudeFt": 13615
      },
      {
        "day": "Day 8",
        "spot": "Tilicho Lake (4,919m) to Siri Kharka",
        "altitudeM": 4919,
        "altitudeFt": 16138
      },
      {
        "day": "Day 9",
        "spot": "Yak Kharka",
        "altitudeM": 4050,
        "altitudeFt": 13287
      },
      {
        "day": "Day 10",
        "spot": "Thorong Phedi",
        "altitudeM": 4450,
        "altitudeFt": 14599
      },
      {
        "day": "Day 11",
        "spot": "Thorong La (5,416m) to Muktinath",
        "altitudeM": 5416,
        "altitudeFt": 17769
      },
      {
        "day": "Day 12",
        "spot": "Jomsom",
        "altitudeM": 2720,
        "altitudeFt": 8923
      },
      {
        "day": "Day 13",
        "spot": "Pokhara (Flight from Jomsom)",
        "altitudeM": 822,
        "altitudeFt": 2696
      },
      {
        "day": "Day 14",
        "spot": "Kathmandu (Flight from Pokhara)",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 15",
        "spot": "Kathmandu (Departure)",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "tilicho_circuit": {
    "name": "Annapurna Circuit Trek with Tilicho Lake (16 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Jagat (via Besisahar)",
        "altitudeM": 1300,
        "altitudeFt": 4265
      },
      {
        "day": "Day 3",
        "spot": "Dharapani",
        "altitudeM": 1960,
        "altitudeFt": 6430
      },
      {
        "day": "Day 4",
        "spot": "Chame",
        "altitudeM": 2630,
        "altitudeFt": 8628
      },
      {
        "day": "Day 5",
        "spot": "Upper Pisang",
        "altitudeM": 3300,
        "altitudeFt": 10826
      },
      {
        "day": "Day 6",
        "spot": "Manang",
        "altitudeM": 3500,
        "altitudeFt": 11482
      },
      {
        "day": "Day 7",
        "spot": "Manang (Acclimatization)",
        "altitudeM": 3500,
        "altitudeFt": 11482
      },
      {
        "day": "Day 8",
        "spot": "Tilicho Base Camp (via Khangsar)",
        "altitudeM": 4150,
        "altitudeFt": 13615
      },
      {
        "day": "Day 9",
        "spot": "Tilicho Lake (4,919m) to Siri Kharka",
        "altitudeM": 4919,
        "altitudeFt": 16138
      },
      {
        "day": "Day 10",
        "spot": "Yak Kharka",
        "altitudeM": 4050,
        "altitudeFt": 13287
      },
      {
        "day": "Day 11",
        "spot": "Thorong Phedi",
        "altitudeM": 4450,
        "altitudeFt": 14599
      },
      {
        "day": "Day 12",
        "spot": "Thorong La (5,416m) to Muktinath",
        "altitudeM": 5416,
        "altitudeFt": 17769
      },
      {
        "day": "Day 13",
        "spot": "Jomsom",
        "altitudeM": 2720,
        "altitudeFt": 8923
      },
      {
        "day": "Day 14",
        "spot": "Pokhara (Flight from Jomsom)",
        "altitudeM": 822,
        "altitudeFt": 2696
      },
      {
        "day": "Day 15",
        "spot": "Kathmandu (Flight from Pokhara)",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 16",
        "spot": "Kathmandu (Departure)",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "tilicho": {
    "name": "Annapurna Circuit Trek with Tilicho Lake (16 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 2",
        "spot": "Jagat (via Besisahar)",
        "altitudeM": 1300,
        "altitudeFt": 4265
      },
      {
        "day": "Day 3",
        "spot": "Dharapani",
        "altitudeM": 1960,
        "altitudeFt": 6430
      },
      {
        "day": "Day 4",
        "spot": "Chame",
        "altitudeM": 2630,
        "altitudeFt": 8628
      },
      {
        "day": "Day 5",
        "spot": "Upper Pisang",
        "altitudeM": 3300,
        "altitudeFt": 10826
      },
      {
        "day": "Day 6",
        "spot": "Manang",
        "altitudeM": 3500,
        "altitudeFt": 11482
      },
      {
        "day": "Day 7",
        "spot": "Manang (Acclimatization)",
        "altitudeM": 3500,
        "altitudeFt": 11482
      },
      {
        "day": "Day 8",
        "spot": "Tilicho Base Camp (via Khangsar)",
        "altitudeM": 4150,
        "altitudeFt": 13615
      },
      {
        "day": "Day 9",
        "spot": "Tilicho Lake (4,919m) to Siri Kharka",
        "altitudeM": 4919,
        "altitudeFt": 16138
      },
      {
        "day": "Day 10",
        "spot": "Yak Kharka",
        "altitudeM": 4050,
        "altitudeFt": 13287
      },
      {
        "day": "Day 11",
        "spot": "Thorong Phedi",
        "altitudeM": 4450,
        "altitudeFt": 14599
      },
      {
        "day": "Day 12",
        "spot": "Thorong La (5,416m) to Muktinath",
        "altitudeM": 5416,
        "altitudeFt": 17769
      },
      {
        "day": "Day 13",
        "spot": "Jomsom",
        "altitudeM": 2720,
        "altitudeFt": 8923
      },
      {
        "day": "Day 14",
        "spot": "Pokhara (Flight from Jomsom)",
        "altitudeM": 822,
        "altitudeFt": 2696
      },
      {
        "day": "Day 15",
        "spot": "Kathmandu (Flight from Pokhara)",
        "altitudeM": 1355,
        "altitudeFt": 4445
      },
      {
        "day": "Day 16",
        "spot": "Kathmandu (Departure)",
        "altitudeM": 1355,
        "altitudeFt": 4445
      }
    ]
  },
  "annapurna_circuit": {
    "name": "Annapurna Circuit Trek (14 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1300
      },
      {
        "day": "Day 2",
        "spot": "Chame",
        "altitudeM": 2710
      },
      {
        "day": "Day 3",
        "spot": "Lower Pisang",
        "altitudeM": 3185
      },
      {
        "day": "Day 4",
        "spot": "Manang (High Route)",
        "altitudeM": 3500
      },
      {
        "day": "Day 5",
        "spot": "Manang (Acclimatization)",
        "altitudeM": 3500
      },
      {
        "day": "Day 6",
        "spot": "Yak Kharka",
        "altitudeM": 4018
      },
      {
        "day": "Day 7",
        "spot": "Thorong Phedi",
        "altitudeM": 4450
      },
      {
        "day": "Day 8",
        "spot": "Thorong La (5,416m) to Muktinath",
        "altitudeM": 5416
      },
      {
        "day": "Day 9",
        "spot": "Jomsom (via Kagbeni)",
        "altitudeM": 2720
      },
      {
        "day": "Day 10",
        "spot": "Tatopani Hot Springs",
        "altitudeM": 1190
      },
      {
        "day": "Day 11",
        "spot": "Ghorepani",
        "altitudeM": 2860
      },
      {
        "day": "Day 12",
        "spot": "Poon Hill (3,210m) / Pokhara",
        "altitudeM": 900
      },
      {
        "day": "Day 13",
        "spot": "Kathmandu",
        "altitudeM": 1300
      },
      {
        "day": "Day 14",
        "spot": "Kathmandu (Departure)",
        "altitudeM": 1300
      }
    ]
  },
  "manaslu": {
    "name": "Manaslu Circuit Trek (15 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu",
        "altitudeM": 1355
      },
      {
        "day": "Day 3",
        "spot": "Machha Khola",
        "altitudeM": 900
      },
      {
        "day": "Day 4",
        "spot": "Jagat",
        "altitudeM": 1340
      },
      {
        "day": "Day 5",
        "spot": "Deng",
        "altitudeM": 1860
      },
      {
        "day": "Day 6",
        "spot": "Namrung",
        "altitudeM": 2660
      },
      {
        "day": "Day 7",
        "spot": "Sama Gaon",
        "altitudeM": 3530
      },
      {
        "day": "Day 8",
        "spot": "Sama Gaon (Acclim)",
        "altitudeM": 3530
      },
      {
        "day": "Day 9",
        "spot": "Samdo",
        "altitudeM": 3860
      },
      {
        "day": "Day 10",
        "spot": "Dharamsala",
        "altitudeM": 4460
      },
      {
        "day": "Day 11",
        "spot": "Larkya La / Bhimtang",
        "altitudeM": 5106
      },
      {
        "day": "Day 12",
        "spot": "Goa",
        "altitudeM": 2560
      },
      {
        "day": "Day 13",
        "spot": "Dharapani / Besisahar",
        "altitudeM": 1860
      },
      {
        "day": "Day 14",
        "spot": "Kathmandu",
        "altitudeM": 1355
      },
      {
        "day": "Day 15",
        "spot": "Departure",
        "altitudeM": 1355
      }
    ]
  },
  "langtang-gosaikunda": {
    "name": "Langtang Gosaikunda Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400,
        "altitudeFt": 4593
      },
      {
        "day": "Day 2",
        "spot": "Syabrubesi",
        "altitudeM": 1450,
        "altitudeFt": 4757
      },
      {
        "day": "Day 3",
        "spot": "Lama Hotel",
        "altitudeM": 2480,
        "altitudeFt": 8136
      },
      {
        "day": "Day 4",
        "spot": "Langtang Village",
        "altitudeM": 3430,
        "altitudeFt": 11253
      },
      {
        "day": "Day 5",
        "spot": "Kyanjin Gompa",
        "altitudeM": 3800,
        "altitudeFt": 12467
      },
      {
        "day": "Day 6",
        "spot": "Tserko Ri / Kyanjin Ri",
        "altitudeM": 4984,
        "altitudeFt": 16352
      },
      {
        "day": "Day 7",
        "spot": "Lama Hotel",
        "altitudeM": 2480,
        "altitudeFt": 8136
      },
      {
        "day": "Day 8",
        "spot": "Thulo Syabru",
        "altitudeM": 2210,
        "altitudeFt": 7251
      },
      {
        "day": "Day 9",
        "spot": "Sing Gompa",
        "altitudeM": 3330,
        "altitudeFt": 10925
      },
      {
        "day": "Day 10",
        "spot": "Gosaikunda",
        "altitudeM": 4380,
        "altitudeFt": 14370
      },
      {
        "day": "Day 11",
        "spot": "Laurebina La Pass",
        "altitudeM": 4610,
        "altitudeFt": 15125
      },
      {
        "day": "Day 12",
        "spot": "Kutumsang",
        "altitudeM": 2470,
        "altitudeFt": 8104
      },
      {
        "day": "Day 13",
        "spot": "Chisapani",
        "altitudeM": 2165,
        "altitudeFt": 7103
      },
      {
        "day": "Day 14",
        "spot": "Sundarijal / KTM",
        "altitudeM": 1400,
        "altitudeFt": 4593
      }
    ]
  },
  "langtang_gosaikunda": {
    "name": "Langtang Gosaikunda Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Syabrubesi",
        "altitudeM": 1450
      },
      {
        "day": "Day 3",
        "spot": "Lama Hotel",
        "altitudeM": 2480
      },
      {
        "day": "Day 4",
        "spot": "Langtang Village",
        "altitudeM": 3430
      },
      {
        "day": "Day 5",
        "spot": "Kyanjin Gompa",
        "altitudeM": 3800
      },
      {
        "day": "Day 6",
        "spot": "Tserko Ri / Kyanjin Ri",
        "altitudeM": 4984
      },
      {
        "day": "Day 7",
        "spot": "Lama Hotel",
        "altitudeM": 2480
      },
      {
        "day": "Day 8",
        "spot": "Thulo Syabru",
        "altitudeM": 2210
      },
      {
        "day": "Day 9",
        "spot": "Sing Gompa",
        "altitudeM": 3330
      },
      {
        "day": "Day 10",
        "spot": "Gosaikunda",
        "altitudeM": 4380
      },
      {
        "day": "Day 11",
        "spot": "Laurebina La Pass",
        "altitudeM": 4610
      },
      {
        "day": "Day 12",
        "spot": "Kutumsang",
        "altitudeM": 2470
      },
      {
        "day": "Day 13",
        "spot": "Chisapani",
        "altitudeM": 2165
      },
      {
        "day": "Day 14",
        "spot": "Sundarijal / KTM",
        "altitudeM": 1400
      }
    ]
  },
  "langtang": {
    "name": "Langtang Valley Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Valley",
        "altitudeM": 1400
      },
      {
        "day": "Day 3",
        "spot": "Syabrubesi",
        "altitudeM": 1450
      },
      {
        "day": "Day 4",
        "spot": "Lama Hotel",
        "altitudeM": 2480
      },
      {
        "day": "Day 5",
        "spot": "Langtang Village",
        "altitudeM": 3430
      },
      {
        "day": "Day 6",
        "spot": "Kyanjin Gompa",
        "altitudeM": 3830
      },
      {
        "day": "Day 7",
        "spot": "Tserko Ri",
        "altitudeM": 4984
      },
      {
        "day": "Day 8",
        "spot": "Lama Hotel",
        "altitudeM": 2480
      },
      {
        "day": "Day 9",
        "spot": "Syabrubesi",
        "altitudeM": 1450
      },
      {
        "day": "Day 10",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 11",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "poonhill": {
    "name": "Ghorepani Poon Hill Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Pokhara",
        "altitudeM": 822
      },
      {
        "day": "Day 2",
        "spot": "Tikhedhunga",
        "altitudeM": 1540
      },
      {
        "day": "Day 3",
        "spot": "Ghorepani",
        "altitudeM": 2874
      },
      {
        "day": "Day 4",
        "spot": "Poon Hill Sunrise",
        "altitudeM": 3210
      },
      {
        "day": "Day 5",
        "spot": "Tadapani",
        "altitudeM": 2630
      },
      {
        "day": "Day 6",
        "spot": "Ghandruk",
        "altitudeM": 1940
      },
      {
        "day": "Day 7",
        "spot": "Pokhara",
        "altitudeM": 822
      }
    ]
  },
  "gokyo_chola": {
    "name": "Gokyo Lakes & Cho La Pass Trek",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Lukla",
        "altitudeM": 2860
      },
      {
        "day": "Day 3",
        "spot": "Namche Bazaar",
        "altitudeM": 3440
      },
      {
        "day": "Day 4",
        "spot": "Dole",
        "altitudeM": 4110
      },
      {
        "day": "Day 5",
        "spot": "Machhermo",
        "altitudeM": 4470
      },
      {
        "day": "Day 6",
        "spot": "Gokyo Lakes",
        "altitudeM": 4790
      },
      {
        "day": "Day 7",
        "spot": "Gokyo Ri Peak",
        "altitudeM": 5357
      },
      {
        "day": "Day 8",
        "spot": "Thagnak",
        "altitudeM": 4700
      },
      {
        "day": "Day 9",
        "spot": "Cho La Pass",
        "altitudeM": 5420
      },
      {
        "day": "Day 10",
        "spot": "Dzongla",
        "altitudeM": 4830
      },
      {
        "day": "Day 11",
        "spot": "Lobuche",
        "altitudeM": 4940
      },
      {
        "day": "Day 12",
        "spot": "Pheriche",
        "altitudeM": 4370
      },
      {
        "day": "Day 13",
        "spot": "Namche Bazaar",
        "altitudeM": 3440
      },
      {
        "day": "Day 14",
        "spot": "Lukla",
        "altitudeM": 2860
      },
      {
        "day": "Day 15",
        "spot": "Kathmandu",
        "altitudeM": 1400
      }
    ]
  },
  "ebc_gokyo": {
    "name": "Everest Base Camp via Gokyo Lakes (18 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Phakding",
        "altitudeM": 2610
      },
      {
        "day": "Day 3",
        "spot": "Namche Bazaar",
        "altitudeM": 3440
      },
      {
        "day": "Day 4",
        "spot": "Namche Acclim",
        "altitudeM": 3440
      },
      {
        "day": "Day 5",
        "spot": "Dole",
        "altitudeM": 4110
      },
      {
        "day": "Day 6",
        "spot": "Machhermo",
        "altitudeM": 4470
      },
      {
        "day": "Day 7",
        "spot": "Gokyo Lakes",
        "altitudeM": 4790
      },
      {
        "day": "Day 8",
        "spot": "Gokyo Ri (5,357m)",
        "altitudeM": 5357
      },
      {
        "day": "Day 9",
        "spot": "Thagnak",
        "altitudeM": 4700
      },
      {
        "day": "Day 10",
        "spot": "Cho La Pass (5,420m)",
        "altitudeM": 5420
      },
      {
        "day": "Day 11",
        "spot": "Lobuche",
        "altitudeM": 4940
      },
      {
        "day": "Day 12",
        "spot": "Everest BC (5,364m)",
        "altitudeM": 5364
      },
      {
        "day": "Day 13",
        "spot": "Kala Patthar (5,545m)",
        "altitudeM": 5545
      },
      {
        "day": "Day 14",
        "spot": "Pangboche",
        "altitudeM": 3985
      },
      {
        "day": "Day 15",
        "spot": "Namche Bazaar",
        "altitudeM": 3440
      },
      {
        "day": "Day 16",
        "spot": "Lukla",
        "altitudeM": 2860
      },
      {
        "day": "Day 17",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 18",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "annapurna_sanctuary": {
    "name": "Annapurna Sanctuary Trek (11 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Pokhara",
        "altitudeM": 820
      },
      {
        "day": "Day 3",
        "spot": "Ghandruk",
        "altitudeM": 1940
      },
      {
        "day": "Day 4",
        "spot": "Chhomrong",
        "altitudeM": 2170
      },
      {
        "day": "Day 5",
        "spot": "Bamboo",
        "altitudeM": 2310
      },
      {
        "day": "Day 6",
        "spot": "Deurali",
        "altitudeM": 3230
      },
      {
        "day": "Day 7",
        "spot": "Annapurna BC",
        "altitudeM": 4130
      },
      {
        "day": "Day 8",
        "spot": "Bamboo",
        "altitudeM": 2310
      },
      {
        "day": "Day 9",
        "spot": "Jhinu Danda",
        "altitudeM": 1780
      },
      {
        "day": "Day 10",
        "spot": "Pokhara",
        "altitudeM": 820
      },
      {
        "day": "Day 11",
        "spot": "Kathmandu",
        "altitudeM": 1400
      }
    ]
  },
  "poon_hill_abc": {
    "name": "Poon Hill & Annapurna Base Camp Trek (14 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Pokhara",
        "altitudeM": 820
      },
      {
        "day": "Day 3",
        "spot": "Ulleri",
        "altitudeM": 1960
      },
      {
        "day": "Day 4",
        "spot": "Ghorepani",
        "altitudeM": 2850
      },
      {
        "day": "Day 5",
        "spot": "Poon Hill / Tadapani",
        "altitudeM": 3210
      },
      {
        "day": "Day 6",
        "spot": "Chhomrong",
        "altitudeM": 2170
      },
      {
        "day": "Day 7",
        "spot": "Dovan",
        "altitudeM": 2600
      },
      {
        "day": "Day 8",
        "spot": "Deurali",
        "altitudeM": 3230
      },
      {
        "day": "Day 9",
        "spot": "Annapurna BC",
        "altitudeM": 4130
      },
      {
        "day": "Day 10",
        "spot": "Bamboo",
        "altitudeM": 2310
      },
      {
        "day": "Day 11",
        "spot": "Jhinu Danda",
        "altitudeM": 1780
      },
      {
        "day": "Day 12",
        "spot": "Pokhara",
        "altitudeM": 820
      },
      {
        "day": "Day 13",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 14",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "mardi_himal": {
    "name": "Mardi Himal Ridge Trek (8 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355
      },
      {
        "day": "Day 2",
        "spot": "Pitam Deurali",
        "altitudeM": 2100
      },
      {
        "day": "Day 3",
        "spot": "Rest Camp",
        "altitudeM": 2650
      },
      {
        "day": "Day 4",
        "spot": "High Camp",
        "altitudeM": 3550
      },
      {
        "day": "Day 5",
        "spot": "Base Camp / Badal Danda",
        "altitudeM": 4500
      },
      {
        "day": "Day 6",
        "spot": "Sidhing / Pokhara",
        "altitudeM": 822
      },
      {
        "day": "Day 7",
        "spot": "Kathmandu",
        "altitudeM": 1355
      },
      {
        "day": "Day 8",
        "spot": "Departure",
        "altitudeM": 1355
      }
    ]
  },
  "khopra": {
    "name": "Khopra Ridge Trek (15 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Pokhara",
        "altitudeM": 822
      },
      {
        "day": "Day 3",
        "spot": "Ghandruk",
        "altitudeM": 1940
      },
      {
        "day": "Day 4",
        "spot": "Tadapani",
        "altitudeM": 2630
      },
      {
        "day": "Day 5",
        "spot": "Bayeli Kharka",
        "altitudeM": 3420
      },
      {
        "day": "Day 6",
        "spot": "Upper Chistibung",
        "altitudeM": 2975
      },
      {
        "day": "Day 7",
        "spot": "Khopra Ridge",
        "altitudeM": 3660
      },
      {
        "day": "Day 8",
        "spot": "Khayer Lake (4,660m)",
        "altitudeM": 4660
      },
      {
        "day": "Day 9",
        "spot": "Swanta Village",
        "altitudeM": 2260
      },
      {
        "day": "Day 10",
        "spot": "Ghorepani",
        "altitudeM": 2880
      },
      {
        "day": "Day 11",
        "spot": "Poon Hill / Mohare",
        "altitudeM": 3300
      },
      {
        "day": "Day 12",
        "spot": "Tikhedhunga",
        "altitudeM": 1540
      },
      {
        "day": "Day 13",
        "spot": "Pokhara",
        "altitudeM": 822
      },
      {
        "day": "Day 14",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 15",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "mohare_danda": {
    "name": "Mohare Danda Eco-Ridge Trek (6 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Pokhara / Galeshwor",
        "altitudeM": 1170
      },
      {
        "day": "Day 2",
        "spot": "Bans Kharka",
        "altitudeM": 1526
      },
      {
        "day": "Day 3",
        "spot": "Nangi Village",
        "altitudeM": 2300
      },
      {
        "day": "Day 4",
        "spot": "Mohare Danda",
        "altitudeM": 3300
      },
      {
        "day": "Day 5",
        "spot": "Deurali / Ulleri",
        "altitudeM": 2070
      },
      {
        "day": "Day 6",
        "spot": "Pokhara",
        "altitudeM": 822
      }
    ]
  },
  "panchase": {
    "name": "Panchase Cultural Hill Trek (5 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Pokhara / Bumdi",
        "altitudeM": 1520
      },
      {
        "day": "Day 2",
        "spot": "Panchase Bhanjyang",
        "altitudeM": 2065
      },
      {
        "day": "Day 3",
        "spot": "Panchase Peak (2,500m)",
        "altitudeM": 2500
      },
      {
        "day": "Day 4",
        "spot": "Bhadaure",
        "altitudeM": 1670
      },
      {
        "day": "Day 5",
        "spot": "Pokhara",
        "altitudeM": 822
      }
    ]
  },
  "lower_mustang": {
    "name": "Lower Mustang Trek (14 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Sightseeing",
        "altitudeM": 1400
      },
      {
        "day": "Day 3",
        "spot": "Pokhara",
        "altitudeM": 822
      },
      {
        "day": "Day 4",
        "spot": "Tikhedhunga",
        "altitudeM": 1540
      },
      {
        "day": "Day 5",
        "spot": "Ghorepani",
        "altitudeM": 2874
      },
      {
        "day": "Day 6",
        "spot": "Poon Hill / Tatopani",
        "altitudeM": 3210
      },
      {
        "day": "Day 7",
        "spot": "Ghasa",
        "altitudeM": 2010
      },
      {
        "day": "Day 8",
        "spot": "Tukuche",
        "altitudeM": 2590
      },
      {
        "day": "Day 9",
        "spot": "Kagbeni",
        "altitudeM": 2810
      },
      {
        "day": "Day 10",
        "spot": "Muktinath",
        "altitudeM": 3800
      },
      {
        "day": "Day 11",
        "spot": "Jomsom",
        "altitudeM": 2720
      },
      {
        "day": "Day 12",
        "spot": "Pokhara",
        "altitudeM": 822
      },
      {
        "day": "Day 13",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 14",
        "spot": "Farewell",
        "altitudeM": 1400
      }
    ]
  },
  "nar_phu": {
    "name": "Nar Phu Valley Trek (16 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Jagat",
        "altitudeM": 1300
      },
      {
        "day": "Day 3",
        "spot": "Dharapani",
        "altitudeM": 1960
      },
      {
        "day": "Day 4",
        "spot": "Koto",
        "altitudeM": 2600
      },
      {
        "day": "Day 5",
        "spot": "Meta",
        "altitudeM": 3560
      },
      {
        "day": "Day 6",
        "spot": "Phu Village",
        "altitudeM": 4080
      },
      {
        "day": "Day 7",
        "spot": "Phu Acclim",
        "altitudeM": 4080
      },
      {
        "day": "Day 8",
        "spot": "Nar Phedi",
        "altitudeM": 3490
      },
      {
        "day": "Day 9",
        "spot": "Nar Village",
        "altitudeM": 4110
      },
      {
        "day": "Day 10",
        "spot": "Kang La Pass (5,320m)",
        "altitudeM": 5320
      },
      {
        "day": "Day 11",
        "spot": "Manang",
        "altitudeM": 3540
      },
      {
        "day": "Day 12",
        "spot": "Yak Kharka",
        "altitudeM": 4050
      },
      {
        "day": "Day 13",
        "spot": "Thorong Phedi",
        "altitudeM": 4450
      },
      {
        "day": "Day 14",
        "spot": "Thorong La / Muktinath",
        "altitudeM": 5416
      },
      {
        "day": "Day 15",
        "spot": "Pokhara",
        "altitudeM": 822
      },
      {
        "day": "Day 16",
        "spot": "Kathmandu",
        "altitudeM": 1400
      }
    ]
  },
  "gosaikunda": {
    "name": "Gosaikunda Sacred Lakes Trek (8 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Dhunche",
        "altitudeM": 1960
      },
      {
        "day": "Day 3",
        "spot": "Sing Gompa",
        "altitudeM": 3330
      },
      {
        "day": "Day 4",
        "spot": "Gosaikunda Lake",
        "altitudeM": 4380
      },
      {
        "day": "Day 5",
        "spot": "Laurebina La / Ghopte",
        "altitudeM": 4610
      },
      {
        "day": "Day 6",
        "spot": "Kutumsang",
        "altitudeM": 2470
      },
      {
        "day": "Day 7",
        "spot": "Sundarijal / KTM",
        "altitudeM": 1400
      },
      {
        "day": "Day 8",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "helambu": {
    "name": "Helambu Cultural Circuit Trek (9 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Sightseeing",
        "altitudeM": 1400
      },
      {
        "day": "Day 3",
        "spot": "Chisapani",
        "altitudeM": 2165
      },
      {
        "day": "Day 4",
        "spot": "Kutumsang",
        "altitudeM": 2470
      },
      {
        "day": "Day 5",
        "spot": "Thadepati",
        "altitudeM": 3650
      },
      {
        "day": "Day 6",
        "spot": "Tarkeghyang",
        "altitudeM": 2600
      },
      {
        "day": "Day 7",
        "spot": "Shermathang",
        "altitudeM": 2590
      },
      {
        "day": "Day 8",
        "spot": "Melamchi / KTM",
        "altitudeM": 1400
      },
      {
        "day": "Day 9",
        "spot": "Farewell",
        "altitudeM": 1400
      }
    ]
  },
  "tamang_heritage": {
    "name": "Tamang Heritage Trail Trek (11 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Sightseeing",
        "altitudeM": 1400
      },
      {
        "day": "Day 3",
        "spot": "Syabrubesi",
        "altitudeM": 1460
      },
      {
        "day": "Day 4",
        "spot": "Gatlang",
        "altitudeM": 2238
      },
      {
        "day": "Day 5",
        "spot": "Tatopani",
        "altitudeM": 2607
      },
      {
        "day": "Day 6",
        "spot": "Nagthali / Thuman",
        "altitudeM": 3165
      },
      {
        "day": "Day 7",
        "spot": "Timure",
        "altitudeM": 1762
      },
      {
        "day": "Day 8",
        "spot": "Briddim",
        "altitudeM": 2229
      },
      {
        "day": "Day 9",
        "spot": "Syabrubesi",
        "altitudeM": 1460
      },
      {
        "day": "Day 10",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 11",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "ruby_valley": {
    "name": "Ganesh Himal Ruby Valley Trek (10 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Syabrubesi",
        "altitudeM": 1460
      },
      {
        "day": "Day 3",
        "spot": "Gatlang",
        "altitudeM": 2238
      },
      {
        "day": "Day 4",
        "spot": "Somdang",
        "altitudeM": 3270
      },
      {
        "day": "Day 5",
        "spot": "Pangsang Pass (3,842m)",
        "altitudeM": 3842
      },
      {
        "day": "Day 6",
        "spot": "Tipling",
        "altitudeM": 2078
      },
      {
        "day": "Day 7",
        "spot": "Sertung / Chalish",
        "altitudeM": 1875
      },
      {
        "day": "Day 8",
        "spot": "Borlang / Darkha",
        "altitudeM": 1380
      },
      {
        "day": "Day 9",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 10",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "manaslu_tsum": {
    "name": "Manaslu & Tsum Valley Trek (21 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Machha Khola",
        "altitudeM": 900
      },
      {
        "day": "Day 3",
        "spot": "Jagat",
        "altitudeM": 1340
      },
      {
        "day": "Day 4",
        "spot": "Lokpa",
        "altitudeM": 2240
      },
      {
        "day": "Day 5",
        "spot": "Chhokangparo",
        "altitudeM": 3010
      },
      {
        "day": "Day 6",
        "spot": "Nile",
        "altitudeM": 3360
      },
      {
        "day": "Day 7",
        "spot": "Mu Gompa",
        "altitudeM": 3700
      },
      {
        "day": "Day 8",
        "spot": "Rachen Gompa",
        "altitudeM": 3240
      },
      {
        "day": "Day 9",
        "spot": "Deng",
        "altitudeM": 1860
      },
      {
        "day": "Day 10",
        "spot": "Namrung",
        "altitudeM": 2630
      },
      {
        "day": "Day 11",
        "spot": "Lho",
        "altitudeM": 3180
      },
      {
        "day": "Day 12",
        "spot": "Samagaon",
        "altitudeM": 3530
      },
      {
        "day": "Day 13",
        "spot": "Samagaon Acclim",
        "altitudeM": 3530
      },
      {
        "day": "Day 14",
        "spot": "Samdo",
        "altitudeM": 3860
      },
      {
        "day": "Day 15",
        "spot": "Dharamsala",
        "altitudeM": 4460
      },
      {
        "day": "Day 16",
        "spot": "Larkya La (5,106m)",
        "altitudeM": 5106
      },
      {
        "day": "Day 17",
        "spot": "Bimthang",
        "altitudeM": 3720
      },
      {
        "day": "Day 18",
        "spot": "Tilije",
        "altitudeM": 2300
      },
      {
        "day": "Day 19",
        "spot": "Dharapani / Besisahar",
        "altitudeM": 1860
      },
      {
        "day": "Day 20",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 21",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "tsum_valley": {
    "name": "Sacred Tsum Valley Trek (18 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Sightseeing & Prep",
        "altitudeM": 1400
      },
      {
        "day": "Day 3",
        "spot": "Soti Khola",
        "altitudeM": 710
      },
      {
        "day": "Day 4",
        "spot": "Machha Khola",
        "altitudeM": 900
      },
      {
        "day": "Day 5",
        "spot": "Jagat",
        "altitudeM": 1340
      },
      {
        "day": "Day 6",
        "spot": "Lokpa",
        "altitudeM": 2240
      },
      {
        "day": "Day 7",
        "spot": "Chumling",
        "altitudeM": 2386
      },
      {
        "day": "Day 8",
        "spot": "Chhokang Paro",
        "altitudeM": 3010
      },
      {
        "day": "Day 9",
        "spot": "Nile",
        "altitudeM": 3361
      },
      {
        "day": "Day 10",
        "spot": "Mu Gompa (3,700m)",
        "altitudeM": 3700
      },
      {
        "day": "Day 11",
        "spot": "Rachen Gompa",
        "altitudeM": 3240
      },
      {
        "day": "Day 12",
        "spot": "Chumling",
        "altitudeM": 2386
      },
      {
        "day": "Day 13",
        "spot": "Lokpa",
        "altitudeM": 2240
      },
      {
        "day": "Day 14",
        "spot": "Jagat",
        "altitudeM": 1340
      },
      {
        "day": "Day 15",
        "spot": "Lapubesi",
        "altitudeM": 880
      },
      {
        "day": "Day 16",
        "spot": "Arughat Bazar",
        "altitudeM": 608
      },
      {
        "day": "Day 17",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 18",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "kanchenjunga": {
    "name": "Kanchenjunga Base Camp Trek (26 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1355
      },
      {
        "day": "Day 3",
        "spot": "Mitlung",
        "altitudeM": 921
      },
      {
        "day": "Day 5",
        "spot": "Sukathum",
        "altitudeM": 1600
      },
      {
        "day": "Day 7",
        "spot": "Gyabla",
        "altitudeM": 2730
      },
      {
        "day": "Day 8",
        "spot": "Ghunsa",
        "altitudeM": 3475
      },
      {
        "day": "Day 10",
        "spot": "Khambachen",
        "altitudeM": 4050
      },
      {
        "day": "Day 12",
        "spot": "Lhonak",
        "altitudeM": 4770
      },
      {
        "day": "Day 13",
        "spot": "Pangpema North BC",
        "altitudeM": 5143
      },
      {
        "day": "Day 16",
        "spot": "Sele Le",
        "altitudeM": 4290
      },
      {
        "day": "Day 18",
        "spot": "Ramche South BC",
        "altitudeM": 4580
      },
      {
        "day": "Day 20",
        "spot": "Yamphudin",
        "altitudeM": 2100
      },
      {
        "day": "Day 23",
        "spot": "Suketar",
        "altitudeM": 2419
      },
      {
        "day": "Day 24",
        "spot": "Kathmandu",
        "altitudeM": 1355
      }
    ]
  },
  "makalu": {
    "name": "Makalu Base Camp Trek (18 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Tumlingtar / Num",
        "altitudeM": 1560
      },
      {
        "day": "Day 4",
        "spot": "Seduwa",
        "altitudeM": 1500
      },
      {
        "day": "Day 6",
        "spot": "Tashigaon",
        "altitudeM": 2100
      },
      {
        "day": "Day 8",
        "spot": "Khongma Danda",
        "altitudeM": 3500
      },
      {
        "day": "Day 9",
        "spot": "Shipton La / Dobate",
        "altitudeM": 4210
      },
      {
        "day": "Day 11",
        "spot": "Yangri Kharka",
        "altitudeM": 3557
      },
      {
        "day": "Day 12",
        "spot": "Langmale Kharka",
        "altitudeM": 4410
      },
      {
        "day": "Day 13",
        "spot": "Makalu Base Camp",
        "altitudeM": 4870
      },
      {
        "day": "Day 15",
        "spot": "Dobate",
        "altitudeM": 3650
      },
      {
        "day": "Day 17",
        "spot": "Num / Tumlingtar",
        "altitudeM": 1560
      },
      {
        "day": "Day 18",
        "spot": "Kathmandu",
        "altitudeM": 1400
      }
    ]
  },
  "rolwaling": {
    "name": "Rolwaling & Tashi Lapcha Pass Trek (19 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Gongar / Simigaon",
        "altitudeM": 2019
      },
      {
        "day": "Day 4",
        "spot": "Dongang",
        "altitudeM": 2791
      },
      {
        "day": "Day 6",
        "spot": "Beding",
        "altitudeM": 3690
      },
      {
        "day": "Day 8",
        "spot": "Na Gaon",
        "altitudeM": 4180
      },
      {
        "day": "Day 10",
        "spot": "Tsho Rolpa Lake",
        "altitudeM": 4540
      },
      {
        "day": "Day 12",
        "spot": "Tashi Lapcha BC",
        "altitudeM": 5010
      },
      {
        "day": "Day 13",
        "spot": "Tashi Lapcha Pass",
        "altitudeM": 5755
      },
      {
        "day": "Day 15",
        "spot": "Thame",
        "altitudeM": 3820
      },
      {
        "day": "Day 16",
        "spot": "Namche Bazaar",
        "altitudeM": 3440
      },
      {
        "day": "Day 17",
        "spot": "Lukla",
        "altitudeM": 2860
      },
      {
        "day": "Day 19",
        "spot": "Kathmandu",
        "altitudeM": 1400
      }
    ]
  },
  "rara_lake": {
    "name": "Rara Lake Trek (17 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Kathmandu Sightseeing",
        "altitudeM": 1400
      },
      {
        "day": "Day 3",
        "spot": "Nepalgunj",
        "altitudeM": 150
      },
      {
        "day": "Day 4",
        "spot": "Jumla",
        "altitudeM": 2370
      },
      {
        "day": "Day 5",
        "spot": "Jaljala Pass / Chala Chaur",
        "altitudeM": 3585
      },
      {
        "day": "Day 6",
        "spot": "Sinja / Botan",
        "altitudeM": 2600
      },
      {
        "day": "Day 7",
        "spot": "Rara Border",
        "altitudeM": 3190
      },
      {
        "day": "Day 8",
        "spot": "Rara Lake",
        "altitudeM": 2990
      },
      {
        "day": "Day 9",
        "spot": "Rara Lake Rest",
        "altitudeM": 2990
      },
      {
        "day": "Day 10",
        "spot": "Chuchemara Ridge (Optional)",
        "altitudeM": 4039
      },
      {
        "day": "Day 11",
        "spot": "Jhyari / River Camp",
        "altitudeM": 2635
      },
      {
        "day": "Day 12",
        "spot": "Ghurchi Lagna Pass",
        "altitudeM": 3480
      },
      {
        "day": "Day 13",
        "spot": "Tharamara",
        "altitudeM": 3280
      },
      {
        "day": "Day 14",
        "spot": "Jumla",
        "altitudeM": 2370
      },
      {
        "day": "Day 15",
        "spot": "Nepalgunj / Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 16",
        "spot": "Kathmandu Leisure",
        "altitudeM": 1400
      },
      {
        "day": "Day 17",
        "spot": "Departure",
        "altitudeM": 1400
      }
    ]
  },
  "chitwan": {
    "name": "Chitwan National Park Safari (3 Days)",
    "points": [
      {
        "day": "Day 1 AM",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 1 Mid",
        "spot": "Mugling Gorge",
        "altitudeM": 310
      },
      {
        "day": "Day 1 Eve",
        "spot": "Sauraha (Chitwan)",
        "altitudeM": 150
      },
      {
        "day": "Day 2 AM",
        "spot": "Rapti River",
        "altitudeM": 150
      },
      {
        "day": "Day 2 PM",
        "spot": "Core Forest Safari",
        "altitudeM": 165
      },
      {
        "day": "Day 3 AM",
        "spot": "Chitwan Wetlands",
        "altitudeM": 155
      },
      {
        "day": "Day 3 PM",
        "spot": "Kathmandu Return",
        "altitudeM": 1400
      }
    ]
  },
  "ktm-heritage": {
    "name": "Kathmandu Heritage Tour (4 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu Arrival",
        "altitudeM": 1355
      },
      {
        "day": "Day 2 AM",
        "spot": "Swayambhunath Hill",
        "altitudeM": 1420
      },
      {
        "day": "Day 2 PM",
        "spot": "Pashupatinath",
        "altitudeM": 1325
      },
      {
        "day": "Day 3 AM",
        "spot": "Boudhanath Stupa",
        "altitudeM": 1360
      },
      {
        "day": "Day 3 Mid",
        "spot": "Patan Durbar Sq.",
        "altitudeM": 1350
      },
      {
        "day": "Day 3 PM",
        "spot": "Bhaktapur City",
        "altitudeM": 1401
      },
      {
        "day": "Day 4",
        "spot": "Kathmandu Departure",
        "altitudeM": 1355
      }
    ]
  },
  "golden-triangle": {
    "name": "Nepal Golden Triangle Tour (8 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2",
        "spot": "Valley UNESCO Sites",
        "altitudeM": 1401
      },
      {
        "day": "Day 3",
        "spot": "Chitwan Sauraha",
        "altitudeM": 150
      },
      {
        "day": "Day 4",
        "spot": "Chitwan Jungle Safari",
        "altitudeM": 165
      },
      {
        "day": "Day 5",
        "spot": "Pokhara Lakeside",
        "altitudeM": 822
      },
      {
        "day": "Day 6",
        "spot": "Sarangkot Sunrise",
        "altitudeM": 1600
      },
      {
        "day": "Day 7",
        "spot": "Kathmandu Return",
        "altitudeM": 1400
      },
      {
        "day": "Day 8",
        "spot": "Kathmandu Departure",
        "altitudeM": 1400
      }
    ]
  },
  "nagarkot": {
    "name": "Nagarkot & Bhaktapur Tour (3 Days)",
    "points": [
      {
        "day": "Day 1 AM",
        "spot": "Kathmandu",
        "altitudeM": 1355
      },
      {
        "day": "Day 1 Mid",
        "spot": "Bhaktapur City",
        "altitudeM": 1401
      },
      {
        "day": "Day 1 Eve",
        "spot": "Nagarkot Ridge",
        "altitudeM": 2175
      },
      {
        "day": "Day 2 AM",
        "spot": "Nagarkot Tower",
        "altitudeM": 2195
      },
      {
        "day": "Day 2 PM",
        "spot": "Changu Narayan",
        "altitudeM": 1541
      },
      {
        "day": "Day 3",
        "spot": "Kathmandu Return",
        "altitudeM": 1355
      }
    ]
  },
  "heli-tour": {
    "name": "Nepal Luxury Helicopter Tour (5 Days)",
    "points": [
      {
        "day": "Day 1",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 2 AM",
        "spot": "Lukla Refuel",
        "altitudeM": 2860
      },
      {
        "day": "Day 2 Peak",
        "spot": "Kala Patthar",
        "altitudeM": 5545
      },
      {
        "day": "Day 2 Brunch",
        "spot": "Hotel Everest View",
        "altitudeM": 3880
      },
      {
        "day": "Day 3 AM",
        "spot": "Pokhara Lakeside",
        "altitudeM": 822
      },
      {
        "day": "Day 3 Peak",
        "spot": "Annapurna Base Camp",
        "altitudeM": 4130
      },
      {
        "day": "Day 4",
        "spot": "Phewa Lake Resort",
        "altitudeM": 822
      },
      {
        "day": "Day 5",
        "spot": "Kathmandu VIP",
        "altitudeM": 1400
      }
    ]
  },
  "pokhara": {
    "name": "Pokhara Valley Nature Tour (4 Days)",
    "points": [
      {
        "day": "Day 1 AM",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 1 PM",
        "spot": "Pokhara Lakeside",
        "altitudeM": 822
      },
      {
        "day": "Day 2 AM",
        "spot": "Sarangkot Viewpoint",
        "altitudeM": 1600
      },
      {
        "day": "Day 2 PM",
        "spot": "Phewa Lake & Caves",
        "altitudeM": 822
      },
      {
        "day": "Day 3",
        "spot": "World Peace Pagoda",
        "altitudeM": 1113
      },
      {
        "day": "Day 4",
        "spot": "Kathmandu Return",
        "altitudeM": 1400
      }
    ]
  },
  "lumbini": {
    "name": "Lumbini Buddhist Tour (4 Days)",
    "points": [
      {
        "day": "Day 1 AM",
        "spot": "Kathmandu",
        "altitudeM": 1400
      },
      {
        "day": "Day 1 PM",
        "spot": "Lumbini Sacred Garden",
        "altitudeM": 150
      },
      {
        "day": "Day 2 AM",
        "spot": "Maya Devi Temple",
        "altitudeM": 150
      },
      {
        "day": "Day 2 PM",
        "spot": "Monastic Enclave",
        "altitudeM": 150
      },
      {
        "day": "Day 3",
        "spot": "Tilaurakot Kapilvastu",
        "altitudeM": 165
      },
      {
        "day": "Day 4",
        "spot": "Kathmandu Return",
        "altitudeM": 1400
      }
    ]
  }
};

export const WEATHER_DEFAULT_MONTHLY: Array<{ name: string; min: number; max: number }> = [
  {
    "name": "January",
    "min": -15,
    "max": 9
  },
  {
    "name": "February",
    "min": -20,
    "max": 11
  },
  {
    "name": "March",
    "min": -2,
    "max": 15
  },
  {
    "name": "April",
    "min": 1,
    "max": 18
  },
  {
    "name": "May",
    "min": 4,
    "max": 19
  },
  {
    "name": "June",
    "min": 9,
    "max": 20
  },
  {
    "name": "July",
    "min": 10,
    "max": 19
  },
  {
    "name": "August",
    "min": 10,
    "max": 19
  },
  {
    "name": "September",
    "min": 9,
    "max": 18
  },
  {
    "name": "October",
    "min": 2,
    "max": 16
  },
  {
    "name": "November",
    "min": -5,
    "max": 12
  },
  {
    "name": "December",
    "min": -10,
    "max": 10
  }
];

export const WEATHER_MONTHLY: Record<string, Array<{ name: string; min: number; max: number }>> = {
  "abc": [
    {
      "name": "January",
      "min": -12,
      "max": 12
    },
    {
      "name": "February",
      "min": -10,
      "max": 14
    },
    {
      "name": "March",
      "min": -3,
      "max": 17
    },
    {
      "name": "April",
      "min": 1,
      "max": 20
    },
    {
      "name": "May",
      "min": 4,
      "max": 22
    },
    {
      "name": "June",
      "min": 8,
      "max": 23
    },
    {
      "name": "July",
      "min": 9,
      "max": 22
    },
    {
      "name": "August",
      "min": 9,
      "max": 22
    },
    {
      "name": "September",
      "min": 7,
      "max": 21
    },
    {
      "name": "October",
      "min": 1,
      "max": 19
    },
    {
      "name": "November",
      "min": -4,
      "max": 15
    },
    {
      "name": "December",
      "min": -9,
      "max": 13
    }
  ],
  "abc_luxury": [
    {
      "name": "January",
      "min": -12,
      "max": 12
    },
    {
      "name": "February",
      "min": -10,
      "max": 14
    },
    {
      "name": "March",
      "min": -3,
      "max": 17
    },
    {
      "name": "April",
      "min": 1,
      "max": 20
    },
    {
      "name": "May",
      "min": 4,
      "max": 22
    },
    {
      "name": "June",
      "min": 8,
      "max": 23
    },
    {
      "name": "July",
      "min": 9,
      "max": 22
    },
    {
      "name": "August",
      "min": 9,
      "max": 22
    },
    {
      "name": "September",
      "min": 7,
      "max": 21
    },
    {
      "name": "October",
      "min": 1,
      "max": 19
    },
    {
      "name": "November",
      "min": -4,
      "max": 15
    },
    {
      "name": "December",
      "min": -9,
      "max": 13
    }
  ],
  "annapurna_sanctuary": [
    {
      "name": "January",
      "min": -12,
      "max": 12
    },
    {
      "name": "February",
      "min": -10,
      "max": 14
    },
    {
      "name": "March",
      "min": -3,
      "max": 17
    },
    {
      "name": "April",
      "min": 1,
      "max": 20
    },
    {
      "name": "May",
      "min": 4,
      "max": 22
    },
    {
      "name": "June",
      "min": 8,
      "max": 23
    },
    {
      "name": "July",
      "min": 9,
      "max": 22
    },
    {
      "name": "August",
      "min": 9,
      "max": 22
    },
    {
      "name": "September",
      "min": 7,
      "max": 21
    },
    {
      "name": "October",
      "min": 1,
      "max": 19
    },
    {
      "name": "November",
      "min": -4,
      "max": 15
    },
    {
      "name": "December",
      "min": -9,
      "max": 13
    }
  ],
  "poon_hill_abc": [
    {
      "name": "January",
      "min": -12,
      "max": 12
    },
    {
      "name": "February",
      "min": -10,
      "max": 14
    },
    {
      "name": "March",
      "min": -3,
      "max": 17
    },
    {
      "name": "April",
      "min": 1,
      "max": 20
    },
    {
      "name": "May",
      "min": 4,
      "max": 22
    },
    {
      "name": "June",
      "min": 8,
      "max": 23
    },
    {
      "name": "July",
      "min": 9,
      "max": 22
    },
    {
      "name": "August",
      "min": 9,
      "max": 22
    },
    {
      "name": "September",
      "min": 7,
      "max": 21
    },
    {
      "name": "October",
      "min": 1,
      "max": 19
    },
    {
      "name": "November",
      "min": -4,
      "max": 15
    },
    {
      "name": "December",
      "min": -9,
      "max": 13
    }
  ],
  "mardi_himal": [
    {
      "name": "January",
      "min": -12,
      "max": 12
    },
    {
      "name": "February",
      "min": -10,
      "max": 14
    },
    {
      "name": "March",
      "min": -3,
      "max": 17
    },
    {
      "name": "April",
      "min": 1,
      "max": 20
    },
    {
      "name": "May",
      "min": 4,
      "max": 22
    },
    {
      "name": "June",
      "min": 8,
      "max": 23
    },
    {
      "name": "July",
      "min": 9,
      "max": 22
    },
    {
      "name": "August",
      "min": 9,
      "max": 22
    },
    {
      "name": "September",
      "min": 7,
      "max": 21
    },
    {
      "name": "October",
      "min": 1,
      "max": 19
    },
    {
      "name": "November",
      "min": -4,
      "max": 15
    },
    {
      "name": "December",
      "min": -9,
      "max": 13
    }
  ],
  "khopra": [
    {
      "name": "January",
      "min": -12,
      "max": 12
    },
    {
      "name": "February",
      "min": -10,
      "max": 14
    },
    {
      "name": "March",
      "min": -3,
      "max": 17
    },
    {
      "name": "April",
      "min": 1,
      "max": 20
    },
    {
      "name": "May",
      "min": 4,
      "max": 22
    },
    {
      "name": "June",
      "min": 8,
      "max": 23
    },
    {
      "name": "July",
      "min": 9,
      "max": 22
    },
    {
      "name": "August",
      "min": 9,
      "max": 22
    },
    {
      "name": "September",
      "min": 7,
      "max": 21
    },
    {
      "name": "October",
      "min": 1,
      "max": 19
    },
    {
      "name": "November",
      "min": -4,
      "max": 15
    },
    {
      "name": "December",
      "min": -9,
      "max": 13
    }
  ],
  "poonhill": [
    {
      "name": "January",
      "min": -12,
      "max": 12
    },
    {
      "name": "February",
      "min": -10,
      "max": 14
    },
    {
      "name": "March",
      "min": -3,
      "max": 17
    },
    {
      "name": "April",
      "min": 1,
      "max": 20
    },
    {
      "name": "May",
      "min": 4,
      "max": 22
    },
    {
      "name": "June",
      "min": 8,
      "max": 23
    },
    {
      "name": "July",
      "min": 9,
      "max": 22
    },
    {
      "name": "August",
      "min": 9,
      "max": 22
    },
    {
      "name": "September",
      "min": 7,
      "max": 21
    },
    {
      "name": "October",
      "min": 1,
      "max": 19
    },
    {
      "name": "November",
      "min": -4,
      "max": 15
    },
    {
      "name": "December",
      "min": -9,
      "max": 13
    }
  ],
  "mohare_danda": [
    {
      "name": "January",
      "min": -12,
      "max": 12
    },
    {
      "name": "February",
      "min": -10,
      "max": 14
    },
    {
      "name": "March",
      "min": -3,
      "max": 17
    },
    {
      "name": "April",
      "min": 1,
      "max": 20
    },
    {
      "name": "May",
      "min": 4,
      "max": 22
    },
    {
      "name": "June",
      "min": 8,
      "max": 23
    },
    {
      "name": "July",
      "min": 9,
      "max": 22
    },
    {
      "name": "August",
      "min": 9,
      "max": 22
    },
    {
      "name": "September",
      "min": 7,
      "max": 21
    },
    {
      "name": "October",
      "min": 1,
      "max": 19
    },
    {
      "name": "November",
      "min": -4,
      "max": 15
    },
    {
      "name": "December",
      "min": -9,
      "max": 13
    }
  ],
  "panchase": [
    {
      "name": "January",
      "min": -12,
      "max": 12
    },
    {
      "name": "February",
      "min": -10,
      "max": 14
    },
    {
      "name": "March",
      "min": -3,
      "max": 17
    },
    {
      "name": "April",
      "min": 1,
      "max": 20
    },
    {
      "name": "May",
      "min": 4,
      "max": 22
    },
    {
      "name": "June",
      "min": 8,
      "max": 23
    },
    {
      "name": "July",
      "min": 9,
      "max": 22
    },
    {
      "name": "August",
      "min": 9,
      "max": 22
    },
    {
      "name": "September",
      "min": 7,
      "max": 21
    },
    {
      "name": "October",
      "min": 1,
      "max": 19
    },
    {
      "name": "November",
      "min": -4,
      "max": 15
    },
    {
      "name": "December",
      "min": -9,
      "max": 13
    }
  ],
  "annapurna_circuit": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "annapurna_circuit_tilicho": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "tilicho_circuit": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "dhaulagiri_circuit": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "manaslu": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "manaslu-circuit": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "manaslu_tsum": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "tsum_valley": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "nar_phu": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "mustang": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "lower_mustang": [
    {
      "name": "January",
      "min": -16,
      "max": 8
    },
    {
      "name": "February",
      "min": -14,
      "max": 10
    },
    {
      "name": "March",
      "min": -5,
      "max": 14
    },
    {
      "name": "April",
      "min": 0,
      "max": 17
    },
    {
      "name": "May",
      "min": 4,
      "max": 20
    },
    {
      "name": "June",
      "min": 8,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 22
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 6,
      "max": 19
    },
    {
      "name": "October",
      "min": 0,
      "max": 16
    },
    {
      "name": "November",
      "min": -7,
      "max": 11
    },
    {
      "name": "December",
      "min": -13,
      "max": 9
    }
  ],
  "langtang": [
    {
      "name": "January",
      "min": -10,
      "max": 11
    },
    {
      "name": "February",
      "min": -8,
      "max": 13
    },
    {
      "name": "March",
      "min": -2,
      "max": 16
    },
    {
      "name": "April",
      "min": 2,
      "max": 19
    },
    {
      "name": "May",
      "min": 5,
      "max": 21
    },
    {
      "name": "June",
      "min": 9,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 21
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 8,
      "max": 20
    },
    {
      "name": "October",
      "min": 2,
      "max": 18
    },
    {
      "name": "November",
      "min": -4,
      "max": 14
    },
    {
      "name": "December",
      "min": -8,
      "max": 12
    }
  ],
  "langtang_gosaikunda": [
    {
      "name": "January",
      "min": -10,
      "max": 11
    },
    {
      "name": "February",
      "min": -8,
      "max": 13
    },
    {
      "name": "March",
      "min": -2,
      "max": 16
    },
    {
      "name": "April",
      "min": 2,
      "max": 19
    },
    {
      "name": "May",
      "min": 5,
      "max": 21
    },
    {
      "name": "June",
      "min": 9,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 21
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 8,
      "max": 20
    },
    {
      "name": "October",
      "min": 2,
      "max": 18
    },
    {
      "name": "November",
      "min": -4,
      "max": 14
    },
    {
      "name": "December",
      "min": -8,
      "max": 12
    }
  ],
  "langtang-gosaikunda": [
    {
      "name": "January",
      "min": -10,
      "max": 11
    },
    {
      "name": "February",
      "min": -8,
      "max": 13
    },
    {
      "name": "March",
      "min": -2,
      "max": 16
    },
    {
      "name": "April",
      "min": 2,
      "max": 19
    },
    {
      "name": "May",
      "min": 5,
      "max": 21
    },
    {
      "name": "June",
      "min": 9,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 21
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 8,
      "max": 20
    },
    {
      "name": "October",
      "min": 2,
      "max": 18
    },
    {
      "name": "November",
      "min": -4,
      "max": 14
    },
    {
      "name": "December",
      "min": -8,
      "max": 12
    }
  ],
  "gosaikunda": [
    {
      "name": "January",
      "min": -10,
      "max": 11
    },
    {
      "name": "February",
      "min": -8,
      "max": 13
    },
    {
      "name": "March",
      "min": -2,
      "max": 16
    },
    {
      "name": "April",
      "min": 2,
      "max": 19
    },
    {
      "name": "May",
      "min": 5,
      "max": 21
    },
    {
      "name": "June",
      "min": 9,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 21
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 8,
      "max": 20
    },
    {
      "name": "October",
      "min": 2,
      "max": 18
    },
    {
      "name": "November",
      "min": -4,
      "max": 14
    },
    {
      "name": "December",
      "min": -8,
      "max": 12
    }
  ],
  "helambu": [
    {
      "name": "January",
      "min": -10,
      "max": 11
    },
    {
      "name": "February",
      "min": -8,
      "max": 13
    },
    {
      "name": "March",
      "min": -2,
      "max": 16
    },
    {
      "name": "April",
      "min": 2,
      "max": 19
    },
    {
      "name": "May",
      "min": 5,
      "max": 21
    },
    {
      "name": "June",
      "min": 9,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 21
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 8,
      "max": 20
    },
    {
      "name": "October",
      "min": 2,
      "max": 18
    },
    {
      "name": "November",
      "min": -4,
      "max": 14
    },
    {
      "name": "December",
      "min": -8,
      "max": 12
    }
  ],
  "tamang_heritage": [
    {
      "name": "January",
      "min": -10,
      "max": 11
    },
    {
      "name": "February",
      "min": -8,
      "max": 13
    },
    {
      "name": "March",
      "min": -2,
      "max": 16
    },
    {
      "name": "April",
      "min": 2,
      "max": 19
    },
    {
      "name": "May",
      "min": 5,
      "max": 21
    },
    {
      "name": "June",
      "min": 9,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 21
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 8,
      "max": 20
    },
    {
      "name": "October",
      "min": 2,
      "max": 18
    },
    {
      "name": "November",
      "min": -4,
      "max": 14
    },
    {
      "name": "December",
      "min": -8,
      "max": 12
    }
  ],
  "ruby_valley": [
    {
      "name": "January",
      "min": -10,
      "max": 11
    },
    {
      "name": "February",
      "min": -8,
      "max": 13
    },
    {
      "name": "March",
      "min": -2,
      "max": 16
    },
    {
      "name": "April",
      "min": 2,
      "max": 19
    },
    {
      "name": "May",
      "min": 5,
      "max": 21
    },
    {
      "name": "June",
      "min": 9,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 21
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 8,
      "max": 20
    },
    {
      "name": "October",
      "min": 2,
      "max": 18
    },
    {
      "name": "November",
      "min": -4,
      "max": 14
    },
    {
      "name": "December",
      "min": -8,
      "max": 12
    }
  ],
  "rara_lake": [
    {
      "name": "January",
      "min": -10,
      "max": 11
    },
    {
      "name": "February",
      "min": -8,
      "max": 13
    },
    {
      "name": "March",
      "min": -2,
      "max": 16
    },
    {
      "name": "April",
      "min": 2,
      "max": 19
    },
    {
      "name": "May",
      "min": 5,
      "max": 21
    },
    {
      "name": "June",
      "min": 9,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 21
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 8,
      "max": 20
    },
    {
      "name": "October",
      "min": 2,
      "max": 18
    },
    {
      "name": "November",
      "min": -4,
      "max": 14
    },
    {
      "name": "December",
      "min": -8,
      "max": 12
    }
  ],
  "pikey_peak": [
    {
      "name": "January",
      "min": -10,
      "max": 11
    },
    {
      "name": "February",
      "min": -8,
      "max": 13
    },
    {
      "name": "March",
      "min": -2,
      "max": 16
    },
    {
      "name": "April",
      "min": 2,
      "max": 19
    },
    {
      "name": "May",
      "min": 5,
      "max": 21
    },
    {
      "name": "June",
      "min": 9,
      "max": 22
    },
    {
      "name": "July",
      "min": 10,
      "max": 21
    },
    {
      "name": "August",
      "min": 10,
      "max": 21
    },
    {
      "name": "September",
      "min": 8,
      "max": 20
    },
    {
      "name": "October",
      "min": 2,
      "max": 18
    },
    {
      "name": "November",
      "min": -4,
      "max": 14
    },
    {
      "name": "December",
      "min": -8,
      "max": 12
    }
  ],
  "ebc": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "ebc_luxury": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "ebc_gokyo": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "ebc_cho_la": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "three-passes": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "everest-view": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "gokyo": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "gokyo_chola": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "mera-peak": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "rolwaling": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "kanchenjunga": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "makalu": [
    {
      "name": "January",
      "min": -15,
      "max": 9
    },
    {
      "name": "February",
      "min": -20,
      "max": 11
    },
    {
      "name": "March",
      "min": -2,
      "max": 15
    },
    {
      "name": "April",
      "min": 1,
      "max": 18
    },
    {
      "name": "May",
      "min": 4,
      "max": 19
    },
    {
      "name": "June",
      "min": 9,
      "max": 20
    },
    {
      "name": "July",
      "min": 10,
      "max": 19
    },
    {
      "name": "August",
      "min": 10,
      "max": 19
    },
    {
      "name": "September",
      "min": 9,
      "max": 18
    },
    {
      "name": "October",
      "min": 2,
      "max": 16
    },
    {
      "name": "November",
      "min": -5,
      "max": 12
    },
    {
      "name": "December",
      "min": -10,
      "max": 10
    }
  ],
  "chitwan": [
    {
      "name": "January",
      "min": 8,
      "max": 23
    },
    {
      "name": "February",
      "min": 10,
      "max": 26
    },
    {
      "name": "March",
      "min": 14,
      "max": 31
    },
    {
      "name": "April",
      "min": 19,
      "max": 36
    },
    {
      "name": "May",
      "min": 22,
      "max": 36
    },
    {
      "name": "June",
      "min": 24,
      "max": 35
    },
    {
      "name": "July",
      "min": 25,
      "max": 33
    },
    {
      "name": "August",
      "min": 25,
      "max": 33
    },
    {
      "name": "September",
      "min": 23,
      "max": 33
    },
    {
      "name": "October",
      "min": 19,
      "max": 31
    },
    {
      "name": "November",
      "min": 13,
      "max": 27
    },
    {
      "name": "December",
      "min": 9,
      "max": 24
    }
  ],
  "lumbini": [
    {
      "name": "January",
      "min": 8,
      "max": 23
    },
    {
      "name": "February",
      "min": 10,
      "max": 26
    },
    {
      "name": "March",
      "min": 14,
      "max": 31
    },
    {
      "name": "April",
      "min": 19,
      "max": 36
    },
    {
      "name": "May",
      "min": 22,
      "max": 36
    },
    {
      "name": "June",
      "min": 24,
      "max": 35
    },
    {
      "name": "July",
      "min": 25,
      "max": 33
    },
    {
      "name": "August",
      "min": 25,
      "max": 33
    },
    {
      "name": "September",
      "min": 23,
      "max": 33
    },
    {
      "name": "October",
      "min": 19,
      "max": 31
    },
    {
      "name": "November",
      "min": 13,
      "max": 27
    },
    {
      "name": "December",
      "min": 9,
      "max": 24
    }
  ],
  "ktm-heritage": [
    {
      "name": "January",
      "min": 2,
      "max": 18
    },
    {
      "name": "February",
      "min": 4,
      "max": 21
    },
    {
      "name": "March",
      "min": 8,
      "max": 25
    },
    {
      "name": "April",
      "min": 11,
      "max": 28
    },
    {
      "name": "May",
      "min": 15,
      "max": 29
    },
    {
      "name": "June",
      "min": 19,
      "max": 29
    },
    {
      "name": "July",
      "min": 20,
      "max": 28
    },
    {
      "name": "August",
      "min": 20,
      "max": 28
    },
    {
      "name": "September",
      "min": 18,
      "max": 27
    },
    {
      "name": "October",
      "min": 13,
      "max": 26
    },
    {
      "name": "November",
      "min": 7,
      "max": 22
    },
    {
      "name": "December",
      "min": 3,
      "max": 19
    }
  ],
  "nagarkot": [
    {
      "name": "January",
      "min": 2,
      "max": 18
    },
    {
      "name": "February",
      "min": 4,
      "max": 21
    },
    {
      "name": "March",
      "min": 8,
      "max": 25
    },
    {
      "name": "April",
      "min": 11,
      "max": 28
    },
    {
      "name": "May",
      "min": 15,
      "max": 29
    },
    {
      "name": "June",
      "min": 19,
      "max": 29
    },
    {
      "name": "July",
      "min": 20,
      "max": 28
    },
    {
      "name": "August",
      "min": 20,
      "max": 28
    },
    {
      "name": "September",
      "min": 18,
      "max": 27
    },
    {
      "name": "October",
      "min": 13,
      "max": 26
    },
    {
      "name": "November",
      "min": 7,
      "max": 22
    },
    {
      "name": "December",
      "min": 3,
      "max": 19
    }
  ],
  "pokhara": [
    {
      "name": "January",
      "min": 2,
      "max": 18
    },
    {
      "name": "February",
      "min": 4,
      "max": 21
    },
    {
      "name": "March",
      "min": 8,
      "max": 25
    },
    {
      "name": "April",
      "min": 11,
      "max": 28
    },
    {
      "name": "May",
      "min": 15,
      "max": 29
    },
    {
      "name": "June",
      "min": 19,
      "max": 29
    },
    {
      "name": "July",
      "min": 20,
      "max": 28
    },
    {
      "name": "August",
      "min": 20,
      "max": 28
    },
    {
      "name": "September",
      "min": 18,
      "max": 27
    },
    {
      "name": "October",
      "min": 13,
      "max": 26
    },
    {
      "name": "November",
      "min": 7,
      "max": 22
    },
    {
      "name": "December",
      "min": 3,
      "max": 19
    }
  ],
  "golden-triangle": [
    {
      "name": "January",
      "min": 8,
      "max": 23
    },
    {
      "name": "February",
      "min": 10,
      "max": 26
    },
    {
      "name": "March",
      "min": 14,
      "max": 31
    },
    {
      "name": "April",
      "min": 19,
      "max": 36
    },
    {
      "name": "May",
      "min": 22,
      "max": 36
    },
    {
      "name": "June",
      "min": 24,
      "max": 35
    },
    {
      "name": "July",
      "min": 25,
      "max": 33
    },
    {
      "name": "August",
      "min": 25,
      "max": 33
    },
    {
      "name": "September",
      "min": 23,
      "max": 33
    },
    {
      "name": "October",
      "min": 19,
      "max": 31
    },
    {
      "name": "November",
      "min": 13,
      "max": 27
    },
    {
      "name": "December",
      "min": 9,
      "max": 24
    }
  ],
  "heli-tour": [
    {
      "name": "January",
      "min": 2,
      "max": 18
    },
    {
      "name": "February",
      "min": 4,
      "max": 21
    },
    {
      "name": "March",
      "min": 8,
      "max": 25
    },
    {
      "name": "April",
      "min": 11,
      "max": 28
    },
    {
      "name": "May",
      "min": 15,
      "max": 29
    },
    {
      "name": "June",
      "min": 19,
      "max": 29
    },
    {
      "name": "July",
      "min": 20,
      "max": 28
    },
    {
      "name": "August",
      "min": 20,
      "max": 28
    },
    {
      "name": "September",
      "min": 18,
      "max": 27
    },
    {
      "name": "October",
      "min": 13,
      "max": 26
    },
    {
      "name": "November",
      "min": 7,
      "max": 22
    },
    {
      "name": "December",
      "min": 3,
      "max": 19
    }
  ]
};

export const WEATHER_AVERAGE_TITLES: Record<string, string> = {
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

export const WEATHER_DEFAULT_DAILY: Array<{ label: string; min: number; max: number }> = [
  {
    "label": "Day 1 (1300 m / 4265 ft)",
    "min": 5,
    "max": 19
  },
  {
    "label": "Day 2 (2651 m / 8697 ft)",
    "min": -10,
    "max": 11
  },
  {
    "label": "Day 3 (3440 m / 11286 ft)",
    "min": -15,
    "max": 6
  },
  {
    "label": "Day 4 (3700 m / 12139 ft)",
    "min": -15,
    "max": 6
  },
  {
    "label": "Day 5 (3956 m / 12979 ft)",
    "min": -17,
    "max": 5
  },
  {
    "label": "Day 6 (4380 m / 14370 ft)",
    "min": -25,
    "max": -5
  },
  {
    "label": "Day 7 (4380 m / 14370 ft)",
    "min": -25,
    "max": -5
  },
  {
    "label": "Day 8 (4938 m / 16200 ft)",
    "min": -20,
    "max": 0
  },
  {
    "label": "Day 9 (5160 m / 16929 ft)",
    "min": -20,
    "max": -3
  },
  {
    "label": "Day 10 (4371 m / 14340 ft)",
    "min": -15,
    "max": 4
  },
  {
    "label": "Day 11 (3440 m / 11286 ft)",
    "min": -15,
    "max": 6
  },
  {
    "label": "Day 12 (2860 m / 9383 ft)",
    "min": -10,
    "max": 11
  },
  {
    "label": "Day 13 (1300 m / 4265 ft)",
    "min": 5,
    "max": 19
  }
];

export const WEATHER_DAILY: Record<string, Array<{ label: string; min: number; max: number }>> = {
  "dhaulagiri_circuit": [
    {
      "label": "Day 1 (Kathmandu 1355m)",
      "min": 5,
      "max": 20
    },
    {
      "label": "Day 2 (Kathmandu 1355m)",
      "min": 5,
      "max": 20
    },
    {
      "label": "Day 3 (Beni 836m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 4 (Babiyachaur 970m)",
      "min": 9,
      "max": 23
    },
    {
      "label": "Day 5 (Dharapani 1560m)",
      "min": 6,
      "max": 20
    },
    {
      "label": "Day 6 (Muri 1850m)",
      "min": 4,
      "max": 18
    },
    {
      "label": "Day 7 (Boghara 2080m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 8 (Dobang 2520m)",
      "min": -1,
      "max": 13
    },
    {
      "label": "Day 9 (Choriban Khola 3110m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 10 (Italian BC 3660m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 11 (Italian BC Rest 3660m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 12 (Glacier Camp 4200m)",
      "min": -13,
      "max": 3
    },
    {
      "label": "Day 13 (Dhaulagiri BC 4750m)",
      "min": -18,
      "max": -1
    },
    {
      "label": "Day 14 (DBC Rest 4750m)",
      "min": -18,
      "max": -1
    },
    {
      "label": "Day 15 (French Pass 5360m / Hidden Valley 5200m)",
      "min": -24,
      "max": -6
    },
    {
      "label": "Day 16 (Dhampus Pass 5250m / Yak Kharka 3680m)",
      "min": -15,
      "max": 5
    },
    {
      "label": "Day 17 (Jomsom 2720m)",
      "min": -2,
      "max": 15
    },
    {
      "label": "Day 18 (Pokhara 822m)",
      "min": 11,
      "max": 25
    },
    {
      "label": "Day 19 (Kathmandu 1355m)",
      "min": 5,
      "max": 20
    },
    {
      "label": "Day 20 (Departure 1355m)",
      "min": 5,
      "max": 20
    }
  ],
  "dhaulagiri-circuit-trek": [
    {
      "label": "Day 1 (Kathmandu 1355m)",
      "min": 5,
      "max": 20
    },
    {
      "label": "Day 2 (Kathmandu 1355m)",
      "min": 5,
      "max": 20
    },
    {
      "label": "Day 3 (Beni 836m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 4 (Babiyachaur 970m)",
      "min": 9,
      "max": 23
    },
    {
      "label": "Day 5 (Dharapani 1560m)",
      "min": 6,
      "max": 20
    },
    {
      "label": "Day 6 (Muri 1850m)",
      "min": 4,
      "max": 18
    },
    {
      "label": "Day 7 (Boghara 2080m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 8 (Dobang 2520m)",
      "min": -1,
      "max": 13
    },
    {
      "label": "Day 9 (Choriban Khola 3110m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 10 (Italian BC 3660m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 11 (Italian BC Rest 3660m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 12 (Glacier Camp 4200m)",
      "min": -13,
      "max": 3
    },
    {
      "label": "Day 13 (Dhaulagiri BC 4750m)",
      "min": -18,
      "max": -1
    },
    {
      "label": "Day 14 (DBC Rest 4750m)",
      "min": -18,
      "max": -1
    },
    {
      "label": "Day 15 (French Pass 5360m / Hidden Valley 5200m)",
      "min": -24,
      "max": -6
    },
    {
      "label": "Day 16 (Dhampus Pass 5250m / Yak Kharka 3680m)",
      "min": -15,
      "max": 5
    },
    {
      "label": "Day 17 (Jomsom 2720m)",
      "min": -2,
      "max": 15
    },
    {
      "label": "Day 18 (Pokhara 822m)",
      "min": 11,
      "max": 25
    },
    {
      "label": "Day 19 (Kathmandu 1355m)",
      "min": 5,
      "max": 20
    },
    {
      "label": "Day 20 (Departure 1355m)",
      "min": 5,
      "max": 20
    }
  ],
  "dhaulagiri": [
    {
      "label": "Day 1 (Kathmandu 1355m)",
      "min": 5,
      "max": 20
    },
    {
      "label": "Day 2 (Kathmandu 1355m)",
      "min": 5,
      "max": 20
    },
    {
      "label": "Day 3 (Beni 836m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 4 (Babiyachaur 970m)",
      "min": 9,
      "max": 23
    },
    {
      "label": "Day 5 (Dharapani 1560m)",
      "min": 6,
      "max": 20
    },
    {
      "label": "Day 6 (Muri 1850m)",
      "min": 4,
      "max": 18
    },
    {
      "label": "Day 7 (Boghara 2080m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 8 (Dobang 2520m)",
      "min": -1,
      "max": 13
    },
    {
      "label": "Day 9 (Choriban Khola 3110m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 10 (Italian BC 3660m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 11 (Italian BC Rest 3660m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 12 (Glacier Camp 4200m)",
      "min": -13,
      "max": 3
    },
    {
      "label": "Day 13 (Dhaulagiri BC 4750m)",
      "min": -18,
      "max": -1
    },
    {
      "label": "Day 14 (DBC Rest 4750m)",
      "min": -18,
      "max": -1
    },
    {
      "label": "Day 15 (French Pass 5360m / Hidden Valley 5200m)",
      "min": -24,
      "max": -6
    },
    {
      "label": "Day 16 (Dhampus Pass 5250m / Yak Kharka 3680m)",
      "min": -15,
      "max": 5
    },
    {
      "label": "Day 17 (Jomsom 2720m)",
      "min": -2,
      "max": 15
    },
    {
      "label": "Day 18 (Pokhara 822m)",
      "min": 11,
      "max": 25
    },
    {
      "label": "Day 19 (Kathmandu 1355m)",
      "min": 5,
      "max": 20
    },
    {
      "label": "Day 20 (Departure 1355m)",
      "min": 5,
      "max": 20
    }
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
    {
      "label": "Day 1 (Phakding 2610 m)",
      "min": -2,
      "max": 14
    },
    {
      "label": "Day 2 (Namche Bazaar 3440 m)",
      "min": -6,
      "max": 10
    },
    {
      "label": "Day 3 (Namche Acclimatization 3440 m)",
      "min": -6,
      "max": 10
    },
    {
      "label": "Day 4 (Everest View Hotel 3880 m)",
      "min": -8,
      "max": 8
    },
    {
      "label": "Day 5 (Phakding 2610 m)",
      "min": -2,
      "max": 14
    },
    {
      "label": "Day 6 (Lukla 2860 m)",
      "min": -3,
      "max": 13
    },
    {
      "label": "Day 7 (Kathmandu 1400 m)",
      "min": 5,
      "max": 20
    }
  ],
  "mustang": [
    {
      "label": "Day 1 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Kathmandu Prep 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Pokhara 822 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 4 (Kagbeni 2743 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 5 (Chele 3050 m)",
      "min": 0,
      "max": 14
    },
    {
      "label": "Day 6 (Gheling 3570 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 7 (Charang 3630 m)",
      "min": -6,
      "max": 11
    },
    {
      "label": "Day 8 (Lo Manthang 3840 m)",
      "min": -8,
      "max": 10
    },
    {
      "label": "Day 9 (Namgyal & Tingkhar 3920 m)",
      "min": -8,
      "max": 10
    },
    {
      "label": "Day 10 (Drakmar 3810 m)",
      "min": -7,
      "max": 11
    },
    {
      "label": "Day 11 (Sangboche 3800 m)",
      "min": -7,
      "max": 11
    },
    {
      "label": "Day 12 (Chhusang 2980 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 13 (Muktinath 3710 m)",
      "min": -5,
      "max": 11
    },
    {
      "label": "Day 14 (Jomsom 2720 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 15 (Pokhara 822 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 16 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 17 (Departure 1355 m)",
      "min": 5,
      "max": 19
    }
  ],
  "upper-mustang": [
    {
      "label": "Day 1 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Kathmandu Prep 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Pokhara 822 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 4 (Kagbeni 2743 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 5 (Chele 3050 m)",
      "min": 0,
      "max": 14
    },
    {
      "label": "Day 6 (Gheling 3570 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 7 (Charang 3630 m)",
      "min": -6,
      "max": 11
    },
    {
      "label": "Day 8 (Lo Manthang 3840 m)",
      "min": -8,
      "max": 10
    },
    {
      "label": "Day 9 (Namgyal & Tingkhar 3920 m)",
      "min": -8,
      "max": 10
    },
    {
      "label": "Day 10 (Drakmar 3810 m)",
      "min": -7,
      "max": 11
    },
    {
      "label": "Day 11 (Sangboche 3800 m)",
      "min": -7,
      "max": 11
    },
    {
      "label": "Day 12 (Chhusang 2980 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 13 (Muktinath 3710 m)",
      "min": -5,
      "max": 11
    },
    {
      "label": "Day 14 (Jomsom 2720 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 15 (Pokhara 822 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 16 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 17 (Departure 1355 m)",
      "min": 5,
      "max": 19
    }
  ],
  "ebc": [
    {
      "label": "Day 1 (1300 m / 4265 ft)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (2651 m / 8697 ft)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 3 (3440 m / 11286 ft)",
      "min": -15,
      "max": 6
    },
    {
      "label": "Day 4 (3700 m / 12139 ft)",
      "min": -15,
      "max": 6
    },
    {
      "label": "Day 5 (3956 m / 12979 ft)",
      "min": -17,
      "max": 5
    },
    {
      "label": "Day 6 (4380 m / 14370 ft)",
      "min": -25,
      "max": -5
    },
    {
      "label": "Day 7 (4380 m / 14370 ft)",
      "min": -25,
      "max": -5
    },
    {
      "label": "Day 8 (4938 m / 16200 ft)",
      "min": -20,
      "max": 0
    },
    {
      "label": "Day 9 (5160 m / 16929 ft)",
      "min": -20,
      "max": -3
    },
    {
      "label": "Day 10 (4371 m / 14340 ft)",
      "min": -15,
      "max": 4
    },
    {
      "label": "Day 11 (3440 m / 11286 ft)",
      "min": -15,
      "max": 6
    },
    {
      "label": "Day 12 (2860 m / 9383 ft)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 13 (1300 m / 4265 ft)",
      "min": 5,
      "max": 19
    }
  ],
  "gokyo": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Phakding 2610 m)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 4 (Namche Bazaar 3440 m)",
      "min": -15,
      "max": 6
    },
    {
      "label": "Day 5 (Namche Acclim 3900 m)",
      "min": -16,
      "max": 5
    },
    {
      "label": "Day 6 (Dole 4000 m)",
      "min": -18,
      "max": 4
    },
    {
      "label": "Day 7 (Machhermo 4470 m)",
      "min": -22,
      "max": 0
    },
    {
      "label": "Day 8 (Machhermo Acclim 4470 m)",
      "min": -22,
      "max": 0
    },
    {
      "label": "Day 9 (Gokyo Lakes 4790 m)",
      "min": -25,
      "max": -3
    },
    {
      "label": "Day 10 (Gokyo Ri Summit 5357 m)",
      "min": -28,
      "max": -6
    },
    {
      "label": "Day 11 (Dole 4000 m)",
      "min": -18,
      "max": 4
    },
    {
      "label": "Day 12 (Namche Bazaar 3440 m)",
      "min": -15,
      "max": 6
    },
    {
      "label": "Day 13 (Lukla 2850 m)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 14 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 15 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "abc": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Pokhara 910 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 3 (Ulleri 1960 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 4 (Ghorepani 2850 m)",
      "min": 0,
      "max": 13
    },
    {
      "label": "Day 5 (Tadapani 2500 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 6 (Sinuwa 2360 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 7 (Deurali 3230 m)",
      "min": -6,
      "max": 8
    },
    {
      "label": "Day 8 (ABC 4130 m)",
      "min": -14,
      "max": 2
    },
    {
      "label": "Day 9 (Bamboo 2310 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 10 (Pokhara 910 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 11 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 12 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "abc_luxury": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Pokhara 820 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 3 (Ghandruk 2000 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 4 (Chhomrong 2150 m)",
      "min": 3,
      "max": 16
    },
    {
      "label": "Day 5 (Bamboo 2300 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 6 (Dovan 2600 m)",
      "min": 0,
      "max": 13
    },
    {
      "label": "Day 7 (Himalaya 2870 m)",
      "min": -2,
      "max": 11
    },
    {
      "label": "Day 8 (Deurali 3200 m)",
      "min": -6,
      "max": 8
    },
    {
      "label": "Day 9 (MBC 3700 m)",
      "min": -10,
      "max": 5
    },
    {
      "label": "Day 10 (ABC 4130 m)",
      "min": -14,
      "max": 2
    },
    {
      "label": "Day 11 (Bamboo 2300 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 12 (Pokhara 820 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 13 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 14 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 15 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "tilicho_circuit": [
    {
      "label": "Day 1 (Kathmandu 1300 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Chame 2710 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 3 (Lower Pisang 3185 m)",
      "min": -8,
      "max": 8
    },
    {
      "label": "Day 4 (Manang 3500 m)",
      "min": -12,
      "max": 6
    },
    {
      "label": "Day 5 (Manang Acclim 3500 m)",
      "min": -12,
      "max": 6
    },
    {
      "label": "Day 6 (Yak Kharka 4018 m)",
      "min": -16,
      "max": 2
    },
    {
      "label": "Day 7 (Thorong Phedi 4450 m)",
      "min": -20,
      "max": -2
    },
    {
      "label": "Day 8 (Thorong La 5416 m / Muktinath)",
      "min": -24,
      "max": -4
    },
    {
      "label": "Day 9 (Jomsom 2720 m)",
      "min": -2,
      "max": 14
    },
    {
      "label": "Day 10 (Tatopani 1190 m)",
      "min": 8,
      "max": 23
    },
    {
      "label": "Day 11 (Ghorepani 2860 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 12 (Poon Hill 3210 m / Pokhara)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 13 (Kathmandu 1300 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 14 (Departure 1300 m)",
      "min": 5,
      "max": 19
    }
  ],
  "tilicho": [
    {
      "label": "Day 1 (Kathmandu 1300 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Chame 2710 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 3 (Lower Pisang 3185 m)",
      "min": -8,
      "max": 8
    },
    {
      "label": "Day 4 (Manang 3500 m)",
      "min": -12,
      "max": 6
    },
    {
      "label": "Day 5 (Manang Acclim 3500 m)",
      "min": -12,
      "max": 6
    },
    {
      "label": "Day 6 (Yak Kharka 4018 m)",
      "min": -16,
      "max": 2
    },
    {
      "label": "Day 7 (Thorong Phedi 4450 m)",
      "min": -20,
      "max": -2
    },
    {
      "label": "Day 8 (Thorong La 5416 m / Muktinath)",
      "min": -24,
      "max": -4
    },
    {
      "label": "Day 9 (Jomsom 2720 m)",
      "min": -2,
      "max": 14
    },
    {
      "label": "Day 10 (Tatopani 1190 m)",
      "min": 8,
      "max": 23
    },
    {
      "label": "Day 11 (Ghorepani 2860 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 12 (Poon Hill 3210 m / Pokhara)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 13 (Kathmandu 1300 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 14 (Departure 1300 m)",
      "min": 5,
      "max": 19
    }
  ],
  "annapurna_circuit": [
    {
      "label": "Day 1 (Kathmandu 1300 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Chame 2710 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 3 (Lower Pisang 3185 m)",
      "min": -8,
      "max": 8
    },
    {
      "label": "Day 4 (Manang 3500 m)",
      "min": -12,
      "max": 6
    },
    {
      "label": "Day 5 (Manang Acclim 3500 m)",
      "min": -12,
      "max": 6
    },
    {
      "label": "Day 6 (Yak Kharka 4018 m)",
      "min": -16,
      "max": 2
    },
    {
      "label": "Day 7 (Thorong Phedi 4450 m)",
      "min": -20,
      "max": -2
    },
    {
      "label": "Day 8 (Thorong La 5416 m / Muktinath)",
      "min": -24,
      "max": -4
    },
    {
      "label": "Day 9 (Jomsom 2720 m)",
      "min": -2,
      "max": 14
    },
    {
      "label": "Day 10 (Tatopani 1190 m)",
      "min": 8,
      "max": 23
    },
    {
      "label": "Day 11 (Ghorepani 2860 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 12 (Poon Hill 3210 m / Pokhara)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 13 (Kathmandu 1300 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 14 (Departure 1300 m)",
      "min": 5,
      "max": 19
    }
  ],
  "manaslu": [
    {
      "label": "Day 1 (Machha Khola 900 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 2 (Jagat 1340 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 3 (Deng 1860 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 4 (Namrung 2630 m)",
      "min": 0,
      "max": 14
    },
    {
      "label": "Day 5 (Lho 3180 m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 6 (Samagaon 3530 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 7 (Samagaon Acclim 3530 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 8 (Samdo 3860 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 9 (Samdo Acclim 3860 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 10 (Dharamsala 4460 m)",
      "min": -18,
      "max": -2
    },
    {
      "label": "Day 11 (Larkya La 5106 m / Bimthang)",
      "min": -22,
      "max": -4
    },
    {
      "label": "Day 12 (Dharapani 1860 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 13 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 14 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "manaslu-circuit": [
    {
      "label": "Day 1 (Machha Khola 900 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 2 (Jagat 1340 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 3 (Deng 1860 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 4 (Namrung 2630 m)",
      "min": 0,
      "max": 14
    },
    {
      "label": "Day 5 (Lho 3180 m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 6 (Samagaon 3530 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 7 (Samagaon Acclim 3530 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 8 (Samdo 3860 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 9 (Samdo Acclim 3860 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 10 (Dharamsala 4460 m)",
      "min": -18,
      "max": -2
    },
    {
      "label": "Day 11 (Larkya La 5106 m / Bimthang)",
      "min": -22,
      "max": -4
    },
    {
      "label": "Day 12 (Dharapani 1860 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 13 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 14 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "langtang-gosaikunda": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Syabrubesi 1450 m)",
      "min": 6,
      "max": 20
    },
    {
      "label": "Day 3 (Lama Hotel 2480 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 4 (Langtang Village 3430 m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 5 (Kyanjin Gompa 3800 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 6 (Tserko Ri 4984 m)",
      "min": -16,
      "max": 0
    },
    {
      "label": "Day 7 (Lama Hotel 2480 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 8 (Thulo Syabru 2210 m)",
      "min": 3,
      "max": 17
    },
    {
      "label": "Day 9 (Sing Gompa 3330 m)",
      "min": -4,
      "max": 11
    },
    {
      "label": "Day 10 (Gosaikunda 4380 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 11 (Laurebina La 4610 m / Ghopte)",
      "min": -15,
      "max": 2
    },
    {
      "label": "Day 12 (Kutumsang 2470 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 13 (Chisapani 2165 m)",
      "min": 3,
      "max": 17
    },
    {
      "label": "Day 14 (Sundarijal / KTM 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "langtang_gosaikunda": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Syabrubesi 1450 m)",
      "min": 6,
      "max": 20
    },
    {
      "label": "Day 3 (Lama Hotel 2480 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 4 (Langtang Village 3430 m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 5 (Kyanjin Gompa 3800 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 6 (Tserko Ri 4984 m)",
      "min": -16,
      "max": 0
    },
    {
      "label": "Day 7 (Lama Hotel 2480 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 8 (Thulo Syabru 2210 m)",
      "min": 3,
      "max": 17
    },
    {
      "label": "Day 9 (Sing Gompa 3330 m)",
      "min": -4,
      "max": 11
    },
    {
      "label": "Day 10 (Gosaikunda 4380 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 11 (Laurebina La 4610 m / Ghopte)",
      "min": -15,
      "max": 2
    },
    {
      "label": "Day 12 (Kutumsang 2470 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 13 (Chisapani 2165 m)",
      "min": 3,
      "max": 17
    },
    {
      "label": "Day 14 (Sundarijal / KTM 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "langtang": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Kathmandu Valley 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Syabrubesi 1450 m)",
      "min": 6,
      "max": 20
    },
    {
      "label": "Day 4 (Lama Hotel 2480 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 5 (Langtang Village 3430 m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 6 (Kyanjin Gompa 3830 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 7 (Tserko Ri 4984 m)",
      "min": -16,
      "max": 0
    },
    {
      "label": "Day 8 (Lama Hotel 2480 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 9 (Syabrubesi 1450 m)",
      "min": 6,
      "max": 20
    },
    {
      "label": "Day 10 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 11 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "three-passes": [
    {
      "label": "Day 1 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Phakding 2650 m)",
      "min": -8,
      "max": 12
    },
    {
      "label": "Day 4 (Namche 3443 m)",
      "min": -14,
      "max": 7
    },
    {
      "label": "Day 6 (Tengboche 3860 m)",
      "min": -16,
      "max": 5
    },
    {
      "label": "Day 7 (Dingboche 4450 m)",
      "min": -20,
      "max": 1
    },
    {
      "label": "Day 9 (Chhukung 4700 m)",
      "min": -22,
      "max": -1
    },
    {
      "label": "Day 10 (Kongma La 5535 m / Lobuche)",
      "min": -27,
      "max": -5
    },
    {
      "label": "Day 11 (Everest BC 5364 m / Gorak Shep)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 12 (Kala Patthar 5545 m / Dzongla)",
      "min": -25,
      "max": -3
    },
    {
      "label": "Day 13 (Cho La 5420 m / Thangnak)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 15 (Gokyo Ri 5357 m)",
      "min": -25,
      "max": -3
    },
    {
      "label": "Day 16 (Renjo La 5360 m / Lungden)",
      "min": -24,
      "max": -2
    },
    {
      "label": "Day 17 (Namche 3443 m)",
      "min": -14,
      "max": 7
    },
    {
      "label": "Day 18 (Lukla 2850 m)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 21 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    }
  ],
  "ebc_gokyo": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Phakding 2610 m)",
      "min": -8,
      "max": 12
    },
    {
      "label": "Day 3 (Namche 3440 m)",
      "min": -14,
      "max": 7
    },
    {
      "label": "Day 5 (Dole 4110 m)",
      "min": -18,
      "max": 3
    },
    {
      "label": "Day 7 (Gokyo 4790 m)",
      "min": -24,
      "max": -2
    },
    {
      "label": "Day 8 (Gokyo Ri 5357 m)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 10 (Cho La 5420 m / Lobuche)",
      "min": -27,
      "max": -5
    },
    {
      "label": "Day 12 (Everest BC 5364 m)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 13 (Kala Patthar 5545 m)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 15 (Namche 3440 m)",
      "min": -14,
      "max": 7
    },
    {
      "label": "Day 16 (Lukla 2860 m)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 18 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "mardi_himal": [
    {
      "label": "Day 1 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Pitam Deurali 2100 m)",
      "min": 4,
      "max": 16
    },
    {
      "label": "Day 3 (Rest Camp 2650 m)",
      "min": 1,
      "max": 13
    },
    {
      "label": "Day 4 (High Camp 3550 m)",
      "min": -7,
      "max": 7
    },
    {
      "label": "Day 5 (Base Camp 4500 m / Badal Danda 3210 m)",
      "min": -14,
      "max": 2
    },
    {
      "label": "Day 6 (Sidhing / Pokhara 822 m)",
      "min": 9,
      "max": 23
    },
    {
      "label": "Day 7 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 8 (Departure 1355 m)",
      "min": 5,
      "max": 19
    }
  ],
  "khopra": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Pokhara 822 m)",
      "min": 9,
      "max": 23
    },
    {
      "label": "Day 3 (Ghandruk 1940 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 4 (Tadapani 2630 m)",
      "min": 1,
      "max": 14
    },
    {
      "label": "Day 5 (Bayeli Kharka 3420 m)",
      "min": -5,
      "max": 9
    },
    {
      "label": "Day 7 (Khopra Ridge 3660 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 8 (Khayer Lake 4660 m)",
      "min": -15,
      "max": 1
    },
    {
      "label": "Day 10 (Ghorepani 2880 m)",
      "min": 0,
      "max": 13
    },
    {
      "label": "Day 11 (Mohare Hill 3300 m)",
      "min": -3,
      "max": 10
    },
    {
      "label": "Day 13 (Pokhara 822 m)",
      "min": 9,
      "max": 23
    },
    {
      "label": "Day 15 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "poonhill": [
    {
      "label": "Day 1 (Ulleri 1960 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 2 (Ghorepani 2874 m)",
      "min": 0,
      "max": 13
    },
    {
      "label": "Day 3 (Poon Hill 3210 m / Tadapani)",
      "min": -2,
      "max": 12
    },
    {
      "label": "Day 4 (Ghandruk 1940 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 5 (Pokhara 822 m)",
      "min": 9,
      "max": 23
    }
  ],
  "mohare_danda": [
    {
      "label": "Day 1 (Bans Kharka 1526 m)",
      "min": 6,
      "max": 19
    },
    {
      "label": "Day 2 (Nangi 2300 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 3 (Mohare Danda 3300 m)",
      "min": -3,
      "max": 10
    },
    {
      "label": "Day 4 (Deurali 2070 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 5 (Pokhara 822 m)",
      "min": 9,
      "max": 23
    }
  ],
  "panchase": [
    {
      "label": "Day 1 (Bumdi 1520 m)",
      "min": 7,
      "max": 20
    },
    {
      "label": "Day 2 (Panchase Bhanjyang 2065 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 3 (Panchase Peak 2500 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 4 (Bhadaure 1670 m)",
      "min": 6,
      "max": 19
    },
    {
      "label": "Day 5 (Pokhara 822 m)",
      "min": 9,
      "max": 23
    }
  ],
  "nar_phu": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Dharapani 1960 m)",
      "min": 3,
      "max": 16
    },
    {
      "label": "Day 5 (Meta 3560 m)",
      "min": -6,
      "max": 8
    },
    {
      "label": "Day 6 (Phu Village 4080 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 9 (Nar Village 4110 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 10 (Kang La 5320 m / Ngawal)",
      "min": -22,
      "max": -2
    },
    {
      "label": "Day 13 (Thorong Phedi 4450 m)",
      "min": -18,
      "max": 0
    },
    {
      "label": "Day 14 (Thorong La 5416 m / Muktinath)",
      "min": -24,
      "max": -4
    },
    {
      "label": "Day 16 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "gosaikunda": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Dhunche 1960 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 3 (Sing Gompa 3330 m)",
      "min": -4,
      "max": 11
    },
    {
      "label": "Day 4 (Gosaikunda 4380 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 5 (Laurebina La 4610 m)",
      "min": -15,
      "max": 2
    },
    {
      "label": "Day 6 (Kutumsang 2470 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 7 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "helambu": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Chisapani 2165 m)",
      "min": 3,
      "max": 17
    },
    {
      "label": "Day 4 (Kutumsang 2470 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 5 (Thadepati 3650 m)",
      "min": -5,
      "max": 9
    },
    {
      "label": "Day 6 (Tarkeghyang 2600 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 7 (Shermathang 2590 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 8 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 9 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "tamang_heritage": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Syabrubesi 1460 m)",
      "min": 6,
      "max": 20
    },
    {
      "label": "Day 3 (Gatlang 2238 m)",
      "min": 3,
      "max": 16
    },
    {
      "label": "Day 4 (Tatopani 2607 m)",
      "min": 1,
      "max": 14
    },
    {
      "label": "Day 5 (Nagthali 3165 m)",
      "min": -2,
      "max": 11
    },
    {
      "label": "Day 6 (Briddim 2229 m)",
      "min": 3,
      "max": 16
    },
    {
      "label": "Day 8 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "ruby_valley": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Gatlang 2238 m)",
      "min": 3,
      "max": 16
    },
    {
      "label": "Day 4 (Somdang 3270 m)",
      "min": -3,
      "max": 10
    },
    {
      "label": "Day 5 (Pangsang Pass 3842 m)",
      "min": -8,
      "max": 6
    },
    {
      "label": "Day 6 (Tipling 2078 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 8 (Darkha 1380 m)",
      "min": 7,
      "max": 21
    },
    {
      "label": "Day 9 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "kanchenjunga": [
    {
      "label": "Day 1 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 4 (Chirwa 1270 m)",
      "min": 8,
      "max": 21
    },
    {
      "label": "Day 8 (Ghunsa 3475 m)",
      "min": -6,
      "max": 8
    },
    {
      "label": "Day 10 (Khambachen 4050 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 13 (Pangpema 5143 m)",
      "min": -22,
      "max": -3
    },
    {
      "label": "Day 16 (Sele Le 4290 m)",
      "min": -15,
      "max": 2
    },
    {
      "label": "Day 18 (Ramche 4580 m)",
      "min": -18,
      "max": 0
    },
    {
      "label": "Day 20 (Yamphudin 2100 m)",
      "min": 4,
      "max": 16
    },
    {
      "label": "Day 24 (Kathmandu 1355 m)",
      "min": 5,
      "max": 19
    }
  ],
  "makalu": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 4 (Seduwa 1500 m)",
      "min": 7,
      "max": 20
    },
    {
      "label": "Day 8 (Khongma Danda 3500 m)",
      "min": -5,
      "max": 9
    },
    {
      "label": "Day 9 (Shipton La 4210 m)",
      "min": -12,
      "max": 3
    },
    {
      "label": "Day 11 (Yangri Kharka 3557 m)",
      "min": -7,
      "max": 7
    },
    {
      "label": "Day 13 (Makalu BC 4870 m)",
      "min": -19,
      "max": -1
    },
    {
      "label": "Day 17 (Num 1560 m)",
      "min": 7,
      "max": 20
    },
    {
      "label": "Day 18 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "rolwaling": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Simigaon 2019 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 6 (Beding 3690 m)",
      "min": -7,
      "max": 7
    },
    {
      "label": "Day 8 (Na Gaon 4180 m)",
      "min": -12,
      "max": 3
    },
    {
      "label": "Day 10 (Tsho Rolpa 4540 m)",
      "min": -16,
      "max": 1
    },
    {
      "label": "Day 13 (Tashi Lapcha 5755 m)",
      "min": -28,
      "max": -6
    },
    {
      "label": "Day 15 (Thame 3820 m)",
      "min": -9,
      "max": 6
    },
    {
      "label": "Day 16 (Namche 3440 m)",
      "min": -6,
      "max": 9
    },
    {
      "label": "Day 19 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "rara_lake": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Nepalgunj 150 m)",
      "min": 14,
      "max": 29
    },
    {
      "label": "Day 4 (Jumla 2370 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 5 (Jaljala Pass 3585 m)",
      "min": -5,
      "max": 9
    },
    {
      "label": "Day 6 (Sinja / Botan 2600 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 8 (Rara Lake 2990 m)",
      "min": -2,
      "max": 13
    },
    {
      "label": "Day 10 (Chuchemara 4039 m)",
      "min": -9,
      "max": 6
    },
    {
      "label": "Day 12 (Ghurchi Lagna 3480 m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 13 (Tharamara 3280 m)",
      "min": -3,
      "max": 11
    },
    {
      "label": "Day 16 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "chitwan": [
    {
      "label": "Day 1 AM (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    },
    {
      "label": "Day 1 PM (Sauraha 150 m)",
      "min": 19,
      "max": 31
    },
    {
      "label": "Day 2 AM (Rapti River 150 m)",
      "min": 19,
      "max": 32
    },
    {
      "label": "Day 2 PM (Core Safari 165 m)",
      "min": 20,
      "max": 32
    },
    {
      "label": "Day 3 AM (Bird Walk 155 m)",
      "min": 18,
      "max": 31
    },
    {
      "label": "Day 3 PM (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    }
  ],
  "ktm-heritage": [
    {
      "label": "Day 1 (Kathmandu 1355 m)",
      "min": 13,
      "max": 25
    },
    {
      "label": "Day 2 AM (Swayambhu 1420 m)",
      "min": 12,
      "max": 25
    },
    {
      "label": "Day 2 PM (Pashupati 1325 m)",
      "min": 13,
      "max": 26
    },
    {
      "label": "Day 3 AM (Patan 1350 m)",
      "min": 13,
      "max": 26
    },
    {
      "label": "Day 3 PM (Bhaktapur 1401 m)",
      "min": 12,
      "max": 25
    },
    {
      "label": "Day 4 (Departure 1355 m)",
      "min": 13,
      "max": 25
    }
  ],
  "golden-triangle": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    },
    {
      "label": "Day 2 (Valley Heritage 1401 m)",
      "min": 13,
      "max": 25
    },
    {
      "label": "Day 3 (Chitwan 150 m)",
      "min": 19,
      "max": 31
    },
    {
      "label": "Day 4 (Jungle Safari 165 m)",
      "min": 19,
      "max": 32
    },
    {
      "label": "Day 5 (Pokhara 822 m)",
      "min": 16,
      "max": 28
    },
    {
      "label": "Day 6 (Sarangkot 1600 m)",
      "min": 11,
      "max": 24
    },
    {
      "label": "Day 7 (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    },
    {
      "label": "Day 8 (Departure 1400 m)",
      "min": 13,
      "max": 25
    }
  ],
  "nagarkot": [
    {
      "label": "Day 1 AM (Bhaktapur 1401 m)",
      "min": 12,
      "max": 25
    },
    {
      "label": "Day 1 Eve (Nagarkot 2175 m)",
      "min": 8,
      "max": 19
    },
    {
      "label": "Day 2 AM (Sunrise Tower 2195 m)",
      "min": 7,
      "max": 18
    },
    {
      "label": "Day 2 PM (Changu Narayan 1541 m)",
      "min": 11,
      "max": 23
    },
    {
      "label": "Day 3 (Kathmandu 1355 m)",
      "min": 13,
      "max": 25
    }
  ],
  "heli-tour": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    },
    {
      "label": "Day 2 AM (Kala Patthar 5545 m)",
      "min": -12,
      "max": 1
    },
    {
      "label": "Day 2 Brunch (Everest View 3880 m)",
      "min": 0,
      "max": 12
    },
    {
      "label": "Day 3 AM (Annapurna BC 4130 m)",
      "min": -2,
      "max": 10
    },
    {
      "label": "Day 4 (Pokhara Spa 822 m)",
      "min": 16,
      "max": 28
    },
    {
      "label": "Day 5 (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    }
  ],
  "pokhara": [
    {
      "label": "Day 1 AM (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    },
    {
      "label": "Day 1 PM (Pokhara 822 m)",
      "min": 16,
      "max": 28
    },
    {
      "label": "Day 2 AM (Sarangkot 1600 m)",
      "min": 11,
      "max": 23
    },
    {
      "label": "Day 2 PM (Phewa Lake 822 m)",
      "min": 16,
      "max": 28
    },
    {
      "label": "Day 3 (Peace Pagoda 1113 m)",
      "min": 14,
      "max": 26
    },
    {
      "label": "Day 4 (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    }
  ],
  "lumbini": [
    {
      "label": "Day 1 AM (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    },
    {
      "label": "Day 1 PM (Lumbini 150 m)",
      "min": 19,
      "max": 32
    },
    {
      "label": "Day 2 AM (Maya Devi 150 m)",
      "min": 19,
      "max": 32
    },
    {
      "label": "Day 2 PM (Monastic Zone 150 m)",
      "min": 19,
      "max": 32
    },
    {
      "label": "Day 3 (Tilaurakot 165 m)",
      "min": 18,
      "max": 31
    },
    {
      "label": "Day 4 (Kathmandu 1400 m)",
      "min": 13,
      "max": 25
    }
  ],
  "annapurna_sanctuary": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Pokhara 910 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 3 (Ulleri 1960 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 4 (Ghorepani 2850 m)",
      "min": 0,
      "max": 13
    },
    {
      "label": "Day 5 (Tadapani 2500 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 6 (Sinuwa 2360 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 7 (Deurali 3230 m)",
      "min": -6,
      "max": 8
    },
    {
      "label": "Day 8 (ABC 4130 m)",
      "min": -14,
      "max": 2
    },
    {
      "label": "Day 9 (Bamboo 2310 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 10 (Pokhara 910 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 11 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 12 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "poon_hill_abc": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Pokhara 910 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 3 (Ulleri 1960 m)",
      "min": 4,
      "max": 17
    },
    {
      "label": "Day 4 (Ghorepani 2850 m)",
      "min": 0,
      "max": 13
    },
    {
      "label": "Day 5 (Tadapani 2500 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 6 (Sinuwa 2360 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 7 (Deurali 3230 m)",
      "min": -6,
      "max": 8
    },
    {
      "label": "Day 8 (ABC 4130 m)",
      "min": -14,
      "max": 2
    },
    {
      "label": "Day 9 (Bamboo 2310 m)",
      "min": 2,
      "max": 15
    },
    {
      "label": "Day 10 (Pokhara 910 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 11 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 12 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "annapurna_circuit_tilicho": [
    {
      "label": "Day 1 (Kathmandu 1300 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Chame 2710 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 3 (Lower Pisang 3185 m)",
      "min": -8,
      "max": 8
    },
    {
      "label": "Day 4 (Manang 3500 m)",
      "min": -12,
      "max": 6
    },
    {
      "label": "Day 5 (Manang Acclim 3500 m)",
      "min": -12,
      "max": 6
    },
    {
      "label": "Day 6 (Yak Kharka 4018 m)",
      "min": -16,
      "max": 2
    },
    {
      "label": "Day 7 (Thorong Phedi 4450 m)",
      "min": -20,
      "max": -2
    },
    {
      "label": "Day 8 (Thorong La 5416 m / Muktinath)",
      "min": -24,
      "max": -4
    },
    {
      "label": "Day 9 (Jomsom 2720 m)",
      "min": -2,
      "max": 14
    },
    {
      "label": "Day 10 (Tatopani 1190 m)",
      "min": 8,
      "max": 23
    },
    {
      "label": "Day 11 (Ghorepani 2860 m)",
      "min": -4,
      "max": 12
    },
    {
      "label": "Day 12 (Poon Hill 3210 m / Pokhara)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 13 (Kathmandu 1300 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 14 (Departure 1300 m)",
      "min": 5,
      "max": 19
    }
  ],
  "ebc_luxury": [
    {
      "label": "Day 1 (1300 m / 4265 ft)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (2651 m / 8697 ft)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 3 (3440 m / 11286 ft)",
      "min": -15,
      "max": 6
    },
    {
      "label": "Day 4 (3700 m / 12139 ft)",
      "min": -15,
      "max": 6
    },
    {
      "label": "Day 5 (3956 m / 12979 ft)",
      "min": -17,
      "max": 5
    },
    {
      "label": "Day 6 (4380 m / 14370 ft)",
      "min": -25,
      "max": -5
    },
    {
      "label": "Day 7 (4380 m / 14370 ft)",
      "min": -25,
      "max": -5
    },
    {
      "label": "Day 8 (4938 m / 16200 ft)",
      "min": -20,
      "max": 0
    },
    {
      "label": "Day 9 (5160 m / 16929 ft)",
      "min": -20,
      "max": -3
    },
    {
      "label": "Day 10 (4371 m / 14340 ft)",
      "min": -15,
      "max": 4
    },
    {
      "label": "Day 11 (3440 m / 11286 ft)",
      "min": -15,
      "max": 6
    },
    {
      "label": "Day 12 (2860 m / 9383 ft)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 13 (1300 m / 4265 ft)",
      "min": 5,
      "max": 19
    }
  ],
  "ebc_cho_la": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Phakding 2610 m)",
      "min": -8,
      "max": 12
    },
    {
      "label": "Day 3 (Namche 3440 m)",
      "min": -14,
      "max": 7
    },
    {
      "label": "Day 5 (Dole 4110 m)",
      "min": -18,
      "max": 3
    },
    {
      "label": "Day 7 (Gokyo 4790 m)",
      "min": -24,
      "max": -2
    },
    {
      "label": "Day 8 (Gokyo Ri 5357 m)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 10 (Cho La 5420 m / Lobuche)",
      "min": -27,
      "max": -5
    },
    {
      "label": "Day 12 (Everest BC 5364 m)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 13 (Kala Patthar 5545 m)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 15 (Namche 3440 m)",
      "min": -14,
      "max": 7
    },
    {
      "label": "Day 16 (Lukla 2860 m)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 18 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "gokyo_chola": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Phakding 2610 m)",
      "min": -8,
      "max": 12
    },
    {
      "label": "Day 3 (Namche 3440 m)",
      "min": -14,
      "max": 7
    },
    {
      "label": "Day 5 (Dole 4110 m)",
      "min": -18,
      "max": 3
    },
    {
      "label": "Day 7 (Gokyo 4790 m)",
      "min": -24,
      "max": -2
    },
    {
      "label": "Day 8 (Gokyo Ri 5357 m)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 10 (Cho La 5420 m / Lobuche)",
      "min": -27,
      "max": -5
    },
    {
      "label": "Day 12 (Everest BC 5364 m)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 13 (Kala Patthar 5545 m)",
      "min": -26,
      "max": -4
    },
    {
      "label": "Day 15 (Namche 3440 m)",
      "min": -14,
      "max": 7
    },
    {
      "label": "Day 16 (Lukla 2860 m)",
      "min": -10,
      "max": 11
    },
    {
      "label": "Day 18 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "manaslu_tsum": [
    {
      "label": "Day 1 (Machha Khola 900 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 2 (Jagat 1340 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 3 (Deng 1860 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 4 (Namrung 2630 m)",
      "min": 0,
      "max": 14
    },
    {
      "label": "Day 5 (Lho 3180 m)",
      "min": -4,
      "max": 10
    },
    {
      "label": "Day 6 (Samagaon 3530 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 7 (Samagaon Acclim 3530 m)",
      "min": -8,
      "max": 7
    },
    {
      "label": "Day 8 (Samdo 3860 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 9 (Samdo Acclim 3860 m)",
      "min": -12,
      "max": 4
    },
    {
      "label": "Day 10 (Dharamsala 4460 m)",
      "min": -18,
      "max": -2
    },
    {
      "label": "Day 11 (Larkya La 5106 m / Bimthang)",
      "min": -22,
      "max": -4
    },
    {
      "label": "Day 12 (Dharapani 1860 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 13 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 14 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "tsum_valley": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Kathmandu Prep 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Soti Khola 710 m)",
      "min": 11,
      "max": 25
    },
    {
      "label": "Day 4 (Machha Khola 900 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 5 (Jagat 1340 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 6 (Lokpa 2240 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 7 (Chumling 2386 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 8 (Chhokang Paro 3010 m)",
      "min": -3,
      "max": 11
    },
    {
      "label": "Day 9 (Nile 3361 m)",
      "min": -6,
      "max": 8
    },
    {
      "label": "Day 10 (Mu Gompa 3700 m)",
      "min": -10,
      "max": 5
    },
    {
      "label": "Day 11 (Rachen Gompa 3240 m)",
      "min": -5,
      "max": 9
    },
    {
      "label": "Day 12 (Chumling 2386 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 13 (Lokpa 2240 m)",
      "min": 2,
      "max": 16
    },
    {
      "label": "Day 14 (Jagat 1340 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 15 (Lapubesi 880 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 16 (Arughat Bazar 608 m)",
      "min": 11,
      "max": 25
    },
    {
      "label": "Day 17 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 18 (Departure 1400 m)",
      "min": 5,
      "max": 19
    }
  ],
  "lower_mustang": [
    {
      "label": "Day 1 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 2 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 3 (Pokhara 822 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 4 (Tikhedhunga 1540 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 5 (Ghorepani 2874 m)",
      "min": 0,
      "max": 13
    },
    {
      "label": "Day 6 (Poon Hill / Tatopani 1190 m)",
      "min": 8,
      "max": 22
    },
    {
      "label": "Day 7 (Ghasa 2010 m)",
      "min": 3,
      "max": 17
    },
    {
      "label": "Day 8 (Tukuche 2590 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 9 (Kagbeni 2810 m)",
      "min": 0,
      "max": 14
    },
    {
      "label": "Day 10 (Muktinath 3800 m)",
      "min": -6,
      "max": 10
    },
    {
      "label": "Day 11 (Jomsom 2720 m)",
      "min": 1,
      "max": 15
    },
    {
      "label": "Day 12 (Pokhara 822 m)",
      "min": 10,
      "max": 24
    },
    {
      "label": "Day 13 (Kathmandu 1400 m)",
      "min": 5,
      "max": 19
    },
    {
      "label": "Day 14 (Farewell 1400 m)",
      "min": 5,
      "max": 19
    }
  ]
};

export const WEATHER_MONTH_OFFSETS: Record<string, number> = {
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
