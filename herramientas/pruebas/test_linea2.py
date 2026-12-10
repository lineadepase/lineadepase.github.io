"""Protege el corte temporal y las salidas del prototipo sin tocar el sitio."""
import importlib.util
from pathlib import Path
import unittest
import sys
import json
from tempfile import TemporaryDirectory
from unittest.mock import patch
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import linea2_experiencias as experiences
import registrar_resultado_copa as cup_import

spec = importlib.util.spec_from_file_location('linea2', Path(__file__).resolve().parents[1] / 'linea2.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

def match(day='2026-11-20', **values):
    return dict(fecha=day, jornada=13, rival='Rival <A>', sede='Casa', goles_favor=2, goles_contra=1) | values

class MuseumRightsAuditTests(unittest.TestCase):
    def test_detecta_archivos_modificados_y_rutas_fuera_del_proyecto(self):
        import hashlib
        import linea2_datos
        with TemporaryDirectory() as directory:
            root=Path(directory)
            (root/'documentacion').mkdir()
            (root/'assets').mkdir()
            original=root/'assets/original.svg';original.write_bytes(b'<svg>\r\n</svg>\r\n')
            web=root/'assets/web.webp';web.write_bytes(b'web')
            item={
                'id':'prueba','titulo':'Imagen de prueba','autor':'Autor','licencia':'CC BY 4.0',
                'alcance':'Internacional','adaptacion':'Conversión técnica','fuente':'https://example.com/ficha',
                'licencia_url':'https://creativecommons.org/licenses/by/4.0/',
                'archivo_original':'assets/original.svg','archivo_web':'assets/web.webp',
                'sha256_original':hashlib.sha256(b'<svg>\n</svg>\n').hexdigest(),
                'sha256_web':hashlib.sha256(b'web').hexdigest(),
            }
            manifest=root/'documentacion/museo-imagenes.json'
            manifest.write_text(json.dumps({'imagenes':[item]}),encoding='utf-8')
            self.assertEqual(linea2_datos.audit_museum_rights(root)['errores'],[])

            web.write_bytes(b'alterada')
            report=linea2_datos.audit_museum_rights(root)
            self.assertTrue(any('sha256_web no coincide' in error for error in report['errores']))

            item['archivo_original']='../fuera.png'
            manifest.write_text(json.dumps({'imagenes':[item]}),encoding='utf-8')
            report=linea2_datos.audit_museum_rights(root)
            self.assertTrue(any('ruta insegura en archivo_original' in error for error in report['errores']))

            item['archivo_original']=None
            manifest.write_text(json.dumps({'imagenes':[item]}),encoding='utf-8')
            report=linea2_datos.audit_museum_rights(root)
            self.assertTrue(any('ruta insegura en archivo_original' in error for error in report['errores']))

class CupResultImportTests(unittest.TestCase):
    def valid_record(self, **values):
        return ({'estado':'finalizado','competicion':'Copa del Rey','fecha':'2026-12-03',
                 'local':'Real Zaragoza','visitante':'Burgos CF','goles_local':2,'goles_visitante':1,
                 'fuentes':['https://www.realzaragoza.com/partidos/partido-5246',
                            'https://www.burgoscf.es/partidos/partido-5246']} | values)

    def test_bloquea_previa_futuro_y_fuentes_no_oficiales(self):
        from datetime import date
        for record in (self.valid_record(estado='programado'),
                       self.valid_record(fecha='2026-12-04'),
                       self.valid_record(fuentes=['https://example.com/a','https://example.org/b'])):
            with self.subTest(record=record), self.assertRaises(ValueError):
                cup_import.validate(record, today=date(2026,12,3))

    def test_registra_copa_aparte_de_liga_y_no_sobrescribe_conflictos(self):
        from datetime import date
        with TemporaryDirectory() as directory:
            root=Path(directory)
            destination=cup_import.store_result(self.valid_record(),root,today=date(2026,12,3))
            data=json.loads(destination.read_text(encoding='utf-8'))
            self.assertEqual(len(data['partidos']),1)
            self.assertEqual(data['partidos'][0]['goles_local'],2)
            cup_import.store_result(self.valid_record(),root,today=date(2026,12,3))
            self.assertEqual(len(json.loads(destination.read_text(encoding='utf-8'))['partidos']),1)
            with self.assertRaisesRegex(ValueError,'ficha distinta'):
                cup_import.store_result(self.valid_record(goles_local=3),root,today=date(2026,12,3))

class SnapshotTests(unittest.TestCase):
    def render(self, matches):
        return module.snapshot({'corte': '2026-11-21', 'partidos': matches})

    def test_orden_no_cambia_ultimo_resultado(self):
        old = match('2026-11-10', jornada=12, rival='Anterior')
        self.assertEqual(self.render([old, match()]), self.render([match(), old]))
        self.assertIn('Jornada 13', self.render([match(), old]))

    def test_excluye_futuro_y_partidos_sin_marcador(self):
        result = self.render([match(), match('2026-11-25', rival='Futuro'), match('2026-11-21', rival='Pendiente', goles_favor=None)])
        self.assertNotIn('Futuro', result)
        self.assertNotIn('Pendiente', result)
        self.assertIn('Jornada 13', result)

    def test_sin_partidos_no_inventa_resultado(self):
        self.assertIn('No hay resultados', self.render([]))

    def test_rechaza_marcadores_invalidos(self):
        for score in [-1, True, 1.5, '2']:
            with self.subTest(score=score), self.assertRaises(ValueError):
                self.render([match(goles_favor=score)])

    def test_escapa_nombre_y_muestra_fecha(self):
        text = self.render([match()])
        self.assertIn('Rival &lt;A&gt;', text)
        self.assertIn('2026-11-20', text)
        self.assertIn('CORTE 2026-11-21', text)

    def test_separa_copa_de_liga(self):
        text = module.snapshot({'corte':'2026-11-21', 'partidos':[], 'copa':[match()]})
        self.assertIn('No hay resultados de liga', text)

    def test_resultado_muestra_la_misma_imagen_editorial_que_inicio(self):
        with TemporaryDirectory() as temp:
            root=Path(temp); (root/'datos').mkdir(); image=root/'assets/resultado.webp'
            image.parent.mkdir(); image.write_bytes(b'webp')
            entry={'jornada':13,'resultado_confirmado':{'marcador':'2–1'},
                   'imagen':'assets/resultado.webp','postpartido_url':'proyectos/real-zaragoza/jornada-13.html',
                   'ancho':1200,'alto':675,'alt':'Plantilla de resultado del Real Zaragoza.'}
            (root/'datos/previas.json').write_text(json.dumps([entry]),encoding='utf-8')
            with patch.object(module,'R',root):
                result=module.snapshot({'corte':'2026-11-21','partidos':[match()]})
            self.assertIn('class="match-template-feature"',result)
            self.assertIn('src="/assets/resultado.webp"',result)
            self.assertIn('href="/proyectos/real-zaragoza/jornada-13.html"',result)

    def test_accesos_de_real_zaragoza_ordenan_primero_evolucion(self):
        from linea2_paginas import PAGE_INDEXES
        self.assertEqual(PAGE_INDEXES['zaragoza'][:2],[
            ('Rendimiento por jornada','zaragoza-forma'),('Jugador del mes','jugador-mes')])

class StudioTests(unittest.TestCase):
    def test_opciones_del_taller_y_pareja_inicial(self):
        archive = '<select id="comparar-jornada-a"><option value="2026/27|13">J13 · A &amp; B</option><option value="2026/27|12">J12</option></select><select id="otro"><option value="incorrecto">Ignorar</option></select>'
        html = module.studio(archive)
        self.assertIn('name="jornada_a"', html)
        self.assertIn('name="jornada_b"', html)
        self.assertIn('value="2026/27|13" selected', html)
        self.assertIn('value="2026/27|12" selected', html)
        self.assertIn('A &amp; B', html)
        self.assertNotIn('incorrecto', html)
        self.assertIn('method="get"', html)

    def test_mapa_usa_temporadas_reales_cuando_el_selector_del_taller_esta_vacio(self):
        archive='<select id="comparar-jornada-a"><option value="2026/27|13">J13</option><option value="2025/26|12">J12</option></select><select id="temporada-mapa" data-temporada-mapa></select>'
        html=module.studio(archive)
        self.assertIn('id="studio-mapa-temporada"',html)
        self.assertIn('value="2026/27">2026/27',html)
        self.assertIn('value="2025/26">2025/26',html)
        self.assertIn('name="mapa-formato"',html)

    def test_sin_pareja_no_inventa_opciones(self):
        self.assertIn('necesita dos jornadas', module.studio('<select id="comparar-jornada-a"><option value="1">Una</option></select>'))

class CurrentEditorialTests(unittest.TestCase):
    def test_jugador_del_mes_conserva_ranking_metodo_y_enlace_a_publicacion(self):
        from linea2_actualidad import player_of_month
        html=player_of_month(module.R)
        self.assertIn('Jaume Jardí',html)
        self.assertIn('2,62',html)
        self.assertIn('180 minutos',html)
        self.assertIn('jugador-del-mes.html',html)
        self.assertIn('<caption>Índice ofensivo observable por 90 minutos',html)
        self.assertIn('No equivale al mejor jugador global',html)
        self.assertIn('En noviembre, Jaume Jardí lidera el índice observable',html)
        self.assertNotIn('Gráfico original de la edición',html)

    def test_pies_de_datalab_explican_ejes_y_asociacion(self):
        from linea2_candidata import AREA_ART
        captions=[piece[2] for piece in AREA_ART['datalab']]
        self.assertIn('El eje horizontal compara tiros por partido; el vertical, xG medio por remate.',captions[0])
        self.assertIn('no demuestra que tener más balón cause más ocasiones.',captions[1])
        self.assertFalse(any(caption.lower().startswith(('gráfico del','un gráfico del')) for caption in captions))

    def test_pies_de_pro_explican_probabilidades_y_corte(self):
        from linea2_candidata import AREA_ART
        captions=[piece[2] for piece in AREA_ART['pro']]
        self.assertIn('ascenso directo, playoff, zona media y descenso',captions[0])
        self.assertIn('93 %',captions[1])
        self.assertIn('jornada de corte',captions[1])

    def test_estudio_muestra_plantillas_distintas_y_fuentes_del_horario(self):
        from linea2_actualidad import match_templates
        from linea2_paginas import IMAGE_PREVIEWS
        html=match_templates(module.R)
        self.assertIn('real-zaragoza-burgos-copa-2026-12-03-plantilla.webp',html)
        self.assertEqual(IMAGE_PREVIEWS['../../proyectos/real-zaragoza/graficos/resultado/real-zaragoza-burgos-copa-2026-12-03-plantilla.webp'],
                         '../../assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-resultado-plantilla-card.webp')
        self.assertIn('Gr\u00e1fico de resultado de L\u00ednea de Pase: Real Zaragoza 5\u20130 Burgos CF',html)
        self.assertIn('RESULTADO \u00b7 COPA DEL REY \u00b7 5\u20130',html)
        self.assertIn('assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-card.webp',html)
        self.assertNotIn('Horario confirmado:',html)
        self.assertIn('El flujo editorial y el taller visual cumplen funciones distintas',html)

    def test_museo_recoge_historia_del_real_zaragoza_y_licencias_de_imagenes(self):
        from linea2_historia import history_exhibition
        import linea2_datos
        html=history_exhibition()
        for item in ('18 de marzo de 1932','1957','Los Cinco Magníficos','Los Zaraguayos','1995','2004','2025'):
            with self.subTest(item=item):
                self.assertIn(item,html)
        for license_name in ('CC BY 4.0','CC BY-SA 2.0','CC BY-SA 3.0','dominio público'):
            with self.subTest(license=license_name):
                self.assertIn(license_name,html)
        for image in ('escudo-1932.png','plantilla-1955-56.jpg','la-romareda-2006.jpg','la-romareda-2016.jpg','trofeo-recopa.jpg'):
            with self.subTest(image=image):
                self.assertTrue((module.R/'assets/fotos/historia-zaragoza'/image).is_file())
                self.assertIn(image,html)
        self.assertIn('CC0 1.0, dedicación al dominio público mundial',html)
        self.assertIn('El proyecto de La Romareda llegaría después',html)
        self.assertIn('empató 0–0 con el Celta en la final de 1994 y ganó 5–4',html)
        self.assertEqual(html.count('class="history-visual"'),12)
        self.assertIn('Ficha gráfica original de Línea de Pase; no es una fotografía histórica.',html)

        registry=json.loads((module.R/'documentacion/museo-imagenes.json').read_text(encoding='utf-8'))
        self.assertEqual(len(registry['imagenes']),6)
        for item in registry['imagenes']:
            with self.subTest(image=item['id']):
                self.assertTrue(item['fuente'].startswith('https://'))
                self.assertTrue(item['autor'])
                self.assertTrue(item['licencia'])
                self.assertTrue(item['alcance'])
                self.assertTrue(item['adaptacion'])
                self.assertTrue((module.R/item['archivo_original']).is_file())
                self.assertTrue((module.R/item['archivo_web']).is_file())
        report=linea2_datos.audit_museum_rights(module.R)
        self.assertEqual(report['errores'],[])
        self.assertEqual(report['imagenes'],6)
        self.assertIn('1929–2026',html)
        self.assertIn('CC BY-SA 4.0',html)
        self.assertTrue((module.R/'assets/fotos/historia-zaragoza/rendimiento-liguero-1929-2026.svg').is_file())

    def test_vigencia_del_corte_se_clasifica_y_se_muestra_en_zaragoza(self):
        import linea2_datos
        from datetime import date
        cases=[('2026-12-03','reciente',0),('2026-11-28','revisar',5),
               ('2026-11-25','desactualizado',8),('2026-12-04','fecha_futura',-1)]
        for cutoff,state,age in cases:
            with self.subTest(cutoff=cutoff):
                result=linea2_datos.freshness(cutoff,date(2026,12,3))
                self.assertEqual((result['estado'],result['dias']),(state,age))
        from linea2_actualidad import team_context
        html=team_context(module.R)
        expected=linea2_datos.freshness('2026-12-07',date(2026,12,9))['estado']
        self.assertIn(f'class="team-context-freshness freshness-{expected}"',html)
        self.assertIn('Último corte: 2026-12-07',html)
        self.assertIn('Los encuentros posteriores no están incluidos.',html)

class PackageTests(unittest.TestCase):
    def test_explorador_solo_publica_datos_hasta_el_corte_y_omite_metricas_incompletas(self):
        data={'corte':'2026-11-21','partidos':[match(rival='</script><script>alert(1)</script>',completo=False,tiros_zaragoza=999),match('2026-12-01',rival='Futuro')]}
        html=experiences.season(data)
        payload=html.split('id="temporada-datos">',1)[1].split('</script>',1)[0]
        parsed=json.loads(payload)
        self.assertEqual(len(parsed['partidos']),1)
        self.assertIsNone(parsed['partidos'][0]['tiros_zaragoza'])
        self.assertNotIn('Futuro',html)
        self.assertNotIn('<script>alert',html)
        self.assertIn('&lt;/script&gt;',html)

    def test_identidad_de_jornada_requiere_fecha_rival_y_numero(self):
        archive='<tr data-jornada="13" data-fecha-partido="2026-11-20" data-rival="Rival &lt;A&gt;" data-comparison-id="2026/27|13"></tr><tr data-jornada="13" data-fecha-partido="2025-11-20" data-rival="Rival &lt;A&gt;" data-comparison-id="2025/26|13"></tr>'
        html=experiences.season({'corte':'2026-11-21','partidos':[match()]},archive)
        self.assertIn('data-compare-id="2026/27|13"',html)
        self.assertNotIn('2025/26|13',html)
        unmatched=experiences.season({'corte':'2026-11-21','partidos':[match(rival='Otro')]},archive)
        self.assertNotIn('data-compare-id',unmatched)

    def test_regeneracion_estable_y_sin_modificar_portada_publica(self):
        with TemporaryDirectory() as temp:
            root=Path(temp)
            (root/'datos').mkdir()
            copa=root/'datos/copa';copa.mkdir()
            (copa/'real-zaragoza-barcelona-20261215.json').write_text(json.dumps({
                'fecha':'2026-12-15','hora':'21:00','competicion':'Copa del Rey',
                'ronda':'Dieciseisavos de final','sede':'Ibercaja Estadio',
                'local':'Real Zaragoza','visitante':'FC Barcelona',
                'fuente_horario':'https://www.realzaragoza.com/noticias/fixture'
            }),encoding='utf-8')
            player=root/'proyectos/real-zaragoza/graficos/jugador-del-mes'
            player.mkdir(parents=True)
            (player/'textos_jugador_mes_2026-11.json').write_text(json.dumps({
                'partidos':[{'jornada':11,'rival':'Rival','marcador':'1-0'}],
                'ranking':[{'jugador':name,'por90':score,'goles':1,'asistencias':0,'partidos':1,'minutos':180}
                           for name,score in [('Jugadora A',2.62),('Jugadora B',1.63),('Jugadora C',1.52)]]}),encoding='utf-8')
            (root/'archivo-visual').mkdir()
            (root/'datalab-prototipo').mkdir()
            (root/'index.html').write_text('Portada conservada',encoding='utf-8')
            (root/'datos/zaragoza.json').write_text(json.dumps({'corte':'2026-11-21','partidos':[match(completo=True)]}),encoding='utf-8')
            (root/'archivo-visual/index.html').write_text('<select id="comparar-jornada-a"><option value="2026/27|13">J13</option><option value="2026/27|12">J12</option></select>',encoding='utf-8')
            with patch.object(module,'R',root),patch.object(module,'D',root/'datalab-prototipo'),patch('linea2_catalogo.load_catalogue',return_value=[]):
                module.build()
                first=(root/'datalab-prototipo/index.html').read_bytes()
                module.build()
                self.assertEqual(first,(root/'datalab-prototipo/index.html').read_bytes())
            html=first.decode('utf-8')
            self.assertIn('noindex,nofollow',html)
            self.assertIn('linea2-core.js',html)
            self.assertIn('linea2-experiencias.js',html)
            self.assertIn('titulo-explorador',html)
            self.assertEqual((root/'index.html').read_text(encoding='utf-8'),'Portada conservada')

class AreaPagesTests(unittest.TestCase):
    def test_paginas_separadas_con_sus_scripts_y_sin_indexacion(self):
        import linea2_paginas
        with TemporaryDirectory() as temp:
            root=Path(temp)
            fragments={key:f'<section id="{key}"><h2 id="titulo-{key}">{value[0]}</h2></section>' for key,value in module.sections.items()}
            fragments['datalab'] += '<a href="datos/real-zaragoza-segunda-2013-2025.csv">Descargar histórico</a>'
            fragments['zaragoza']+='<script type="application/json" id="temporada-datos">{"partidos":[]}</script>'
            linea2_paginas.build_pages(root,module.sections,fragments)
            self.assertEqual(len(list(root.rglob('index.html'))),9)
            datalab=(root/'datalab/index.html').read_text(encoding='utf-8')
            self.assertIn('linea2-lab.js',datalab)
            self.assertIn('linea2-datalab-fichas.js',datalab)
            self.assertNotIn('linea2-reto.js',datalab)
            self.assertNotIn('linea2-temporada.js',datalab)
            self.assertIn('noindex,nofollow',datalab)
            self.assertIn('href="../datos/real-zaragoza-segunda-2013-2025.csv"',datalab)
            self.assertIn('aria-current="page">DataLab',datalab)
            studio=(root/'studio/index.html').read_text(encoding='utf-8')
            self.assertIn('id="temporada-datos"',studio)
            self.assertNotIn('linea2-temporada.js',studio)
            first={str(p.relative_to(root)):p.read_bytes() for p in root.rglob('index.html')}
            linea2_paginas.build_pages(root,module.sections,fragments)
            self.assertEqual(first,{str(p.relative_to(root)):p.read_bytes() for p in root.rglob('index.html')})

class CatalogueTests(unittest.TestCase):
    def test_catalogo_real_y_etiquetas_sin_presentar_lecturas_como_juegos(self):
        import linea2_catalogo as catalog
        resources=catalog.load_catalogue(module.R)
        self.assertEqual(len(resources),32)
        play=[r for r in resources if 'play' in r['areas']]
        self.assertEqual(len(play),7)
        self.assertEqual(next(r for r in play if r['id']=='balance')['tipo'],'Registro editorial')
        html=catalog.catalogue('media',resources)
        self.assertIn('ldp_origen=media#modelo-xg',html)
        self.assertIn('Contexto y límites',html)
        self.assertNotIn('liga-f-perfiles',catalog.catalogue('datalab',resources))
        self.assertNotIn('espana-eurocopa-redes',catalog.catalogue('museo',resources))
        self.assertIn('pendientes de investigación',catalog.catalogue('datalab',resources))

    def test_catalogo_rechaza_rutas_inexistentes_y_escapa_textos(self):
        import linea2_catalogo as catalog
        with TemporaryDirectory() as temp:
            root=Path(temp);(root/'datos').mkdir();(root/'pieza').mkdir();(root/'pieza/index.html').write_text('<h1>Una pieza</h1>',encoding='utf-8')
            item=dict(id='pieza',titulo='<Pieza>',url='pieza/',areas=['play'],tipo='Lectura',instruccion='Mira <esto>',contexto='Fuente',limite='Límite')
            file=root/'datos/linea2-catalogo.json'
            file.write_text(json.dumps(dict(version=1,recursos=[item])),encoding='utf-8')
            self.assertEqual(len(catalog.load_catalogue(root)),1)
            self.assertIn('&lt;Pieza&gt;',catalog.catalogue('play',[item]))
            for invalid in ['../fuera.html','no-existe/','https://example.com/','pieza/?parametro=1']:
                file.write_text(json.dumps(dict(version=1,recursos=[item|dict(url=invalid)])),encoding='utf-8')
                with self.subTest(url=invalid),self.assertRaises(ValueError):catalog.load_catalogue(root)

class CandidateTests(unittest.TestCase):
    def test_navegacion_comun_separa_explorar_de_crear(self):
        from linea2_candidata import (add_legal_footer_links, navigation_html,
                                      normalize_global_navigation)
        nav = navigation_html('/pro/')
        self.assertIn('aria-label="Navegación principal"', nav)
        self.assertIn('<details class="nav-group is-active" name="site-navigation"><summary>Recursos</summary>', nav)
        self.assertIn('href="/zaragoza/">Real Zaragoza', nav)
        self.assertIn('href="/sobre-mi/">Sobre mí', nav)
        self.assertEqual(nav.count('name="site-navigation"'), 2)
        self.assertNotIn('>Zaragoza<', nav)
        self.assertNotRegex(nav, r'<details class="nav-group[^>]*\bopen\b')
        self.assertIn('Método y proyectos de análisis', nav)
        self.assertIn('Crear láminas y publicaciones', nav)
        self.assertIn('Historia y archivo del fútbol', nav)
        self.assertNotIn('href="/pasaporte/"', nav)
        self.assertIn('aria-current="page">Pro<span>', nav)
        old = '<main>Texto</main><nav class="nav" aria-label="Principal">Viejo</nav><footer>Pie</footer>'
        new = '<main>Texto</main>' + nav + '<footer>Pie</footer>'
        self.assertEqual(normalize_global_navigation(old), normalize_global_navigation(new))
        new_with_fallback = new.replace('</footer>', '<script src="/assets/linea2-navigation.js?v=20261207exclusive" defer></script></footer>')
        self.assertEqual(normalize_global_navigation(old), normalize_global_navigation(new_with_fallback))
        footer = '<div class="cookies-enlaces"><a href="/privacidad/">Privacidad y cookies</a><button data-preferencias-cookies>Preferencias</button></div>'
        updated = add_legal_footer_links(footer)
        self.assertIn('href="/condiciones-de-uso/"', updated)
        self.assertIn('href="/aviso-legal/"', updated)
        self.assertEqual(updated.count('/aviso-legal/'), 1)
        self.assertEqual(add_legal_footer_links(updated), updated)
        self.assertEqual(normalize_global_navigation(footer), normalize_global_navigation(updated))
        fallback = add_legal_footer_links('<footer><a href="/pasaporte/">Pasaporte</a></footer>')
        self.assertIn('href="/condiciones-de-uso/"', fallback)
        self.assertIn('href="/aviso-legal/"', fallback)
        self.assertEqual(add_legal_footer_links(fallback), fallback)
        existing_privacy = add_legal_footer_links('<footer><a href="/privacidad/">Privacidad</a></footer>')
        self.assertEqual(existing_privacy.count('/privacidad/'), 1)

    def test_inyecta_fallback_de_navegacion_en_cada_pagina_compartida(self):
        from tempfile import TemporaryDirectory
        from linea2_candidata import apply_shared_navigation, navigation_html
        with TemporaryDirectory() as temp:
            root = Path(temp)
            page = root / 'museo' / 'index.html'
            page.parent.mkdir()
            page.write_text('<!doctype html><body><nav aria-label="Navegación principal">Anterior</nav><script src="/assets/linea2-navigation.js?v=20261207exclusive" defer></script></body>',encoding='utf-8')
            same_nav = root / 'studio' / 'index.html'
            same_nav.parent.mkdir()
            same_nav.write_text('<!doctype html><html><body>' + navigation_html('/studio/') + '</body></html>',encoding='utf-8')
            apply_shared_navigation(root)
            html = page.read_text(encoding='utf-8')
            self.assertIn('src="/assets/linea2-navigation.js?v=20261209chartdesc1"', html)
            self.assertIn('linea2-navigation.js', same_nav.read_text(encoding='utf-8'))
            apply_shared_navigation(root)
            self.assertEqual(page.read_text(encoding='utf-8').count('linea2-navigation.js'), 1)
            self.assertEqual(same_nav.read_text(encoding='utf-8').count('linea2-navigation.js'), 1)

    def test_inyecta_compartir_social_en_articulos_museo_y_retos_sin_duplicar(self):
        from tempfile import TemporaryDirectory
        from linea2_candidata import apply_social_sharing
        with TemporaryDirectory() as temp:
            root = Path(temp)
            article = root / 'proyectos/real-zaragoza/analisis.html'
            article.parent.mkdir(parents=True)
            article.write_text('<html><head><title>Análisis · Línea de Pase</title><link rel="canonical" href="https://lineadepase.com/proyectos/real-zaragoza/analisis.html"><meta name="description" content="Lectura del partido"><meta property="og:image" content="https://lineadepase.com/assets/compartir/inicio.png"></head><body><main><nav class="acciones-articulo"><button data-compartir-pagina>Compartir</button><button data-imprimir-pagina>Imprimir</button></nav><article><h1>Análisis</h1></article></main></body></html>', encoding='utf-8')
            preview = root / 'proyectos/real-zaragoza/previa-test.html'
            preview.write_text('<html><head><title>Previa · Línea de Pase</title><link rel="canonical" href="https://lineadepase.com/proyectos/real-zaragoza/previa-test.html"><meta name="description" content="Previa"><meta property="og:image" content="https://lineadepase.com/assets/compartir/inicio.png"></head><body><main><div><!-- compartir-previa --><button data-compartir-previa>Compartir</button><!-- /compartir-previa --></div><article><h1>Previa</h1></article></main></body></html>', encoding='utf-8')
            museum = root / 'museo/index.html'
            museum.parent.mkdir()
            museum.write_text('<html><head><title>Museo</title></head><body><main><h1>Historia</h1><p>Archivo</p></main></body></html>', encoding='utf-8')
            play = root / 'play/index.html'
            play.parent.mkdir()
            play.write_text('<html><head><title>Juegos</title></head><body><main><h1>Retos</h1><p>Ronda</p></main></body></html>', encoding='utf-8')
            datalab = root / 'datalab/index.html'
            datalab.parent.mkdir()
            datalab.write_text('<html><head><title>DataLab</title></head><body><main><div id="laboratorios-compartir" hidden><input id="laboratorios-url"></div></main></body></html>', encoding='utf-8')
            self.assertEqual(apply_social_sharing(root), 5)
            article_html = article.read_text(encoding='utf-8')
            self.assertEqual(article_html.count('data-ldp-share'), 1)
            self.assertNotIn('data-compartir-pagina', article_html)
            self.assertIn('data-imprimir-pagina', article_html)
            self.assertIn('twitter:image', article_html)
            self.assertIn('data-ldp-share', preview.read_text(encoding='utf-8'))
            self.assertIn('linea2-compartir.css?v=20261207social4', article_html)
            self.assertIn('data-ldp-share', museum.read_text(encoding='utf-8'))
            self.assertIn('%2Fplay%2F%23trivial-historico', play.read_text(encoding='utf-8'))
            datalab_html = datalab.read_text(encoding='utf-8')
            self.assertIn('data-share-field="#laboratorios-url"', datalab_html)
            panel_html = datalab_html.split('id="laboratorios-compartir" hidden>', 1)[1]
            self.assertTrue(panel_html.startswith('<div class="ldp-share"'))
            self.assertNotIn('data-share-field="#laboratorios-url" data-share-title="DataLab · Comparte este experimento" data-share-url="https://lineadepase.com/" hidden', panel_html)
            self.assertEqual(apply_social_sharing(root), 0)

    def test_icono_instagram_es_fallback_para_menu_nativo_y_tiene_nombre(self):
        from linea2_compartir import ICONS, share_markup
        markup = share_markup('/proyectos/lectura.html', 'Lectura del partido')
        self.assertIn('data-share-network="instagram"', markup)
        self.assertIn('aria-label="Compartir en Instagram"', markup)
        self.assertIn('href="https://www.instagram.com/"', markup)
        self.assertIn('fill-rule="evenodd"', ICONS['instagram'])
        self.assertNotIn('stroke=', ICONS['instagram'])

    def test_volver_arriba_progresivo_es_idempotente_y_tiene_fallback_sin_javascript(self):
        from tempfile import TemporaryDirectory
        from linea2_candidata import apply_back_to_top
        with TemporaryDirectory() as temp:
            root = Path(temp)
            page = root / 'index.html'
            page.write_text('<html><head><title>Inicio</title></head><body class="home"><main></main><footer>Pie</footer></body></html>', encoding='utf-8')
            self.assertEqual(apply_back_to_top(root), 1)
            html = page.read_text(encoding='utf-8')
            self.assertIn('<body class="home" id="top">', html)
            self.assertIn('href="#top">↑ Volver arriba</a>', html)
            self.assertIn('data-back-to-top href="#top"', html)
            self.assertIn('aria-label="Volver arriba"', html)
            self.assertEqual(apply_back_to_top(root), 0)

    def test_public_html_usa_tarjeta_social_especifica_para_cada_area(self):
        from linea2_candidata import public_html
        source = (module.R / 'datalab-prototipo/museo/index.html').read_text(encoding='utf-8')
        output = public_html(source, 'museo', 'Historia del Real Zaragoza con procedencia y contexto.')
        self.assertIn('https://lineadepase.com/assets/compartir/museo-index.png', output)
        self.assertIn('og:image:width" content="1200', output)
        self.assertIn('twitter:image:alt', output)

    def test_iconos_sociales_tienen_enlaces_estaticos_y_nombre_accesible(self):
        from html.parser import HTMLParser
        from linea2_compartir import share_markup
        class Anchors(HTMLParser):
            def __init__(self):
                super().__init__(); self.items=[]
            def handle_starttag(self, tag, attrs):
                attrs=dict(attrs)
                if tag=='a' and attrs.get('data-share-network'):
                    self.items.append(attrs)
        markup=share_markup('/proyectos/lectura.html','La lectura del partido')
        parser=Anchors(); parser.feed(markup)
        self.assertEqual({item['data-share-network'] for item in parser.items}, {'whatsapp','telegram','x','linkedin','facebook','instagram'})
        for item in parser.items:
            with self.subTest(network=item['data-share-network']):
                self.assertTrue(item.get('aria-label'))
                self.assertIn('noopener',item.get('rel',''))
                self.assertEqual(item.get('target'),'_blank')
        self.assertIn('data-share-copy',markup)
        self.assertIn('data-share-native',markup)
        self.assertIn('aria-label="Compartir este contenido"',markup)

    def test_redes_sociales_comparten_silueta_solida_y_area_tactil_ampliada(self):
        css = (module.R / 'assets/linea2-compartir.css').read_text(encoding='utf-8')
        self.assertIn('width: 44px;', css)
        self.assertIn('height: 44px;', css)
        self.assertIn('flex: 0 0 44px;', css)
        self.assertIn('width: 19px; height: 19px;', css)
        for network in ('whatsapp', 'telegram', 'x', 'linkedin', 'facebook', 'instagram'):
            with self.subTest(network=network):
                self.assertIn(f'.ldp-share-{network}', css)
        self.assertIn('color: #fff;', css)
        self.assertIn('linear-gradient(135deg, #713bb1', css)
        self.assertIn('@media (hover: none)', css)

    def test_nombre_del_club_se_normaliza_sin_alterar_lugares_ni_nombre_historico(self):
        from tempfile import TemporaryDirectory
        from linea2_candidata import apply_real_zaragoza_naming
        with TemporaryDirectory() as temp:
            root=Path(temp); page=root/'index.html'
            page.write_text('<head><title>Zaragoza · Línea de Pase</title><meta name="description" content="Zaragoza: seguimiento de temporada."><meta property="og:title" content="Zaragoza · Línea de Pase"><meta name="twitter:title" content="Zaragoza · Línea de Pase"><meta property="og:image:alt" content="Zaragoza · Línea de Pase"></head><h1>Zaragoza</h1><p>04 / ZARAGOZA</p><p>Marcador de liga en orden Zaragoza–rival</p><p>Marcadores en orden Zaragoza–rival</p><p>Guardar Zaragoza en mi pasaporte</p><p>El Zaragoza ganó en Zaragoza.</p><p>El Real Real Zaragoza ganó en casa.</p><p>El Zaragoza Foot-Ball Club compitió.</p><p>El Zaragoza Club Deportivo se constituyó en 1925.</p><p>Seguir hacia Zaragoza</p><p>Real Zaragoza 5–0 Burgos CF</p><p>Zaragoza–Burgos</p><img src="/assets/real-zaragoza-burgos-copa-card.webp"><nav><a href="../zaragoza/">Zaragoza</a><a href="/zaragoza/">Zaragoza</a></nav><article class="directory-zaragoza"><h3><a href="/zaragoza/">Zaragoza →</a></h3></article><div><h3>Zaragoza</h3><ul><li><a href="/zaragoza/#titulo-explorador">Filtrar</a></li></ul></div><h2>Sigo al Zaragoza</h2>',encoding='utf-8')
            apply_real_zaragoza_naming(root)
            html=page.read_text(encoding='utf-8')
            self.assertIn('El Real Zaragoza ganó en Zaragoza.',html)
            self.assertNotIn('Real Real Zaragoza',html)
            self.assertIn('El Zaragoza Foot-Ball Club compitió.',html)
            self.assertIn('El Zaragoza Club Deportivo se constituyó en 1925.',html)
            self.assertIn('Seguir hacia el Real Zaragoza',html)
            self.assertIn('Real Zaragoza 5–0 Burgos CF',html)
            self.assertIn('Zaragoza–Burgos',html)
            self.assertIn('src="/assets/real-zaragoza-burgos-copa-card.webp"',html)
            self.assertNotIn('real-Real Zaragoza-burgos',html)
            self.assertIn('<title>Real Zaragoza · Línea de Pase</title>',html)
            self.assertIn('content="Real Zaragoza: seguimiento de temporada."',html)
            self.assertIn('property="og:title" content="Real Zaragoza · Línea de Pase"',html)
            self.assertIn('name="twitter:title" content="Real Zaragoza · Línea de Pase"',html)
            self.assertIn('property="og:image:alt" content="Real Zaragoza · Línea de Pase"',html)
            self.assertIn('<h1>Real Zaragoza</h1>',html)
            self.assertIn('04 / REAL ZARAGOZA',html)
            self.assertIn('Marcador de liga en orden Real Zaragoza–rival',html)
            self.assertIn('Marcadores en orden Real Zaragoza–rival',html)
            self.assertIn('Guardar Real Zaragoza en mi pasaporte',html)
            self.assertNotIn('Real Real Zaragoza',html)
            self.assertIn('href="/zaragoza/">Real Zaragoza</a>',html)
            self.assertIn('href="../zaragoza/">Real Zaragoza</a>',html)
            self.assertIn('href="/zaragoza/">Real Zaragoza →</a>',html)
            self.assertIn('<h3>Real Zaragoza</h3>',html)
            self.assertIn('Sigo al Real Zaragoza',html)
            antes = html
            apply_real_zaragoza_naming(root)
            self.assertEqual(page.read_text(encoding='utf-8'), antes)

    def test_normaliza_tambien_los_datos_editoriales_que_alimentan_las_paginas(self):
        from tempfile import TemporaryDirectory
        from linea2_candidata import apply_real_zaragoza_naming
        with TemporaryDirectory() as temp:
            root = Path(temp)
            (root / 'datos').mkdir()
            registry = root / 'datos/previas.json'
            registry.write_text(
                '{"pregunta":"¿Cuánto tardó el Zaragoza?",'
                '"cronica":"El Zaragoza evitó la derrota; el Real Zaragoza ganó.",'
                '"ciudad":"El partido se celebró en Zaragoza.",'
                '"historico":"El Zaragoza Foot-Ball Club compitió en 1921.",'
                '"historia_1925":"El Zaragoza Club Deportivo se constituyó en 1925."}', encoding='utf-8')
            apply_real_zaragoza_naming(root)
            normalized = registry.read_text(encoding='utf-8')
            self.assertIn('el Real Zaragoza?', normalized)
            self.assertIn('El Real Zaragoza evitó', normalized)
            self.assertNotIn('El Real Real Zaragoza', normalized)
            self.assertIn('se celebró en Zaragoza.', normalized)
            self.assertIn('El Zaragoza Foot-Ball Club', normalized)
            self.assertIn('El Zaragoza Club Deportivo se constituyó', normalized)

    def test_portada_publica_conserva_titulo_seo_descriptivo(self):
        from linea2_candidata import public_html
        source = ('<html><head><title>Elige tu recorrido · Línea de Pase 2.0 · Prototipo</title>'
                  '<link rel="canonical" href="https://lineadepase.com/datalab-prototipo/inicio/">'
                  '</head><body data-area-root="../" data-site-root="../../">'
                  'Prototipo de desarrollo · sin publicar</body></html>')
        result = public_html(source, 'inicio', 'Análisis de fútbol y Real Zaragoza.')
        self.assertIn('<title>Análisis de fútbol con datos y Real Zaragoza | Línea de Pase</title>', result)
        self.assertIn('content="Análisis de fútbol y Real Zaragoza."', result)

    def test_actualidad_de_portada_se_genera_desde_la_lista_editorial_vigente(self):
        from linea2_candidata import latest_updates_html
        feed = latest_updates_html(module.R)
        self.assertEqual(feed.count('<article class="home-update '), 3)
        self.assertEqual(feed.count('home-update--featured'), 1)
        self.assertEqual(feed.count('home-update--secondary'), 2)
        self.assertIn('loading="eager" fetchpriority="high"', feed)
        self.assertLess(feed.index('home-update--featured'), feed.index('home-update--secondary'))
        self.assertIn('/proyectos/real-zaragoza/jornada-15.html', feed)
        self.assertIn('/proyectos/real-zaragoza/previa-copa-burgos-20261203.html', feed)
        self.assertIn('/proyectos/real-zaragoza/jugador-del-mes.html', feed)
        self.assertIn('/proyectos/real-zaragoza/graficos/jornada-15/resultado-zaragoza-aguilas.webp', feed)
        self.assertIn('alt="Imagen del resultado: medallón azul y blanco', feed)
        self.assertIn('/assets/compartir/jugador-mes-2026-11-social.jpg', feed)
        self.assertIn('04/12/2026', feed)
        self.assertIn('30/11/2026', feed)

    def test_portada_reemplaza_el_campo_decorativo_por_accesos_reales_y_marca_actualidad(self):
        from linea2_candidata import prepare_home_orientation
        source = (module.R / 'datalab-prototipo/inicio/index.html').read_text(encoding='utf-8')
        result = prepare_home_orientation(source)
        self.assertIn('¿Por dónde quieres empezar?', result)
        self.assertIn('href="/datalab/"', result)
        self.assertIn('href="/museo/"', result)
        self.assertIn('href="/play/"', result)
        self.assertIn('<a class="cta" href="#areas">Explorar las áreas ↓</a>', result)
        self.assertIn('<div id="areas" class="directory-heading">', result)
        self.assertEqual(result.count('<!-- HOME_UPDATES -->'), 1)
        self.assertNotIn('class="home-field"', result)
        self.assertNotIn('id="recorridos"', result)

    def test_integracion_analytics_no_duplica_el_pie_de_preferencias(self):
        import google_analytics
        source = '<html><head></head><body><footer><div class="cookies-enlaces"><a href="/privacidad/">Privacidad</a><button data-preferencias-cookies>Preferencias</button></div></footer></body></html>'
        output = google_analytics.incorporar_etiqueta(source)
        self.assertEqual(output.count('class="cookies-enlaces"'), 1)
        self.assertEqual(output.count('data-preferencias-cookies'), 1)
        self.assertIn('href="/condiciones-de-uso/"', output)
        self.assertIn('href="/aviso-legal/"', output)
        self.assertEqual(google_analytics.incorporar_etiqueta(output), output)

    def test_integracion_analytics_inserta_preferencias_si_la_ruta_no_tiene_footer(self):
        import google_analytics
        source = '<html><head></head><body><main>Contenido en revisión</main></body></html>'
        output = google_analytics.incorporar_etiqueta(source)
        self.assertIn('data-preferencias-cookies', output)
        self.assertIn('href="/privacidad/"', output)
        self.assertEqual(google_analytics.incorporar_etiqueta(output), output)

    def test_integracion_analytics_completa_el_boton_en_un_pie_existente(self):
        import google_analytics
        source = '<html><head></head><body><footer><div class="cookies-enlaces"><a href="/privacidad/">Privacidad</a> · <a href="/condiciones-de-uso/">Condiciones</a> · <a href="/aviso-legal/">Aviso</a></div></footer></body></html>'
        output = google_analytics.incorporar_etiqueta(source)
        self.assertEqual(output.count('class="cookies-enlaces"'), 1)
        self.assertEqual(output.count('data-preferencias-cookies'), 1)
        self.assertIn('hidden>Preferencias de cookies</button>', output)
        self.assertEqual(google_analytics.incorporar_etiqueta(output), output)

    def test_rutas_y_metadatos_preparados_sin_activar_la_web(self):
        from linea2_candidata import public_html
        source=(module.R/'datalab-prototipo/play/index.html').read_text(encoding='utf-8')
        output=public_html(source,'play','Retos y lecturas con contexto.')
        self.assertIn('href="https://lineadepase.com/play/"',output)
        self.assertIn('content="index,follow"',output)
        self.assertIn('ldp_vista=publica',output)
        self.assertNotIn('entrada de desarrollo',output)
        self.assertIn('content="noindex,nofollow"',source)
        self.assertIn('content="noindex,follow"',public_html(source,'pasaporte','Recorrido local.'))

    def test_public_html_no_muestra_una_previa_de_copa_ya_pasada(self):
        from linea2_candidata import public_html
        source=(module.R/'datalab-prototipo/zaragoza/index.html').read_text(encoding='utf-8')
        output=public_html(source,'zaragoza','Seguimiento del Real Zaragoza.')
        self.assertNotIn('copa-burgos-titulo',output)
        self.assertNotIn('/proyectos/real-zaragoza/previa-copa-burgos-20261203.html',output)

    def test_previas_conserva_la_portada_nueva_y_exige_su_marca(self):
        import previas
        with TemporaryDirectory() as temp:
            root=Path(temp);(root/'.linea2-publicada.json').write_text('{"version":2}',encoding='utf-8')
            (root/'index.html').write_text('<body data-release="2">Inicio por recorridos</body>',encoding='utf-8')
            previas.portada(root)
            self.assertIn('Inicio por recorridos',(root/'index.html').read_text(encoding='utf-8'))
            (root/'index.html').write_text('Edición incorrecta',encoding='utf-8')
            with self.assertRaises(ValueError):previas.portada(root)

    def test_preparacion_no_sobrescribe_destinos_ni_el_repositorio(self):
        from linea2_candidata import prepare
        with self.assertRaises(ValueError):prepare(module.R,module.R/'candidata')
        with TemporaryDirectory() as temp:
            destination=Path(temp);(destination/'conservar.txt').write_text('Conservar',encoding='utf-8')
            with self.assertRaises(ValueError):prepare(module.R,destination)
            self.assertEqual((destination/'conservar.txt').read_text(encoding='utf-8'),'Conservar')

    def test_skip_global_añade_objetivo_y_estilo_sin_duplicarlos(self):
        from linea2_candidata import apply_skip_navigation
        with TemporaryDirectory() as temp:
            root=Path(temp);page=root/'videos/index.html';page.parent.mkdir()
            page.write_text('<html><head><script src="/assets/mejoras.js?v=old"></script></head><body><a href="#contenido" class="saltar">Saltar al contenido</a><header></header><main><h1>Vídeos</h1></main></body></html>',encoding='utf-8')
            self.assertEqual(apply_skip_navigation(root),1)
            html=page.read_text(encoding='utf-8')
            self.assertIn('href="#contenido" class="skip">Saltar al contenido</a>',html)
            self.assertEqual(html.count('Saltar al contenido'),1)
            self.assertIn('<main id="contenido" tabindex="-1">',html)
            self.assertIn('linea2-accesibilidad.css?v=20261208a11y1',html)
            self.assertIn('mejoras.js?v=20261208a11y1',html)
            self.assertEqual(apply_skip_navigation(root),0)

    def test_runtime_compartido_se_carga_una_vez_y_la_limpieza_es_idempotente(self):
        from linea2_candidata import deduplicate_shared_runtime_scripts
        with TemporaryDirectory() as temp:
            root=Path(temp);page=root/'aula/index.html';page.parent.mkdir()
            page.write_text(
                '<body><script src="/assets/linea2-compartir.js?v=uno" defer></script>'
                '<script src="/assets/linea2-navigation.js?v=uno" defer></script>'
                '<script src="/assets/linea2-compartir.js?v=dos" defer></script>'
                '<script src="/assets/linea2-navigation.js?v=dos" defer></script>'
                '<script src="/assets/linea2-scrolltop.js" defer></script></body>',
                encoding='utf-8')
            self.assertEqual(deduplicate_shared_runtime_scripts(root),1)
            html=page.read_text(encoding='utf-8')
            self.assertEqual(html.count('linea2-compartir.js'),1)
            self.assertEqual(html.count('linea2-navigation.js'),1)
            self.assertEqual(html.count('linea2-scrolltop.js'),1)
            self.assertIn('linea2-compartir.js?v=uno',html)
            self.assertEqual(deduplicate_shared_runtime_scripts(root),0)

    def test_correo_publico_se_anade_al_pie_solo_una_vez(self):
        from linea2_candidata import add_public_contact_email
        source='<html><body><main>Artículo</main><footer><p>Redes sociales</p></footer></body></html>'
        result=add_public_contact_email(source)
        self.assertIn('href="mailto:contacto@lineadepase.com"',result)
        self.assertIn('Correo de contacto:',result)
        self.assertEqual(result.count('mailto:contacto@lineadepase.com'),1)
        self.assertEqual(add_public_contact_email(result),result)
        self.assertEqual(add_public_contact_email('<main>Fragmento</main>'),'<main>Fragmento</main>')

    def test_copia_recursos_editoriales_no_versionados_a_la_candidata(self):
        from linea2_candidata import copy_supplemental_directories, SUPPLEMENTAL_RELEASE_FILES
        with TemporaryDirectory() as temp:
            root=Path(temp)/'origen';destination=Path(temp)/'candidata'
            source=root/'assets/adaptadas/grafico.webp';source.parent.mkdir(parents=True,exist_ok=True)
            source.write_bytes(b'webp-test')
            destination.mkdir()
            copy_supplemental_directories(root,destination)
            self.assertEqual((destination/'assets/adaptadas/grafico.webp').read_bytes(),b'webp-test')
            self.assertIn('assets/marca/linea-de-pase-simbolo.png',SUPPLEMENTAL_RELEASE_FILES)

    def test_candidata_excluye_proyectos_sin_autorizacion_y_sus_recursos(self):
        import xml.etree.ElementTree as ET
        from linea2_candidata import apply_unlicensed_project_quarantine, UNLICENSED_PROJECT_ROUTES
        namespace='http://www.sitemaps.org/schemas/sitemap/0.9'
        with TemporaryDirectory() as temp:
            root=Path(temp)
            (root/'.linea2-publicada.json').write_text('{"version":2}',encoding='utf-8')
            for route in UNLICENSED_PROJECT_ROUTES:
                project=root/route.strip('/');project.mkdir(parents=True)
                (project/'index.html').write_text('<h1>Contenido de proyecto</h1>',encoding='utf-8')
                (project/'grafico.png').write_bytes(b'recurso privado')
            (root/'index.html').write_text('<main>Inicio</main>',encoding='utf-8')
            urls=''.join(f'<url><loc>https://lineadepase.com{route}</loc></url>' for route in UNLICENSED_PROJECT_ROUTES)
            (root/'sitemap.xml').write_text(
                f'<urlset xmlns="{namespace}">{urls}<url><loc>https://lineadepase.com/</loc></url></urlset>',encoding='utf-8')

            apply_unlicensed_project_quarantine(root)

            for route in UNLICENSED_PROJECT_ROUTES:
                project=root/route.strip('/')
                self.assertEqual([p.name for p in project.iterdir()],['index.html'])
                page=(project/'index.html').read_text(encoding='utf-8')
                self.assertIn('noindex,nofollow',page)
                self.assertIn('Proyecto temporalmente no disponible',page)
                self.assertIn('aria-label="Navegación principal"',page)
                self.assertIn('mailto:contacto@lineadepase.com',page)
            tree=ET.parse(root/'sitemap.xml')
            locations=[node.text for node in tree.getroot().iter('{'+namespace+'}loc')]
            self.assertEqual(locations,['https://lineadepase.com/'])

    def test_candidata_bloquea_enlaces_a_proyectos_sin_autorizacion(self):
        from linea2_candidata import apply_unlicensed_project_quarantine
        with TemporaryDirectory() as temp:
            root=Path(temp)
            (root/'.linea2-publicada.json').write_text('{"version":2}',encoding='utf-8')
            (root/'index.html').write_text('<a href="/proyectos/liga-f-xt/">Proyecto</a>',encoding='utf-8')
            with self.assertRaisesRegex(ValueError,'sin autorización'):
                apply_unlicensed_project_quarantine(root)

    def test_revision_historica_ignora_el_bloque_legal_compartido(self):
        from linea2_candidata import normalize_global_navigation
        original='<footer><a href="privacidad.html">Privacidad del aula</a></footer>'
        prepared=original.replace('</footer>',
            '<div class="cookies-enlaces"><a href="/privacidad/">Privacidad y cookies</a></div></footer>')
        self.assertEqual(normalize_global_navigation(original),normalize_global_navigation(prepared))

    def test_datos_coinciden_con_su_origen_y_los_cortes_se_explican(self):
        import linea2_datos
        report=linea2_datos.audit(module.R)
        self.assertEqual(report['errores'],[])
        self.assertEqual(report['resultados'],15)
        self.assertEqual(report['fichas_completas'],6)
        self.assertEqual(report['fichas_pendientes'],[1,3,9,10,11,12,13,14,15])
        data=json.loads((module.R/'datos/zaragoza.json').read_text(encoding='utf-8'))
        group=json.loads((module.R/'datos/comparador-grupo2.json').read_text(encoding='utf-8'))
        note=linea2_datos.coverage_note(data,group)
        self.assertIn('jornada 14',note)
        self.assertIn('6 fichas',note)

if __name__ == '__main__':
    unittest.main()
