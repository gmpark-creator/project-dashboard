// OSM © OpenStreetMap contributors, ODbL.
export default {
  "version": "pier7-site-plan-v1.1",
  "generated": "2026-11-14",
  "status": "설계 2단계 초판 + 배후 건물을 피하는 진입 동선 보정. 측량이 아니다",
  "frame": {
    "origin": {
      "what": "72번·73번 선석이 만나는 안벽 모서리",
      "lat": 35.122901,
      "lon": 129.065367
    },
    "axes": "+x = 남쪽 안벽을 따라 74번 쪽, -z = 서쪽 안벽을 따라 71번 쪽, +z = 남쪽 바다, y = 높이",
    "gridBearingDeg": 23.7,
    "xBearingDeg": 113.7
  },
  "satelliteFit": {
    "image": "Google Earth 2023-05-17 (박사 PPT)",
    "controlPoints": [
      {
        "name": "남서 안벽 모서리",
        "residualM": 5.8
      },
      {
        "name": "남동 안벽 모서리",
        "residualM": 8.6
      },
      {
        "name": "동쪽 물양장 모서리",
        "residualM": 11.4
      },
      {
        "name": "창고 중심",
        "residualM": 5.4
      },
      {
        "name": "흰 지붕 건물 중심",
        "residualM": 3.8
      }
    ]
  },
  "measured": {
    "westQuayStraightM": 295.5,
    "southQuayM": 332.9,
    "eastEdgeM": 200,
    "outlineAreaM2": 90999,
    "officialAreaM2": 91175,
    "naverPolygonM2": 107334.9,
    "ownerNaverLineM": 295.3
  },
  "official": {
    "areaM2": 91175,
    "berthingCapacity": "15,000DWT×1, 10,000DWT×1, 5,000DWT×2",
    "equipment": "하버 크레인 100톤 4기 · 갠트리 크레인 13열 2기 · 트랜스퍼 크레인 5단 10열 2기 · 리치스태커 45톤 7기 · 지게차 32톤 1기·20톤 1기",
    "source": "인터지스 북항 7부두 인프라·장비 현황(sources/operator-*.jpg)"
  },
  "outline": {
    "polygon": [
      [
        0,
        0
      ],
      [
        333,
        0
      ],
      [
        379,
        -195
      ],
      [
        264,
        -195
      ],
      [
        264,
        -262
      ],
      [
        105,
        -270
      ],
      [
        105,
        -291
      ],
      [
        0,
        -295
      ]
    ],
    "basis": "osm+satellite",
    "tolM": 10
  },
  "quay": {
    "topHeightM": 3,
    "heightBasis": "estimate",
    "southWest": [
      0,
      0
    ],
    "southEast": [
      332.9,
      0
    ],
    "westEnd": [
      0,
      -295
    ],
    "basinCorner": [
      378.6,
      -194.7
    ],
    "eastEdgeNote": "남동 모서리에서 물양장 모서리까지 비스듬한 변(안벽이 아니라 호안). 위성사진과는 북쪽 끝에서 약 10m 어긋난다"
  },
  "berths": [
    {
      "no": 72,
      "edge": "west",
      "officialLengthM": 200,
      "depthM": 9.8,
      "from": [
        0,
        0
      ],
      "to": [
        0,
        -200
      ],
      "basis": "official+osm",
      "hrsd": "접안 가능"
    },
    {
      "no": 71,
      "edge": "west",
      "officialLengthM": 139,
      "depthM": 7.5,
      "from": [
        0,
        -200
      ],
      "to": [
        0,
        -295.5
      ],
      "sceneLengthM": 95.5,
      "basis": "official+osm",
      "hrsd": "접안 불가",
      "open": "공식 길이 139m가 직선 안벽의 남은 길이(95.5m)보다 길다. 북쪽은 해안선이 꺾이고 고가도로가 바다 위로 지나가 배가 설 수 없다. 139m가 어디서 어디까지인지 미확정"
    },
    {
      "no": 73,
      "edge": "south",
      "officialLengthM": 200,
      "depthM": 10.8,
      "from": [
        0,
        0
      ],
      "to": [
        200,
        0
      ],
      "basis": "official+osm",
      "hrsd": "접안 가능"
    },
    {
      "no": 74,
      "edge": "south",
      "officialLengthM": 135,
      "depthM": 10.1,
      "from": [
        200,
        0
      ],
      "to": [
        332.9,
        0
      ],
      "sceneLengthM": 132.9,
      "basis": "official+osm",
      "hrsd": "접안 불가",
      "open": "공식 135m, 지도상 남은 길이 132.9m(차이는 지도 오차 범위)"
    }
  ],
  "elevatedRoad": {
    "lines": [
      {
        "id": 165550383,
        "name": "우암고가로",
        "kind": "trunk",
        "elevated": true,
        "line": [
          [
            207.7,
            -281
          ],
          [
            155.4,
            -285.5
          ],
          [
            120.1,
            -289.3
          ],
          [
            82.9,
            -297.8
          ],
          [
            54.1,
            -308.5
          ],
          [
            15.8,
            -328
          ],
          [
            -21.4,
            -353.5
          ],
          [
            -42.6,
            -373.8
          ],
          [
            -80.7,
            -426.7
          ],
          [
            -112.5,
            -484.7
          ],
          [
            -155.9,
            -563.8
          ],
          [
            -180,
            -604
          ],
          [
            -197.7,
            -629.6
          ],
          [
            -235.7,
            -661.6
          ],
          [
            -267.8,
            -673.9
          ],
          [
            -319.7,
            -672.3
          ],
          [
            -353.6,
            -658.9
          ]
        ]
      },
      {
        "id": 165550387,
        "name": "동서고가로",
        "kind": "trunk",
        "elevated": true,
        "line": [
          [
            -201.4,
            -606.6
          ],
          [
            -116.5,
            -451.9
          ],
          [
            -91.4,
            -410.2
          ],
          [
            -73,
            -387.4
          ],
          [
            -49.9,
            -361.5
          ],
          [
            -15.6,
            -331.1
          ],
          [
            8.6,
            -315.2
          ],
          [
            58.8,
            -291.4
          ],
          [
            91,
            -281.6
          ],
          [
            111.9,
            -277.3
          ]
        ]
      },
      {
        "id": 165550388,
        "name": "우암고가로",
        "kind": "trunk",
        "elevated": true,
        "line": [
          [
            -344.7,
            -653.1
          ],
          [
            -313.7,
            -661.9
          ],
          [
            -277.8,
            -662
          ],
          [
            -239.4,
            -646.2
          ],
          [
            -208.3,
            -615.1
          ],
          [
            -148.7,
            -504.4
          ],
          [
            -114.6,
            -439.4
          ],
          [
            -98.7,
            -409.9
          ],
          [
            -80.8,
            -385.7
          ],
          [
            -55.6,
            -356
          ],
          [
            -29.7,
            -333.1
          ],
          [
            15.3,
            -301.9
          ],
          [
            43.8,
            -288.3
          ],
          [
            78.5,
            -275.6
          ],
          [
            135.6,
            -266.8
          ],
          [
            167.5,
            -264.8
          ],
          [
            207.5,
            -266.5
          ],
          [
            235.2,
            -273.9
          ]
        ]
      },
      {
        "id": 165551475,
        "name": "동서고가로",
        "kind": "trunk",
        "elevated": true,
        "line": [
          [
            100.6,
            -287.8
          ],
          [
            56.7,
            -301.6
          ],
          [
            16.2,
            -320.9
          ],
          [
            -16.5,
            -342.4
          ],
          [
            -46.3,
            -368.9
          ],
          [
            -75.3,
            -404.1
          ],
          [
            -91.4,
            -427.8
          ],
          [
            -110.9,
            -460.4
          ],
          [
            -184.3,
            -601.2
          ]
        ]
      },
      {
        "id": 165551476,
        "name": "동서고가로",
        "kind": "trunk",
        "elevated": true,
        "line": [
          [
            111.9,
            -277.3
          ],
          [
            169.8,
            -271.1
          ],
          [
            206.9,
            -271.8
          ],
          [
            235.2,
            -273.9
          ],
          [
            285.6,
            -279
          ]
        ]
      },
      {
        "id": 165551793,
        "name": "동서고가로",
        "kind": "trunk",
        "elevated": true,
        "line": [
          [
            783.3,
            -330.2
          ],
          [
            591.3,
            -315.4
          ],
          [
            461.4,
            -303.3
          ],
          [
            315.6,
            -290.8
          ],
          [
            207.7,
            -281
          ],
          [
            169.4,
            -279.4
          ],
          [
            113.4,
            -285.5
          ],
          [
            100.6,
            -287.8
          ]
        ]
      }
    ],
    "deckHeightM": 14,
    "deckWidthM": 11,
    "heightBasis": "estimate",
    "basis": "osm",
    "tolM": 6
  },
  "streets": {
    "lines": [
      {
        "id": 165499007,
        "name": "우암로",
        "kind": "secondary",
        "elevated": false,
        "line": [
          [
            768.4,
            -549.9
          ],
          [
            737.3,
            -539.4
          ],
          [
            706.1,
            -530.6
          ],
          [
            623.1,
            -521.9
          ],
          [
            578.9,
            -519.9
          ],
          [
            547.6,
            -515.6
          ],
          [
            509,
            -505.2
          ],
          [
            472.6,
            -490.3
          ],
          [
            446.2,
            -478.7
          ],
          [
            367.3,
            -444
          ],
          [
            311.7,
            -419.5
          ],
          [
            278.5,
            -406.4
          ],
          [
            248.6,
            -395.6
          ],
          [
            209.3,
            -393.6
          ],
          [
            169.4,
            -400.8
          ],
          [
            101.9,
            -427.4
          ],
          [
            59.5,
            -448.9
          ],
          [
            27.3,
            -475.1
          ],
          [
            -0.4,
            -514.6
          ],
          [
            -24.2,
            -589.3
          ],
          [
            -41.2,
            -638.8
          ],
          [
            -65.6,
            -678.6
          ]
        ]
      },
      {
        "id": 165501099,
        "name": "우암로",
        "kind": "secondary",
        "elevated": false,
        "line": [
          [
            -73.7,
            -673.7
          ],
          [
            -55.1,
            -646.2
          ],
          [
            -40.1,
            -614.2
          ],
          [
            -17.9,
            -533.2
          ],
          [
            -1.7,
            -500.9
          ],
          [
            20.7,
            -471.5
          ],
          [
            53.6,
            -442.2
          ],
          [
            95.1,
            -420.5
          ],
          [
            169.6,
            -392.1
          ],
          [
            217.4,
            -384
          ],
          [
            257.2,
            -387.6
          ],
          [
            296.1,
            -402.5
          ],
          [
            371.5,
            -434.7
          ],
          [
            459.2,
            -474.6
          ],
          [
            507.7,
            -495.7
          ],
          [
            568.3,
            -509.7
          ],
          [
            676.9,
            -518.7
          ],
          [
            708.6,
            -522
          ],
          [
            739.9,
            -531.2
          ]
        ]
      }
    ],
    "basis": "osm"
  },
  "gate": {
    "main": {
      "name": "인터지스 정문",
      "x": 135,
      "z": -386,
      "basis": "satellite",
      "tolM": 20
    },
    "yardEntrance": {
      "name": "야드 출입구",
      "x": 100,
      "z": -262,
      "basis": "diagram",
      "tolM": 25
    },
    "route": [
      [
        135,
        -386
      ],
      [
        109,
        -386
      ],
      [
        109,
        -340
      ],
      [
        102,
        -300
      ],
      [
        100,
        -262
      ]
    ],
    "routeBasis": "estimate",
    "routeNote": "Codex v1.1: 원래 대각선 경로가 OSM 배후 건물(1230901252)을 관통하여 서쪽 통로로 꺾었다. 원본 v1은 site-plan.fable-v1.json에 보존."
  },
  "facilities": [
    {
      "name": "창고(파랑 지붕)",
      "x0": 114,
      "x1": 189,
      "z0": -251,
      "z1": -197,
      "basis": "satellite",
      "tolM": 10,
      "heightM": 12,
      "heightBasis": "estimate"
    },
    {
      "name": "사무실(1층 CFS · 2층 CY)",
      "x0": 136,
      "x1": 165,
      "z0": -255,
      "z1": -250,
      "basis": "satellite",
      "tolM": 10,
      "heightM": 7,
      "heightBasis": "estimate",
      "diagram": true
    },
    {
      "name": "CFS 작업장(서)",
      "x0": 100,
      "x1": 114,
      "z0": -250,
      "z1": -199,
      "basis": "diagram",
      "tolM": 15
    },
    {
      "name": "CFS 작업장(동)",
      "x0": 189,
      "x1": 204,
      "z0": -249,
      "z1": -198,
      "basis": "diagram",
      "tolM": 15
    },
    {
      "name": "1CY GATE(파랑 캐노피)",
      "x0": 231,
      "x1": 255,
      "z0": -256,
      "z1": -247,
      "basis": "satellite",
      "tolM": 10,
      "heightM": 6,
      "heightBasis": "estimate",
      "diagram": true
    },
    {
      "name": "2CY 수리장(어두운 지붕)",
      "x0": 45,
      "x1": 75,
      "z0": -263,
      "z1": -237,
      "basis": "satellite",
      "tolM": 10,
      "heightM": 8,
      "heightBasis": "estimate",
      "diagram": true
    },
    {
      "name": "일반 화물 야적(흰 덮개 화물)",
      "x0": 301,
      "x1": 363,
      "z0": -171,
      "z1": -31,
      "basis": "satellite",
      "tolM": 10
    },
    {
      "name": "구획선 바닥(동쪽)",
      "x0": 267,
      "x1": 300,
      "z0": -198,
      "z1": -31,
      "basis": "satellite",
      "tolM": 10
    }
  ],
  "buildings": {
    "list": [
      {
        "osmId": 1230901257,
        "footprint": [
          [
            351.8,
            -386.1
          ],
          [
            356,
            -315.2
          ],
          [
            313.9,
            -312.7
          ],
          [
            313.2,
            -323.4
          ],
          [
            305.1,
            -322.9
          ],
          [
            301.6,
            -383
          ]
        ],
        "centre": [
          328.8,
          -349.4
        ],
        "areaM2": 3484
      },
      {
        "osmId": 801799627,
        "footprint": [
          [
            177.5,
            -206.2
          ],
          [
            115.9,
            -206.2
          ],
          [
            116,
            -246.5
          ],
          [
            177.6,
            -246.5
          ]
        ],
        "centre": [
          146.8,
          -226.3
        ],
        "areaM2": 2482
      },
      {
        "osmId": 801799626,
        "footprint": [
          [
            279.1,
            -325.9
          ],
          [
            230,
            -322.3
          ],
          [
            226.8,
            -367.6
          ],
          [
            275.9,
            -371.3
          ]
        ],
        "centre": [
          253,
          -346.8
        ],
        "areaM2": 2238
      },
      {
        "osmId": 1230901252,
        "footprint": [
          [
            159.8,
            -379.6
          ],
          [
            162.9,
            -324.7
          ],
          [
            138.7,
            -323.3
          ],
          [
            138,
            -335.9
          ],
          [
            123.9,
            -335.1
          ],
          [
            121.6,
            -377.4
          ]
        ],
        "centre": [
          142.3,
          -351.5
        ],
        "areaM2": 1929
      },
      {
        "osmId": 1230901256,
        "footprint": [
          [
            172.8,
            -294.7
          ],
          [
            171.7,
            -314.9
          ],
          [
            217.9,
            -317.6
          ],
          [
            219,
            -297.4
          ]
        ],
        "centre": [
          195.4,
          -306.1
        ],
        "areaM2": 936
      },
      {
        "osmId": 1230901253,
        "footprint": [
          [
            137.2,
            -294.2
          ],
          [
            123.2,
            -294.1
          ],
          [
            123.2,
            -333.7
          ],
          [
            137.1,
            -333.7
          ]
        ],
        "centre": [
          130.2,
          -313.9
        ],
        "areaM2": 552
      },
      {
        "osmId": 1230901251,
        "footprint": [
          [
            91.4,
            -393.4
          ],
          [
            91.2,
            -370.1
          ],
          [
            75,
            -370.2
          ],
          [
            75.1,
            -384.3
          ],
          [
            69.7,
            -384.4
          ],
          [
            69.7,
            -393.5
          ]
        ],
        "centre": [
          80.6,
          -381.8
        ],
        "areaM2": 427
      },
      {
        "osmId": 1230901255,
        "footprint": [
          [
            196.3,
            -365.2
          ],
          [
            215.3,
            -366.4
          ],
          [
            216.5,
            -345.9
          ],
          [
            197.5,
            -344.7
          ]
        ],
        "centre": [
          206.4,
          -355.5
        ],
        "areaM2": 391
      },
      {
        "osmId": 1230901254,
        "footprint": [
          [
            184.6,
            -344
          ],
          [
            183.4,
            -367.5
          ],
          [
            194.6,
            -368
          ],
          [
            195.8,
            -344.6
          ]
        ],
        "centre": [
          189.6,
          -356
        ],
        "areaM2": 263
      },
      {
        "osmId": 1230901250,
        "footprint": [
          [
            72.7,
            -326.1
          ],
          [
            72.8,
            -336.9
          ],
          [
            84,
            -336.9
          ],
          [
            84,
            -341
          ],
          [
            89.1,
            -341
          ],
          [
            89,
            -326
          ]
        ],
        "centre": [
          80.9,
          -333.5
        ],
        "areaM2": 198
      }
    ],
    "basis": "osm"
  },
  "yardBlocks": [
    {
      "name": "A",
      "x0": 227,
      "x1": 263,
      "z0": -208,
      "z1": -43,
      "basis": "satellite",
      "tolM": 10,
      "use": "트랜스퍼 크레인(노랑 RTG) 블록. 배치도의 A1(북)~A25(남), T/C",
      "stackAxis": "z",
      "diagram": true
    },
    {
      "name": "B",
      "x0": 191,
      "x1": 217,
      "z0": -160,
      "z1": -32,
      "basis": "satellite",
      "tolM": 10,
      "use": "컨테이너 열",
      "stackAxis": "z",
      "diagram": true,
      "nameFit": "배치도 순서(동→서 A·B·C·D·E/F·G)로 붙인 이름. 확인 필요"
    },
    {
      "name": "C",
      "x0": 158,
      "x1": 178,
      "z0": -160,
      "z1": -76,
      "basis": "satellite",
      "tolM": 10,
      "use": "컨테이너 열",
      "stackAxis": "z",
      "diagram": true,
      "nameFit": "위와 같음"
    },
    {
      "name": "D",
      "x0": 125,
      "x1": 145,
      "z0": -158,
      "z1": -76,
      "basis": "satellite",
      "tolM": 10,
      "use": "컨테이너 열",
      "stackAxis": "z",
      "diagram": true,
      "nameFit": "위와 같음"
    },
    {
      "name": "E·F",
      "x0": 78,
      "x1": 114,
      "z0": -161,
      "z1": -62,
      "basis": "satellite",
      "tolM": 10,
      "use": "맞붙은 두 열(배치도에서 E와 F가 붙어 있다)",
      "stackAxis": "z",
      "diagram": true,
      "nameFit": "위와 같음"
    },
    {
      "name": "G",
      "x0": 26,
      "x1": 62,
      "z0": -192,
      "z1": -71,
      "basis": "satellite",
      "tolM": 10,
      "use": "서쪽 큰 열(파랑 PANDA 컨테이너가 많다)",
      "stackAxis": "z",
      "diagram": true,
      "nameFit": "위와 같음"
    },
    {
      "name": "J",
      "x0": 205,
      "x1": 215,
      "z0": -249,
      "z1": -183,
      "basis": "satellite",
      "tolM": 10,
      "use": "창고 동쪽의 좁은 열",
      "stackAxis": "z",
      "diagram": true
    },
    {
      "name": "M",
      "x0": 85,
      "x1": 100,
      "z0": -266,
      "z1": -207,
      "basis": "satellite",
      "tolM": 10,
      "use": "창고 서쪽 열(M7·M9·M11)",
      "stackAxis": "z",
      "diagram": true
    },
    {
      "name": "J·M 가로 줄",
      "x0": 84,
      "x1": 215,
      "z0": -184,
      "z1": -166,
      "basis": "satellite",
      "tolM": 10,
      "use": "창고 남쪽에 동서로 놓인 짧은 줄 3개(사이는 통로)",
      "stackAxis": "x",
      "diagram": true
    },
    {
      "name": "H 냉동",
      "x0": 95,
      "x1": 135,
      "z0": -70,
      "z1": -35,
      "basis": "estimate",
      "tolM": 25,
      "use": "냉동 컨테이너 블록. 위치는 배치도상 「남쪽 가운데」에 맞춘 추정",
      "diagram": true
    },
    {
      "name": "T",
      "x0": 79,
      "x1": 188,
      "z0": -19,
      "z1": -4,
      "basis": "satellite",
      "tolM": 15,
      "use": "73번 선석 뒤 에이프런 쪽 줄",
      "stackAxis": "x",
      "diagram": true
    },
    {
      "name": "I·L·O",
      "x0": 199,
      "x1": 259,
      "z0": -18,
      "z1": -3,
      "basis": "satellite",
      "tolM": 15,
      "use": "74번 선석 뒤 에이프런 쪽 줄",
      "stackAxis": "x",
      "diagram": true
    },
    {
      "name": "R",
      "x0": 6,
      "x1": 26,
      "z0": -195,
      "z1": -20,
      "basis": "diagram",
      "tolM": 20,
      "use": "72번 선석 쪽 안벽 열. 2023 위성사진에서는 비어 있는 에이프런이다(크레인 작업 공간). 쌓지 말고 바닥 표시만 권장"
    },
    {
      "name": "S",
      "x0": 6,
      "x1": 26,
      "z0": -290,
      "z1": -205,
      "basis": "diagram",
      "tolM": 20,
      "use": "71번 선석 쪽 안벽 열. 위와 같음"
    }
  ],
  "equipment": {
    "quayGantry": [
      {
        "name": "갠트리 크레인 1(빨강)",
        "x": 279.1,
        "z": -9.3,
        "basis": "satellite",
        "tolM": 10,
        "count": "공식 2기(13열)"
      },
      {
        "name": "갠트리 크레인 2(빨강)",
        "x": 306.3,
        "z": -8.3,
        "basis": "satellite",
        "tolM": 10,
        "count": "공식 2기(13열)"
      }
    ],
    "transferCrane": [
      {
        "name": "트랜스퍼 크레인 1(노랑)",
        "x": 242.4,
        "z": -221.2,
        "basis": "satellite",
        "tolM": 10,
        "count": "공식 2기(5단 10열)",
        "spanAlong": "x"
      },
      {
        "name": "트랜스퍼 크레인 2(노랑)",
        "x": 247.7,
        "z": -33.5,
        "basis": "satellite",
        "tolM": 10,
        "count": "공식 2기(5단 10열)",
        "spanAlong": "x"
      }
    ],
    "harbourCrane": [
      {
        "name": "하버 크레인(72번)",
        "x": 8,
        "z": -113.2,
        "basis": "satellite",
        "tolM": 10,
        "count": "공식 4기(100톤)"
      },
      {
        "name": "하버 크레인(73번 서)",
        "x": 87.4,
        "z": -13.5,
        "basis": "satellite",
        "tolM": 10,
        "count": "공식 4기(100톤)"
      },
      {
        "name": "하버 크레인(73번 동)",
        "x": 141.7,
        "z": -14.6,
        "basis": "satellite",
        "tolM": 10,
        "count": "공식 4기(100톤)"
      },
      {
        "name": "하버 크레인(71번)",
        "x": 14,
        "z": -245,
        "basis": "estimate",
        "tolM": 30,
        "count": "공식 4기(100톤)"
      }
    ],
    "counts": {
      "reachStacker": "45톤 7기",
      "forklift": "32톤 1기, 20톤 1기",
      "basis": "official"
    }
  },
  "aprons": {
    "westWidthM": 26,
    "southWidthM": 20,
    "basis": "satellite",
    "tolM": 8
  },
  "neighbours": {
    "pier5": {
      "name": "건너편 제5부두(서쪽)",
      "facingQuay": [
        [
          -561.4,
          836.7
        ],
        [
          -241.8,
          -409.2
        ]
      ],
      "craneRailCount": 6,
      "basis": "osm"
    },
    "eastBasin": {
      "name": "동쪽 물양장",
      "northShore": [
        [
          378.6,
          -194.7
        ],
        [
          508.1,
          -195.8
        ],
        [
          675.9,
          -209
        ]
      ],
      "basis": "osm"
    }
  }
};
