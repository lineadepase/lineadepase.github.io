"""Cuaderno imprimible. Solo herramienta editorial: requiere Python y reportlab.
node herramientas/exportar.js libro.json
python herramientas/cuaderno.py libro.json Footboku-cuaderno.pdf --cantidad 9
La web conserva cero dependencias. Los datos se validan en exportar.js.
"""
import argparse, json
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.shapes import Drawing, Rect, Line, Circle, String

ap=argparse.ArgumentParser();ap.add_argument('datos');ap.add_argument('salida');ap.add_argument('--cantidad',type=int,default=9);args=ap.parse_args()
data=json.loads(Path(args.datos).read_text(encoding='utf-8')); cases=data['casos'][:args.cantidad]
if args.cantidad < 1 or not cases: raise ValueError('El cuaderno necesita al menos un caso.')
for regular,bold in [('C:/Windows/Fonts/arial.ttf','C:/Windows/Fonts/arialbd.ttf'),('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')]:
 if Path(regular).exists():
  pdfmetrics.registerFont(TTFont('Libro',regular));pdfmetrics.registerFont(TTFont('LibroBold',bold));break
else: raise RuntimeError('Instala Arial o DejaVu Sans para conservar tildes y símbolos.')
pdfmetrics.registerFontFamily('Libro',normal='Libro',bold='LibroBold')
styles=getSampleStyleSheet()
for name in styles.byName:styles[name].fontName='Libro'
styles['BodyText'].fontSize=10;styles['BodyText'].leading=14;styles['BodyText'].spaceAfter=7
styles['Title'].fontName='LibroBold';styles['Title'].fontSize=42;styles['Title'].leading=48
styles['Heading1'].fontName='LibroBold';styles['Heading1'].fontSize=22;styles['Heading1'].leading=26
styles['Heading2'].fontName='LibroBold';styles['Heading2'].fontSize=13
styles.add(ParagraphStyle(name='SmallBook',fontName='Libro',fontSize=9,leading=12,spaceAfter=5))
def P(text,style='BodyText'):return Paragraph(escape(str(text)),styles[style])
def pitch(c,sol=None):
 w=246;h=278;size=36;ox=22;oy=22;d=Drawing(w,h)
 d.add(Rect(ox,oy,216,216,fillColor=colors.whitesmoke,strokeColor=colors.black))
 for coord in c['contacto']:
  col=ord(coord[0])-65;row=int(coord[1])-1;d.add(Rect(ox+col*size,oy+(5-row)*size,size,size,fillColor=colors.Color(.85,.85,.85),strokeColor=None))
 for i in range(7):
  d.add(Line(ox+i*size,oy,ox+i*size,oy+216,strokeColor=colors.grey,strokeWidth=.5));d.add(Line(ox,oy+i*size,ox+216,oy+i*size,strokeColor=colors.grey,strokeWidth=.5))
 d.add(Line(ox,oy+108,ox+216,oy+108,strokeWidth=1));d.add(Circle(ox+108,oy+108,29,fillColor=None,strokeColor=colors.grey))
 d.add(Rect(ox+36,oy,144,72,fillColor=None,strokeColor=colors.grey));d.add(Rect(ox+36,oy+144,144,72,fillColor=None,strokeColor=colors.grey))
 for i in range(6):
  d.add(String(ox+i*size+18,oy+224,'ABCDEF'[i],fontName='LibroBold',fontSize=9,textAnchor='middle'))
  d.add(String(ox-10,oy+(5-i)*size+15,str(i+1),fontName='LibroBold',fontSize=9,textAnchor='middle'))
 positions=sol or {str(c['fijo']['id']):c['fijoIdx']}
 for id,idx in positions.items():
  x=ox+(idx%6)*size+18;y=oy+(5-idx//6)*size+18
  d.add(Circle(x,y,12,fillColor=colors.white,strokeColor=colors.black));d.add(String(x,y-4,str(id),fontName='LibroBold',fontSize=11,textAnchor='middle'))
 d.add(String(ox+108,266,'PORTERÍA RIVAL ↑',fontName='Libro',fontSize=9,textAnchor='middle'))
 d.add(String(ox+108,7,'↓ NUESTRA PORTERÍA',fontName='Libro',fontSize=9,textAnchor='middle'))
 return d
story=[Spacer(1,70),P('Footboku','Title'),P('El vestuario tiene un misterio','Heading1'),P(f'{len(cases)} casos de fútbol para resolver con lógica.','Heading2'),Spacer(1,18),P('Reconstruye la jugada. Cruza las declaraciones. Encuentra al responsable.'),Spacer(1,35),pitch(cases[0]['caso']),Spacer(1,20),P('CUADERNO DE MUESTRA · DICIEMBRE 2026','SmallBook'),P('Personajes, equipo y partidos ficticios. Diseño y contenido de Footboku. Edición de prueba; pendiente de evaluación con jugadores.','SmallBook'),PageBreak()]
story += [P('Antes de entrar al campo','Heading1')]
rules=[
 'Sitúa a los seis jugadores. Solo puede haber uno por fila y uno por columna. El círculo que ya aparece en el campo es un dato fijo.',
 'Las columnas van de A a F, de izquierda a derecha. Las filas van de 1 a 6. Por delante significa hacia la portería rival: hacia arriba.',
 'Una fila por delante no obliga a estar en la misma columna. Pegado significa en una casilla contigua, también en diagonal.',
 'Zona sombreada = zona clave. Exactamente uno de los nuestros acaba en ella: es el responsable del gol en contra.',
 'Todas las declaraciones son verdaderas, incluida la del responsable. Excepción: un caso marcado MENTIROSO. Allí solo la declaración del responsable es falsa; si tiene dos afirmaciones, basta con que una sea falsa.',
 'Nuestra área: B5–E6. Área rival: B1–E2. Círculo central: C3–D4. Bandas: A y F. Nuestro campo: filas 4–6. Campo rival: filas 1–3.',
 'Los rivales que mencione el relato no cuentan para filas ni columnas. Usa lápiz y anota descartes. No hacen falta conocimientos de futbolistas reales ni cálculos.',
 'El puesto o el carácter de un jugador no constituyen una pista. Solo cuentan las declaraciones, el dato fijo y la zona clave.'
]
for i,r in enumerate(rules,1):story.append(P(f'{i}. {r}'))
story += [Spacer(1,18),P('Tu reto','Heading2'),P('Completa el campo y escribe el apellido del responsable. Las soluciones están en la segunda parte. Puedes jugar sin cronómetro.'),P('Los casos han pasado controles de solución única y deducción. La dificultad es orientativa; el cuaderno es una muestra editorial, no una edición comercial definitiva.','SmallBook'),PageBreak()]
for item in cases:
 c=item['caso'];q=item['calidad']
 story.extend([P(f'CASO {c["numero"]} · {q["dificultad"]}'+(' · MENTIROSO' if c.get('mentiroso') else ''),'SmallBook'),P(c['titulo'],'Heading1'),P(c['entradilla']),P('Zona clave: '+', '.join(c['contacto'])+'. Un único jugador nuestro estaba allí.','SmallBook')])
 if c.get('mentiroso'):story.append(P('ATENCIÓN: el responsable miente; los demás dicen la verdad.','Heading2'))
 story.append(pitch(c))
 for p in c['jugadores']:story.append(Paragraph(f'<b>{p["id"]} · {escape(p["nombre"])}</b>: «{escape(p["texto"])}»',styles['BodyText']))
 story.extend([Spacer(1,10),P('El responsable es: __________________________________'),P('Mis descartes: ______________________________________','SmallBook'),PageBreak()])
story.extend([P('Soluciones','Heading1'),P('A partir de aquí aparecen las posiciones y los responsables. Vuelve al campo si todavía quieres intentarlo.'),PageBreak()])
for item in cases:
 c=item['caso'];q=item['calidad'];sol=q['solucion'];culprit=next(p for p in c['jugadores'] if p['id']==q['culpable'])
 story.extend([P(f'SOLUCIÓN · CASO {c["numero"]}','SmallBook'),P(c['titulo'],'Heading1'),P(f'Fue {culprit["nombre"]}, dorsal {culprit["id"]}. Estaba en '+ 'ABCDEF'[sol[str(culprit['id'])]%6]+str(sol[str(culprit['id'])]//6+1)+': '+c['zona']['accion']+'.'),pitch(c,sol)])
 reasoning=c.get('razonamiento') or []
 if c.get('generacion'):
  reasoning=['La propagación cruza cada declaración con filas, columnas y zona clave. El informe JSON conserva cada eliminación de candidatos.',f'La solución exige {q["declaracionesParaCulpable"]} de {q["totalDeclaraciones"]} declaraciones para identificar al responsable.']
 for i,r in enumerate(reasoning,1):story.append(P(f'{i}. {r}','SmallBook'))
 if c.get('mentiroso'):
  story.append(P('Comprobación de las hipótesis','Heading2'))
  for h in item['deduccion'].get('hipotesis',[]):
   name=next(p['nombre'] for p in c['jugadores'] if p['id']==h['id'])
   story.append(P(name+': '+('descartado; '+h['motivo'] if h['descartada'] else 'única hipótesis compatible y resuelta')+'.','SmallBook'))
 story.extend([P(f'Control: solución única; {q["declaracionesParaCulpable"]}/{q["totalDeclaraciones"]} declaraciones necesarias para identificar al responsable.','SmallBook'),PageBreak()])
def footer(can,doc):
 can.saveState();can.setFont('Libro',8);can.setFillColor(colors.grey);can.drawString(42,25,'FOOTBOKU · CUADERNO DE MUESTRA');can.drawRightString(A4[0]-42,25,str(doc.page));can.restoreState()
SimpleDocTemplate(args.salida,pagesize=A4,rightMargin=44,leftMargin=44,topMargin=40,bottomMargin=42,title='Footboku · El vestuario tiene un misterio',author='Línea de Pase').build(story,onFirstPage=footer,onLaterPages=footer)
print(args.salida)
