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

    def test_estudio_muestra_plantillas_distintas_y_fuentes_del_horario(self):
        from linea2_actualidad import match_templates
        from linea2_paginas import IMAGE_PREVIEWS
        html=match_templates(module.R)
        self.assertIn('real-zaragoza-burgos-copa-2026-12-03.webp',html)
        self.assertEqual(IMAGE_PREVIEWS['../../proyectos/real-zaragoza/graficos/resultado/real-zaragoza-burgos-copa-2026-12-03.webp'],
                         '../../assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-resultado-card.webp')
        self.assertIn('Marcador final Real Zaragoza 5\u20130 Burgos CF',html)
        self.assertIn('RESULTADO \u00b7 COPA DEL REY \u00b7 5\u20130',html)
        self.assertIn('#archivo-previa',html)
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

        registry=json.loads((module.R/'documentacion/museo-imagenes.json').read_text(encoding='utf-8'))
        self.assertEqual(len(registry['imagenes']),7)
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
        self.assertEqual(report['imagenes'],7)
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
        self.assertIn('class="team-context-freshness freshness-revisar"',html)
        self.assertIn('Último corte: 2026-11-28',html)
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
        self.assertEqual(len(resources),35)
        play=[r for r in resources if 'play' in r['areas']]
        self.assertEqual(len(play),7)
        self.assertEqual(next(r for r in play if r['id']=='balance')['tipo'],'Registro editorial')
        html=catalog.catalogue('media',resources)
        self.assertIn('ldp_origen=media#modelo-xg',html)
        self.assertIn('Contexto y límites',html)
        self.assertIn('liga-f-perfiles',catalog.catalogue('datalab',resources))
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
        self.assertIn('<summary aria-current="page">Recursos</summary>', nav)
        self.assertIn('Método y proyectos de análisis', nav)
        self.assertIn('Crear láminas y publicaciones', nav)
        self.assertIn('Historia y archivo del fútbol', nav)
        self.assertIn('aria-current="page">Pro<span>', nav)
        old = '<main>Texto</main><nav class="nav" aria-label="Principal">Viejo</nav><footer>Pie</footer>'
        new = '<main>Texto</main>' + nav + '<footer>Pie</footer>'
        self.assertEqual(normalize_global_navigation(old), normalize_global_navigation(new))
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

    def test_integracion_analytics_no_duplica_el_pie_de_preferencias(self):
        import google_analytics
        source = '<html><head></head><body><footer><div class="cookies-enlaces"><a href="/privacidad/">Privacidad</a><button data-preferencias-cookies>Preferencias</button></div></footer></body></html>'
        output = google_analytics.incorporar_etiqueta(source)
        self.assertEqual(output.count('class="cookies-enlaces"'), 1)
        self.assertEqual(output.count('data-preferencias-cookies'), 1)
        self.assertIn('href="/condiciones-de-uso/"', output)
        self.assertIn('href="/aviso-legal/"', output)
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

    def test_datos_coinciden_con_su_origen_y_los_cortes_se_explican(self):
        import linea2_datos
        report=linea2_datos.audit(module.R)
        self.assertEqual(report['errores'],[])
        self.assertEqual(report['resultados'],14)
        self.assertEqual(report['fichas_completas'],6)
        self.assertEqual(report['fichas_pendientes'],[1,3,9,10,11,12,13,14])
        data=json.loads((module.R/'datos/zaragoza.json').read_text(encoding='utf-8'))
        group=json.loads((module.R/'datos/comparador-grupo2.json').read_text(encoding='utf-8'))
        note=linea2_datos.coverage_note(data,group)
        self.assertIn('jornada 14',note)
        self.assertIn('6 fichas',note)

if __name__ == '__main__':
    unittest.main()
