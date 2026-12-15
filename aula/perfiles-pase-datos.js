// Resumen agregado de la temporada 2017/18.
window.PERFILES_PASE = {
  "temporada": "LaLiga 2017/18",
  "resumen": {
    "partidos": 380,
    "equipos_partido_excluidos": 2
  },
  "pases_modelados": 317897,
  "min_minutos": 900,
  "min_pases": 100,
  "prior": 200,
  "estabilidad_temporal": {
    "fecha_corte": "2018-02-28",
    "jugadores": 250,
    "min_minutos_periodo": 450,
    "min_pases_periodo": 50,
    "spearman_ajustada": 0.787,
    "spearman_acierto_bruto": 0.696,
    "por_rol": {
      "DF": {
        "jugadores": 94,
        "spearman_ajustada": 0.777,
        "spearman_acierto_bruto": 0.716
      },
      "FW": {
        "jugadores": 47,
        "spearman_ajustada": 0.692,
        "spearman_acierto_bruto": 0.627
      },
      "GK": {
        "jugadores": 20,
        "spearman_ajustada": 0.764,
        "spearman_acierto_bruto": 0.764
      },
      "MD": {
        "jugadores": 89,
        "spearman_ajustada": 0.773,
        "spearman_acierto_bruto": 0.71
      }
    }
  },
  "evaluacion_contexto": {
    "origen": {
      "brier": 0.13561,
      "log_loss": 0.43923,
      "auc": 0.62652
    },
    "contexto": {
      "brier": 0.11223,
      "log_loss": 0.36905,
      "auc": 0.78832
    },
    "diferencia_brier_por_partido": -0.02383,
    "intervalo_95": [
      -0.02458,
      -0.02313
    ],
    "partidos": 380,
    "remuestras": 3000
  },
  "estabilidad_contexto": {
    "fecha_corte": "2018-02-28",
    "jugadores": 250,
    "min_minutos_periodo": 450,
    "min_pases_periodo": 50,
    "spearman_ajustada": 0.708,
    "spearman_acierto_bruto": 0.285,
    "por_rol": {
      "DF": {
        "jugadores": 94,
        "spearman_ajustada": 0.432,
        "spearman_acierto_bruto": 0.194
      },
      "FW": {
        "jugadores": 47,
        "spearman_ajustada": 0.386,
        "spearman_acierto_bruto": 0.187
      },
      "GK": {
        "jugadores": 20,
        "spearman_ajustada": 0.759,
        "spearman_acierto_bruto": -0.568
      },
      "MD": {
        "jugadores": 89,
        "spearman_ajustada": 0.586,
        "spearman_acierto_bruto": 0.288
      }
    }
  },
  "evaluacion_rival": {
    "contexto": {
      "brier": 0.11223,
      "log_loss": 0.36905,
      "auc": 0.78832
    },
    "rival": {
      "brier": 0.11214,
      "log_loss": 0.36866,
      "auc": 0.78939
    },
    "diferencia_brier_por_partido": -9e-05,
    "intervalo_95": [
      -0.00017,
      -2e-05
    ],
    "partidos": 380,
    "remuestras": 3000
  },
  "estabilidad_rival": {
    "fecha_corte": "2018-02-28",
    "jugadores": 250,
    "min_minutos_periodo": 450,
    "min_pases_periodo": 50,
    "spearman_ajustada": 0.719,
    "spearman_acierto_bruto": 0.295,
    "por_rol": {
      "DF": {
        "jugadores": 94,
        "spearman_ajustada": 0.43,
        "spearman_acierto_bruto": 0.2
      },
      "FW": {
        "jugadores": 47,
        "spearman_ajustada": 0.424,
        "spearman_acierto_bruto": 0.206
      },
      "GK": {
        "jugadores": 20,
        "spearman_ajustada": 0.746,
        "spearman_acierto_bruto": -0.55
      },
      "MD": {
        "jugadores": 89,
        "spearman_ajustada": 0.613,
        "spearman_acierto_bruto": 0.318
      }
    }
  },
  "sensibilidad_prior": {
    "GK": {
      "0": {
        "correlacion": 0.988,
        "coincidencias_10": 10,
        "total": 10
      },
      "500": {
        "correlacion": 0.991,
        "coincidencias_10": 10,
        "total": 10
      }
    },
    "DF": {
      "0": {
        "correlacion": 0.997,
        "coincidencias_10": 8,
        "total": 10
      },
      "500": {
        "correlacion": 0.998,
        "coincidencias_10": 8,
        "total": 10
      }
    },
    "MD": {
      "0": {
        "correlacion": 0.996,
        "coincidencias_10": 9,
        "total": 10
      },
      "500": {
        "correlacion": 0.997,
        "coincidencias_10": 10,
        "total": 10
      }
    },
    "FW": {
      "0": {
        "correlacion": 0.994,
        "coincidencias_10": 9,
        "total": 10
      },
      "500": {
        "correlacion": 0.997,
        "coincidencias_10": 10,
        "total": 10
      }
    }
  },
  "perfiles": [
    {
      "nombre": "J. Guidetti",
      "rol": "FW",
      "minutos": 1339,
      "equipos": [
        "Deportivo Alavés",
        "Celta de Vigo"
      ],
      "partidos": 25,
      "pases": 360,
      "acierto": 73.89,
      "diferencia": -7.12,
      "ajustada": -5.65,
      "intervalo": [
        -8.43,
        -2.79
      ],
      "avances_90": 4.37,
      "pases_90": 24.2,
      "zonas": [
        4.72,
        46.39,
        48.89
      ],
      "ajustada_contexto": -2.98,
      "intervalo_contexto": [
        -5.14,
        -0.68
      ]
    },
    {
      "nombre": "R. Rosales",
      "rol": "DF",
      "minutos": 3035,
      "equipos": [
        "Málaga"
      ],
      "partidos": 34,
      "pases": 1424,
      "acierto": 76.69,
      "diferencia": -4.29,
      "ajustada": -3.74,
      "intervalo": [
        -6.2,
        -1.5
      ],
      "avances_90": 12.54,
      "pases_90": 42.23,
      "zonas": [
        29.21,
        46.07,
        24.72
      ],
      "ajustada_contexto": -0.16,
      "intervalo_contexto": [
        -2.12,
        1.63
      ]
    },
    {
      "nombre": "Guaita",
      "rol": "GK",
      "minutos": 2970,
      "equipos": [
        "Getafe"
      ],
      "partidos": 33,
      "pases": 519,
      "acierto": 76.49,
      "diferencia": -4.33,
      "ajustada": -2.18,
      "intervalo": [
        -4.84,
        0.7
      ],
      "avances_90": 10.97,
      "pases_90": 15.73,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 11.62,
      "intervalo_contexto": [
        8.93,
        14.7
      ]
    },
    {
      "nombre": "Jordi Alba",
      "rol": "DF",
      "minutos": 2744,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 33,
      "pases": 2089,
      "acierto": 86.12,
      "diferencia": 6.61,
      "ajustada": 6.05,
      "intervalo": [
        4.14,
        7.7
      ],
      "avances_90": 12.69,
      "pases_90": 68.52,
      "zonas": [
        23.07,
        41.69,
        35.23
      ],
      "ajustada_contexto": -0.13,
      "intervalo_contexto": [
        -1.58,
        1.13
      ]
    },
    {
      "nombre": "Barragán",
      "rol": "DF",
      "minutos": 2377,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 29,
      "pases": 1350,
      "acierto": 82.52,
      "diferencia": 3.19,
      "ajustada": 2.8,
      "intervalo": [
        0.35,
        4.91
      ],
      "avances_90": 10.72,
      "pases_90": 51.11,
      "zonas": [
        23.78,
        45.33,
        30.89
      ],
      "ajustada_contexto": 0.21,
      "intervalo_contexto": [
        -1.75,
        2.0
      ]
    },
    {
      "nombre": "Víctor Ruíz",
      "rol": "DF",
      "minutos": 2417,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 27,
      "pases": 1333,
      "acierto": 88.52,
      "diferencia": 2.65,
      "ajustada": 2.33,
      "intervalo": [
        -0.56,
        4.64
      ],
      "avances_90": 18.28,
      "pases_90": 49.64,
      "zonas": [
        62.49,
        35.78,
        1.73
      ],
      "ajustada_contexto": 1.75,
      "intervalo_contexto": [
        -0.32,
        3.35
      ]
    },
    {
      "nombre": "É. Banega",
      "rol": "MD",
      "minutos": 2396,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 31,
      "pases": 2038,
      "acierto": 86.7,
      "diferencia": 1.32,
      "ajustada": 1.23,
      "intervalo": [
        -0.53,
        3.02
      ],
      "avances_90": 24.98,
      "pases_90": 76.55,
      "zonas": [
        16.88,
        61.87,
        21.25
      ],
      "ajustada_contexto": 0.54,
      "intervalo_contexto": [
        -0.97,
        1.92
      ]
    },
    {
      "nombre": "Canales",
      "rol": "MD",
      "minutos": 1923,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 36,
      "pases": 1129,
      "acierto": 85.56,
      "diferencia": 3.33,
      "ajustada": 2.87,
      "intervalo": [
        0.96,
        4.84
      ],
      "avances_90": 10.02,
      "pases_90": 52.84,
      "zonas": [
        8.95,
        48.45,
        42.6
      ],
      "ajustada_contexto": -0.62,
      "intervalo_contexto": [
        -2.38,
        1.07
      ]
    },
    {
      "nombre": "Dani Parejo",
      "rol": "MD",
      "minutos": 3007,
      "equipos": [
        "Valencia"
      ],
      "partidos": 34,
      "pases": 2153,
      "acierto": 87.55,
      "diferencia": 1.24,
      "ajustada": 1.16,
      "intervalo": [
        -0.35,
        2.48
      ],
      "avances_90": 22.39,
      "pases_90": 64.44,
      "zonas": [
        21.27,
        63.63,
        15.1
      ],
      "ajustada_contexto": 0.26,
      "intervalo_contexto": [
        -0.99,
        1.52
      ]
    },
    {
      "nombre": "Portu",
      "rol": "MD",
      "minutos": 3012,
      "equipos": [
        "Girona"
      ],
      "partidos": 37,
      "pases": 619,
      "acierto": 75.93,
      "diferencia": -0.43,
      "ajustada": -0.26,
      "intervalo": [
        -2.67,
        2.26
      ],
      "avances_90": 2.84,
      "pases_90": 18.5,
      "zonas": [
        6.46,
        33.44,
        60.1
      ],
      "ajustada_contexto": -0.56,
      "intervalo_contexto": [
        -2.86,
        1.68
      ]
    },
    {
      "nombre": "Aduriz",
      "rol": "FW",
      "minutos": 2145,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 33,
      "pases": 426,
      "acierto": 72.07,
      "diferencia": -8.07,
      "ajustada": -6.45,
      "intervalo": [
        -9.76,
        -3.24
      ],
      "avances_90": 2.22,
      "pases_90": 17.87,
      "zonas": [
        4.23,
        44.6,
        51.17
      ],
      "ajustada_contexto": -5.82,
      "intervalo_contexto": [
        -8.94,
        -2.85
      ]
    },
    {
      "nombre": "P. Piatti",
      "rol": "FW",
      "minutos": 1749,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 30,
      "pases": 551,
      "acierto": 72.05,
      "diferencia": -6.41,
      "ajustada": -5.5,
      "intervalo": [
        -8.44,
        -2.76
      ],
      "avances_90": 3.7,
      "pases_90": 28.35,
      "zonas": [
        9.44,
        40.11,
        50.45
      ],
      "ajustada_contexto": -2.53,
      "intervalo_contexto": [
        -5.86,
        0.52
      ]
    },
    {
      "nombre": "Adán",
      "rol": "GK",
      "minutos": 2700,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 30,
      "pases": 872,
      "acierto": 84.06,
      "diferencia": 5.03,
      "ajustada": 4.73,
      "intervalo": [
        1.91,
        7.67
      ],
      "avances_90": 19.17,
      "pases_90": 29.07,
      "zonas": [
        99.89,
        0.0,
        0.11
      ],
      "ajustada_contexto": 2.85,
      "intervalo_contexto": [
        0.79,
        4.97
      ]
    },
    {
      "nombre": "Fernando Pacheco",
      "rol": "GK",
      "minutos": 3357,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 38,
      "pases": 497,
      "acierto": 78.67,
      "diferencia": -1.03,
      "ajustada": 0.24,
      "intervalo": [
        -2.39,
        2.47
      ],
      "avances_90": 9.01,
      "pases_90": 13.32,
      "zonas": [
        99.4,
        0.6,
        0.0
      ],
      "ajustada_contexto": 9.86,
      "intervalo_contexto": [
        7.45,
        12.21
      ]
    },
    {
      "nombre": "Nacho",
      "rol": "DF",
      "minutos": 2070,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 26,
      "pases": 1080,
      "acierto": 90.46,
      "diferencia": 7.12,
      "ajustada": 6.04,
      "intervalo": [
        4.85,
        7.31
      ],
      "avances_90": 13.3,
      "pases_90": 46.96,
      "zonas": [
        40.37,
        44.17,
        15.46
      ],
      "ajustada_contexto": 0.38,
      "intervalo_contexto": [
        -0.64,
        1.44
      ]
    },
    {
      "nombre": "Sergio Ramos",
      "rol": "DF",
      "minutos": 2289,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 26,
      "pases": 1777,
      "acierto": 91.45,
      "diferencia": 6.05,
      "ajustada": 5.46,
      "intervalo": [
        3.86,
        7.07
      ],
      "avances_90": 31.69,
      "pases_90": 69.87,
      "zonas": [
        48.9,
        45.47,
        5.63
      ],
      "ajustada_contexto": 1.11,
      "intervalo_contexto": [
        -0.22,
        2.51
      ]
    },
    {
      "nombre": "R. Varane",
      "rol": "DF",
      "minutos": 2324,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 27,
      "pases": 1264,
      "acierto": 91.53,
      "diferencia": 6.21,
      "ajustada": 5.39,
      "intervalo": [
        3.65,
        7.03
      ],
      "avances_90": 16.77,
      "pases_90": 48.95,
      "zonas": [
        52.22,
        43.67,
        4.11
      ],
      "ajustada_contexto": 0.6,
      "intervalo_contexto": [
        -0.89,
        2.03
      ]
    },
    {
      "nombre": "Marcelo",
      "rol": "DF",
      "minutos": 2263,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 28,
      "pases": 1704,
      "acierto": 81.04,
      "diferencia": 2.23,
      "ajustada": 2.01,
      "intervalo": [
        0.02,
        3.77
      ],
      "avances_90": 18.33,
      "pases_90": 67.77,
      "zonas": [
        16.78,
        41.61,
        41.61
      ],
      "ajustada_contexto": -0.97,
      "intervalo_contexto": [
        -2.6,
        0.54
      ]
    },
    {
      "nombre": "Granero",
      "rol": "MD",
      "minutos": 1222,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 24,
      "pases": 633,
      "acierto": 88.31,
      "diferencia": 3.91,
      "ajustada": 3.04,
      "intervalo": [
        0.84,
        4.86
      ],
      "avances_90": 10.53,
      "pases_90": 46.62,
      "zonas": [
        18.48,
        55.29,
        26.22
      ],
      "ajustada_contexto": 3.01,
      "intervalo_contexto": [
        0.83,
        4.89
      ]
    },
    {
      "nombre": "K. Benzema",
      "rol": "FW",
      "minutos": 2153,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 32,
      "pases": 834,
      "acierto": 83.81,
      "diferencia": 3.44,
      "ajustada": 2.19,
      "intervalo": [
        -0.17,
        4.39
      ],
      "avances_90": 5.23,
      "pases_90": 34.86,
      "zonas": [
        2.52,
        39.57,
        57.91
      ],
      "ajustada_contexto": -4.65,
      "intervalo_contexto": [
        -6.51,
        -2.85
      ]
    },
    {
      "nombre": "Cristiano Ronaldo",
      "rol": "FW",
      "minutos": 2297,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 27,
      "pases": 727,
      "acierto": 81.84,
      "diferencia": 3.13,
      "ajustada": 1.81,
      "intervalo": [
        0.16,
        3.34
      ],
      "avances_90": 4.66,
      "pases_90": 28.48,
      "zonas": [
        2.61,
        34.39,
        63.0
      ],
      "ajustada_contexto": -4.37,
      "intervalo_contexto": [
        -6.18,
        -2.65
      ]
    },
    {
      "nombre": "Juanfran",
      "rol": "DF",
      "minutos": 3059,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 35,
      "pases": 1517,
      "acierto": 75.41,
      "diferencia": -3.72,
      "ajustada": -3.26,
      "intervalo": [
        -5.0,
        -1.65
      ],
      "avances_90": 12.27,
      "pases_90": 44.63,
      "zonas": [
        28.48,
        42.32,
        29.2
      ],
      "ajustada_contexto": 0.49,
      "intervalo_contexto": [
        -1.01,
        2.05
      ]
    },
    {
      "nombre": "Oier",
      "rol": "GK",
      "minutos": 2250,
      "equipos": [
        "Levante"
      ],
      "partidos": 25,
      "pases": 350,
      "acierto": 76.0,
      "diferencia": -2.75,
      "ajustada": -0.51,
      "intervalo": [
        -3.4,
        1.88
      ],
      "avances_90": 10.04,
      "pases_90": 14.0,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 6.56,
      "intervalo_contexto": [
        4.28,
        8.64
      ]
    },
    {
      "nombre": "Bartra",
      "rol": "DF",
      "minutos": 1421,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 16,
      "pases": 1026,
      "acierto": 88.11,
      "diferencia": 1.5,
      "ajustada": 1.28,
      "intervalo": [
        -0.13,
        2.67
      ],
      "avances_90": 22.36,
      "pases_90": 64.98,
      "zonas": [
        48.73,
        48.05,
        3.22
      ],
      "ajustada_contexto": -0.2,
      "intervalo_contexto": [
        -1.45,
        0.98
      ]
    },
    {
      "nombre": "Sergi Gómez",
      "rol": "DF",
      "minutos": 2682,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 33,
      "pases": 1574,
      "acierto": 91.8,
      "diferencia": 6.37,
      "ajustada": 5.67,
      "intervalo": [
        4.41,
        6.77
      ],
      "avances_90": 16.71,
      "pases_90": 52.82,
      "zonas": [
        57.62,
        40.47,
        1.91
      ],
      "ajustada_contexto": 3.06,
      "intervalo_contexto": [
        1.99,
        4.07
      ]
    },
    {
      "nombre": "Montoya",
      "rol": "DF",
      "minutos": 2152,
      "equipos": [
        "Valencia"
      ],
      "partidos": 25,
      "pases": 1006,
      "acierto": 80.91,
      "diferencia": -0.28,
      "ajustada": -0.2,
      "intervalo": [
        -2.79,
        2.05
      ],
      "avances_90": 10.04,
      "pases_90": 42.07,
      "zonas": [
        27.44,
        50.4,
        22.17
      ],
      "ajustada_contexto": -0.01,
      "intervalo_contexto": [
        -2.09,
        1.97
      ]
    },
    {
      "nombre": "Muniesa",
      "rol": "DF",
      "minutos": 1129,
      "equipos": [
        "Girona"
      ],
      "partidos": 13,
      "pases": 589,
      "acierto": 83.87,
      "diferencia": -1.13,
      "ajustada": -0.79,
      "intervalo": [
        -3.82,
        2.14
      ],
      "avances_90": 16.5,
      "pases_90": 46.95,
      "zonas": [
        49.07,
        46.69,
        4.24
      ],
      "ajustada_contexto": 0.04,
      "intervalo_contexto": [
        -3.47,
        3.36
      ]
    },
    {
      "nombre": "Piqué",
      "rol": "DF",
      "minutos": 2633,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 30,
      "pases": 1718,
      "acierto": 91.91,
      "diferencia": 7.05,
      "ajustada": 6.34,
      "intervalo": [
        5.42,
        7.24
      ],
      "avances_90": 20.17,
      "pases_90": 58.72,
      "zonas": [
        50.17,
        46.04,
        3.78
      ],
      "ajustada_contexto": 1.94,
      "intervalo_contexto": [
        1.14,
        2.78
      ]
    },
    {
      "nombre": "Sergio Busquets",
      "rol": "MD",
      "minutos": 2600,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 31,
      "pases": 2068,
      "acierto": 91.92,
      "diferencia": 5.06,
      "ajustada": 4.64,
      "intervalo": [
        3.55,
        5.63
      ],
      "avances_90": 21.12,
      "pases_90": 71.58,
      "zonas": [
        22.63,
        63.64,
        13.73
      ],
      "ajustada_contexto": 0.55,
      "intervalo_contexto": [
        -0.46,
        1.45
      ]
    },
    {
      "nombre": "Sergi Roberto",
      "rol": "DF",
      "minutos": 2230,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 30,
      "pases": 1615,
      "acierto": 90.53,
      "diferencia": 9.98,
      "ajustada": 8.91,
      "intervalo": [
        7.55,
        10.29
      ],
      "avances_90": 13.36,
      "pases_90": 65.18,
      "zonas": [
        19.32,
        45.02,
        35.67
      ],
      "ajustada_contexto": 2.29,
      "intervalo_contexto": [
        1.14,
        3.45
      ]
    },
    {
      "nombre": "Iniesta",
      "rol": "MD",
      "minutos": 1844,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 30,
      "pases": 1506,
      "acierto": 88.38,
      "diferencia": 4.33,
      "ajustada": 3.86,
      "intervalo": [
        2.28,
        5.4
      ],
      "avances_90": 17.86,
      "pases_90": 73.5,
      "zonas": [
        9.03,
        54.45,
        36.52
      ],
      "ajustada_contexto": 0.78,
      "intervalo_contexto": [
        -0.45,
        1.97
      ]
    },
    {
      "nombre": "Cristian Tello",
      "rol": "FW",
      "minutos": 1687,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 32,
      "pases": 691,
      "acierto": 78.29,
      "diferencia": -2.96,
      "ajustada": -2.97,
      "intervalo": [
        -6.1,
        -0.19
      ],
      "avances_90": 4.91,
      "pases_90": 36.86,
      "zonas": [
        10.42,
        47.47,
        42.11
      ],
      "ajustada_contexto": -5.67,
      "intervalo_contexto": [
        -7.88,
        -3.65
      ]
    },
    {
      "nombre": "L. Messi",
      "rol": "FW",
      "minutos": 2996,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 36,
      "pases": 1787,
      "acierto": 82.15,
      "diferencia": -0.42,
      "ajustada": -0.68,
      "intervalo": [
        -2.24,
        1.03
      ],
      "avances_90": 13.55,
      "pases_90": 53.68,
      "zonas": [
        2.13,
        43.93,
        53.95
      ],
      "ajustada_contexto": -3.83,
      "intervalo_contexto": [
        -5.09,
        -2.75
      ]
    },
    {
      "nombre": "A. Guardado",
      "rol": "MD",
      "minutos": 2264,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 29,
      "pases": 1420,
      "acierto": 86.97,
      "diferencia": 2.34,
      "ajustada": 2.09,
      "intervalo": [
        0.02,
        3.82
      ],
      "avances_90": 12.52,
      "pases_90": 56.45,
      "zonas": [
        15.63,
        61.9,
        22.46
      ],
      "ajustada_contexto": 0.48,
      "intervalo_contexto": [
        -1.56,
        2.17
      ]
    },
    {
      "nombre": "Arrizabalaga",
      "rol": "GK",
      "minutos": 2700,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 30,
      "pases": 698,
      "acierto": 85.67,
      "diferencia": 6.31,
      "ajustada": 5.66,
      "intervalo": [
        3.2,
        7.88
      ],
      "avances_90": 17.97,
      "pases_90": 23.27,
      "zonas": [
        99.71,
        0.29,
        0.0
      ],
      "ajustada_contexto": 11.84,
      "intervalo_contexto": [
        9.6,
        13.86
      ]
    },
    {
      "nombre": "Raúl Fernández",
      "rol": "GK",
      "minutos": 990,
      "equipos": [
        "Levante"
      ],
      "partidos": 11,
      "pases": 144,
      "acierto": 80.56,
      "diferencia": 0.47,
      "ajustada": 2.18,
      "intervalo": [
        -0.12,
        4.26
      ],
      "avances_90": 9.73,
      "pases_90": 13.09,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 9.78,
      "intervalo_contexto": [
        7.32,
        12.14
      ]
    },
    {
      "nombre": "Ramalho",
      "rol": "DF",
      "minutos": 2297,
      "equipos": [
        "Girona"
      ],
      "partidos": 26,
      "pases": 852,
      "acierto": 84.51,
      "diferencia": -0.04,
      "ajustada": 0.01,
      "intervalo": [
        -2.16,
        2.23
      ],
      "avances_90": 11.6,
      "pases_90": 33.38,
      "zonas": [
        52.0,
        42.72,
        5.28
      ],
      "ajustada_contexto": 1.24,
      "intervalo_contexto": [
        -0.75,
        3.25
      ]
    },
    {
      "nombre": "Saborit",
      "rol": "DF",
      "minutos": 1430,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 19,
      "pases": 539,
      "acierto": 77.92,
      "diferencia": -3.8,
      "ajustada": -2.72,
      "intervalo": [
        -5.76,
        0.05
      ],
      "avances_90": 7.11,
      "pases_90": 33.92,
      "zonas": [
        26.72,
        52.32,
        20.96
      ],
      "ajustada_contexto": -0.25,
      "intervalo_contexto": [
        -2.69,
        2.16
      ]
    },
    {
      "nombre": "San José",
      "rol": "MD",
      "minutos": 2157,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 26,
      "pases": 939,
      "acierto": 83.39,
      "diferencia": -2.87,
      "ajustada": -2.31,
      "intervalo": [
        -4.29,
        -0.5
      ],
      "avances_90": 10.72,
      "pases_90": 39.18,
      "zonas": [
        19.17,
        66.13,
        14.7
      ],
      "ajustada_contexto": -1.5,
      "intervalo_contexto": [
        -3.54,
        0.45
      ]
    },
    {
      "nombre": "Iturraspe",
      "rol": "MD",
      "minutos": 1903,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 30,
      "pases": 1096,
      "acierto": 85.68,
      "diferencia": -0.13,
      "ajustada": -0.07,
      "intervalo": [
        -2.18,
        2.0
      ],
      "avances_90": 13.86,
      "pases_90": 51.83,
      "zonas": [
        20.16,
        64.6,
        15.24
      ],
      "ajustada_contexto": 1.15,
      "intervalo_contexto": [
        -1.11,
        3.39
      ]
    },
    {
      "nombre": "Susaeta",
      "rol": "MD",
      "minutos": 2268,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 34,
      "pases": 854,
      "acierto": 81.03,
      "diferencia": 0.01,
      "ajustada": 0.06,
      "intervalo": [
        -1.97,
        1.98
      ],
      "avances_90": 5.4,
      "pases_90": 33.89,
      "zonas": [
        9.72,
        45.67,
        44.61
      ],
      "ajustada_contexto": -0.3,
      "intervalo_contexto": [
        -2.23,
        1.53
      ]
    },
    {
      "nombre": "De Marcos",
      "rol": "DF",
      "minutos": 1660,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 21,
      "pases": 749,
      "acierto": 76.23,
      "diferencia": -2.09,
      "ajustada": -1.61,
      "intervalo": [
        -4.27,
        0.87
      ],
      "avances_90": 8.13,
      "pases_90": 40.61,
      "zonas": [
        14.15,
        47.4,
        38.45
      ],
      "ajustada_contexto": 0.21,
      "intervalo_contexto": [
        -2.02,
        2.48
      ]
    },
    {
      "nombre": "Ibai Gómez",
      "rol": "MD",
      "minutos": 2326,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 34,
      "pases": 791,
      "acierto": 75.73,
      "diferencia": -6.3,
      "ajustada": -4.97,
      "intervalo": [
        -7.56,
        -2.37
      ],
      "avances_90": 6.69,
      "pases_90": 30.61,
      "zonas": [
        14.41,
        50.19,
        35.4
      ],
      "ajustada_contexto": -0.13,
      "intervalo_contexto": [
        -2.28,
        2.11
      ]
    },
    {
      "nombre": "Sergio Asenjo",
      "rol": "GK",
      "minutos": 2070,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 23,
      "pases": 334,
      "acierto": 81.74,
      "diferencia": 3.73,
      "ajustada": 3.61,
      "intervalo": [
        0.79,
        6.49
      ],
      "avances_90": 9.52,
      "pases_90": 14.52,
      "zonas": [
        99.7,
        0.3,
        0.0
      ],
      "ajustada_contexto": 4.81,
      "intervalo_contexto": [
        1.88,
        7.77
      ]
    },
    {
      "nombre": "D. Godín",
      "rol": "DF",
      "minutos": 2553,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 30,
      "pases": 1145,
      "acierto": 88.91,
      "diferencia": 3.13,
      "ajustada": 2.7,
      "intervalo": [
        0.31,
        4.76
      ],
      "avances_90": 15.41,
      "pases_90": 40.36,
      "zonas": [
        55.55,
        43.06,
        1.4
      ],
      "ajustada_contexto": 2.77,
      "intervalo_contexto": [
        1.04,
        4.32
      ]
    },
    {
      "nombre": "Filipe Luis",
      "rol": "DF",
      "minutos": 1659,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 20,
      "pases": 974,
      "acierto": 83.78,
      "diferencia": 2.19,
      "ajustada": 1.85,
      "intervalo": [
        -0.8,
        4.38
      ],
      "avances_90": 12.15,
      "pases_90": 52.84,
      "zonas": [
        24.33,
        50.31,
        25.36
      ],
      "ajustada_contexto": 1.59,
      "intervalo_contexto": [
        -0.72,
        3.8
      ]
    },
    {
      "nombre": "Gabi",
      "rol": "MD",
      "minutos": 2347,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 34,
      "pases": 1609,
      "acierto": 86.76,
      "diferencia": 0.8,
      "ajustada": 0.74,
      "intervalo": [
        -1.08,
        2.36
      ],
      "avances_90": 17.18,
      "pases_90": 61.7,
      "zonas": [
        20.14,
        66.87,
        12.99
      ],
      "ajustada_contexto": 0.69,
      "intervalo_contexto": [
        -0.73,
        1.93
      ]
    },
    {
      "nombre": "Koke",
      "rol": "MD",
      "minutos": 2764,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 35,
      "pases": 1935,
      "acierto": 85.68,
      "diferencia": 1.88,
      "ajustada": 1.73,
      "intervalo": [
        0.06,
        3.27
      ],
      "avances_90": 14.13,
      "pases_90": 63.01,
      "zonas": [
        14.37,
        58.09,
        27.55
      ],
      "ajustada_contexto": 1.54,
      "intervalo_contexto": [
        -0.15,
        2.96
      ]
    },
    {
      "nombre": "Juanfran",
      "rol": "DF",
      "minutos": 1308,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 17,
      "pases": 534,
      "acierto": 82.4,
      "diferencia": 4.32,
      "ajustada": 3.2,
      "intervalo": [
        0.92,
        5.14
      ],
      "avances_90": 8.46,
      "pases_90": 36.74,
      "zonas": [
        24.34,
        43.07,
        32.58
      ],
      "ajustada_contexto": 1.71,
      "intervalo_contexto": [
        -0.14,
        3.5
      ]
    },
    {
      "nombre": "Adrián López",
      "rol": "FW",
      "minutos": 2347,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 30,
      "pases": 843,
      "acierto": 74.5,
      "diferencia": -4.72,
      "ajustada": -4.39,
      "intervalo": [
        -7.56,
        -1.31
      ],
      "avances_90": 4.68,
      "pases_90": 32.33,
      "zonas": [
        10.56,
        40.57,
        48.87
      ],
      "ajustada_contexto": -3.68,
      "intervalo_contexto": [
        -6.25,
        -1.41
      ]
    },
    {
      "nombre": "Sergio Rico",
      "rol": "GK",
      "minutos": 2155,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 24,
      "pases": 391,
      "acierto": 84.65,
      "diferencia": 6.5,
      "ajustada": 5.45,
      "intervalo": [
        2.79,
        8.02
      ],
      "avances_90": 10.23,
      "pases_90": 16.33,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 4.47,
      "intervalo_contexto": [
        2.43,
        6.3
      ]
    },
    {
      "nombre": "Coke",
      "rol": "DF",
      "minutos": 1386,
      "equipos": [
        "Levante"
      ],
      "partidos": 17,
      "pases": 538,
      "acierto": 76.58,
      "diferencia": -3.65,
      "ajustada": -2.61,
      "intervalo": [
        -4.95,
        -0.54
      ],
      "avances_90": 10.39,
      "pases_90": 34.94,
      "zonas": [
        29.37,
        44.8,
        25.84
      ],
      "ajustada_contexto": 1.1,
      "intervalo_contexto": [
        -1.71,
        3.39
      ]
    },
    {
      "nombre": "Luna",
      "rol": "DF",
      "minutos": 1931,
      "equipos": [
        "Levante"
      ],
      "partidos": 22,
      "pases": 726,
      "acierto": 71.9,
      "diferencia": -8.5,
      "ajustada": -6.62,
      "intervalo": [
        -9.74,
        -3.3
      ],
      "avances_90": 10.02,
      "pases_90": 33.84,
      "zonas": [
        36.5,
        39.67,
        23.83
      ],
      "ajustada_contexto": -1.5,
      "intervalo_contexto": [
        -4.37,
        1.39
      ]
    },
    {
      "nombre": "Fernando Navarro",
      "rol": "DF",
      "minutos": 1042,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 15,
      "pases": 429,
      "acierto": 82.52,
      "diferencia": -0.2,
      "ajustada": -0.07,
      "intervalo": [
        -1.98,
        1.98
      ],
      "avances_90": 12.01,
      "pases_90": 37.05,
      "zonas": [
        38.93,
        45.92,
        15.15
      ],
      "ajustada_contexto": 1.18,
      "intervalo_contexto": [
        -0.62,
        2.89
      ]
    },
    {
      "nombre": "Alexis",
      "rol": "DF",
      "minutos": 2181,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 28,
      "pases": 590,
      "acierto": 80.17,
      "diferencia": -3.7,
      "ajustada": -2.71,
      "intervalo": [
        -5.51,
        -0.22
      ],
      "avances_90": 8.34,
      "pases_90": 24.35,
      "zonas": [
        58.81,
        35.25,
        5.93
      ],
      "ajustada_contexto": 1.31,
      "intervalo_contexto": [
        -1.38,
        3.57
      ]
    },
    {
      "nombre": "Juan Cala",
      "rol": "DF",
      "minutos": 1800,
      "equipos": [
        "Getafe"
      ],
      "partidos": 20,
      "pases": 551,
      "acierto": 72.96,
      "diferencia": -13.14,
      "ajustada": -9.59,
      "intervalo": [
        -12.55,
        -6.59
      ],
      "avances_90": 10.6,
      "pases_90": 27.55,
      "zonas": [
        58.44,
        39.2,
        2.36
      ],
      "ajustada_contexto": 0.44,
      "intervalo_contexto": [
        -2.17,
        3.05
      ]
    },
    {
      "nombre": "Campaña",
      "rol": "MD",
      "minutos": 2667,
      "equipos": [
        "Levante"
      ],
      "partidos": 34,
      "pases": 1472,
      "acierto": 85.05,
      "diferencia": 0.9,
      "ajustada": 0.83,
      "intervalo": [
        -0.88,
        2.37
      ],
      "avances_90": 14.21,
      "pases_90": 49.67,
      "zonas": [
        19.29,
        57.2,
        23.51
      ],
      "ajustada_contexto": 1.09,
      "intervalo_contexto": [
        -0.52,
        2.5
      ]
    },
    {
      "nombre": "Jesús Navas",
      "rol": "MD",
      "minutos": 1761,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 25,
      "pases": 858,
      "acierto": 74.48,
      "diferencia": -1.85,
      "ajustada": -1.45,
      "intervalo": [
        -5.2,
        1.91
      ],
      "avances_90": 9.25,
      "pases_90": 43.85,
      "zonas": [
        12.94,
        34.62,
        52.45
      ],
      "ajustada_contexto": -0.95,
      "intervalo_contexto": [
        -3.82,
        1.42
      ]
    },
    {
      "nombre": "I. Rakitić",
      "rol": "MD",
      "minutos": 2838,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 35,
      "pases": 2417,
      "acierto": 91.23,
      "diferencia": 5.55,
      "ajustada": 5.15,
      "intervalo": [
        3.97,
        6.17
      ],
      "avances_90": 20.71,
      "pases_90": 76.65,
      "zonas": [
        18.25,
        62.89,
        18.87
      ],
      "ajustada_contexto": 1.21,
      "intervalo_contexto": [
        0.24,
        2.12
      ]
    },
    {
      "nombre": "Sergio Postigo",
      "rol": "DF",
      "minutos": 2335,
      "equipos": [
        "Levante"
      ],
      "partidos": 29,
      "pases": 878,
      "acierto": 85.19,
      "diferencia": -0.7,
      "ajustada": -0.53,
      "intervalo": [
        -3.17,
        1.7
      ],
      "avances_90": 14.03,
      "pases_90": 33.84,
      "zonas": [
        49.43,
        47.15,
        3.42
      ],
      "ajustada_contexto": 2.8,
      "intervalo_contexto": [
        0.64,
        4.71
      ]
    },
    {
      "nombre": "Raúl García",
      "rol": "MD",
      "minutos": 2634,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 34,
      "pases": 764,
      "acierto": 62.3,
      "diferencia": -19.43,
      "ajustada": -15.34,
      "intervalo": [
        -18.69,
        -12.38
      ],
      "avances_90": 5.02,
      "pases_90": 26.1,
      "zonas": [
        9.42,
        49.87,
        40.71
      ],
      "ajustada_contexto": -9.12,
      "intervalo_contexto": [
        -12.09,
        -6.3
      ]
    },
    {
      "nombre": "Timor",
      "rol": "MD",
      "minutos": 922,
      "equipos": [
        "Girona"
      ],
      "partidos": 16,
      "pases": 441,
      "acierto": 82.99,
      "diferencia": -3.12,
      "ajustada": -2.06,
      "intervalo": [
        -6.42,
        1.26
      ],
      "avances_90": 12.49,
      "pases_90": 43.05,
      "zonas": [
        29.48,
        58.5,
        12.02
      ],
      "ajustada_contexto": -1.49,
      "intervalo_contexto": [
        -5.36,
        1.54
      ]
    },
    {
      "nombre": "Mario",
      "rol": "DF",
      "minutos": 2805,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 32,
      "pases": 1438,
      "acierto": 80.67,
      "diferencia": -0.17,
      "ajustada": -0.13,
      "intervalo": [
        -2.2,
        1.72
      ],
      "avances_90": 12.26,
      "pases_90": 46.14,
      "zonas": [
        31.29,
        43.74,
        24.97
      ],
      "ajustada_contexto": -0.57,
      "intervalo_contexto": [
        -2.19,
        0.85
      ]
    },
    {
      "nombre": "Jaume Costa",
      "rol": "DF",
      "minutos": 2549,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 30,
      "pases": 1353,
      "acierto": 81.3,
      "diferencia": -0.14,
      "ajustada": -0.1,
      "intervalo": [
        -2.36,
        1.76
      ],
      "avances_90": 11.09,
      "pases_90": 47.77,
      "zonas": [
        27.79,
        47.45,
        24.76
      ],
      "ajustada_contexto": 0.62,
      "intervalo_contexto": [
        -1.13,
        2.1
      ]
    },
    {
      "nombre": "M. Wakaso",
      "rol": "MD",
      "minutos": 1096,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 20,
      "pases": 424,
      "acierto": 75.24,
      "diferencia": -9.1,
      "ajustada": -6.09,
      "intervalo": [
        -9.43,
        -2.67
      ],
      "avances_90": 7.88,
      "pases_90": 34.82,
      "zonas": [
        26.89,
        57.31,
        15.8
      ],
      "ajustada_contexto": -1.71,
      "intervalo_contexto": [
        -4.29,
        0.93
      ]
    },
    {
      "nombre": "Trigueros",
      "rol": "MD",
      "minutos": 2709,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 34,
      "pases": 1753,
      "acierto": 87.51,
      "diferencia": 2.05,
      "ajustada": 1.87,
      "intervalo": [
        0.09,
        3.54
      ],
      "avances_90": 15.22,
      "pases_90": 58.24,
      "zonas": [
        20.94,
        60.35,
        18.71
      ],
      "ajustada_contexto": 1.1,
      "intervalo_contexto": [
        -0.48,
        2.61
      ]
    },
    {
      "nombre": "Rubén",
      "rol": "GK",
      "minutos": 2477,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 28,
      "pases": 341,
      "acierto": 82.4,
      "diferencia": 3.46,
      "ajustada": 3.44,
      "intervalo": [
        -0.32,
        6.67
      ],
      "avances_90": 8.28,
      "pases_90": 12.39,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 6.71,
      "intervalo_contexto": [
        3.47,
        9.42
      ]
    },
    {
      "nombre": "Isco",
      "rol": "MD",
      "minutos": 1775,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 30,
      "pases": 1524,
      "acierto": 87.07,
      "diferencia": 5.71,
      "ajustada": 5.08,
      "intervalo": [
        3.4,
        6.49
      ],
      "avances_90": 16.07,
      "pases_90": 77.27,
      "zonas": [
        8.2,
        47.7,
        44.09
      ],
      "ajustada_contexto": -0.11,
      "intervalo_contexto": [
        -1.63,
        1.11
      ]
    },
    {
      "nombre": "Recio",
      "rol": "MD",
      "minutos": 1751,
      "equipos": [
        "Málaga"
      ],
      "partidos": 21,
      "pases": 853,
      "acierto": 86.75,
      "diferencia": 1.71,
      "ajustada": 1.44,
      "intervalo": [
        -0.93,
        3.44
      ],
      "avances_90": 10.43,
      "pases_90": 43.84,
      "zonas": [
        17.0,
        62.02,
        20.98
      ],
      "ajustada_contexto": 1.78,
      "intervalo_contexto": [
        -0.47,
        3.64
      ]
    },
    {
      "nombre": "Joaquín",
      "rol": "MD",
      "minutos": 2487,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 35,
      "pases": 1209,
      "acierto": 85.69,
      "diferencia": 4.47,
      "ajustada": 3.88,
      "intervalo": [
        1.89,
        5.74
      ],
      "avances_90": 7.56,
      "pases_90": 43.75,
      "zonas": [
        9.84,
        47.39,
        42.76
      ],
      "ajustada_contexto": 1.42,
      "intervalo_contexto": [
        -0.49,
        3.19
      ]
    },
    {
      "nombre": "Portillo",
      "rol": "MD",
      "minutos": 2463,
      "equipos": [
        "Getafe"
      ],
      "partidos": 33,
      "pases": 979,
      "acierto": 77.43,
      "diferencia": -3.4,
      "ajustada": -2.77,
      "intervalo": [
        -5.13,
        -0.65
      ],
      "avances_90": 7.89,
      "pases_90": 35.77,
      "zonas": [
        10.93,
        42.39,
        46.68
      ],
      "ajustada_contexto": 2.0,
      "intervalo_contexto": [
        -0.14,
        4.11
      ]
    },
    {
      "nombre": "Juanmi",
      "rol": "FW",
      "minutos": 1489,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 30,
      "pases": 341,
      "acierto": 83.87,
      "diferencia": 3.4,
      "ajustada": 1.03,
      "intervalo": [
        -1.47,
        3.51
      ],
      "avances_90": 1.69,
      "pases_90": 20.61,
      "zonas": [
        12.02,
        40.76,
        47.21
      ],
      "ajustada_contexto": -3.9,
      "intervalo_contexto": [
        -5.96,
        -1.71
      ]
    },
    {
      "nombre": "Beñat",
      "rol": "MD",
      "minutos": 1115,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 24,
      "pases": 695,
      "acierto": 85.47,
      "diferencia": -0.61,
      "ajustada": -0.41,
      "intervalo": [
        -1.77,
        1.02
      ],
      "avances_90": 14.61,
      "pases_90": 56.1,
      "zonas": [
        11.22,
        68.06,
        20.72
      ],
      "ajustada_contexto": 0.23,
      "intervalo_contexto": [
        -1.15,
        1.6
      ]
    },
    {
      "nombre": "Jorge Molina",
      "rol": "FW",
      "minutos": 2791,
      "equipos": [
        "Getafe"
      ],
      "partidos": 36,
      "pases": 743,
      "acierto": 68.91,
      "diferencia": -10.11,
      "ajustada": -8.6,
      "intervalo": [
        -11.7,
        -5.71
      ],
      "avances_90": 3.26,
      "pases_90": 23.96,
      "zonas": [
        3.1,
        38.63,
        58.28
      ],
      "ajustada_contexto": -4.99,
      "intervalo_contexto": [
        -7.35,
        -2.72
      ]
    },
    {
      "nombre": "Ramis",
      "rol": "DF",
      "minutos": 1305,
      "equipos": [
        "Eibar"
      ],
      "partidos": 16,
      "pases": 647,
      "acierto": 87.33,
      "diferencia": 0.55,
      "ajustada": 0.46,
      "intervalo": [
        -1.05,
        1.93
      ],
      "avances_90": 16.76,
      "pases_90": 44.62,
      "zonas": [
        39.88,
        58.42,
        1.7
      ],
      "ajustada_contexto": 2.78,
      "intervalo_contexto": [
        1.37,
        4.07
      ]
    },
    {
      "nombre": "Chory Castro",
      "rol": "MD",
      "minutos": 1984,
      "equipos": [
        "Málaga"
      ],
      "partidos": 25,
      "pases": 833,
      "acierto": 73.71,
      "diferencia": -6.7,
      "ajustada": -5.35,
      "intervalo": [
        -7.94,
        -2.74
      ],
      "avances_90": 7.44,
      "pases_90": 37.79,
      "zonas": [
        12.48,
        45.74,
        41.78
      ],
      "ajustada_contexto": -1.72,
      "intervalo_contexto": [
        -4.32,
        0.71
      ]
    },
    {
      "nombre": "Tomás Pina",
      "rol": "MD",
      "minutos": 2391,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 30,
      "pases": 918,
      "acierto": 85.62,
      "diferencia": -0.56,
      "ajustada": -0.41,
      "intervalo": [
        -2.06,
        1.31
      ],
      "avances_90": 10.73,
      "pases_90": 34.55,
      "zonas": [
        21.13,
        63.62,
        15.25
      ],
      "ajustada_contexto": 1.56,
      "intervalo_contexto": [
        0.21,
        2.94
      ]
    },
    {
      "nombre": "De La Bella",
      "rol": "DF",
      "minutos": 1529,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 17,
      "pases": 878,
      "acierto": 82.69,
      "diferencia": 2.45,
      "ajustada": 2.03,
      "intervalo": [
        -0.16,
        4.0
      ],
      "avances_90": 12.71,
      "pases_90": 51.68,
      "zonas": [
        32.23,
        42.03,
        25.74
      ],
      "ajustada_contexto": 0.55,
      "intervalo_contexto": [
        -1.5,
        2.53
      ]
    },
    {
      "nombre": "Íñigo Martínez",
      "rol": "DF",
      "minutos": 2496,
      "equipos": [
        "Athletic Club",
        "Real Sociedad"
      ],
      "partidos": 28,
      "pases": 1378,
      "acierto": 81.93,
      "diferencia": -3.09,
      "ajustada": -2.67,
      "intervalo": [
        -4.42,
        -1.07
      ],
      "avances_90": 18.53,
      "pases_90": 49.69,
      "zonas": [
        42.24,
        50.65,
        7.11
      ],
      "ajustada_contexto": -0.39,
      "intervalo_contexto": [
        -1.89,
        1.21
      ]
    },
    {
      "nombre": "Markel Bergara",
      "rol": "MD",
      "minutos": 1470,
      "equipos": [
        "Getafe"
      ],
      "partidos": 18,
      "pases": 354,
      "acierto": 76.27,
      "diferencia": -9.22,
      "ajustada": -5.79,
      "intervalo": [
        -8.14,
        -3.5
      ],
      "avances_90": 3.49,
      "pases_90": 21.67,
      "zonas": [
        21.19,
        61.58,
        17.23
      ],
      "ajustada_contexto": -0.81,
      "intervalo_contexto": [
        -2.64,
        1.03
      ]
    },
    {
      "nombre": "Illarramendi",
      "rol": "MD",
      "minutos": 3164,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 36,
      "pases": 2396,
      "acierto": 89.82,
      "diferencia": 4.25,
      "ajustada": 3.94,
      "intervalo": [
        2.66,
        5.15
      ],
      "avances_90": 21.68,
      "pases_90": 68.15,
      "zonas": [
        22.79,
        62.9,
        14.32
      ],
      "ajustada_contexto": 0.27,
      "intervalo_contexto": [
        -0.78,
        1.22
      ]
    },
    {
      "nombre": "Xabi Prieto",
      "rol": "MD",
      "minutos": 1937,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 26,
      "pases": 987,
      "acierto": 85.82,
      "diferencia": 5.97,
      "ajustada": 5.01,
      "intervalo": [
        2.67,
        7.22
      ],
      "avances_90": 10.64,
      "pases_90": 45.86,
      "zonas": [
        7.29,
        45.9,
        46.81
      ],
      "ajustada_contexto": 1.16,
      "intervalo_contexto": [
        -0.67,
        3.01
      ]
    },
    {
      "nombre": "Zurutuza",
      "rol": "MD",
      "minutos": 2248,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 31,
      "pases": 1123,
      "acierto": 87.8,
      "diferencia": 1.93,
      "ajustada": 1.68,
      "intervalo": [
        -0.22,
        3.37
      ],
      "avances_90": 10.33,
      "pases_90": 44.96,
      "zonas": [
        15.23,
        64.92,
        19.86
      ],
      "ajustada_contexto": -1.64,
      "intervalo_contexto": [
        -3.34,
        -0.11
      ]
    },
    {
      "nombre": "A. Griezmann",
      "rol": "FW",
      "minutos": 2530,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 32,
      "pases": 982,
      "acierto": 81.67,
      "diferencia": -0.09,
      "ajustada": -0.58,
      "intervalo": [
        -2.83,
        1.34
      ],
      "avances_90": 5.8,
      "pases_90": 34.93,
      "zonas": [
        9.37,
        44.4,
        46.23
      ],
      "ajustada_contexto": -1.34,
      "intervalo_contexto": [
        -3.34,
        0.39
      ]
    },
    {
      "nombre": "Bernardo Espinosa",
      "rol": "DF",
      "minutos": 2868,
      "equipos": [
        "Girona"
      ],
      "partidos": 34,
      "pases": 1119,
      "acierto": 85.61,
      "diferencia": -0.94,
      "ajustada": -0.76,
      "intervalo": [
        -2.88,
        1.09
      ],
      "avances_90": 12.46,
      "pases_90": 35.12,
      "zonas": [
        68.28,
        29.85,
        1.88
      ],
      "ajustada_contexto": 1.09,
      "intervalo_contexto": [
        -0.48,
        2.5
      ]
    },
    {
      "nombre": "Álvaro González",
      "rol": "DF",
      "minutos": 2900,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 33,
      "pases": 1390,
      "acierto": 86.91,
      "diferencia": 1.16,
      "ajustada": 1.04,
      "intervalo": [
        -0.55,
        2.51
      ],
      "avances_90": 15.64,
      "pases_90": 43.14,
      "zonas": [
        52.81,
        44.89,
        2.3
      ],
      "ajustada_contexto": 2.02,
      "intervalo_contexto": [
        0.69,
        3.25
      ]
    },
    {
      "nombre": "P. Diop",
      "rol": "MD",
      "minutos": 1205,
      "equipos": [
        "Eibar",
        "Espanyol"
      ],
      "partidos": 20,
      "pases": 489,
      "acierto": 81.6,
      "diferencia": -4.28,
      "ajustada": -2.96,
      "intervalo": [
        -5.02,
        -0.98
      ],
      "avances_90": 9.78,
      "pases_90": 36.52,
      "zonas": [
        12.47,
        65.03,
        22.49
      ],
      "ajustada_contexto": -1.32,
      "intervalo_contexto": [
        -3.37,
        0.67
      ]
    },
    {
      "nombre": "Adrián",
      "rol": "MD",
      "minutos": 2302,
      "equipos": [
        "Málaga"
      ],
      "partidos": 28,
      "pases": 960,
      "acierto": 83.54,
      "diferencia": -2.34,
      "ajustada": -1.89,
      "intervalo": [
        -3.47,
        -0.48
      ],
      "avances_90": 8.21,
      "pases_90": 37.53,
      "zonas": [
        19.06,
        64.17,
        16.77
      ],
      "ajustada_contexto": -0.54,
      "intervalo_contexto": [
        -2.07,
        0.9
      ]
    },
    {
      "nombre": "C. Stuani",
      "rol": "FW",
      "minutos": 2721,
      "equipos": [
        "Girona"
      ],
      "partidos": 33,
      "pases": 372,
      "acierto": 76.08,
      "diferencia": -7.18,
      "ajustada": -5.72,
      "intervalo": [
        -8.76,
        -2.66
      ],
      "avances_90": 1.49,
      "pases_90": 12.3,
      "zonas": [
        5.91,
        56.45,
        37.63
      ],
      "ajustada_contexto": -6.54,
      "intervalo_contexto": [
        -9.32,
        -3.76
      ]
    },
    {
      "nombre": "Roberto",
      "rol": "GK",
      "minutos": 2970,
      "equipos": [
        "Málaga"
      ],
      "partidos": 33,
      "pases": 490,
      "acierto": 79.59,
      "diferencia": 1.41,
      "ajustada": 1.99,
      "intervalo": [
        -1.01,
        4.76
      ],
      "avances_90": 10.61,
      "pases_90": 14.85,
      "zonas": [
        99.59,
        0.41,
        0.0
      ],
      "ajustada_contexto": 7.97,
      "intervalo_contexto": [
        5.49,
        10.42
      ]
    },
    {
      "nombre": "Balenziaga",
      "rol": "DF",
      "minutos": 1555,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 18,
      "pases": 614,
      "acierto": 76.55,
      "diferencia": -4.4,
      "ajustada": -3.27,
      "intervalo": [
        -5.84,
        -0.79
      ],
      "avances_90": 6.77,
      "pases_90": 35.54,
      "zonas": [
        24.1,
        47.88,
        28.01
      ],
      "ajustada_contexto": -0.51,
      "intervalo_contexto": [
        -3.35,
        2.14
      ]
    },
    {
      "nombre": "Kiko Casilla",
      "rol": "GK",
      "minutos": 900,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 10,
      "pases": 158,
      "acierto": 86.71,
      "diferencia": 7.96,
      "ajustada": 5.42,
      "intervalo": [
        3.87,
        6.88
      ],
      "avances_90": 10.6,
      "pases_90": 15.8,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 2.61,
      "intervalo_contexto": [
        1.49,
        3.79
      ]
    },
    {
      "nombre": "Jordi Amat",
      "rol": "DF",
      "minutos": 2052,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 25,
      "pases": 1498,
      "acierto": 92.26,
      "diferencia": 5.63,
      "ajustada": 4.99,
      "intervalo": [
        3.49,
        6.33
      ],
      "avances_90": 18.6,
      "pases_90": 65.7,
      "zonas": [
        40.52,
        55.61,
        3.87
      ],
      "ajustada_contexto": 1.69,
      "intervalo_contexto": [
        0.34,
        2.9
      ]
    },
    {
      "nombre": "Z. Feddal",
      "rol": "DF",
      "minutos": 1257,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 15,
      "pases": 763,
      "acierto": 84.14,
      "diferencia": -1.15,
      "ajustada": -0.87,
      "intervalo": [
        -2.46,
        0.75
      ],
      "avances_90": 17.83,
      "pases_90": 54.63,
      "zonas": [
        51.25,
        46.79,
        1.97
      ],
      "ajustada_contexto": -0.81,
      "intervalo_contexto": [
        -2.33,
        0.82
      ]
    },
    {
      "nombre": "Víctor Sánchez",
      "rol": "MD",
      "minutos": 2462,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 30,
      "pases": 1169,
      "acierto": 76.05,
      "diferencia": -6.77,
      "ajustada": -5.74,
      "intervalo": [
        -9.13,
        -2.88
      ],
      "avances_90": 10.42,
      "pases_90": 42.73,
      "zonas": [
        30.62,
        52.95,
        16.42
      ],
      "ajustada_contexto": -0.81,
      "intervalo_contexto": [
        -3.4,
        1.44
      ]
    },
    {
      "nombre": "Philippe Coutinho",
      "rol": "FW",
      "minutos": 1303,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 18,
      "pases": 788,
      "acierto": 88.2,
      "diferencia": 6.03,
      "ajustada": 4.2,
      "intervalo": [
        2.27,
        6.04
      ],
      "avances_90": 9.81,
      "pases_90": 54.43,
      "zonas": [
        5.71,
        44.92,
        49.37
      ],
      "ajustada_contexto": -1.19,
      "intervalo_contexto": [
        -2.94,
        0.37
      ]
    },
    {
      "nombre": "Sergi Darder",
      "rol": "MD",
      "minutos": 2790,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 35,
      "pases": 1386,
      "acierto": 83.19,
      "diferencia": -2.41,
      "ajustada": -2.07,
      "intervalo": [
        -4.3,
        -0.07
      ],
      "avances_90": 12.39,
      "pases_90": 44.71,
      "zonas": [
        19.99,
        62.99,
        17.03
      ],
      "ajustada_contexto": -0.38,
      "intervalo_contexto": [
        -2.3,
        1.37
      ]
    },
    {
      "nombre": "Javi López",
      "rol": "DF",
      "minutos": 967,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 14,
      "pases": 453,
      "acierto": 76.38,
      "diferencia": -4.14,
      "ajustada": -2.81,
      "intervalo": [
        -6.94,
        1.64
      ],
      "avances_90": 9.77,
      "pases_90": 42.16,
      "zonas": [
        36.2,
        42.6,
        21.19
      ],
      "ajustada_contexto": -0.26,
      "intervalo_contexto": [
        -3.42,
        2.46
      ]
    },
    {
      "nombre": "Sergio García",
      "rol": "FW",
      "minutos": 1626,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 33,
      "pases": 421,
      "acierto": 74.58,
      "diferencia": -6.14,
      "ajustada": -5.13,
      "intervalo": [
        -7.94,
        -2.62
      ],
      "avances_90": 5.37,
      "pases_90": 23.3,
      "zonas": [
        7.84,
        43.71,
        48.46
      ],
      "ajustada_contexto": -2.89,
      "intervalo_contexto": [
        -5.51,
        -0.45
      ]
    },
    {
      "nombre": "Sergio Álvarez",
      "rol": "GK",
      "minutos": 1475,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 17,
      "pases": 410,
      "acierto": 86.83,
      "diferencia": 8.81,
      "ajustada": 7.04,
      "intervalo": [
        5.04,
        9.03
      ],
      "avances_90": 17.15,
      "pases_90": 25.02,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 5.97,
      "intervalo_contexto": [
        4.09,
        7.98
      ]
    },
    {
      "nombre": "Rubén Blanco",
      "rol": "GK",
      "minutos": 1942,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 22,
      "pases": 580,
      "acierto": 78.62,
      "diferencia": 0.69,
      "ajustada": 1.39,
      "intervalo": [
        -2.18,
        4.82
      ],
      "avances_90": 15.8,
      "pases_90": 26.88,
      "zonas": [
        99.83,
        0.17,
        0.0
      ],
      "ajustada_contexto": 1.6,
      "intervalo_contexto": [
        -1.15,
        4.23
      ]
    },
    {
      "nombre": "Hugo Mallo",
      "rol": "DF",
      "minutos": 3004,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 34,
      "pases": 1776,
      "acierto": 76.75,
      "diferencia": -3.78,
      "ajustada": -3.38,
      "intervalo": [
        -5.3,
        -1.77
      ],
      "avances_90": 13.15,
      "pases_90": 53.21,
      "zonas": [
        28.38,
        49.1,
        22.52
      ],
      "ajustada_contexto": -1.67,
      "intervalo_contexto": [
        -3.3,
        -0.31
      ]
    },
    {
      "nombre": "Raúl Navas",
      "rol": "DF",
      "minutos": 1792,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 20,
      "pases": 1164,
      "acierto": 89.43,
      "diferencia": 4.15,
      "ajustada": 3.57,
      "intervalo": [
        2.0,
        5.1
      ],
      "avances_90": 19.44,
      "pases_90": 58.46,
      "zonas": [
        59.11,
        38.75,
        2.15
      ],
      "ajustada_contexto": 1.23,
      "intervalo_contexto": [
        -0.2,
        2.63
      ]
    },
    {
      "nombre": "Iago Aspas",
      "rol": "FW",
      "minutos": 2935,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 34,
      "pases": 1202,
      "acierto": 77.95,
      "diferencia": -2.74,
      "ajustada": -2.78,
      "intervalo": [
        -4.81,
        -0.59
      ],
      "avances_90": 5.18,
      "pases_90": 36.86,
      "zonas": [
        6.41,
        43.76,
        49.83
      ],
      "ajustada_contexto": -5.71,
      "intervalo_contexto": [
        -7.69,
        -3.51
      ]
    },
    {
      "nombre": "F. Orellana",
      "rol": "MD",
      "minutos": 1179,
      "equipos": [
        "Eibar"
      ],
      "partidos": 17,
      "pases": 474,
      "acierto": 72.36,
      "diferencia": -5.1,
      "ajustada": -3.5,
      "intervalo": [
        -6.38,
        -0.59
      ],
      "avances_90": 3.82,
      "pases_90": 36.18,
      "zonas": [
        6.96,
        30.17,
        62.87
      ],
      "ajustada_contexto": -3.97,
      "intervalo_contexto": [
        -6.8,
        -0.9
      ]
    },
    {
      "nombre": "M. Iturra",
      "rol": "MD",
      "minutos": 1584,
      "equipos": [
        "Málaga"
      ],
      "partidos": 20,
      "pases": 573,
      "acierto": 83.94,
      "diferencia": -1.64,
      "ajustada": -1.14,
      "intervalo": [
        -3.71,
        1.37
      ],
      "avances_90": 7.1,
      "pases_90": 32.56,
      "zonas": [
        28.27,
        57.42,
        14.31
      ],
      "ajustada_contexto": 0.1,
      "intervalo_contexto": [
        -2.17,
        2.17
      ]
    },
    {
      "nombre": "Kike García",
      "rol": "FW",
      "minutos": 2467,
      "equipos": [
        "Eibar"
      ],
      "partidos": 35,
      "pases": 600,
      "acierto": 76.33,
      "diferencia": -1.57,
      "ajustada": -1.93,
      "intervalo": [
        -4.11,
        0.38
      ],
      "avances_90": 1.5,
      "pases_90": 21.89,
      "zonas": [
        4.17,
        36.67,
        59.17
      ],
      "ajustada_contexto": -4.26,
      "intervalo_contexto": [
        -6.15,
        -2.25
      ]
    },
    {
      "nombre": "K. Navas",
      "rol": "GK",
      "minutos": 2430,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 27,
      "pases": 437,
      "acierto": 90.85,
      "diferencia": 12.47,
      "ajustada": 9.63,
      "intervalo": [
        8.0,
        11.2
      ],
      "avances_90": 11.11,
      "pases_90": 16.19,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 2.48,
      "intervalo_contexto": [
        1.21,
        3.64
      ]
    },
    {
      "nombre": "G. Cabral",
      "rol": "DF",
      "minutos": 1891,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 26,
      "pases": 1219,
      "acierto": 91.88,
      "diferencia": 5.48,
      "ajustada": 4.74,
      "intervalo": [
        2.54,
        6.63
      ],
      "avances_90": 18.04,
      "pases_90": 58.02,
      "zonas": [
        57.67,
        41.84,
        0.49
      ],
      "ajustada_contexto": 2.97,
      "intervalo_contexto": [
        1.2,
        4.43
      ]
    },
    {
      "nombre": "Pedro López",
      "rol": "DF",
      "minutos": 1523,
      "equipos": [
        "Levante"
      ],
      "partidos": 20,
      "pases": 573,
      "acierto": 77.84,
      "diferencia": -1.62,
      "ajustada": -1.15,
      "intervalo": [
        -4.31,
        1.72
      ],
      "avances_90": 9.51,
      "pases_90": 33.86,
      "zonas": [
        34.73,
        39.62,
        25.65
      ],
      "ajustada_contexto": 1.44,
      "intervalo_contexto": [
        -0.86,
        3.47
      ]
    },
    {
      "nombre": "N. El Zhar",
      "rol": "MD",
      "minutos": 1980,
      "equipos": [
        "Leganés"
      ],
      "partidos": 30,
      "pases": 595,
      "acierto": 79.33,
      "diferencia": 0.05,
      "ajustada": 0.11,
      "intervalo": [
        -2.25,
        2.27
      ],
      "avances_90": 5.36,
      "pases_90": 27.05,
      "zonas": [
        8.57,
        44.2,
        47.23
      ],
      "ajustada_contexto": 1.5,
      "intervalo_contexto": [
        -0.79,
        3.72
      ]
    },
    {
      "nombre": "Roger",
      "rol": "FW",
      "minutos": 960,
      "equipos": [
        "Levante"
      ],
      "partidos": 17,
      "pases": 181,
      "acierto": 71.82,
      "diferencia": -7.22,
      "ajustada": -5.01,
      "intervalo": [
        -9.18,
        -0.52
      ],
      "avances_90": 2.91,
      "pases_90": 16.97,
      "zonas": [
        9.94,
        40.33,
        49.72
      ],
      "ajustada_contexto": -5.0,
      "intervalo_contexto": [
        -9.27,
        -0.98
      ]
    },
    {
      "nombre": "Cuéllar",
      "rol": "GK",
      "minutos": 3150,
      "equipos": [
        "Leganés"
      ],
      "partidos": 35,
      "pases": 619,
      "acierto": 72.7,
      "diferencia": -7.09,
      "ajustada": -4.53,
      "intervalo": [
        -7.52,
        -2.0
      ],
      "avances_90": 11.8,
      "pases_90": 17.69,
      "zonas": [
        99.35,
        0.65,
        0.0
      ],
      "ajustada_contexto": 9.16,
      "intervalo_contexto": [
        6.46,
        11.71
      ]
    },
    {
      "nombre": "Gálvez",
      "rol": "DF",
      "minutos": 1980,
      "equipos": [
        "Las Palmas",
        "Eibar"
      ],
      "partidos": 22,
      "pases": 1049,
      "acierto": 85.03,
      "diferencia": -0.39,
      "ajustada": -0.29,
      "intervalo": [
        -2.25,
        1.87
      ],
      "avances_90": 16.55,
      "pases_90": 47.68,
      "zonas": [
        50.52,
        46.52,
        2.96
      ],
      "ajustada_contexto": 0.57,
      "intervalo_contexto": [
        -1.14,
        2.35
      ]
    },
    {
      "nombre": "D. Suárez",
      "rol": "DF",
      "minutos": 2879,
      "equipos": [
        "Getafe"
      ],
      "partidos": 33,
      "pases": 1123,
      "acierto": 73.37,
      "diferencia": -7.74,
      "ajustada": -6.54,
      "intervalo": [
        -8.7,
        -4.68
      ],
      "avances_90": 10.63,
      "pases_90": 35.11,
      "zonas": [
        28.67,
        47.64,
        23.69
      ],
      "ajustada_contexto": 2.65,
      "intervalo_contexto": [
        0.43,
        4.43
      ]
    },
    {
      "nombre": "M. Lacen",
      "rol": "MD",
      "minutos": 1119,
      "equipos": [
        "Málaga",
        "Getafe"
      ],
      "partidos": 18,
      "pases": 476,
      "acierto": 86.97,
      "diferencia": 0.67,
      "ajustada": 0.56,
      "intervalo": [
        -2.3,
        3.2
      ],
      "avances_90": 8.69,
      "pases_90": 38.28,
      "zonas": [
        22.9,
        65.13,
        11.97
      ],
      "ajustada_contexto": 0.82,
      "intervalo_contexto": [
        -1.79,
        3.04
      ]
    },
    {
      "nombre": "Rubén Pérez",
      "rol": "MD",
      "minutos": 2520,
      "equipos": [
        "Leganés"
      ],
      "partidos": 31,
      "pases": 1379,
      "acierto": 80.64,
      "diferencia": -6.01,
      "ajustada": -5.21,
      "intervalo": [
        -7.72,
        -2.95
      ],
      "avances_90": 15.5,
      "pases_90": 49.25,
      "zonas": [
        28.86,
        64.97,
        6.16
      ],
      "ajustada_contexto": -0.72,
      "intervalo_contexto": [
        -2.79,
        1.18
      ]
    },
    {
      "nombre": "Pedro León",
      "rol": "MD",
      "minutos": 929,
      "equipos": [
        "Eibar"
      ],
      "partidos": 12,
      "pases": 318,
      "acierto": 67.3,
      "diferencia": -9.65,
      "ajustada": -5.81,
      "intervalo": [
        -8.81,
        -2.62
      ],
      "avances_90": 5.13,
      "pases_90": 30.81,
      "zonas": [
        8.18,
        28.62,
        63.21
      ],
      "ajustada_contexto": -2.09,
      "intervalo_contexto": [
        -4.49,
        0.49
      ]
    },
    {
      "nombre": "Pablo Sarabia",
      "rol": "MD",
      "minutos": 2400,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 34,
      "pases": 1031,
      "acierto": 78.56,
      "diferencia": -0.42,
      "ajustada": -0.31,
      "intervalo": [
        -2.75,
        1.97
      ],
      "avances_90": 7.28,
      "pases_90": 38.66,
      "zonas": [
        12.03,
        40.64,
        47.33
      ],
      "ajustada_contexto": -2.11,
      "intervalo_contexto": [
        -4.31,
        -0.09
      ]
    },
    {
      "nombre": "Sergi Enrich",
      "rol": "FW",
      "minutos": 1329,
      "equipos": [
        "Eibar"
      ],
      "partidos": 19,
      "pases": 348,
      "acierto": 76.72,
      "diferencia": -3.58,
      "ajustada": -3.37,
      "intervalo": [
        -5.64,
        -0.57
      ],
      "avances_90": 2.17,
      "pases_90": 23.57,
      "zonas": [
        3.45,
        43.68,
        52.87
      ],
      "ajustada_contexto": -3.27,
      "intervalo_contexto": [
        -5.13,
        -1.03
      ]
    },
    {
      "nombre": "J. Murillo",
      "rol": "DF",
      "minutos": 1373,
      "equipos": [
        "Valencia"
      ],
      "partidos": 17,
      "pases": 710,
      "acierto": 92.11,
      "diferencia": 5.63,
      "ajustada": 4.44,
      "intervalo": [
        3.08,
        5.66
      ],
      "avances_90": 16.91,
      "pases_90": 46.54,
      "zonas": [
        63.52,
        35.07,
        1.41
      ],
      "ajustada_contexto": 3.36,
      "intervalo_contexto": [
        2.07,
        4.46
      ]
    },
    {
      "nombre": "Bóveda",
      "rol": "DF",
      "minutos": 1191,
      "equipos": [
        "Deportivo La Coruña",
        "Athletic Club"
      ],
      "partidos": 14,
      "pases": 467,
      "acierto": 76.45,
      "diferencia": -5.63,
      "ajustada": -3.88,
      "intervalo": [
        -6.64,
        -1.01
      ],
      "avances_90": 7.78,
      "pases_90": 35.29,
      "zonas": [
        34.26,
        47.97,
        17.77
      ],
      "ajustada_contexto": -1.81,
      "intervalo_contexto": [
        -4.33,
        0.5
      ]
    },
    {
      "nombre": "Ander Capa",
      "rol": "DF",
      "minutos": 2247,
      "equipos": [
        "Eibar"
      ],
      "partidos": 32,
      "pases": 1132,
      "acierto": 72.88,
      "diferencia": -6.16,
      "ajustada": -5.2,
      "intervalo": [
        -8.14,
        -2.84
      ],
      "avances_90": 11.42,
      "pases_90": 45.34,
      "zonas": [
        16.78,
        45.94,
        37.28
      ],
      "ajustada_contexto": -1.63,
      "intervalo_contexto": [
        -3.7,
        0.09
      ]
    },
    {
      "nombre": "Ángel",
      "rol": "FW",
      "minutos": 2299,
      "equipos": [
        "Getafe"
      ],
      "partidos": 33,
      "pases": 357,
      "acierto": 70.59,
      "diferencia": -8.62,
      "ajustada": -6.61,
      "intervalo": [
        -10.29,
        -2.95
      ],
      "avances_90": 1.68,
      "pases_90": 13.98,
      "zonas": [
        5.32,
        43.42,
        51.26
      ],
      "ajustada_contexto": -2.99,
      "intervalo_contexto": [
        -6.72,
        0.61
      ]
    },
    {
      "nombre": "Lombán",
      "rol": "DF",
      "minutos": 995,
      "equipos": [
        "Eibar"
      ],
      "partidos": 13,
      "pases": 414,
      "acierto": 86.96,
      "diferencia": -0.43,
      "ajustada": -0.23,
      "intervalo": [
        -2.94,
        2.01
      ],
      "avances_90": 13.12,
      "pases_90": 37.45,
      "zonas": [
        43.24,
        55.31,
        1.45
      ],
      "ajustada_contexto": 3.33,
      "intervalo_contexto": [
        0.85,
        5.33
      ]
    },
    {
      "nombre": "Míchel",
      "rol": "DF",
      "minutos": 2135,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 28,
      "pases": 954,
      "acierto": 82.81,
      "diferencia": 3.72,
      "ajustada": 3.11,
      "intervalo": [
        0.27,
        5.84
      ],
      "avances_90": 7.97,
      "pases_90": 40.22,
      "zonas": [
        26.73,
        43.5,
        29.77
      ],
      "ajustada_contexto": 1.13,
      "intervalo_contexto": [
        -1.1,
        3.19
      ]
    },
    {
      "nombre": "Ximo Navarro",
      "rol": "DF",
      "minutos": 2607,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 31,
      "pases": 1236,
      "acierto": 88.35,
      "diferencia": 3.31,
      "ajustada": 2.88,
      "intervalo": [
        1.14,
        4.38
      ],
      "avances_90": 13.39,
      "pases_90": 42.67,
      "zonas": [
        51.29,
        44.09,
        4.61
      ],
      "ajustada_contexto": 1.31,
      "intervalo_contexto": [
        -0.12,
        2.55
      ]
    },
    {
      "nombre": "Borja García",
      "rol": "MD",
      "minutos": 2813,
      "equipos": [
        "Girona"
      ],
      "partidos": 37,
      "pases": 1303,
      "acierto": 85.34,
      "diferencia": 2.94,
      "ajustada": 2.59,
      "intervalo": [
        1.15,
        4.09
      ],
      "avances_90": 8.73,
      "pases_90": 41.69,
      "zonas": [
        8.75,
        52.57,
        38.68
      ],
      "ajustada_contexto": 2.67,
      "intervalo_contexto": [
        1.28,
        4.21
      ]
    },
    {
      "nombre": "David López",
      "rol": "DF",
      "minutos": 3330,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 37,
      "pases": 1789,
      "acierto": 86.08,
      "diferencia": 0.42,
      "ajustada": 0.4,
      "intervalo": [
        -1.73,
        2.39
      ],
      "avances_90": 16.86,
      "pases_90": 48.35,
      "zonas": [
        54.16,
        42.82,
        3.02
      ],
      "ajustada_contexto": 3.61,
      "intervalo_contexto": [
        2.06,
        5.11
      ]
    },
    {
      "nombre": "Javi Fuego",
      "rol": "MD",
      "minutos": 1881,
      "equipos": [
        "Espanyol",
        "Villarreal"
      ],
      "partidos": 28,
      "pases": 875,
      "acierto": 83.31,
      "diferencia": -3.01,
      "ajustada": -2.39,
      "intervalo": [
        -4.19,
        -0.46
      ],
      "avances_90": 10.96,
      "pases_90": 41.87,
      "zonas": [
        27.66,
        62.06,
        10.29
      ],
      "ajustada_contexto": -1.47,
      "intervalo_contexto": [
        -3.3,
        0.38
      ]
    },
    {
      "nombre": "Diego Costa",
      "rol": "FW",
      "minutos": 1047,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 15,
      "pases": 293,
      "acierto": 79.52,
      "diferencia": 0.56,
      "ajustada": -0.89,
      "intervalo": [
        -3.23,
        1.4
      ],
      "avances_90": 1.72,
      "pases_90": 25.19,
      "zonas": [
        3.07,
        37.54,
        59.39
      ],
      "ajustada_contexto": -3.09,
      "intervalo_contexto": [
        -5.49,
        -0.78
      ]
    },
    {
      "nombre": "M. Barbosa",
      "rol": "GK",
      "minutos": 1124,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 13,
      "pases": 183,
      "acierto": 89.62,
      "diferencia": 10.09,
      "ajustada": 6.6,
      "intervalo": [
        4.33,
        8.63
      ],
      "avances_90": 10.09,
      "pases_90": 14.65,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 5.53,
      "intervalo_contexto": [
        3.95,
        7.05
      ]
    },
    {
      "nombre": "Raúl Lizoáin",
      "rol": "GK",
      "minutos": 990,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 11,
      "pases": 230,
      "acierto": 90.43,
      "diferencia": 12.28,
      "ajustada": 8.15,
      "intervalo": [
        5.63,
        10.65
      ],
      "avances_90": 14.18,
      "pases_90": 20.91,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 5.5,
      "intervalo_contexto": [
        3.7,
        7.29
      ]
    },
    {
      "nombre": "Laguardia",
      "rol": "DF",
      "minutos": 1530,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 17,
      "pases": 513,
      "acierto": 81.29,
      "diferencia": -2.98,
      "ajustada": -2.09,
      "intervalo": [
        -4.56,
        0.03
      ],
      "avances_90": 12.76,
      "pases_90": 30.18,
      "zonas": [
        57.5,
        39.57,
        2.92
      ],
      "ajustada_contexto": 4.94,
      "intervalo_contexto": [
        2.74,
        7.18
      ]
    },
    {
      "nombre": "Juanpe",
      "rol": "DF",
      "minutos": 3064,
      "equipos": [
        "Girona"
      ],
      "partidos": 35,
      "pases": 1225,
      "acierto": 83.51,
      "diferencia": -1.89,
      "ajustada": -1.59,
      "intervalo": [
        -3.44,
        0.31
      ],
      "avances_90": 13.98,
      "pases_90": 35.98,
      "zonas": [
        57.71,
        38.78,
        3.51
      ],
      "ajustada_contexto": 0.97,
      "intervalo_contexto": [
        -0.72,
        2.71
      ]
    },
    {
      "nombre": "Javi Castellano",
      "rol": "MD",
      "minutos": 1567,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 23,
      "pases": 997,
      "acierto": 91.17,
      "diferencia": 4.42,
      "ajustada": 3.73,
      "intervalo": [
        1.65,
        5.7
      ],
      "avances_90": 14.01,
      "pases_90": 57.26,
      "zonas": [
        30.09,
        61.99,
        7.92
      ],
      "ajustada_contexto": 1.07,
      "intervalo_contexto": [
        -0.5,
        2.52
      ]
    },
    {
      "nombre": "Vicente Gómez",
      "rol": "MD",
      "minutos": 1522,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 24,
      "pases": 833,
      "acierto": 88.6,
      "diferencia": 2.63,
      "ajustada": 2.18,
      "intervalo": [
        -0.4,
        4.27
      ],
      "avances_90": 7.51,
      "pases_90": 49.26,
      "zonas": [
        21.85,
        62.55,
        15.61
      ],
      "ajustada_contexto": -0.09,
      "intervalo_contexto": [
        -2.2,
        1.59
      ]
    },
    {
      "nombre": "Dani Castellano",
      "rol": "DF",
      "minutos": 2027,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 24,
      "pases": 840,
      "acierto": 83.21,
      "diferencia": 1.13,
      "ajustada": 0.95,
      "intervalo": [
        -1.99,
        3.64
      ],
      "avances_90": 9.15,
      "pases_90": 37.3,
      "zonas": [
        29.76,
        50.71,
        19.52
      ],
      "ajustada_contexto": 0.75,
      "intervalo_contexto": [
        -0.89,
        2.37
      ]
    },
    {
      "nombre": "Vitolo",
      "rol": "MD",
      "minutos": 1308,
      "equipos": [
        "Las Palmas",
        "Atlético Madrid"
      ],
      "partidos": 23,
      "pases": 624,
      "acierto": 83.49,
      "diferencia": 2.32,
      "ajustada": 1.83,
      "intervalo": [
        0.09,
        3.65
      ],
      "avances_90": 7.02,
      "pases_90": 42.94,
      "zonas": [
        11.7,
        49.2,
        39.1
      ],
      "ajustada_contexto": -1.65,
      "intervalo_contexto": [
        -3.41,
        0.1
      ]
    },
    {
      "nombre": "Jonathan Viera",
      "rol": "MD",
      "minutos": 1994,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 23,
      "pases": 1380,
      "acierto": 87.61,
      "diferencia": 3.13,
      "ajustada": 2.77,
      "intervalo": [
        0.11,
        5.52
      ],
      "avances_90": 13.54,
      "pases_90": 62.29,
      "zonas": [
        8.84,
        57.61,
        33.55
      ],
      "ajustada_contexto": 2.17,
      "intervalo_contexto": [
        0.02,
        4.43
      ]
    },
    {
      "nombre": "Jonny",
      "rol": "DF",
      "minutos": 3201,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 36,
      "pases": 1723,
      "acierto": 85.26,
      "diferencia": 2.88,
      "ajustada": 2.6,
      "intervalo": [
        1.03,
        4.13
      ],
      "avances_90": 12.85,
      "pases_90": 48.44,
      "zonas": [
        29.83,
        48.29,
        21.88
      ],
      "ajustada_contexto": 0.69,
      "intervalo_contexto": [
        -0.73,
        2.13
      ]
    },
    {
      "nombre": "Saúl",
      "rol": "MD",
      "minutos": 3157,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 36,
      "pases": 1647,
      "acierto": 84.7,
      "diferencia": -0.67,
      "ajustada": -0.57,
      "intervalo": [
        -2.91,
        1.43
      ],
      "avances_90": 10.89,
      "pases_90": 46.95,
      "zonas": [
        19.19,
        61.69,
        19.13
      ],
      "ajustada_contexto": -0.18,
      "intervalo_contexto": [
        -1.98,
        1.48
      ]
    },
    {
      "nombre": "Lucas Vázquez",
      "rol": "FW",
      "minutos": 1666,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 32,
      "pases": 940,
      "acierto": 83.3,
      "diferencia": 5.92,
      "ajustada": 4.35,
      "intervalo": [
        1.87,
        6.82
      ],
      "avances_90": 7.18,
      "pases_90": 50.78,
      "zonas": [
        10.21,
        37.45,
        52.34
      ],
      "ajustada_contexto": -1.09,
      "intervalo_contexto": [
        -3.04,
        0.91
      ]
    },
    {
      "nombre": "Daniel Carvajal",
      "rol": "DF",
      "minutos": 2223,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 25,
      "pases": 1609,
      "acierto": 85.21,
      "diferencia": 5.56,
      "ajustada": 4.96,
      "intervalo": [
        3.48,
        6.43
      ],
      "avances_90": 13.12,
      "pases_90": 65.14,
      "zonas": [
        22.56,
        43.69,
        33.75
      ],
      "ajustada_contexto": -0.09,
      "intervalo_contexto": [
        -1.17,
        0.98
      ]
    },
    {
      "nombre": "Pedro Mosquera",
      "rol": "MD",
      "minutos": 1398,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 22,
      "pases": 688,
      "acierto": 81.83,
      "diferencia": -3.58,
      "ajustada": -2.71,
      "intervalo": [
        -5.12,
        -0.36
      ],
      "avances_90": 11.91,
      "pases_90": 44.29,
      "zonas": [
        22.24,
        61.05,
        16.72
      ],
      "ajustada_contexto": -0.17,
      "intervalo_contexto": [
        -2.31,
        1.94
      ]
    },
    {
      "nombre": "D. Cheryshev",
      "rol": "MD",
      "minutos": 920,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 24,
      "pases": 317,
      "acierto": 71.61,
      "diferencia": -8.77,
      "ajustada": -5.27,
      "intervalo": [
        -8.44,
        -2.53
      ],
      "avances_90": 5.18,
      "pases_90": 31.01,
      "zonas": [
        13.56,
        45.11,
        41.32
      ],
      "ajustada_contexto": -4.06,
      "intervalo_contexto": [
        -6.9,
        -1.58
      ]
    },
    {
      "nombre": "A. Szymanowski",
      "rol": "MD",
      "minutos": 1064,
      "equipos": [
        "Leganés"
      ],
      "partidos": 13,
      "pases": 294,
      "acierto": 72.79,
      "diferencia": -5.05,
      "ajustada": -2.89,
      "intervalo": [
        -5.4,
        -0.26
      ],
      "avances_90": 2.88,
      "pases_90": 24.87,
      "zonas": [
        15.99,
        41.16,
        42.86
      ],
      "ajustada_contexto": -1.45,
      "intervalo_contexto": [
        -3.81,
        1.17
      ]
    },
    {
      "nombre": "David Juncà",
      "rol": "DF",
      "minutos": 900,
      "equipos": [
        "Eibar"
      ],
      "partidos": 14,
      "pases": 504,
      "acierto": 75.6,
      "diferencia": -5.32,
      "ajustada": -3.75,
      "intervalo": [
        -6.35,
        -1.24
      ],
      "avances_90": 13.3,
      "pases_90": 50.4,
      "zonas": [
        24.01,
        49.01,
        26.98
      ],
      "ajustada_contexto": 1.51,
      "intervalo_contexto": [
        -0.84,
        3.71
      ]
    },
    {
      "nombre": "Arbilla",
      "rol": "DF",
      "minutos": 2411,
      "equipos": [
        "Eibar"
      ],
      "partidos": 29,
      "pases": 1446,
      "acierto": 83.75,
      "diferencia": -2.62,
      "ajustada": -2.28,
      "intervalo": [
        -5.42,
        0.21
      ],
      "avances_90": 21.13,
      "pases_90": 53.98,
      "zonas": [
        36.17,
        58.71,
        5.12
      ],
      "ajustada_contexto": 2.11,
      "intervalo_contexto": [
        -0.3,
        3.83
      ]
    },
    {
      "nombre": "José Gayá",
      "rol": "DF",
      "minutos": 2920,
      "equipos": [
        "Valencia"
      ],
      "partidos": 34,
      "pases": 1419,
      "acierto": 81.4,
      "diferencia": 0.32,
      "ajustada": 0.31,
      "intervalo": [
        -1.82,
        2.38
      ],
      "avances_90": 10.33,
      "pases_90": 43.74,
      "zonas": [
        28.12,
        45.38,
        26.5
      ],
      "ajustada_contexto": 1.77,
      "intervalo_contexto": [
        0.19,
        3.44
      ]
    },
    {
      "nombre": "Jozabed",
      "rol": "MD",
      "minutos": 1481,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 22,
      "pases": 873,
      "acierto": 87.06,
      "diferencia": 1.78,
      "ajustada": 1.5,
      "intervalo": [
        -0.6,
        3.53
      ],
      "avances_90": 12.15,
      "pases_90": 53.05,
      "zonas": [
        12.14,
        62.66,
        25.2
      ],
      "ajustada_contexto": -0.5,
      "intervalo_contexto": [
        -2.33,
        1.32
      ]
    },
    {
      "nombre": "Tana",
      "rol": "MD",
      "minutos": 1555,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 24,
      "pases": 753,
      "acierto": 87.38,
      "diferencia": 4.47,
      "ajustada": 3.59,
      "intervalo": [
        1.93,
        5.22
      ],
      "avances_90": 9.09,
      "pases_90": 43.58,
      "zonas": [
        13.15,
        51.93,
        34.93
      ],
      "ajustada_contexto": 0.12,
      "intervalo_contexto": [
        -1.56,
        1.78
      ]
    },
    {
      "nombre": "Omar Ramos",
      "rol": "MD",
      "minutos": 1457,
      "equipos": [
        "Leganés"
      ],
      "partidos": 23,
      "pases": 445,
      "acierto": 78.2,
      "diferencia": -1.56,
      "ajustada": -0.99,
      "intervalo": [
        -2.89,
        1.17
      ],
      "avances_90": 4.82,
      "pases_90": 27.49,
      "zonas": [
        17.08,
        42.25,
        40.67
      ],
      "ajustada_contexto": 0.81,
      "intervalo_contexto": [
        -0.97,
        2.9
      ]
    },
    {
      "nombre": "Sergio León",
      "rol": "FW",
      "minutos": 1981,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 31,
      "pases": 332,
      "acierto": 70.78,
      "diferencia": -10.09,
      "ajustada": -7.43,
      "intervalo": [
        -11.14,
        -3.77
      ],
      "avances_90": 1.27,
      "pases_90": 15.08,
      "zonas": [
        5.72,
        49.4,
        44.88
      ],
      "ajustada_contexto": -8.0,
      "intervalo_contexto": [
        -11.23,
        -4.81
      ]
    },
    {
      "nombre": "Mikel Rico",
      "rol": "MD",
      "minutos": 1170,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 17,
      "pases": 537,
      "acierto": 82.68,
      "diferencia": -2.75,
      "ajustada": -1.92,
      "intervalo": [
        -4.67,
        0.78
      ],
      "avances_90": 9.08,
      "pases_90": 41.31,
      "zonas": [
        16.01,
        63.69,
        20.3
      ],
      "ajustada_contexto": -1.6,
      "intervalo_contexto": [
        -3.89,
        0.43
      ]
    },
    {
      "nombre": "Toño",
      "rol": "DF",
      "minutos": 1080,
      "equipos": [
        "Levante"
      ],
      "partidos": 12,
      "pases": 467,
      "acierto": 76.45,
      "diferencia": -3.42,
      "ajustada": -2.34,
      "intervalo": [
        -5.51,
        1.0
      ],
      "avances_90": 9.33,
      "pases_90": 38.92,
      "zonas": [
        23.77,
        47.54,
        28.69
      ],
      "ajustada_contexto": 1.86,
      "intervalo_contexto": [
        -1.06,
        5.03
      ]
    },
    {
      "nombre": "Gerard Moreno",
      "rol": "FW",
      "minutos": 3412,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 38,
      "pases": 1087,
      "acierto": 74.43,
      "diferencia": -7.84,
      "ajustada": -7.09,
      "intervalo": [
        -9.33,
        -4.9
      ],
      "avances_90": 5.01,
      "pases_90": 28.67,
      "zonas": [
        6.53,
        53.63,
        39.83
      ],
      "ajustada_contexto": -4.38,
      "intervalo_contexto": [
        -6.58,
        -2.37
      ]
    },
    {
      "nombre": "Luis Hernández",
      "rol": "DF",
      "minutos": 3150,
      "equipos": [
        "Málaga"
      ],
      "partidos": 35,
      "pases": 1321,
      "acierto": 84.78,
      "diferencia": -0.71,
      "ajustada": -0.59,
      "intervalo": [
        -2.66,
        1.28
      ],
      "avances_90": 15.34,
      "pases_90": 37.74,
      "zonas": [
        55.49,
        40.8,
        3.71
      ],
      "ajustada_contexto": 3.07,
      "intervalo_contexto": [
        1.27,
        4.83
      ]
    },
    {
      "nombre": "Guerrero",
      "rol": "FW",
      "minutos": 1437,
      "equipos": [
        "Leganés"
      ],
      "partidos": 22,
      "pases": 314,
      "acierto": 84.39,
      "diferencia": 2.03,
      "ajustada": 0.07,
      "intervalo": [
        -2.93,
        2.82
      ],
      "avances_90": 1.69,
      "pases_90": 19.67,
      "zonas": [
        5.41,
        50.32,
        44.27
      ],
      "ajustada_contexto": -1.33,
      "intervalo_contexto": [
        -3.93,
        1.07
      ]
    },
    {
      "nombre": "Dani García",
      "rol": "MD",
      "minutos": 2782,
      "equipos": [
        "Eibar"
      ],
      "partidos": 32,
      "pases": 1549,
      "acierto": 84.38,
      "diferencia": -1.92,
      "ajustada": -1.67,
      "intervalo": [
        -3.38,
        -0.03
      ],
      "avances_90": 13.46,
      "pases_90": 50.11,
      "zonas": [
        13.49,
        69.34,
        17.17
      ],
      "ajustada_contexto": 1.12,
      "intervalo_contexto": [
        -0.39,
        2.57
      ]
    },
    {
      "nombre": "M. Mantovani",
      "rol": "DF",
      "minutos": 1018,
      "equipos": [
        "Leganés"
      ],
      "partidos": 14,
      "pases": 342,
      "acierto": 83.92,
      "diferencia": -2.01,
      "ajustada": -1.2,
      "intervalo": [
        -4.62,
        1.94
      ],
      "avances_90": 9.02,
      "pases_90": 30.24,
      "zonas": [
        61.99,
        37.72,
        0.29
      ],
      "ajustada_contexto": 1.87,
      "intervalo_contexto": [
        -1.1,
        4.69
      ]
    },
    {
      "nombre": "Bruno",
      "rol": "DF",
      "minutos": 1537,
      "equipos": [
        "Getafe"
      ],
      "partidos": 19,
      "pases": 328,
      "acierto": 71.04,
      "diferencia": -14.91,
      "ajustada": -9.19,
      "intervalo": [
        -12.93,
        -5.77
      ],
      "avances_90": 4.68,
      "pases_90": 19.21,
      "zonas": [
        64.63,
        32.93,
        2.44
      ],
      "ajustada_contexto": -3.1,
      "intervalo_contexto": [
        -5.72,
        -0.61
      ]
    },
    {
      "nombre": "F. Andone",
      "rol": "FW",
      "minutos": 1630,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 29,
      "pases": 265,
      "acierto": 66.42,
      "diferencia": -9.97,
      "ajustada": -6.98,
      "intervalo": [
        -9.34,
        -4.39
      ],
      "avances_90": 1.1,
      "pases_90": 14.63,
      "zonas": [
        8.3,
        38.87,
        52.83
      ],
      "ajustada_contexto": -6.14,
      "intervalo_contexto": [
        -8.58,
        -3.52
      ]
    },
    {
      "nombre": "Aday",
      "rol": "DF",
      "minutos": 1830,
      "equipos": [
        "Girona"
      ],
      "partidos": 29,
      "pases": 819,
      "acierto": 74.24,
      "diferencia": -2.78,
      "ajustada": -2.2,
      "intervalo": [
        -5.06,
        0.62
      ],
      "avances_90": 6.44,
      "pases_90": 40.28,
      "zonas": [
        19.41,
        37.73,
        42.86
      ],
      "ajustada_contexto": 0.13,
      "intervalo_contexto": [
        -2.73,
        2.86
      ]
    },
    {
      "nombre": "Zaldúa",
      "rol": "DF",
      "minutos": 2561,
      "equipos": [
        "Leganés"
      ],
      "partidos": 30,
      "pases": 880,
      "acierto": 76.14,
      "diferencia": -2.77,
      "ajustada": -2.22,
      "intervalo": [
        -4.0,
        -0.33
      ],
      "avances_90": 7.8,
      "pases_90": 30.93,
      "zonas": [
        28.41,
        41.25,
        30.34
      ],
      "ajustada_contexto": 3.82,
      "intervalo_contexto": [
        2.37,
        5.33
      ]
    },
    {
      "nombre": "Bustinza",
      "rol": "DF",
      "minutos": 1636,
      "equipos": [
        "Leganés"
      ],
      "partidos": 20,
      "pases": 596,
      "acierto": 83.22,
      "diferencia": -0.88,
      "ajustada": -0.61,
      "intervalo": [
        -2.95,
        1.71
      ],
      "avances_90": 10.73,
      "pases_90": 32.79,
      "zonas": [
        51.68,
        41.28,
        7.05
      ],
      "ajustada_contexto": 3.15,
      "intervalo_contexto": [
        1.27,
        5.12
      ]
    },
    {
      "nombre": "Eraso",
      "rol": "MD",
      "minutos": 2542,
      "equipos": [
        "Leganés"
      ],
      "partidos": 33,
      "pases": 776,
      "acierto": 78.48,
      "diferencia": -3.39,
      "ajustada": -2.64,
      "intervalo": [
        -4.91,
        -0.41
      ],
      "avances_90": 4.18,
      "pases_90": 27.47,
      "zonas": [
        11.6,
        49.87,
        38.53
      ],
      "ajustada_contexto": -1.63,
      "intervalo_contexto": [
        -3.42,
        0.25
      ]
    },
    {
      "nombre": "Raúl García",
      "rol": "DF",
      "minutos": 1388,
      "equipos": [
        "Leganés"
      ],
      "partidos": 19,
      "pases": 471,
      "acierto": 72.4,
      "diferencia": -9.36,
      "ajustada": -6.51,
      "intervalo": [
        -9.73,
        -3.46
      ],
      "avances_90": 7.72,
      "pases_90": 30.54,
      "zonas": [
        42.25,
        40.55,
        17.2
      ],
      "ajustada_contexto": -1.14,
      "intervalo_contexto": [
        -4.24,
        1.84
      ]
    },
    {
      "nombre": "Albentosa",
      "rol": "DF",
      "minutos": 1747,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 20,
      "pases": 722,
      "acierto": 83.66,
      "diferencia": -1.23,
      "ajustada": -0.92,
      "intervalo": [
        -3.88,
        2.02
      ],
      "avances_90": 13.29,
      "pases_90": 37.2,
      "zonas": [
        69.81,
        28.53,
        1.66
      ],
      "ajustada_contexto": 1.31,
      "intervalo_contexto": [
        -0.99,
        3.42
      ]
    },
    {
      "nombre": "Manu García",
      "rol": "MD",
      "minutos": 2438,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 30,
      "pases": 914,
      "acierto": 79.21,
      "diferencia": -6.51,
      "ajustada": -5.29,
      "intervalo": [
        -7.79,
        -3.15
      ],
      "avances_90": 8.6,
      "pases_90": 33.74,
      "zonas": [
        20.79,
        66.08,
        13.13
      ],
      "ajustada_contexto": -1.74,
      "intervalo_contexto": [
        -3.86,
        0.06
      ]
    },
    {
      "nombre": "Léo Baptistão",
      "rol": "FW",
      "minutos": 2683,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 36,
      "pases": 680,
      "acierto": 68.24,
      "diferencia": -11.07,
      "ajustada": -9.24,
      "intervalo": [
        -12.25,
        -5.98
      ],
      "avances_90": 2.42,
      "pases_90": 22.81,
      "zonas": [
        10.59,
        40.88,
        48.53
      ],
      "ajustada_contexto": -7.99,
      "intervalo_contexto": [
        -10.87,
        -5.14
      ]
    },
    {
      "nombre": "Miquel",
      "rol": "DF",
      "minutos": 1774,
      "equipos": [
        "Málaga"
      ],
      "partidos": 20,
      "pases": 670,
      "acierto": 77.16,
      "diferencia": -8.84,
      "ajustada": -6.76,
      "intervalo": [
        -10.14,
        -3.75
      ],
      "avances_90": 12.07,
      "pases_90": 33.99,
      "zonas": [
        58.96,
        38.06,
        2.99
      ],
      "ajustada_contexto": -1.92,
      "intervalo_contexto": [
        -4.81,
        0.61
      ]
    },
    {
      "nombre": "T. Vermaelen",
      "rol": "DF",
      "minutos": 1018,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 14,
      "pases": 604,
      "acierto": 95.03,
      "diferencia": 9.06,
      "ajustada": 6.86,
      "intervalo": [
        5.44,
        8.17
      ],
      "avances_90": 18.65,
      "pases_90": 53.4,
      "zonas": [
        48.68,
        50.33,
        0.99
      ],
      "ajustada_contexto": 2.87,
      "intervalo_contexto": [
        1.76,
        4.04
      ]
    },
    {
      "nombre": "Fernando Torres",
      "rol": "FW",
      "minutos": 965,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 27,
      "pases": 206,
      "acierto": 68.45,
      "diferencia": -12.07,
      "ajustada": -7.61,
      "intervalo": [
        -10.56,
        -4.38
      ],
      "avances_90": 1.96,
      "pases_90": 19.21,
      "zonas": [
        11.17,
        40.78,
        48.06
      ],
      "ajustada_contexto": -7.64,
      "intervalo_contexto": [
        -9.86,
        -5.2
      ]
    },
    {
      "nombre": "L. Suárez",
      "rol": "FW",
      "minutos": 2901,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 33,
      "pases": 1043,
      "acierto": 76.89,
      "diferencia": -2.39,
      "ajustada": -2.49,
      "intervalo": [
        -5.04,
        -0.18
      ],
      "avances_90": 3.91,
      "pases_90": 32.36,
      "zonas": [
        3.64,
        33.56,
        62.8
      ],
      "ajustada_contexto": -7.42,
      "intervalo_contexto": [
        -9.91,
        -5.22
      ]
    },
    {
      "nombre": "S. N'Zonzi",
      "rol": "MD",
      "minutos": 2216,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 27,
      "pases": 1720,
      "acierto": 92.09,
      "diferencia": 5.94,
      "ajustada": 5.35,
      "intervalo": [
        3.91,
        6.64
      ],
      "avances_90": 18.48,
      "pases_90": 69.86,
      "zonas": [
        24.01,
        63.14,
        12.85
      ],
      "ajustada_contexto": 2.77,
      "intervalo_contexto": [
        1.52,
        3.82
      ]
    },
    {
      "nombre": "G. Bale",
      "rol": "FW",
      "minutos": 1801,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 26,
      "pases": 728,
      "acierto": 82.14,
      "diferencia": 3.74,
      "ajustada": 2.29,
      "intervalo": [
        0.32,
        4.08
      ],
      "avances_90": 5.8,
      "pases_90": 36.38,
      "zonas": [
        7.69,
        38.05,
        54.26
      ],
      "ajustada_contexto": -2.04,
      "intervalo_contexto": [
        -3.7,
        -0.54
      ]
    },
    {
      "nombre": "L. Modrić",
      "rol": "MD",
      "minutos": 1975,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 26,
      "pases": 1511,
      "acierto": 90.47,
      "diferencia": 5.81,
      "ajustada": 5.17,
      "intervalo": [
        3.88,
        6.49
      ],
      "avances_90": 21.65,
      "pases_90": 68.86,
      "zonas": [
        14.56,
        58.37,
        27.07
      ],
      "ajustada_contexto": 1.09,
      "intervalo_contexto": [
        -0.13,
        2.35
      ]
    },
    {
      "nombre": "S. Savić",
      "rol": "DF",
      "minutos": 2299,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 27,
      "pases": 975,
      "acierto": 86.26,
      "diferencia": 0.76,
      "ajustada": 0.67,
      "intervalo": [
        -1.98,
        2.82
      ],
      "avances_90": 11.67,
      "pases_90": 38.17,
      "zonas": [
        53.33,
        45.64,
        1.03
      ],
      "ajustada_contexto": 1.94,
      "intervalo_contexto": [
        -0.31,
        3.74
      ]
    },
    {
      "nombre": "T. Kroos",
      "rol": "MD",
      "minutos": 2268,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 27,
      "pases": 1958,
      "acierto": 93.67,
      "diferencia": 8.2,
      "ajustada": 7.47,
      "intervalo": [
        6.66,
        8.25
      ],
      "avances_90": 24.44,
      "pases_90": 77.7,
      "zonas": [
        16.96,
        58.27,
        24.77
      ],
      "ajustada_contexto": 2.46,
      "intervalo_contexto": [
        1.58,
        3.31
      ]
    },
    {
      "nombre": "T. Inui",
      "rol": "MD",
      "minutos": 2637,
      "equipos": [
        "Eibar"
      ],
      "partidos": 34,
      "pases": 868,
      "acierto": 80.53,
      "diferencia": 1.45,
      "ajustada": 1.23,
      "intervalo": [
        -0.74,
        2.92
      ],
      "avances_90": 3.96,
      "pases_90": 29.62,
      "zonas": [
        6.22,
        41.71,
        52.07
      ],
      "ajustada_contexto": 1.23,
      "intervalo_contexto": [
        -0.3,
        2.61
      ]
    },
    {
      "nombre": "Sergio Escudero",
      "rol": "DF",
      "minutos": 2332,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 27,
      "pases": 1273,
      "acierto": 83.11,
      "diferencia": 0.98,
      "ajustada": 0.88,
      "intervalo": [
        -1.11,
        2.87
      ],
      "avances_90": 13.35,
      "pases_90": 49.13,
      "zonas": [
        25.14,
        51.85,
        23.02
      ],
      "ajustada_contexto": 0.15,
      "intervalo_contexto": [
        -1.74,
        2.05
      ]
    },
    {
      "nombre": "Jurado",
      "rol": "MD",
      "minutos": 1511,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 29,
      "pases": 599,
      "acierto": 81.8,
      "diferencia": -0.03,
      "ajustada": 0.05,
      "intervalo": [
        -2.51,
        2.31
      ],
      "avances_90": 5.78,
      "pases_90": 35.68,
      "zonas": [
        10.18,
        53.59,
        36.23
      ],
      "ajustada_contexto": -0.21,
      "intervalo_contexto": [
        -2.29,
        1.6
      ]
    },
    {
      "nombre": "M. ter Stegen",
      "rol": "GK",
      "minutos": 3330,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 37,
      "pases": 921,
      "acierto": 87.84,
      "diferencia": 10.11,
      "ajustada": 8.92,
      "intervalo": [
        6.77,
        11.01
      ],
      "avances_90": 15.41,
      "pases_90": 24.89,
      "zonas": [
        99.57,
        0.43,
        0.0
      ],
      "ajustada_contexto": 1.9,
      "intervalo_contexto": [
        0.29,
        3.37
      ]
    },
    {
      "nombre": "A. Rukavina",
      "rol": "DF",
      "minutos": 1270,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 17,
      "pases": 495,
      "acierto": 84.04,
      "diferencia": 2.73,
      "ajustada": 2.0,
      "intervalo": [
        0.45,
        3.71
      ],
      "avances_90": 9.07,
      "pases_90": 35.08,
      "zonas": [
        36.16,
        43.64,
        20.2
      ],
      "ajustada_contexto": 3.44,
      "intervalo_contexto": [
        1.67,
        5.0
      ]
    },
    {
      "nombre": "D. Bonera",
      "rol": "DF",
      "minutos": 1191,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 15,
      "pases": 539,
      "acierto": 88.13,
      "diferencia": 3.01,
      "ajustada": 2.25,
      "intervalo": [
        0.31,
        3.82
      ],
      "avances_90": 14.28,
      "pases_90": 40.73,
      "zonas": [
        54.73,
        42.86,
        2.41
      ],
      "ajustada_contexto": 1.5,
      "intervalo_contexto": [
        0.34,
        2.49
      ]
    },
    {
      "nombre": "A. Aquilani",
      "rol": "MD",
      "minutos": 1298,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 21,
      "pases": 958,
      "acierto": 85.18,
      "diferencia": -1.42,
      "ajustada": -1.12,
      "intervalo": [
        -2.78,
        0.37
      ],
      "avances_90": 16.92,
      "pases_90": 66.43,
      "zonas": [
        23.8,
        64.72,
        11.48
      ],
      "ajustada_contexto": -1.78,
      "intervalo_contexto": [
        -3.44,
        0.02
      ]
    },
    {
      "nombre": "S. Kjær",
      "rol": "DF",
      "minutos": 1571,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 20,
      "pases": 756,
      "acierto": 88.62,
      "diferencia": 2.39,
      "ajustada": 1.93,
      "intervalo": [
        -0.42,
        3.99
      ],
      "avances_90": 14.26,
      "pases_90": 43.31,
      "zonas": [
        57.54,
        40.87,
        1.59
      ],
      "ajustada_contexto": 2.4,
      "intervalo_contexto": [
        0.71,
        3.98
      ]
    },
    {
      "nombre": "José Ángel",
      "rol": "DF",
      "minutos": 2431,
      "equipos": [
        "Eibar"
      ],
      "partidos": 30,
      "pases": 1202,
      "acierto": 67.3,
      "diferencia": -13.16,
      "ajustada": -11.26,
      "intervalo": [
        -13.51,
        -9.07
      ],
      "avances_90": 11.62,
      "pases_90": 44.5,
      "zonas": [
        23.88,
        47.92,
        28.2
      ],
      "ajustada_contexto": -1.84,
      "intervalo_contexto": [
        -3.88,
        0.11
      ]
    },
    {
      "nombre": "R. Soriano",
      "rol": "MD",
      "minutos": 1136,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 22,
      "pases": 490,
      "acierto": 80.61,
      "diferencia": -1.51,
      "ajustada": -0.99,
      "intervalo": [
        -3.92,
        1.77
      ],
      "avances_90": 6.02,
      "pases_90": 38.82,
      "zonas": [
        12.45,
        50.2,
        37.35
      ],
      "ajustada_contexto": -3.18,
      "intervalo_contexto": [
        -5.97,
        -0.66
      ]
    },
    {
      "nombre": "L. Muriel",
      "rol": "FW",
      "minutos": 1605,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 29,
      "pases": 390,
      "acierto": 79.74,
      "diferencia": 0.98,
      "ajustada": -0.37,
      "intervalo": [
        -3.2,
        2.17
      ],
      "avances_90": 2.69,
      "pases_90": 21.87,
      "zonas": [
        5.38,
        35.9,
        58.72
      ],
      "ajustada_contexto": -2.65,
      "intervalo_contexto": [
        -5.25,
        -0.32
      ]
    },
    {
      "nombre": "M. Aguirregaray",
      "rol": "DF",
      "minutos": 1156,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 15,
      "pases": 542,
      "acierto": 79.89,
      "diferencia": -2.32,
      "ajustada": -1.64,
      "intervalo": [
        -4.33,
        0.96
      ],
      "avances_90": 9.89,
      "pases_90": 42.2,
      "zonas": [
        24.72,
        52.21,
        23.06
      ],
      "ajustada_contexto": -0.68,
      "intervalo_contexto": [
        -3.03,
        1.4
      ]
    },
    {
      "nombre": "E. Muñoz",
      "rol": "DF",
      "minutos": 1407,
      "equipos": [
        "Leganés"
      ],
      "partidos": 19,
      "pases": 476,
      "acierto": 82.35,
      "diferencia": -2.69,
      "ajustada": -1.84,
      "intervalo": [
        -4.42,
        0.43
      ],
      "avances_90": 7.61,
      "pases_90": 30.45,
      "zonas": [
        67.44,
        30.67,
        1.89
      ],
      "ajustada_contexto": 0.52,
      "intervalo_contexto": [
        -1.54,
        2.19
      ]
    },
    {
      "nombre": "F. Vázquez",
      "rol": "MD",
      "minutos": 1844,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 30,
      "pases": 844,
      "acierto": 75.47,
      "diferencia": -5.16,
      "ajustada": -4.12,
      "intervalo": [
        -6.44,
        -1.99
      ],
      "avances_90": 8.69,
      "pases_90": 41.19,
      "zonas": [
        8.18,
        45.14,
        46.68
      ],
      "ajustada_contexto": -4.97,
      "intervalo_contexto": [
        -7.1,
        -3.08
      ]
    },
    {
      "nombre": "Neto",
      "rol": "GK",
      "minutos": 2970,
      "equipos": [
        "Valencia"
      ],
      "partidos": 33,
      "pases": 359,
      "acierto": 81.89,
      "diferencia": 3.71,
      "ajustada": 3.6,
      "intervalo": [
        1.29,
        5.89
      ],
      "avances_90": 7.45,
      "pases_90": 10.88,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 4.71,
      "intervalo_contexto": [
        2.32,
        6.78
      ]
    },
    {
      "nombre": "Keko",
      "rol": "MD",
      "minutos": 1164,
      "equipos": [
        "Málaga"
      ],
      "partidos": 20,
      "pases": 354,
      "acierto": 72.32,
      "diferencia": -6.3,
      "ajustada": -3.92,
      "intervalo": [
        -6.73,
        -1.25
      ],
      "avances_90": 3.32,
      "pases_90": 27.37,
      "zonas": [
        16.1,
        35.88,
        48.02
      ],
      "ajustada_contexto": -3.29,
      "intervalo_contexto": [
        -6.17,
        -0.55
      ]
    },
    {
      "nombre": "S. Zaza",
      "rol": "FW",
      "minutos": 2079,
      "equipos": [
        "Valencia"
      ],
      "partidos": 33,
      "pases": 393,
      "acierto": 76.59,
      "diferencia": -4.84,
      "ajustada": -4.23,
      "intervalo": [
        -6.86,
        -1.54
      ],
      "avances_90": 1.86,
      "pases_90": 17.01,
      "zonas": [
        5.09,
        47.07,
        47.84
      ],
      "ajustada_contexto": -6.3,
      "intervalo_contexto": [
        -8.92,
        -3.61
      ]
    },
    {
      "nombre": "S. Umtiti",
      "rol": "DF",
      "minutos": 2189,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 25,
      "pases": 1539,
      "acierto": 93.37,
      "diferencia": 8.42,
      "ajustada": 7.47,
      "intervalo": [
        6.03,
        8.86
      ],
      "avances_90": 21.3,
      "pases_90": 63.28,
      "zonas": [
        44.57,
        51.46,
        3.96
      ],
      "ajustada_contexto": 1.95,
      "intervalo_contexto": [
        0.67,
        3.1
      ]
    },
    {
      "nombre": "K. Gameiro",
      "rol": "FW",
      "minutos": 1121,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 25,
      "pases": 218,
      "acierto": 81.19,
      "diferencia": 2.65,
      "ajustada": -0.06,
      "intervalo": [
        -2.45,
        2.29
      ],
      "avances_90": 1.45,
      "pases_90": 17.5,
      "zonas": [
        8.26,
        35.78,
        55.96
      ],
      "ajustada_contexto": -3.47,
      "intervalo_contexto": [
        -5.45,
        -1.48
      ]
    },
    {
      "nombre": "R. Boudebouz",
      "rol": "MD",
      "minutos": 1361,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 27,
      "pases": 796,
      "acierto": 80.78,
      "diferencia": -1.82,
      "ajustada": -1.39,
      "intervalo": [
        -3.78,
        0.82
      ],
      "avances_90": 8.6,
      "pases_90": 52.64,
      "zonas": [
        8.54,
        52.76,
        38.69
      ],
      "ajustada_contexto": -3.78,
      "intervalo_contexto": [
        -5.83,
        -1.78
      ]
    },
    {
      "nombre": "C. Bakambu",
      "rol": "FW",
      "minutos": 1269,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 15,
      "pases": 262,
      "acierto": 76.72,
      "diferencia": -3.87,
      "ajustada": -3.5,
      "intervalo": [
        -6.62,
        -0.78
      ],
      "avances_90": 1.99,
      "pases_90": 18.58,
      "zonas": [
        5.73,
        47.71,
        46.56
      ],
      "ajustada_contexto": -4.81,
      "intervalo_contexto": [
        -7.33,
        -2.53
      ]
    },
    {
      "nombre": "L. Rémy",
      "rol": "FW",
      "minutos": 1218,
      "equipos": [
        "Las Palmas",
        "Getafe"
      ],
      "partidos": 23,
      "pases": 345,
      "acierto": 78.55,
      "diferencia": -2.22,
      "ajustada": -2.51,
      "intervalo": [
        -4.71,
        -0.4
      ],
      "avances_90": 2.22,
      "pases_90": 25.49,
      "zonas": [
        8.41,
        46.09,
        45.51
      ],
      "ajustada_contexto": -3.48,
      "intervalo_contexto": [
        -5.7,
        -1.13
      ]
    },
    {
      "nombre": "G. Kondogbia",
      "rol": "MD",
      "minutos": 2618,
      "equipos": [
        "Valencia"
      ],
      "partidos": 31,
      "pases": 1506,
      "acierto": 88.38,
      "diferencia": 1.58,
      "ajustada": 1.43,
      "intervalo": [
        -0.26,
        2.97
      ],
      "avances_90": 13.85,
      "pases_90": 51.77,
      "zonas": [
        21.45,
        65.74,
        12.82
      ],
      "ajustada_contexto": 0.38,
      "intervalo_contexto": [
        -1.18,
        1.85
      ]
    },
    {
      "nombre": "W. Ben Yedder",
      "rol": "FW",
      "minutos": 1699,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 25,
      "pases": 444,
      "acierto": 79.73,
      "diferencia": 0.76,
      "ajustada": -0.41,
      "intervalo": [
        -2.35,
        1.49
      ],
      "avances_90": 3.34,
      "pases_90": 23.52,
      "zonas": [
        3.38,
        41.22,
        55.41
      ],
      "ajustada_contexto": -4.2,
      "intervalo_contexto": [
        -5.98,
        -2.55
      ]
    },
    {
      "nombre": "F. Fajr",
      "rol": "MD",
      "minutos": 2383,
      "equipos": [
        "Getafe"
      ],
      "partidos": 31,
      "pases": 902,
      "acierto": 74.72,
      "diferencia": -8.28,
      "ajustada": -6.73,
      "intervalo": [
        -9.63,
        -3.93
      ],
      "avances_90": 7.97,
      "pases_90": 34.07,
      "zonas": [
        18.74,
        54.99,
        26.27
      ],
      "ajustada_contexto": 2.13,
      "intervalo_contexto": [
        -0.34,
        4.45
      ]
    },
    {
      "nombre": "C. Doukouré",
      "rol": "MD",
      "minutos": 1021,
      "equipos": [
        "Levante"
      ],
      "partidos": 19,
      "pases": 295,
      "acierto": 86.78,
      "diferencia": 0.91,
      "ajustada": 0.66,
      "intervalo": [
        -1.88,
        2.97
      ],
      "avances_90": 5.73,
      "pases_90": 26.0,
      "zonas": [
        23.39,
        57.97,
        18.64
      ],
      "ajustada_contexto": 0.28,
      "intervalo_contexto": [
        -1.96,
        2.18
      ]
    },
    {
      "nombre": "C. Beauvue",
      "rol": "FW",
      "minutos": 1669,
      "equipos": [
        "Leganés"
      ],
      "partidos": 28,
      "pases": 240,
      "acierto": 74.17,
      "diferencia": -7.47,
      "ajustada": -5.44,
      "intervalo": [
        -8.1,
        -2.44
      ],
      "avances_90": 1.24,
      "pases_90": 12.94,
      "zonas": [
        2.5,
        50.0,
        47.5
      ],
      "ajustada_contexto": -4.28,
      "intervalo_contexto": [
        -6.65,
        -1.73
      ]
    },
    {
      "nombre": "A. Mandi",
      "rol": "DF",
      "minutos": 3025,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 34,
      "pases": 2020,
      "acierto": 93.51,
      "diferencia": 7.86,
      "ajustada": 7.17,
      "intervalo": [
        5.99,
        8.24
      ],
      "avances_90": 21.12,
      "pases_90": 60.1,
      "zonas": [
        43.32,
        52.08,
        4.6
      ],
      "ajustada_contexto": 3.33,
      "intervalo_contexto": [
        2.29,
        4.28
      ]
    },
    {
      "nombre": "P. Baysse",
      "rol": "DF",
      "minutos": 1148,
      "equipos": [
        "Málaga"
      ],
      "partidos": 14,
      "pases": 480,
      "acierto": 86.88,
      "diferencia": 1.21,
      "ajustada": 0.92,
      "intervalo": [
        -1.31,
        3.44
      ],
      "avances_90": 12.31,
      "pases_90": 37.63,
      "zonas": [
        63.96,
        35.62,
        0.42
      ],
      "ajustada_contexto": 2.62,
      "intervalo_contexto": [
        1.03,
        4.13
      ]
    },
    {
      "nombre": "C. Sánchez",
      "rol": "MD",
      "minutos": 1123,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 14,
      "pases": 544,
      "acierto": 86.76,
      "diferencia": 0.01,
      "ajustada": 0.08,
      "intervalo": [
        -1.82,
        1.88
      ],
      "avances_90": 9.22,
      "pases_90": 43.6,
      "zonas": [
        32.17,
        58.82,
        9.01
      ],
      "ajustada_contexto": 1.47,
      "intervalo_contexto": [
        -0.16,
        2.93
      ]
    },
    {
      "nombre": "D. Wass",
      "rol": "MD",
      "minutos": 2939,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 35,
      "pases": 1462,
      "acierto": 80.23,
      "diferencia": -1.37,
      "ajustada": -1.17,
      "intervalo": [
        -3.1,
        0.65
      ],
      "avances_90": 8.12,
      "pases_90": 44.77,
      "zonas": [
        12.72,
        52.74,
        34.54
      ],
      "ajustada_contexto": -1.79,
      "intervalo_contexto": [
        -3.48,
        -0.18
      ]
    },
    {
      "nombre": "Sidnei",
      "rol": "DF",
      "minutos": 1780,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 21,
      "pases": 741,
      "acierto": 84.62,
      "diferencia": -1.36,
      "ajustada": -1.03,
      "intervalo": [
        -2.49,
        0.39
      ],
      "avances_90": 11.48,
      "pases_90": 37.47,
      "zonas": [
        56.82,
        40.22,
        2.97
      ],
      "ajustada_contexto": -0.33,
      "intervalo_contexto": [
        -1.41,
        0.82
      ]
    },
    {
      "nombre": "E. Çolak",
      "rol": "MD",
      "minutos": 1455,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 26,
      "pases": 792,
      "acierto": 80.68,
      "diferencia": -1.64,
      "ajustada": -1.25,
      "intervalo": [
        -2.7,
        0.13
      ],
      "avances_90": 12.0,
      "pases_90": 48.99,
      "zonas": [
        8.33,
        51.77,
        39.9
      ],
      "ajustada_contexto": 0.39,
      "intervalo_contexto": [
        -1.21,
        1.87
      ]
    },
    {
      "nombre": "N. Amrabat",
      "rol": "FW",
      "minutos": 1622,
      "equipos": [
        "Leganés"
      ],
      "partidos": 30,
      "pases": 436,
      "acierto": 65.83,
      "diferencia": -9.36,
      "ajustada": -7.36,
      "intervalo": [
        -10.19,
        -5.01
      ],
      "avances_90": 3.38,
      "pases_90": 24.19,
      "zonas": [
        8.26,
        27.06,
        64.68
      ],
      "ajustada_contexto": -3.92,
      "intervalo_contexto": [
        -6.01,
        -2.03
      ]
    },
    {
      "nombre": "C. Bacca",
      "rol": "FW",
      "minutos": 2511,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 35,
      "pases": 494,
      "acierto": 75.1,
      "diferencia": -5.78,
      "ajustada": -4.98,
      "intervalo": [
        -7.02,
        -2.93
      ],
      "avances_90": 1.76,
      "pases_90": 17.71,
      "zonas": [
        4.45,
        46.76,
        48.79
      ],
      "ajustada_contexto": -5.58,
      "intervalo_contexto": [
        -7.71,
        -3.41
      ]
    },
    {
      "nombre": "Paulinho",
      "rol": "MD",
      "minutos": 1939,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 34,
      "pases": 1172,
      "acierto": 89.25,
      "diferencia": 4.19,
      "ajustada": 3.62,
      "intervalo": [
        1.35,
        5.58
      ],
      "avances_90": 9.47,
      "pases_90": 54.4,
      "zonas": [
        12.88,
        61.43,
        25.68
      ],
      "ajustada_contexto": -1.41,
      "intervalo_contexto": [
        -3.27,
        0.2
      ]
    },
    {
      "nombre": "Guilherme",
      "rol": "MD",
      "minutos": 2645,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 31,
      "pases": 1307,
      "acierto": 87.07,
      "diferencia": 0.8,
      "ajustada": 0.73,
      "intervalo": [
        -1.03,
        2.21
      ],
      "avances_90": 11.84,
      "pases_90": 44.47,
      "zonas": [
        22.65,
        65.34,
        12.01
      ],
      "ajustada_contexto": 1.45,
      "intervalo_contexto": [
        -0.19,
        2.84
      ]
    },
    {
      "nombre": "Casemiro",
      "rol": "MD",
      "minutos": 2599,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 30,
      "pases": 1648,
      "acierto": 89.81,
      "diferencia": 3.7,
      "ajustada": 3.33,
      "intervalo": [
        1.73,
        4.86
      ],
      "avances_90": 14.61,
      "pases_90": 57.07,
      "zonas": [
        27.67,
        57.1,
        15.23
      ],
      "ajustada_contexto": -0.19,
      "intervalo_contexto": [
        -1.63,
        1.07
      ]
    },
    {
      "nombre": "Willian José",
      "rol": "FW",
      "minutos": 2778,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 34,
      "pases": 807,
      "acierto": 78.56,
      "diferencia": -3.66,
      "ajustada": -3.53,
      "intervalo": [
        -5.97,
        -1.32
      ],
      "avances_90": 2.88,
      "pases_90": 26.14,
      "zonas": [
        4.09,
        54.03,
        41.88
      ],
      "ajustada_contexto": -6.37,
      "intervalo_contexto": [
        -8.4,
        -4.33
      ]
    },
    {
      "nombre": "Naldo",
      "rol": "DF",
      "minutos": 920,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 11,
      "pases": 412,
      "acierto": 85.19,
      "diferencia": -1.49,
      "ajustada": -0.94,
      "intervalo": [
        -3.27,
        0.84
      ],
      "avances_90": 9.49,
      "pases_90": 40.3,
      "zonas": [
        66.99,
        32.04,
        0.97
      ],
      "ajustada_contexto": 0.1,
      "intervalo_contexto": [
        -1.38,
        1.47
      ]
    },
    {
      "nombre": "Gabriel",
      "rol": "DF",
      "minutos": 2584,
      "equipos": [
        "Valencia"
      ],
      "partidos": 30,
      "pases": 1270,
      "acierto": 89.21,
      "diferencia": 3.5,
      "ajustada": 3.05,
      "intervalo": [
        0.64,
        4.88
      ],
      "avances_90": 16.96,
      "pases_90": 44.23,
      "zonas": [
        58.98,
        40.0,
        1.02
      ],
      "ajustada_contexto": 1.15,
      "intervalo_contexto": [
        -0.69,
        2.67
      ]
    },
    {
      "nombre": "Gabriel",
      "rol": "MD",
      "minutos": 2388,
      "equipos": [
        "Leganés"
      ],
      "partidos": 29,
      "pases": 1025,
      "acierto": 75.12,
      "diferencia": -9.55,
      "ajustada": -7.94,
      "intervalo": [
        -9.97,
        -5.94
      ],
      "avances_90": 8.71,
      "pases_90": 38.63,
      "zonas": [
        17.27,
        59.41,
        23.32
      ],
      "ajustada_contexto": -4.61,
      "intervalo_contexto": [
        -6.42,
        -2.86
      ]
    },
    {
      "nombre": "F. Schär",
      "rol": "DF",
      "minutos": 2220,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 25,
      "pases": 870,
      "acierto": 82.41,
      "diferencia": -3.27,
      "ajustada": -2.62,
      "intervalo": [
        -5.32,
        0.09
      ],
      "avances_90": 11.68,
      "pases_90": 35.27,
      "zonas": [
        61.38,
        36.67,
        1.95
      ],
      "ajustada_contexto": -0.11,
      "intervalo_contexto": [
        -2.47,
        2.1
      ]
    },
    {
      "nombre": "C. Borges",
      "rol": "MD",
      "minutos": 2304,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 32,
      "pases": 1075,
      "acierto": 83.26,
      "diferencia": -0.73,
      "ajustada": -0.57,
      "intervalo": [
        -3.13,
        1.58
      ],
      "avances_90": 9.84,
      "pases_90": 41.99,
      "zonas": [
        17.86,
        60.19,
        21.95
      ],
      "ajustada_contexto": 1.17,
      "intervalo_contexto": [
        -1.1,
        3.28
      ]
    },
    {
      "nombre": "R. Durmisi",
      "rol": "DF",
      "minutos": 2082,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 24,
      "pases": 879,
      "acierto": 81.57,
      "diferencia": 2.21,
      "ajustada": 1.84,
      "intervalo": [
        -0.54,
        4.28
      ],
      "avances_90": 6.22,
      "pases_90": 38.0,
      "zonas": [
        23.66,
        43.46,
        32.88
      ],
      "ajustada_contexto": 0.28,
      "intervalo_contexto": [
        -1.32,
        1.92
      ]
    },
    {
      "nombre": "M. Krohn-Dehli",
      "rol": "MD",
      "minutos": 1266,
      "equipos": [
        "Deportivo La Coruña",
        "Sevilla"
      ],
      "partidos": 24,
      "pases": 709,
      "acierto": 85.75,
      "diferencia": 1.52,
      "ajustada": 1.25,
      "intervalo": [
        -0.47,
        2.92
      ],
      "avances_90": 10.38,
      "pases_90": 50.4,
      "zonas": [
        14.25,
        59.94,
        25.81
      ],
      "ajustada_contexto": 0.48,
      "intervalo_contexto": [
        -1.12,
        2.03
      ]
    },
    {
      "nombre": "M. Kovačić",
      "rol": "MD",
      "minutos": 994,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 21,
      "pases": 769,
      "acierto": 93.76,
      "diferencia": 7.51,
      "ajustada": 6.02,
      "intervalo": [
        4.5,
        7.16
      ],
      "avances_90": 18.92,
      "pases_90": 69.63,
      "zonas": [
        18.47,
        63.2,
        18.34
      ],
      "ajustada_contexto": 1.12,
      "intervalo_contexto": [
        -0.25,
        2.38
      ]
    },
    {
      "nombre": "Š. Vrsaljko",
      "rol": "DF",
      "minutos": 1652,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 21,
      "pases": 683,
      "acierto": 72.77,
      "diferencia": -4.48,
      "ajustada": -3.42,
      "intervalo": [
        -5.48,
        -1.46
      ],
      "avances_90": 5.67,
      "pases_90": 37.21,
      "zonas": [
        21.52,
        41.29,
        37.19
      ],
      "ajustada_contexto": -0.65,
      "intervalo_contexto": [
        -2.16,
        0.71
      ]
    },
    {
      "nombre": "E. Garay",
      "rol": "DF",
      "minutos": 2031,
      "equipos": [
        "Valencia"
      ],
      "partidos": 24,
      "pases": 1022,
      "acierto": 88.45,
      "diferencia": 2.97,
      "ajustada": 2.52,
      "intervalo": [
        0.53,
        4.2
      ],
      "avances_90": 14.53,
      "pases_90": 45.29,
      "zonas": [
        55.97,
        42.56,
        1.47
      ],
      "ajustada_contexto": 2.02,
      "intervalo_contexto": [
        0.59,
        3.28
      ]
    },
    {
      "nombre": "Javi García",
      "rol": "MD",
      "minutos": 2410,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 32,
      "pases": 1579,
      "acierto": 94.17,
      "diferencia": 6.71,
      "ajustada": 5.99,
      "intervalo": [
        4.65,
        7.1
      ],
      "avances_90": 15.12,
      "pases_90": 58.97,
      "zonas": [
        33.38,
        61.49,
        5.13
      ],
      "ajustada_contexto": 2.46,
      "intervalo_contexto": [
        1.28,
        3.46
      ]
    },
    {
      "nombre": "Nolito",
      "rol": "FW",
      "minutos": 1597,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 30,
      "pases": 604,
      "acierto": 74.67,
      "diferencia": -3.87,
      "ajustada": -3.65,
      "intervalo": [
        -6.47,
        -0.8
      ],
      "avances_90": 6.54,
      "pases_90": 34.04,
      "zonas": [
        11.75,
        37.42,
        50.83
      ],
      "ajustada_contexto": -3.49,
      "intervalo_contexto": [
        -5.93,
        -0.72
      ]
    },
    {
      "nombre": "Rodrigo",
      "rol": "FW",
      "minutos": 2697,
      "equipos": [
        "Valencia"
      ],
      "partidos": 37,
      "pases": 882,
      "acierto": 77.66,
      "diferencia": -3.68,
      "ajustada": -3.56,
      "intervalo": [
        -5.93,
        -1.34
      ],
      "avances_90": 4.34,
      "pases_90": 29.43,
      "zonas": [
        4.88,
        46.03,
        49.09
      ],
      "ajustada_contexto": -4.77,
      "intervalo_contexto": [
        -6.66,
        -2.84
      ]
    },
    {
      "nombre": "J. Oblak",
      "rol": "GK",
      "minutos": 3330,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 37,
      "pases": 460,
      "acierto": 76.74,
      "diferencia": -2.55,
      "ajustada": -0.74,
      "intervalo": [
        -4.51,
        2.72
      ],
      "avances_90": 8.32,
      "pases_90": 12.43,
      "zonas": [
        99.78,
        0.22,
        0.0
      ],
      "ajustada_contexto": 3.71,
      "intervalo_contexto": [
        0.52,
        6.45
      ]
    },
    {
      "nombre": "Luisinho",
      "rol": "DF",
      "minutos": 2622,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 30,
      "pases": 1258,
      "acierto": 78.86,
      "diferencia": -1.78,
      "ajustada": -1.51,
      "intervalo": [
        -3.79,
        0.96
      ],
      "avances_90": 12.53,
      "pases_90": 43.18,
      "zonas": [
        33.15,
        43.8,
        23.05
      ],
      "ajustada_contexto": 0.74,
      "intervalo_contexto": [
        -1.01,
        2.7
      ]
    },
    {
      "nombre": "Paulo Oliveira",
      "rol": "DF",
      "minutos": 2214,
      "equipos": [
        "Eibar"
      ],
      "partidos": 26,
      "pases": 869,
      "acierto": 79.63,
      "diferencia": -6.58,
      "ajustada": -5.31,
      "intervalo": [
        -8.18,
        -2.74
      ],
      "avances_90": 11.99,
      "pases_90": 35.33,
      "zonas": [
        41.2,
        55.12,
        3.68
      ],
      "ajustada_contexto": -0.91,
      "intervalo_contexto": [
        -3.42,
        1.19
      ]
    },
    {
      "nombre": "F. Roncaglia",
      "rol": "DF",
      "minutos": 1492,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 21,
      "pases": 1032,
      "acierto": 89.34,
      "diferencia": 4.3,
      "ajustada": 3.63,
      "intervalo": [
        1.75,
        5.34
      ],
      "avances_90": 19.54,
      "pases_90": 62.25,
      "zonas": [
        55.14,
        41.86,
        3.0
      ],
      "ajustada_contexto": 1.61,
      "intervalo_contexto": [
        0.0,
        3.03
      ]
    },
    {
      "nombre": "G. Rulli",
      "rol": "GK",
      "minutos": 2340,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 26,
      "pases": 827,
      "acierto": 87.79,
      "diferencia": 9.46,
      "ajustada": 8.28,
      "intervalo": [
        6.27,
        10.12
      ],
      "avances_90": 22.19,
      "pases_90": 31.81,
      "zonas": [
        99.52,
        0.48,
        0.0
      ],
      "ajustada_contexto": 3.71,
      "intervalo_contexto": [
        1.99,
        5.49
      ]
    },
    {
      "nombre": "G. Mercado",
      "rol": "DF",
      "minutos": 2125,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 26,
      "pases": 935,
      "acierto": 85.03,
      "diferencia": 1.57,
      "ajustada": 1.33,
      "intervalo": [
        -0.78,
        3.29
      ],
      "avances_90": 11.01,
      "pases_90": 39.6,
      "zonas": [
        38.82,
        48.45,
        12.73
      ],
      "ajustada_contexto": 0.88,
      "intervalo_contexto": [
        -0.8,
        2.53
      ]
    },
    {
      "nombre": "L. Chichizola",
      "rol": "GK",
      "minutos": 2430,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 27,
      "pases": 766,
      "acierto": 83.68,
      "diferencia": 3.92,
      "ajustada": 3.81,
      "intervalo": [
        1.69,
        5.85
      ],
      "avances_90": 18.56,
      "pases_90": 28.37,
      "zonas": [
        99.61,
        0.39,
        0.0
      ],
      "ajustada_contexto": 2.64,
      "intervalo_contexto": [
        1.11,
        4.26
      ]
    },
    {
      "nombre": "M. Dos Santos",
      "rol": "DF",
      "minutos": 980,
      "equipos": [
        "Leganés"
      ],
      "partidos": 14,
      "pases": 294,
      "acierto": 82.31,
      "diferencia": -3.06,
      "ajustada": -1.74,
      "intervalo": [
        -3.5,
        -0.01
      ],
      "avances_90": 7.81,
      "pases_90": 27.0,
      "zonas": [
        56.12,
        41.16,
        2.72
      ],
      "ajustada_contexto": 3.04,
      "intervalo_contexto": [
        1.04,
        4.86
      ]
    },
    {
      "nombre": "G. Pizarro",
      "rol": "MD",
      "minutos": 1752,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 23,
      "pases": 1170,
      "acierto": 88.38,
      "diferencia": 1.57,
      "ajustada": 1.38,
      "intervalo": [
        -0.26,
        2.95
      ],
      "avances_90": 16.18,
      "pases_90": 60.1,
      "zonas": [
        26.5,
        64.96,
        8.55
      ],
      "ajustada_contexto": -0.76,
      "intervalo_contexto": [
        -2.08,
        0.59
      ]
    },
    {
      "nombre": "D. Torres",
      "rol": "MD",
      "minutos": 1217,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 17,
      "pases": 489,
      "acierto": 84.05,
      "diferencia": -2.45,
      "ajustada": -1.66,
      "intervalo": [
        -4.66,
        0.86
      ],
      "avances_90": 10.87,
      "pases_90": 36.16,
      "zonas": [
        24.54,
        64.62,
        10.84
      ],
      "ajustada_contexto": 0.44,
      "intervalo_contexto": [
        -2.27,
        2.55
      ]
    },
    {
      "nombre": "J. Mojica",
      "rol": "DF",
      "minutos": 2132,
      "equipos": [
        "Girona"
      ],
      "partidos": 30,
      "pases": 908,
      "acierto": 73.02,
      "diferencia": -4.62,
      "ajustada": -3.75,
      "intervalo": [
        -6.86,
        -0.77
      ],
      "avances_90": 6.67,
      "pases_90": 38.33,
      "zonas": [
        25.66,
        38.11,
        36.23
      ],
      "ajustada_contexto": -1.01,
      "intervalo_contexto": [
        -3.52,
        1.48
      ]
    },
    {
      "nombre": "Antunes",
      "rol": "DF",
      "minutos": 2796,
      "equipos": [
        "Getafe"
      ],
      "partidos": 33,
      "pases": 937,
      "acierto": 63.61,
      "diferencia": -16.8,
      "ajustada": -13.81,
      "intervalo": [
        -17.08,
        -11.04
      ],
      "avances_90": 8.63,
      "pases_90": 30.16,
      "zonas": [
        32.55,
        43.12,
        24.33
      ],
      "ajustada_contexto": -2.26,
      "intervalo_contexto": [
        -4.91,
        0.07
      ]
    },
    {
      "nombre": "D. Siovas",
      "rol": "DF",
      "minutos": 2062,
      "equipos": [
        "Leganés"
      ],
      "partidos": 24,
      "pases": 671,
      "acierto": 82.12,
      "diferencia": -3.2,
      "ajustada": -2.42,
      "intervalo": [
        -4.87,
        -0.1
      ],
      "avances_90": 8.95,
      "pases_90": 29.29,
      "zonas": [
        58.72,
        38.3,
        2.98
      ],
      "ajustada_contexto": 1.14,
      "intervalo_contexto": [
        -0.7,
        2.99
      ]
    },
    {
      "nombre": "G. Shibasaki",
      "rol": "MD",
      "minutos": 1001,
      "equipos": [
        "Getafe"
      ],
      "partidos": 22,
      "pases": 317,
      "acierto": 77.29,
      "diferencia": -4.3,
      "ajustada": -2.52,
      "intervalo": [
        -5.58,
        0.65
      ],
      "avances_90": 4.41,
      "pases_90": 28.5,
      "zonas": [
        13.25,
        46.37,
        40.38
      ],
      "ajustada_contexto": -0.43,
      "intervalo_contexto": [
        -3.05,
        2.49
      ]
    },
    {
      "nombre": "Lucas Pérez",
      "rol": "FW",
      "minutos": 2794,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 35,
      "pases": 796,
      "acierto": 71.36,
      "diferencia": -5.79,
      "ajustada": -5.23,
      "intervalo": [
        -7.64,
        -2.66
      ],
      "avances_90": 3.9,
      "pases_90": 25.64,
      "zonas": [
        3.77,
        34.8,
        61.43
      ],
      "ajustada_contexto": -4.78,
      "intervalo_contexto": [
        -7.06,
        -2.62
      ]
    },
    {
      "nombre": "M. Layún",
      "rol": "DF",
      "minutos": 1179,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 16,
      "pases": 542,
      "acierto": 77.68,
      "diferencia": -1.31,
      "ajustada": -0.9,
      "intervalo": [
        -3.58,
        1.49
      ],
      "avances_90": 9.47,
      "pases_90": 41.37,
      "zonas": [
        27.86,
        38.19,
        33.95
      ],
      "ajustada_contexto": -0.45,
      "intervalo_contexto": [
        -2.88,
        1.64
      ]
    },
    {
      "nombre": "D. Rolán",
      "rol": "FW",
      "minutos": 1893,
      "equipos": [
        "Málaga"
      ],
      "partidos": 25,
      "pases": 562,
      "acierto": 81.85,
      "diferencia": 1.79,
      "ajustada": 0.53,
      "intervalo": [
        -2.86,
        3.1
      ],
      "avances_90": 4.28,
      "pases_90": 26.72,
      "zonas": [
        8.54,
        47.86,
        43.59
      ],
      "ajustada_contexto": -1.34,
      "intervalo_contexto": [
        -4.43,
        0.97
      ]
    },
    {
      "nombre": "Y. Bounou",
      "rol": "GK",
      "minutos": 2656,
      "equipos": [
        "Girona"
      ],
      "partidos": 30,
      "pases": 463,
      "acierto": 78.62,
      "diferencia": -0.02,
      "ajustada": 1.01,
      "intervalo": [
        -1.94,
        3.61
      ],
      "avances_90": 10.98,
      "pases_90": 15.69,
      "zonas": [
        99.57,
        0.43,
        0.0
      ],
      "ajustada_contexto": 6.04,
      "intervalo_contexto": [
        3.47,
        8.48
      ]
    },
    {
      "nombre": "Ó. Duarte",
      "rol": "DF",
      "minutos": 990,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 11,
      "pases": 442,
      "acierto": 83.26,
      "diferencia": -2.67,
      "ajustada": -1.78,
      "intervalo": [
        -5.01,
        0.54
      ],
      "avances_90": 14.18,
      "pases_90": 40.18,
      "zonas": [
        63.57,
        36.2,
        0.23
      ],
      "ajustada_contexto": 1.63,
      "intervalo_contexto": [
        -0.84,
        3.42
      ]
    },
    {
      "nombre": "D. Brašanac",
      "rol": "MD",
      "minutos": 1200,
      "equipos": [
        "Leganés"
      ],
      "partidos": 23,
      "pases": 385,
      "acierto": 79.48,
      "diferencia": -3.67,
      "ajustada": -2.32,
      "intervalo": [
        -4.81,
        0.22
      ],
      "avances_90": 5.33,
      "pases_90": 28.88,
      "zonas": [
        20.52,
        51.69,
        27.79
      ],
      "ajustada_contexto": -1.55,
      "intervalo_contexto": [
        -3.6,
        0.33
      ]
    },
    {
      "nombre": "Samu Castillejo",
      "rol": "MD",
      "minutos": 2084,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 30,
      "pases": 869,
      "acierto": 80.55,
      "diferencia": -0.47,
      "ajustada": -0.33,
      "intervalo": [
        -2.16,
        1.64
      ],
      "avances_90": 7.0,
      "pases_90": 37.53,
      "zonas": [
        12.77,
        50.63,
        36.59
      ],
      "ajustada_contexto": -0.78,
      "intervalo_contexto": [
        -2.74,
        1.06
      ]
    },
    {
      "nombre": "Rubén Sobrino",
      "rol": "FW",
      "minutos": 1457,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 27,
      "pases": 353,
      "acierto": 77.62,
      "diferencia": -2.37,
      "ajustada": -2.6,
      "intervalo": [
        -4.83,
        -0.22
      ],
      "avances_90": 1.85,
      "pases_90": 21.81,
      "zonas": [
        9.63,
        42.49,
        47.88
      ],
      "ajustada_contexto": -3.37,
      "intervalo_contexto": [
        -5.81,
        -0.81
      ]
    },
    {
      "nombre": "A. Laporte",
      "rol": "DF",
      "minutos": 1710,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 19,
      "pases": 923,
      "acierto": 86.67,
      "diferencia": 1.11,
      "ajustada": 0.95,
      "intervalo": [
        -1.57,
        2.71
      ],
      "avances_90": 17.53,
      "pases_90": 48.58,
      "zonas": [
        52.87,
        44.1,
        3.03
      ],
      "ajustada_contexto": 2.77,
      "intervalo_contexto": [
        0.76,
        4.3
      ]
    },
    {
      "nombre": "C. Lenglet",
      "rol": "DF",
      "minutos": 3001,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 35,
      "pases": 1639,
      "acierto": 87.13,
      "diferencia": 1.96,
      "ajustada": 1.77,
      "intervalo": [
        0.25,
        3.18
      ],
      "avances_90": 18.17,
      "pases_90": 49.15,
      "zonas": [
        60.28,
        38.56,
        1.16
      ],
      "ajustada_contexto": 0.78,
      "intervalo_contexto": [
        -0.43,
        1.87
      ]
    },
    {
      "nombre": "M. Dmitrović",
      "rol": "GK",
      "minutos": 3240,
      "equipos": [
        "Eibar"
      ],
      "partidos": 36,
      "pases": 731,
      "acierto": 76.88,
      "diferencia": -2.98,
      "ajustada": -1.61,
      "intervalo": [
        -4.48,
        1.09
      ],
      "avances_90": 14.31,
      "pases_90": 20.31,
      "zonas": [
        99.18,
        0.82,
        0.0
      ],
      "ajustada_contexto": 9.06,
      "intervalo_contexto": [
        6.28,
        11.8
      ]
    },
    {
      "nombre": "N. Radoja",
      "rol": "MD",
      "minutos": 1098,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 26,
      "pases": 571,
      "acierto": 88.97,
      "diferencia": 3.0,
      "ajustada": 2.3,
      "intervalo": [
        0.17,
        4.03
      ],
      "avances_90": 8.77,
      "pases_90": 46.8,
      "zonas": [
        14.71,
        65.32,
        19.96
      ],
      "ajustada_contexto": -0.05,
      "intervalo_contexto": [
        -1.79,
        1.36
      ]
    },
    {
      "nombre": "S. Lobotka",
      "rol": "MD",
      "minutos": 3061,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 38,
      "pases": 1989,
      "acierto": 91.86,
      "diferencia": 5.19,
      "ajustada": 4.74,
      "intervalo": [
        3.39,
        5.98
      ],
      "avances_90": 15.14,
      "pases_90": 58.48,
      "zonas": [
        24.94,
        62.64,
        12.42
      ],
      "ajustada_contexto": 1.82,
      "intervalo_contexto": [
        0.6,
        2.93
      ]
    },
    {
      "nombre": "Diego Rico",
      "rol": "DF",
      "minutos": 2230,
      "equipos": [
        "Leganés"
      ],
      "partidos": 26,
      "pases": 953,
      "acierto": 71.04,
      "diferencia": -8.85,
      "ajustada": -7.28,
      "intervalo": [
        -9.66,
        -4.97
      ],
      "avances_90": 11.02,
      "pases_90": 38.46,
      "zonas": [
        31.9,
        43.23,
        24.87
      ],
      "ajustada_contexto": -2.06,
      "intervalo_contexto": [
        -4.27,
        0.04
      ]
    },
    {
      "nombre": "J. Correa",
      "rol": "MD",
      "minutos": 1200,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 21,
      "pases": 447,
      "acierto": 85.46,
      "diferencia": 5.18,
      "ajustada": 3.67,
      "intervalo": [
        1.48,
        5.69
      ],
      "avances_90": 5.47,
      "pases_90": 33.52,
      "zonas": [
        9.62,
        38.7,
        51.68
      ],
      "ajustada_contexto": 0.76,
      "intervalo_contexto": [
        -1.47,
        2.79
      ]
    },
    {
      "nombre": "Rodrigo Ely",
      "rol": "DF",
      "minutos": 2692,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 31,
      "pases": 934,
      "acierto": 78.8,
      "diferencia": -7.25,
      "ajustada": -5.93,
      "intervalo": [
        -8.28,
        -3.91
      ],
      "avances_90": 10.06,
      "pases_90": 31.23,
      "zonas": [
        61.03,
        37.26,
        1.71
      ],
      "ajustada_contexto": -0.02,
      "intervalo_contexto": [
        -1.57,
        1.46
      ]
    },
    {
      "nombre": "Kévin Rodrigues",
      "rol": "DF",
      "minutos": 1633,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 20,
      "pases": 764,
      "acierto": 81.15,
      "diferencia": 1.5,
      "ajustada": 1.23,
      "intervalo": [
        -0.15,
        2.52
      ],
      "avances_90": 9.98,
      "pases_90": 42.11,
      "zonas": [
        24.21,
        44.24,
        31.54
      ],
      "ajustada_contexto": -1.68,
      "intervalo_contexto": [
        -3.1,
        -0.32
      ]
    },
    {
      "nombre": "Rúben Vezo",
      "rol": "DF",
      "minutos": 1554,
      "equipos": [
        "Valencia"
      ],
      "partidos": 19,
      "pases": 718,
      "acierto": 80.22,
      "diferencia": -2.98,
      "ajustada": -2.29,
      "intervalo": [
        -4.45,
        -0.41
      ],
      "avances_90": 14.13,
      "pases_90": 41.58,
      "zonas": [
        44.99,
        44.29,
        10.72
      ],
      "ajustada_contexto": -2.28,
      "intervalo_contexto": [
        -4.11,
        -0.32
      ]
    },
    {
      "nombre": "G. Escalante",
      "rol": "MD",
      "minutos": 1561,
      "equipos": [
        "Eibar"
      ],
      "partidos": 28,
      "pases": 626,
      "acierto": 78.12,
      "diferencia": -6.19,
      "ajustada": -4.62,
      "intervalo": [
        -7.35,
        -2.05
      ],
      "avances_90": 6.75,
      "pases_90": 36.09,
      "zonas": [
        15.65,
        59.27,
        25.08
      ],
      "ajustada_contexto": -2.73,
      "intervalo_contexto": [
        -5.28,
        -0.4
      ]
    },
    {
      "nombre": "Chema",
      "rol": "DF",
      "minutos": 2017,
      "equipos": [
        "Levante"
      ],
      "partidos": 25,
      "pases": 652,
      "acierto": 81.44,
      "diferencia": -4.69,
      "ajustada": -3.55,
      "intervalo": [
        -6.29,
        -0.97
      ],
      "avances_90": 10.35,
      "pases_90": 29.09,
      "zonas": [
        52.61,
        46.17,
        1.23
      ],
      "ajustada_contexto": -0.68,
      "intervalo_contexto": [
        -2.62,
        1.07
      ]
    },
    {
      "nombre": "Álex Granell",
      "rol": "MD",
      "minutos": 2854,
      "equipos": [
        "Girona"
      ],
      "partidos": 34,
      "pases": 1552,
      "acierto": 80.86,
      "diferencia": -4.16,
      "ajustada": -3.65,
      "intervalo": [
        -5.62,
        -1.71
      ],
      "avances_90": 14.29,
      "pases_90": 48.94,
      "zonas": [
        17.59,
        62.24,
        20.17
      ],
      "ajustada_contexto": -1.68,
      "intervalo_contexto": [
        -3.5,
        0.01
      ]
    },
    {
      "nombre": "Thomas",
      "rol": "MD",
      "minutos": 2382,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 33,
      "pases": 1357,
      "acierto": 85.7,
      "diferencia": 0.24,
      "ajustada": 0.25,
      "intervalo": [
        -1.61,
        1.92
      ],
      "avances_90": 12.36,
      "pases_90": 51.27,
      "zonas": [
        23.07,
        58.14,
        18.79
      ],
      "ajustada_contexto": -0.77,
      "intervalo_contexto": [
        -2.84,
        0.99
      ]
    },
    {
      "nombre": "Nélson Semedo",
      "rol": "DF",
      "minutos": 1496,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 22,
      "pases": 961,
      "acierto": 88.55,
      "diferencia": 8.13,
      "ajustada": 6.77,
      "intervalo": [
        4.54,
        8.71
      ],
      "avances_90": 10.95,
      "pases_90": 57.81,
      "zonas": [
        20.29,
        50.68,
        29.03
      ],
      "ajustada_contexto": 0.35,
      "intervalo_contexto": [
        -1.58,
        2.1
      ]
    },
    {
      "nombre": "G. Maripán",
      "rol": "DF",
      "minutos": 1527,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 19,
      "pases": 436,
      "acierto": 82.34,
      "diferencia": -3.56,
      "ajustada": -2.38,
      "intervalo": [
        -5.12,
        0.43
      ],
      "avances_90": 10.02,
      "pases_90": 25.7,
      "zonas": [
        58.49,
        39.91,
        1.61
      ],
      "ajustada_contexto": 0.68,
      "intervalo_contexto": [
        -1.72,
        3.31
      ]
    },
    {
      "nombre": "Rubén Duarte",
      "rol": "DF",
      "minutos": 2142,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 24,
      "pases": 704,
      "acierto": 71.59,
      "diferencia": -10.31,
      "ajustada": -7.98,
      "intervalo": [
        -11.22,
        -4.77
      ],
      "avances_90": 7.82,
      "pases_90": 29.58,
      "zonas": [
        32.67,
        45.6,
        21.73
      ],
      "ajustada_contexto": -0.02,
      "intervalo_contexto": [
        -2.33,
        2.19
      ]
    },
    {
      "nombre": "José Luis Morales",
      "rol": "MD",
      "minutos": 2976,
      "equipos": [
        "Levante"
      ],
      "partidos": 34,
      "pases": 864,
      "acierto": 67.01,
      "diferencia": -10.6,
      "ajustada": -8.55,
      "intervalo": [
        -11.07,
        -5.96
      ],
      "avances_90": 4.51,
      "pases_90": 26.13,
      "zonas": [
        11.11,
        38.08,
        50.81
      ],
      "ajustada_contexto": -4.08,
      "intervalo_contexto": [
        -6.5,
        -1.76
      ]
    },
    {
      "nombre": "Rubén Peña",
      "rol": "MD",
      "minutos": 1730,
      "equipos": [
        "Eibar"
      ],
      "partidos": 27,
      "pases": 776,
      "acierto": 73.84,
      "diferencia": -6.11,
      "ajustada": -4.8,
      "intervalo": [
        -7.5,
        -2.12
      ],
      "avances_90": 9.99,
      "pases_90": 40.37,
      "zonas": [
        17.91,
        50.39,
        31.7
      ],
      "ajustada_contexto": -1.87,
      "intervalo_contexto": [
        -4.04,
        0.33
      ]
    },
    {
      "nombre": "Diego Llorente",
      "rol": "DF",
      "minutos": 2328,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 27,
      "pases": 1452,
      "acierto": 90.22,
      "diferencia": 4.82,
      "ajustada": 4.26,
      "intervalo": [
        2.64,
        5.96
      ],
      "avances_90": 18.29,
      "pases_90": 56.13,
      "zonas": [
        48.07,
        50.0,
        1.93
      ],
      "ajustada_contexto": 1.03,
      "intervalo_contexto": [
        -0.53,
        2.55
      ]
    },
    {
      "nombre": "Burgui",
      "rol": "MD",
      "minutos": 1036,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 23,
      "pases": 337,
      "acierto": 76.85,
      "diferencia": -3.39,
      "ajustada": -2.02,
      "intervalo": [
        -4.85,
        0.78
      ],
      "avances_90": 7.21,
      "pases_90": 29.28,
      "zonas": [
        10.98,
        39.47,
        49.55
      ],
      "ajustada_contexto": -1.48,
      "intervalo_contexto": [
        -3.78,
        0.87
      ]
    },
    {
      "nombre": "J. Giménez",
      "rol": "DF",
      "minutos": 1684,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 23,
      "pases": 684,
      "acierto": 84.5,
      "diferencia": -1.1,
      "ajustada": -0.81,
      "intervalo": [
        -4.19,
        1.94
      ],
      "avances_90": 12.61,
      "pases_90": 36.56,
      "zonas": [
        57.75,
        39.33,
        2.92
      ],
      "ajustada_contexto": 0.93,
      "intervalo_contexto": [
        -1.83,
        3.3
      ]
    },
    {
      "nombre": "J. Calleri",
      "rol": "FW",
      "minutos": 3109,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 37,
      "pases": 632,
      "acierto": 69.62,
      "diferencia": -10.67,
      "ajustada": -8.83,
      "intervalo": [
        -10.8,
        -6.78
      ],
      "avances_90": 3.04,
      "pases_90": 18.3,
      "zonas": [
        4.59,
        42.56,
        52.85
      ],
      "ajustada_contexto": -9.16,
      "intervalo_contexto": [
        -10.95,
        -7.35
      ]
    },
    {
      "nombre": "Lekue",
      "rol": "DF",
      "minutos": 2107,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 32,
      "pases": 970,
      "acierto": 77.22,
      "diferencia": -2.4,
      "ajustada": -1.96,
      "intervalo": [
        -4.13,
        0.26
      ],
      "avances_90": 8.8,
      "pases_90": 41.43,
      "zonas": [
        18.76,
        49.48,
        31.75
      ],
      "ajustada_contexto": -0.04,
      "intervalo_contexto": [
        -1.81,
        1.78
      ]
    },
    {
      "nombre": "Pere Pons",
      "rol": "MD",
      "minutos": 2564,
      "equipos": [
        "Girona"
      ],
      "partidos": 31,
      "pases": 979,
      "acierto": 83.15,
      "diferencia": -2.97,
      "ajustada": -2.42,
      "intervalo": [
        -4.94,
        -0.16
      ],
      "avances_90": 8.18,
      "pases_90": 34.36,
      "zonas": [
        19.92,
        63.94,
        16.14
      ],
      "ajustada_contexto": -2.85,
      "intervalo_contexto": [
        -4.97,
        -0.98
      ]
    },
    {
      "nombre": "Fede Cartabia",
      "rol": "MD",
      "minutos": 1332,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 20,
      "pases": 531,
      "acierto": 77.02,
      "diferencia": -1.81,
      "ajustada": -1.24,
      "intervalo": [
        -4.17,
        1.48
      ],
      "avances_90": 5.95,
      "pases_90": 35.88,
      "zonas": [
        10.73,
        42.18,
        47.08
      ],
      "ajustada_contexto": 0.05,
      "intervalo_contexto": [
        -2.61,
        2.38
      ]
    },
    {
      "nombre": "A. Halilović",
      "rol": "MD",
      "minutos": 1306,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 20,
      "pases": 449,
      "acierto": 78.62,
      "diferencia": -1.31,
      "ajustada": -0.82,
      "intervalo": [
        -3.41,
        1.7
      ],
      "avances_90": 5.65,
      "pases_90": 30.94,
      "zonas": [
        6.46,
        44.1,
        49.44
      ],
      "ajustada_contexto": -1.26,
      "intervalo_contexto": [
        -3.33,
        1.01
      ]
    },
    {
      "nombre": "Gonçalo Guedes",
      "rol": "FW",
      "minutos": 2442,
      "equipos": [
        "Valencia"
      ],
      "partidos": 33,
      "pases": 906,
      "acierto": 79.69,
      "diferencia": 0.48,
      "ajustada": -0.15,
      "intervalo": [
        -2.32,
        1.89
      ],
      "avances_90": 7.33,
      "pases_90": 33.39,
      "zonas": [
        9.05,
        34.22,
        56.73
      ],
      "ajustada_contexto": -1.06,
      "intervalo_contexto": [
        -3.02,
        0.77
      ]
    },
    {
      "nombre": "S. Lukić",
      "rol": "MD",
      "minutos": 938,
      "equipos": [
        "Levante"
      ],
      "partidos": 14,
      "pases": 303,
      "acierto": 85.48,
      "diferencia": 0.43,
      "ajustada": 0.37,
      "intervalo": [
        -4.01,
        3.62
      ],
      "avances_90": 5.76,
      "pases_90": 29.07,
      "zonas": [
        25.08,
        57.43,
        17.49
      ],
      "ajustada_contexto": -0.51,
      "intervalo_contexto": [
        -3.9,
        2.18
      ]
    },
    {
      "nombre": "Z. Bakkali",
      "rol": "FW",
      "minutos": 908,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 23,
      "pases": 281,
      "acierto": 76.87,
      "diferencia": -1.16,
      "ajustada": -1.93,
      "intervalo": [
        -3.76,
        -0.22
      ],
      "avances_90": 3.67,
      "pases_90": 27.85,
      "zonas": [
        8.9,
        42.7,
        48.4
      ],
      "ajustada_contexto": -1.7,
      "intervalo_contexto": [
        -3.55,
        0.18
      ]
    },
    {
      "nombre": "Andreas Pereira",
      "rol": "MD",
      "minutos": 1079,
      "equipos": [
        "Valencia"
      ],
      "partidos": 23,
      "pases": 383,
      "acierto": 69.45,
      "diferencia": -8.4,
      "ajustada": -5.42,
      "intervalo": [
        -9.16,
        -2.06
      ],
      "avances_90": 5.67,
      "pases_90": 31.95,
      "zonas": [
        10.18,
        35.77,
        54.05
      ],
      "ajustada_contexto": -3.95,
      "intervalo_contexto": [
        -6.97,
        -1.21
      ]
    },
    {
      "nombre": "P. Sisto",
      "rol": "MD",
      "minutos": 2534,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 34,
      "pases": 1006,
      "acierto": 84.49,
      "diferencia": 3.82,
      "ajustada": 3.23,
      "intervalo": [
        0.96,
        5.46
      ],
      "avances_90": 5.58,
      "pases_90": 35.73,
      "zonas": [
        10.54,
        46.12,
        43.34
      ],
      "ajustada_contexto": 1.33,
      "intervalo_contexto": [
        -0.47,
        3.05
      ]
    },
    {
      "nombre": "Iñaki Williams",
      "rol": "FW",
      "minutos": 2847,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 38,
      "pases": 712,
      "acierto": 74.44,
      "diferencia": -2.86,
      "ajustada": -2.89,
      "intervalo": [
        -4.97,
        -0.93
      ],
      "avances_90": 2.53,
      "pases_90": 22.51,
      "zonas": [
        7.72,
        33.15,
        59.13
      ],
      "ajustada_contexto": -2.27,
      "intervalo_contexto": [
        -4.17,
        -0.38
      ]
    },
    {
      "nombre": "Diego González",
      "rol": "DF",
      "minutos": 1344,
      "equipos": [
        "Málaga"
      ],
      "partidos": 17,
      "pases": 405,
      "acierto": 82.22,
      "diferencia": -2.4,
      "ajustada": -1.54,
      "intervalo": [
        -3.67,
        0.79
      ],
      "avances_90": 6.9,
      "pases_90": 27.12,
      "zonas": [
        43.95,
        49.38,
        6.67
      ],
      "ajustada_contexto": 1.06,
      "intervalo_contexto": [
        -1.08,
        3.23
      ]
    },
    {
      "nombre": "Pau López",
      "rol": "GK",
      "minutos": 2566,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 29,
      "pases": 426,
      "acierto": 81.22,
      "diferencia": 2.12,
      "ajustada": 2.54,
      "intervalo": [
        0.46,
        4.74
      ],
      "avances_90": 10.52,
      "pases_90": 14.94,
      "zonas": [
        100.0,
        0.0,
        0.0
      ],
      "ajustada_contexto": 6.87,
      "intervalo_contexto": [
        4.65,
        9.05
      ]
    },
    {
      "nombre": "Joan Jordán",
      "rol": "MD",
      "minutos": 2403,
      "equipos": [
        "Eibar"
      ],
      "partidos": 34,
      "pases": 1121,
      "acierto": 85.91,
      "diferencia": 2.15,
      "ajustada": 1.87,
      "intervalo": [
        -0.07,
        3.75
      ],
      "avances_90": 8.13,
      "pases_90": 41.99,
      "zonas": [
        9.46,
        55.04,
        35.5
      ],
      "ajustada_contexto": 1.81,
      "intervalo_contexto": [
        0.0,
        3.63
      ]
    },
    {
      "nombre": "Víctor Camarasa",
      "rol": "MD",
      "minutos": 1252,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 24,
      "pases": 609,
      "acierto": 89.0,
      "diferencia": 4.19,
      "ajustada": 3.22,
      "intervalo": [
        1.23,
        5.61
      ],
      "avances_90": 7.48,
      "pases_90": 43.78,
      "zonas": [
        10.51,
        59.44,
        30.05
      ],
      "ajustada_contexto": 0.08,
      "intervalo_contexto": [
        -1.56,
        1.79
      ]
    },
    {
      "nombre": "Jason",
      "rol": "MD",
      "minutos": 1705,
      "equipos": [
        "Levante"
      ],
      "partidos": 26,
      "pases": 482,
      "acierto": 72.61,
      "diferencia": -4.61,
      "ajustada": -3.17,
      "intervalo": [
        -5.8,
        -0.87
      ],
      "avances_90": 3.85,
      "pases_90": 25.44,
      "zonas": [
        12.24,
        39.0,
        48.76
      ],
      "ajustada_contexto": -2.27,
      "intervalo_contexto": [
        -5.28,
        0.74
      ]
    },
    {
      "nombre": "Medrán",
      "rol": "MD",
      "minutos": 1014,
      "equipos": [
        "Deportivo Alavés",
        "Valencia"
      ],
      "partidos": 18,
      "pases": 471,
      "acierto": 84.08,
      "diferencia": -2.39,
      "ajustada": -1.59,
      "intervalo": [
        -4.47,
        1.4
      ],
      "avances_90": 11.18,
      "pases_90": 41.8,
      "zonas": [
        16.56,
        68.58,
        14.86
      ],
      "ajustada_contexto": -0.57,
      "intervalo_contexto": [
        -3.15,
        2.04
      ]
    },
    {
      "nombre": "Djené",
      "rol": "DF",
      "minutos": 3240,
      "equipos": [
        "Getafe"
      ],
      "partidos": 36,
      "pases": 956,
      "acierto": 77.09,
      "diferencia": -7.13,
      "ajustada": -5.86,
      "intervalo": [
        -8.71,
        -3.18
      ],
      "avances_90": 8.75,
      "pases_90": 26.56,
      "zonas": [
        55.86,
        38.7,
        5.44
      ],
      "ajustada_contexto": 1.8,
      "intervalo_contexto": [
        -0.61,
        4.11
      ]
    },
    {
      "nombre": "Santi Mina",
      "rol": "FW",
      "minutos": 1548,
      "equipos": [
        "Valencia"
      ],
      "partidos": 32,
      "pases": 432,
      "acierto": 81.02,
      "diferencia": -1.13,
      "ajustada": -1.73,
      "intervalo": [
        -4.3,
        0.58
      ],
      "avances_90": 3.43,
      "pases_90": 25.12,
      "zonas": [
        2.55,
        49.07,
        48.38
      ],
      "ajustada_contexto": -3.29,
      "intervalo_contexto": [
        -5.55,
        -1.12
      ]
    },
    {
      "nombre": "Ivi",
      "rol": "FW",
      "minutos": 1739,
      "equipos": [
        "Levante"
      ],
      "partidos": 28,
      "pases": 604,
      "acierto": 70.03,
      "diferencia": -9.3,
      "ajustada": -7.74,
      "intervalo": [
        -10.64,
        -4.58
      ],
      "avances_90": 5.43,
      "pases_90": 31.26,
      "zonas": [
        14.74,
        37.91,
        47.35
      ],
      "ajustada_contexto": -3.22,
      "intervalo_contexto": [
        -5.88,
        -0.33
      ]
    },
    {
      "nombre": "Á. Correa",
      "rol": "FW",
      "minutos": 2267,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 37,
      "pases": 857,
      "acierto": 74.91,
      "diferencia": -5.4,
      "ajustada": -4.95,
      "intervalo": [
        -7.76,
        -2.5
      ],
      "avances_90": 4.96,
      "pases_90": 34.02,
      "zonas": [
        11.9,
        36.87,
        51.23
      ],
      "ajustada_contexto": -5.7,
      "intervalo_contexto": [
        -7.67,
        -3.88
      ]
    },
    {
      "nombre": "J. Lerma",
      "rol": "MD",
      "minutos": 2049,
      "equipos": [
        "Levante"
      ],
      "partidos": 25,
      "pases": 980,
      "acierto": 86.53,
      "diferencia": 0.15,
      "ajustada": 0.17,
      "intervalo": [
        -1.73,
        2.07
      ],
      "avances_90": 10.76,
      "pases_90": 43.05,
      "zonas": [
        25.82,
        61.84,
        12.35
      ],
      "ajustada_contexto": 1.39,
      "intervalo_contexto": [
        -0.27,
        2.94
      ]
    },
    {
      "nombre": "A. Januzaj",
      "rol": "MD",
      "minutos": 1579,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 28,
      "pases": 484,
      "acierto": 78.93,
      "diferencia": 2.94,
      "ajustada": 2.17,
      "intervalo": [
        -0.25,
        4.19
      ],
      "avances_90": 5.07,
      "pases_90": 27.59,
      "zonas": [
        5.99,
        36.36,
        57.64
      ],
      "ajustada_contexto": -0.73,
      "intervalo_contexto": [
        -3.1,
        1.26
      ]
    },
    {
      "nombre": "Gumbau",
      "rol": "MD",
      "minutos": 1431,
      "equipos": [
        "Leganés"
      ],
      "partidos": 22,
      "pases": 500,
      "acierto": 82.2,
      "diferencia": -4.42,
      "ajustada": -3.07,
      "intervalo": [
        -5.32,
        -0.93
      ],
      "avances_90": 9.06,
      "pases_90": 31.45,
      "zonas": [
        26.2,
        64.4,
        9.4
      ],
      "ajustada_contexto": -0.12,
      "intervalo_contexto": [
        -2.28,
        1.84
      ]
    },
    {
      "nombre": "Pablo Maffeo",
      "rol": "DF",
      "minutos": 2650,
      "equipos": [
        "Girona"
      ],
      "partidos": 33,
      "pases": 902,
      "acierto": 78.38,
      "diferencia": -0.65,
      "ajustada": -0.49,
      "intervalo": [
        -2.94,
        2.09
      ],
      "avances_90": 5.54,
      "pases_90": 30.63,
      "zonas": [
        19.62,
        43.79,
        36.59
      ],
      "ajustada_contexto": 2.82,
      "intervalo_contexto": [
        0.64,
        5.36
      ]
    },
    {
      "nombre": "P. Hernández",
      "rol": "MD",
      "minutos": 1811,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 30,
      "pases": 1131,
      "acierto": 87.09,
      "diferencia": 1.08,
      "ajustada": 0.96,
      "intervalo": [
        -0.72,
        2.58
      ],
      "avances_90": 14.91,
      "pases_90": 56.21,
      "zonas": [
        19.36,
        65.52,
        15.12
      ],
      "ajustada_contexto": 0.19,
      "intervalo_contexto": [
        -1.07,
        1.59
      ]
    },
    {
      "nombre": "E. Ünal",
      "rol": "FW",
      "minutos": 1627,
      "equipos": [
        "Villarreal",
        "Levante"
      ],
      "partidos": 29,
      "pases": 338,
      "acierto": 79.29,
      "diferencia": -2.26,
      "ajustada": -2.54,
      "intervalo": [
        -5.27,
        0.13
      ],
      "avances_90": 2.21,
      "pases_90": 18.7,
      "zonas": [
        5.62,
        46.75,
        47.63
      ],
      "ajustada_contexto": -3.52,
      "intervalo_contexto": [
        -5.98,
        -1.29
      ]
    },
    {
      "nombre": "F. Ricca",
      "rol": "DF",
      "minutos": 1111,
      "equipos": [
        "Málaga"
      ],
      "partidos": 14,
      "pases": 435,
      "acierto": 71.03,
      "diferencia": -9.95,
      "ajustada": -6.76,
      "intervalo": [
        -9.3,
        -4.64
      ],
      "avances_90": 9.72,
      "pases_90": 35.24,
      "zonas": [
        34.94,
        42.99,
        22.07
      ],
      "ajustada_contexto": -1.94,
      "intervalo_contexto": [
        -3.5,
        -0.39
      ]
    },
    {
      "nombre": "E. Cabaco",
      "rol": "DF",
      "minutos": 950,
      "equipos": [
        "Levante"
      ],
      "partidos": 13,
      "pases": 256,
      "acierto": 77.73,
      "diferencia": -7.45,
      "ajustada": -4.09,
      "intervalo": [
        -8.29,
        -0.11
      ],
      "avances_90": 9.66,
      "pases_90": 24.25,
      "zonas": [
        62.11,
        36.33,
        1.56
      ],
      "ajustada_contexto": -1.43,
      "intervalo_contexto": [
        -4.88,
        1.72
      ]
    },
    {
      "nombre": "Munir",
      "rol": "FW",
      "minutos": 2457,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 33,
      "pases": 587,
      "acierto": 76.32,
      "diferencia": -1.45,
      "ajustada": -1.85,
      "intervalo": [
        -4.13,
        0.43
      ],
      "avances_90": 2.67,
      "pases_90": 21.5,
      "zonas": [
        2.9,
        39.86,
        57.24
      ],
      "ajustada_contexto": -0.69,
      "intervalo_contexto": [
        -2.99,
        1.48
      ]
    },
    {
      "nombre": "Aritz Elustondo",
      "rol": "DF",
      "minutos": 1598,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 19,
      "pases": 937,
      "acierto": 87.94,
      "diferencia": 3.5,
      "ajustada": 2.92,
      "intervalo": [
        0.16,
        5.26
      ],
      "avances_90": 16.05,
      "pases_90": 52.77,
      "zonas": [
        49.2,
        45.89,
        4.91
      ],
      "ajustada_contexto": 0.1,
      "intervalo_contexto": [
        -2.13,
        1.85
      ]
    },
    {
      "nombre": "Odriozola",
      "rol": "DF",
      "minutos": 2918,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 35,
      "pases": 1431,
      "acierto": 85.05,
      "diferencia": 9.0,
      "ajustada": 7.92,
      "intervalo": [
        6.38,
        9.4
      ],
      "avances_90": 6.72,
      "pases_90": 44.14,
      "zonas": [
        20.2,
        40.67,
        39.13
      ],
      "ajustada_contexto": 3.19,
      "intervalo_contexto": [
        1.82,
        4.46
      ]
    },
    {
      "nombre": "David Soria",
      "rol": "GK",
      "minutos": 1265,
      "equipos": [
        "Sevilla"
      ],
      "partidos": 15,
      "pases": 229,
      "acierto": 85.59,
      "diferencia": 6.94,
      "ajustada": 5.29,
      "intervalo": [
        2.44,
        8.13
      ],
      "avances_90": 11.03,
      "pases_90": 16.29,
      "zonas": [
        99.13,
        0.87,
        0.0
      ],
      "ajustada_contexto": 4.48,
      "intervalo_contexto": [
        1.86,
        7.16
      ]
    },
    {
      "nombre": "Mario Hermoso",
      "rol": "DF",
      "minutos": 1929,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 22,
      "pases": 896,
      "acierto": 79.46,
      "diferencia": -6.17,
      "ajustada": -5.0,
      "intervalo": [
        -8.32,
        -2.1
      ],
      "avances_90": 14.74,
      "pases_90": 41.8,
      "zonas": [
        61.94,
        36.5,
        1.56
      ],
      "ajustada_contexto": 0.24,
      "intervalo_contexto": [
        -1.84,
        2.24
      ]
    },
    {
      "nombre": "L. Hernández",
      "rol": "DF",
      "minutos": 2160,
      "equipos": [
        "Atlético Madrid"
      ],
      "partidos": 26,
      "pases": 906,
      "acierto": 83.44,
      "diferencia": 0.27,
      "ajustada": 0.25,
      "intervalo": [
        -2.64,
        2.89
      ],
      "avances_90": 8.75,
      "pases_90": 37.75,
      "zonas": [
        39.51,
        47.02,
        13.47
      ],
      "ajustada_contexto": -0.24,
      "intervalo_contexto": [
        -2.39,
        1.69
      ]
    },
    {
      "nombre": "Iván Alejo",
      "rol": "MD",
      "minutos": 1128,
      "equipos": [
        "Eibar"
      ],
      "partidos": 22,
      "pases": 312,
      "acierto": 59.62,
      "diferencia": -12.3,
      "ajustada": -7.39,
      "intervalo": [
        -10.33,
        -3.73
      ],
      "avances_90": 2.87,
      "pases_90": 24.89,
      "zonas": [
        6.09,
        26.28,
        67.63
      ],
      "ajustada_contexto": -1.77,
      "intervalo_contexto": [
        -4.8,
        1.53
      ]
    },
    {
      "nombre": "E. Bardhi",
      "rol": "MD",
      "minutos": 1546,
      "equipos": [
        "Levante"
      ],
      "partidos": 25,
      "pases": 578,
      "acierto": 83.74,
      "diferencia": 0.58,
      "ajustada": 0.5,
      "intervalo": [
        -2.36,
        3.17
      ],
      "avances_90": 8.38,
      "pases_90": 33.65,
      "zonas": [
        15.4,
        53.63,
        30.97
      ],
      "ajustada_contexto": 0.87,
      "intervalo_contexto": [
        -2.0,
        3.45
      ]
    },
    {
      "nombre": "Aarón",
      "rol": "DF",
      "minutos": 2818,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 32,
      "pases": 1061,
      "acierto": 77.85,
      "diferencia": -2.61,
      "ajustada": -2.16,
      "intervalo": [
        -3.98,
        -0.59
      ],
      "avances_90": 6.61,
      "pases_90": 33.89,
      "zonas": [
        25.64,
        45.99,
        28.37
      ],
      "ajustada_contexto": 1.74,
      "intervalo_contexto": [
        -0.14,
        3.43
      ]
    },
    {
      "nombre": "O. Dembélé",
      "rol": "FW",
      "minutos": 932,
      "equipos": [
        "Barcelona"
      ],
      "partidos": 17,
      "pases": 463,
      "acierto": 80.13,
      "diferencia": 1.71,
      "ajustada": 0.29,
      "intervalo": [
        -2.07,
        2.7
      ],
      "avances_90": 6.57,
      "pases_90": 44.71,
      "zonas": [
        3.89,
        33.05,
        63.07
      ],
      "ajustada_contexto": -3.9,
      "intervalo_contexto": [
        -5.62,
        -2.0
      ]
    },
    {
      "nombre": "M. Arambarri",
      "rol": "MD",
      "minutos": 2135,
      "equipos": [
        "Getafe"
      ],
      "partidos": 27,
      "pases": 592,
      "acierto": 74.83,
      "diferencia": -11.43,
      "ajustada": -8.47,
      "intervalo": [
        -10.79,
        -6.61
      ],
      "avances_90": 7.04,
      "pases_90": 24.96,
      "zonas": [
        24.16,
        63.85,
        11.99
      ],
      "ajustada_contexto": -1.87,
      "intervalo_contexto": [
        -4.07,
        -0.02
      ]
    },
    {
      "nombre": "Marco Asensio",
      "rol": "MD",
      "minutos": 1839,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 32,
      "pases": 1160,
      "acierto": 86.98,
      "diferencia": 6.89,
      "ajustada": 5.92,
      "intervalo": [
        4.3,
        7.35
      ],
      "avances_90": 10.18,
      "pases_90": 56.77,
      "zonas": [
        4.48,
        47.16,
        48.36
      ],
      "ajustada_contexto": 0.72,
      "intervalo_contexto": [
        -0.72,
        2.14
      ]
    },
    {
      "nombre": "M. Lemos",
      "rol": "DF",
      "minutos": 1263,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 16,
      "pases": 781,
      "acierto": 90.27,
      "diferencia": 4.3,
      "ajustada": 3.47,
      "intervalo": [
        1.18,
        5.5
      ],
      "avances_90": 19.31,
      "pases_90": 55.65,
      "zonas": [
        58.64,
        39.44,
        1.92
      ],
      "ajustada_contexto": 2.57,
      "intervalo_contexto": [
        0.56,
        4.24
      ]
    },
    {
      "nombre": "Nacho Gil",
      "rol": "FW",
      "minutos": 955,
      "equipos": [
        "Las Palmas",
        "Valencia"
      ],
      "partidos": 20,
      "pases": 322,
      "acierto": 80.12,
      "diferencia": -0.44,
      "ajustada": -1.43,
      "intervalo": [
        -4.28,
        0.94
      ],
      "avances_90": 5.47,
      "pases_90": 30.35,
      "zonas": [
        12.11,
        46.27,
        41.61
      ],
      "ajustada_contexto": -2.36,
      "intervalo_contexto": [
        -5.04,
        -0.02
      ]
    },
    {
      "nombre": "Brais Méndez",
      "rol": "MD",
      "minutos": 952,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 19,
      "pases": 441,
      "acierto": 78.68,
      "diferencia": -2.99,
      "ajustada": -1.97,
      "intervalo": [
        -4.3,
        0.04
      ],
      "avances_90": 7.56,
      "pases_90": 41.69,
      "zonas": [
        9.75,
        47.39,
        42.86
      ],
      "ajustada_contexto": -3.24,
      "intervalo_contexto": [
        -5.08,
        -1.59
      ]
    },
    {
      "nombre": "E. Boateng",
      "rol": "FW",
      "minutos": 1266,
      "equipos": [
        "Levante"
      ],
      "partidos": 25,
      "pases": 162,
      "acierto": 77.16,
      "diferencia": -2.99,
      "ajustada": -3.0,
      "intervalo": [
        -6.07,
        -0.17
      ],
      "avances_90": 1.42,
      "pases_90": 11.52,
      "zonas": [
        11.11,
        39.51,
        49.38
      ],
      "ajustada_contexto": -3.47,
      "intervalo_contexto": [
        -5.97,
        -1.11
      ]
    },
    {
      "nombre": "Marc Navarro",
      "rol": "DF",
      "minutos": 1102,
      "equipos": [
        "Espanyol"
      ],
      "partidos": 19,
      "pases": 447,
      "acierto": 69.35,
      "diferencia": -10.04,
      "ajustada": -6.87,
      "intervalo": [
        -10.48,
        -3.84
      ],
      "avances_90": 6.62,
      "pases_90": 36.51,
      "zonas": [
        28.41,
        42.51,
        29.08
      ],
      "ajustada_contexto": -1.21,
      "intervalo_contexto": [
        -4.74,
        2.49
      ]
    },
    {
      "nombre": "Unai Núñez",
      "rol": "DF",
      "minutos": 2942,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 33,
      "pases": 1380,
      "acierto": 86.01,
      "diferencia": 0.11,
      "ajustada": 0.12,
      "intervalo": [
        -1.76,
        1.87
      ],
      "avances_90": 14.75,
      "pases_90": 42.22,
      "zonas": [
        46.67,
        50.22,
        3.12
      ],
      "ajustada_contexto": 1.63,
      "intervalo_contexto": [
        0.28,
        3.02
      ]
    },
    {
      "nombre": "Iñigo Córdoba",
      "rol": "MD",
      "minutos": 1464,
      "equipos": [
        "Athletic Club"
      ],
      "partidos": 29,
      "pases": 503,
      "acierto": 70.58,
      "diferencia": -7.65,
      "ajustada": -5.39,
      "intervalo": [
        -7.85,
        -3.3
      ],
      "avances_90": 5.04,
      "pases_90": 30.92,
      "zonas": [
        8.55,
        39.17,
        52.29
      ],
      "ajustada_contexto": -3.46,
      "intervalo_contexto": [
        -5.8,
        -1.37
      ]
    },
    {
      "nombre": "T. Hernández",
      "rol": "DF",
      "minutos": 961,
      "equipos": [
        "Real Madrid"
      ],
      "partidos": 13,
      "pases": 570,
      "acierto": 86.32,
      "diferencia": 6.44,
      "ajustada": 4.82,
      "intervalo": [
        2.58,
        6.62
      ],
      "avances_90": 9.08,
      "pases_90": 53.38,
      "zonas": [
        21.75,
        45.96,
        32.28
      ],
      "ajustada_contexto": -0.75,
      "intervalo_contexto": [
        -2.7,
        1.04
      ]
    },
    {
      "nombre": "A. Ndiaye",
      "rol": "FW",
      "minutos": 2883,
      "equipos": [
        "Getafe"
      ],
      "partidos": 37,
      "pases": 553,
      "acierto": 69.62,
      "diferencia": -10.2,
      "ajustada": -8.29,
      "intervalo": [
        -11.76,
        -5.04
      ],
      "avances_90": 2.97,
      "pases_90": 17.26,
      "zonas": [
        14.29,
        36.53,
        49.19
      ],
      "ajustada_contexto": -5.69,
      "intervalo_contexto": [
        -8.77,
        -2.83
      ]
    },
    {
      "nombre": "Fabián",
      "rol": "MD",
      "minutos": 2662,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 34,
      "pases": 2034,
      "acierto": 87.51,
      "diferencia": 2.34,
      "ajustada": 2.15,
      "intervalo": [
        0.53,
        3.83
      ],
      "avances_90": 14.84,
      "pases_90": 68.77,
      "zonas": [
        18.19,
        61.7,
        20.11
      ],
      "ajustada_contexto": -1.61,
      "intervalo_contexto": [
        -3.01,
        -0.21
      ]
    },
    {
      "nombre": "Mikel Oyarzabal",
      "rol": "MD",
      "minutos": 2782,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 35,
      "pases": 875,
      "acierto": 79.09,
      "diferencia": 0.34,
      "ajustada": 0.33,
      "intervalo": [
        -1.87,
        2.17
      ],
      "avances_90": 4.3,
      "pases_90": 28.31,
      "zonas": [
        8.46,
        37.03,
        54.51
      ],
      "ajustada_contexto": -4.16,
      "intervalo_contexto": [
        -5.93,
        -2.49
      ]
    },
    {
      "nombre": "Alfonso Pedraza",
      "rol": "MD",
      "minutos": 2442,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 33,
      "pases": 653,
      "acierto": 66.46,
      "diferencia": -11.6,
      "ajustada": -8.81,
      "intervalo": [
        -12.06,
        -6.33
      ],
      "avances_90": 4.13,
      "pases_90": 24.07,
      "zonas": [
        18.38,
        39.66,
        41.96
      ],
      "ajustada_contexto": -4.45,
      "intervalo_contexto": [
        -7.1,
        -2.09
      ]
    },
    {
      "nombre": "F. Valverde",
      "rol": "MD",
      "minutos": 1228,
      "equipos": [
        "Deportivo La Coruña"
      ],
      "partidos": 24,
      "pases": 553,
      "acierto": 81.19,
      "diferencia": -2.61,
      "ajustada": -1.84,
      "intervalo": [
        -3.89,
        0.47
      ],
      "avances_90": 9.16,
      "pases_90": 40.53,
      "zonas": [
        15.91,
        60.94,
        23.15
      ],
      "ajustada_contexto": -1.27,
      "intervalo_contexto": [
        -3.12,
        0.73
      ]
    },
    {
      "nombre": "Loren Morón",
      "rol": "FW",
      "minutos": 1063,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 15,
      "pases": 174,
      "acierto": 71.26,
      "diferencia": -10.71,
      "ajustada": -6.59,
      "intervalo": [
        -9.88,
        -3.43
      ],
      "avances_90": 2.03,
      "pases_90": 14.73,
      "zonas": [
        4.6,
        48.85,
        46.55
      ],
      "ajustada_contexto": -8.08,
      "intervalo_contexto": [
        -11.35,
        -5.06
      ]
    },
    {
      "nombre": "J. Firpo",
      "rol": "DF",
      "minutos": 1190,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 14,
      "pases": 559,
      "acierto": 85.69,
      "diferencia": 3.59,
      "ajustada": 2.7,
      "intervalo": [
        0.81,
        4.45
      ],
      "avances_90": 8.02,
      "pases_90": 42.28,
      "zonas": [
        25.76,
        53.31,
        20.93
      ],
      "ajustada_contexto": -0.49,
      "intervalo_contexto": [
        -2.22,
        1.14
      ]
    },
    {
      "nombre": "Rodri",
      "rol": "MD",
      "minutos": 3228,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 37,
      "pases": 2338,
      "acierto": 91.75,
      "diferencia": 4.79,
      "ajustada": 4.43,
      "intervalo": [
        3.35,
        5.55
      ],
      "avances_90": 15.61,
      "pases_90": 65.19,
      "zonas": [
        28.27,
        62.57,
        9.15
      ],
      "ajustada_contexto": 2.08,
      "intervalo_contexto": [
        1.03,
        3.0
      ]
    },
    {
      "nombre": "Carlos Soler",
      "rol": "MD",
      "minutos": 2375,
      "equipos": [
        "Valencia"
      ],
      "partidos": 33,
      "pases": 954,
      "acierto": 83.23,
      "diferencia": 1.28,
      "ajustada": 1.1,
      "intervalo": [
        -0.77,
        2.78
      ],
      "avances_90": 7.47,
      "pases_90": 36.15,
      "zonas": [
        14.26,
        48.85,
        36.9
      ],
      "ajustada_contexto": 0.63,
      "intervalo_contexto": [
        -1.02,
        2.12
      ]
    },
    {
      "nombre": "Francis Guerrero",
      "rol": "FW",
      "minutos": 992,
      "equipos": [
        "Real Betis"
      ],
      "partidos": 14,
      "pases": 494,
      "acierto": 80.97,
      "diferencia": 2.74,
      "ajustada": 1.08,
      "intervalo": [
        -2.47,
        3.99
      ],
      "avances_90": 5.62,
      "pases_90": 44.82,
      "zonas": [
        19.64,
        41.7,
        38.66
      ],
      "ajustada_contexto": -2.12,
      "intervalo_contexto": [
        -4.81,
        0.3
      ]
    },
    {
      "nombre": "Charles",
      "rol": "FW",
      "minutos": 1577,
      "equipos": [
        "Eibar"
      ],
      "partidos": 30,
      "pases": 362,
      "acierto": 74.86,
      "diferencia": -4.92,
      "ajustada": -4.24,
      "intervalo": [
        -7.28,
        -1.15
      ],
      "avances_90": 2.4,
      "pases_90": 20.66,
      "zonas": [
        4.7,
        41.71,
        53.59
      ],
      "ajustada_contexto": -5.38,
      "intervalo_contexto": [
        -7.92,
        -2.93
      ]
    },
    {
      "nombre": "Zubeldía",
      "rol": "MD",
      "minutos": 1577,
      "equipos": [
        "Real Sociedad"
      ],
      "partidos": 24,
      "pases": 902,
      "acierto": 90.8,
      "diferencia": 4.15,
      "ajustada": 3.45,
      "intervalo": [
        1.44,
        5.5
      ],
      "avances_90": 12.56,
      "pases_90": 51.48,
      "zonas": [
        26.83,
        61.53,
        11.64
      ],
      "ajustada_contexto": 1.0,
      "intervalo_contexto": [
        -0.57,
        2.56
      ]
    },
    {
      "nombre": "Maxi Gómez",
      "rol": "FW",
      "minutos": 3076,
      "equipos": [
        "Celta de Vigo"
      ],
      "partidos": 36,
      "pases": 554,
      "acierto": 76.9,
      "diferencia": -5.74,
      "ajustada": -5.01,
      "intervalo": [
        -8.06,
        -2.44
      ],
      "avances_90": 2.11,
      "pases_90": 16.21,
      "zonas": [
        6.14,
        53.61,
        40.25
      ],
      "ajustada_contexto": -5.41,
      "intervalo_contexto": [
        -7.6,
        -3.52
      ]
    },
    {
      "nombre": "Pablo Fornals",
      "rol": "MD",
      "minutos": 2622,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 35,
      "pases": 1299,
      "acierto": 80.75,
      "diferencia": -3.05,
      "ajustada": -2.61,
      "intervalo": [
        -4.61,
        -0.58
      ],
      "avances_90": 9.44,
      "pases_90": 44.59,
      "zonas": [
        12.16,
        54.12,
        33.72
      ],
      "ajustada_contexto": -2.44,
      "intervalo_contexto": [
        -4.37,
        -0.47
      ]
    },
    {
      "nombre": "Rober",
      "rol": "DF",
      "minutos": 1904,
      "equipos": [
        "Levante"
      ],
      "partidos": 25,
      "pases": 649,
      "acierto": 85.67,
      "diferencia": 0.26,
      "ajustada": 0.25,
      "intervalo": [
        -2.73,
        2.91
      ],
      "avances_90": 10.35,
      "pases_90": 30.68,
      "zonas": [
        50.08,
        44.99,
        4.93
      ],
      "ajustada_contexto": 2.21,
      "intervalo_contexto": [
        -0.12,
        4.13
      ]
    },
    {
      "nombre": "Dani Raba",
      "rol": "MD",
      "minutos": 1113,
      "equipos": [
        "Villarreal"
      ],
      "partidos": 21,
      "pases": 455,
      "acierto": 78.68,
      "diferencia": -2.09,
      "ajustada": -1.37,
      "intervalo": [
        -4.29,
        1.84
      ],
      "avances_90": 5.82,
      "pases_90": 36.79,
      "zonas": [
        10.77,
        45.27,
        43.96
      ],
      "ajustada_contexto": -2.06,
      "intervalo_contexto": [
        -4.44,
        0.18
      ]
    },
    {
      "nombre": "O. Etebo",
      "rol": "FW",
      "minutos": 1216,
      "equipos": [
        "Las Palmas"
      ],
      "partidos": 14,
      "pases": 604,
      "acierto": 87.58,
      "diferencia": 1.3,
      "ajustada": 0.23,
      "intervalo": [
        -1.28,
        1.82
      ],
      "avances_90": 10.21,
      "pases_90": 44.7,
      "zonas": [
        19.21,
        64.57,
        16.23
      ],
      "ajustada_contexto": -1.36,
      "intervalo_contexto": [
        -2.66,
        0.02
      ]
    },
    {
      "nombre": "Y. En-Nesyri",
      "rol": "FW",
      "minutos": 1567,
      "equipos": [
        "Málaga"
      ],
      "partidos": 24,
      "pases": 274,
      "acierto": 65.33,
      "diferencia": -14.94,
      "ajustada": -9.91,
      "intervalo": [
        -12.9,
        -6.97
      ],
      "avances_90": 1.9,
      "pases_90": 15.74,
      "zonas": [
        7.66,
        45.62,
        46.72
      ],
      "ajustada_contexto": -7.59,
      "intervalo_contexto": [
        -10.09,
        -5.24
      ]
    },
    {
      "nombre": "Martín",
      "rol": "DF",
      "minutos": 1828,
      "equipos": [
        "Deportivo Alavés"
      ],
      "partidos": 21,
      "pases": 659,
      "acierto": 72.69,
      "diferencia": -7.5,
      "ajustada": -5.71,
      "intervalo": [
        -7.92,
        -3.49
      ],
      "avances_90": 8.22,
      "pases_90": 32.45,
      "zonas": [
        33.84,
        42.94,
        23.22
      ],
      "ajustada_contexto": -0.79,
      "intervalo_contexto": [
        -2.51,
        0.92
      ]
    }
  ]
};
