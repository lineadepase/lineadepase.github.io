from pathlib import Path
import re
import sys,tempfile,unittest
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from calidad_web import attrs,metadata,imagenes,PAGE_IMAGE_MIN_BYTES,PAGE_IMAGE_SIZES

class CalidadWeb(unittest.TestCase):
    def test_portada_usa_variantes_responsive_para_la_ultima_publicacion(self):
        root=Path(__file__).resolve().parents[2]
        raw=(root/'index.html').read_text(encoding='utf-8')
        tags=[raw[m.start():raw.find('>',m.start())+1] for m in re.finditer(r'<img\b',raw)]
        image=next(attrs(tag) for tag in tags if 'resultado-castilla-zaragoza.webp' in attrs(tag).get('src',''))
        self.assertEqual(image.get('loading'),'eager')
        self.assertEqual(image.get('fetchpriority'),'high')
        self.assertEqual(image.get('width'),'1672')
        candidates=image.get('srcset','').split(',')
        self.assertTrue(any(item.strip().endswith('480w') for item in candidates))
        self.assertTrue(any(item.strip().endswith('800w') for item in candidates))
        for item in candidates:
            path=item.strip().rsplit(' ',1)[0]
            self.assertTrue((root/path).is_file(),path)

    def test_no_registra_recursos_de_proyectos_retirados_por_licencia(self):
        retired=('proyectos/espana-eurocopa-redes','proyectos/liga-f-perfiles','proyectos/liga-f-xt')
        configured=' '.join(PAGE_IMAGE_MIN_BYTES)+ ' ' + ' '.join(PAGE_IMAGE_SIZES)
        for route in retired:
            self.assertNotIn(route,configured)

    def test_conserva_imagen_editorial_y_elimina_tarjetas_contradictorias(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);Image.new('RGB',(1200,675)).save(root/'editorial.webp')
            html='<head><meta property="og:image" content="https://lineadepase.com/editorial.webp"><meta property="og:image" content="https://lineadepase.com/generica.png"><meta property="og:title" content="Artículo"><meta property="og:title" content="Otro"></head><main></main>'
            result=metadata(html,root)
            self.assertEqual(result.count('property="og:image"'),1)
            self.assertEqual(result.count('property="og:title"'),1)
            self.assertIn('name="twitter:image" content="https://lineadepase.com/editorial.webp"',result)
            self.assertNotIn('generica.png',result)
            self.assertEqual(metadata(result,root),result)

    def test_imagen_reserva_espacio_sin_cambiar_el_original(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);source=root/'foto.png';Image.new('RGB',(1600,900)).save(source)
            original=source.read_bytes()
            result=imagenes('<img src="foto.png" alt="Descripción">',root/'index.html',root)
            self.assertIn('width="1600" height="900"',result)
            self.assertEqual(source.read_bytes(),original)
            self.assertEqual(imagenes(result,root/'index.html',root),result)

    def test_srcset_existente_anade_version_grande_optimizada_sin_quitar_original(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);(root/'assets').mkdir();(root/'assets/adaptadas').mkdir()
            source=root/'assets/editorial.png'
            Image.new('RGB',(1672,941),(255,190,20)).save(source,'PNG',compress_level=0)
            raw='<img src="assets/editorial.png" width="1672" height="941" srcset="assets/adaptadas/editorial-480.webp 480w, assets/adaptadas/editorial-800.webp 800w, assets/adaptadas/editorial-1200.webp 1200w, assets/editorial.png 1672w">'
            result=imagenes(raw,root/'page.html',root)
            self.assertIn('1600w',result)
            self.assertIn('src="assets/editorial.png"',result)
            self.assertIn('-1672.webp 1672w',result)
            self.assertTrue(any(p.name.endswith('-1600.webp') for p in (root/'assets/adaptadas').iterdir()))
            self.assertTrue(any(p.name.endswith('-1672.webp') for p in (root/'assets/adaptadas').iterdir()))
            self.assertEqual(imagenes(result,root/'page.html',root),result)

if __name__=='__main__':unittest.main()
