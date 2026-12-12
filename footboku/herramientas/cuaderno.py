"""Cuaderno Footboku con campo vectorial y relatos de vestuario.
node herramientas/exportar.js libro.json
python herramientas/cuaderno.py libro.json cuaderno-color.pdf --cantidad 9
python herramientas/cuaderno.py libro.json cuaderno-imprimir.pdf --cantidad 9 --tinta-reducida
ReportLab solo se usa como herramienta editorial; la web no añade dependencias.
"""
import argparse,json,math
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,Table,TableStyle,KeepTogether
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.shapes import Drawing,Rect,Line,Circle,String,Path as VectorPath

ap=argparse.ArgumentParser();ap.add_argument('datos');ap.add_argument('salida');ap.add_argument('--cantidad',type=int,default=9);ap.add_argument('--tinta-reducida',action='store_true');args=ap.parse_args()
data=json.loads(Path(args.datos).read_text(encoding='utf-8'));cases=data['casos'][:args.cantidad]
if args.cantidad<1 or not cases:raise ValueError('Hace falta al menos un caso')
relatos=json.loads(Path(__file__).with_name('relatos-cuaderno.json').read_text(encoding='utf-8'))
for regular,bold in [('C:/Windows/Fonts/arial.ttf','C:/Windows/Fonts/arialbd.ttf'),('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')]:
 if Path(regular).exists():
  pdfmetrics.registerFont(TTFont('Libro',regular));pdfmetrics.registerFont(TTFont('LibroBold',bold));break
else:raise RuntimeError('Instala Arial o DejaVu Sans para conservar tildes y símbolos')
pdfmetrics.registerFontFamily('Libro',normal='Libro',bold='LibroBold')
INK=colors.HexColor('#163e30') if not args.tinta_reducida else colors.black
GOLD=colors.HexColor('#d2a137') if not args.tinta_reducida else colors.HexColor('#555555')
PALE=colors.HexColor('#f6f1e6') if not args.tinta_reducida else colors.white
styles=getSampleStyleSheet()
for style in styles.byName.values():style.fontName='Libro';style.textColor=INK
styles['BodyText'].fontSize=10.4;styles['BodyText'].leading=14;styles['BodyText'].spaceAfter=7
styles['Title'].fontName='LibroBold';styles['Title'].fontSize=46;styles['Title'].leading=50
styles['Heading1'].fontName='LibroBold';styles['Heading1'].fontSize=25;styles['Heading1'].leading=28
styles['Heading2'].fontName='LibroBold';styles['Heading2'].fontSize=14;styles['Heading2'].leading=18
styles.add(ParagraphStyle(name='SmallBook',fontName='Libro',fontSize=9,leading=12,spaceAfter=5,textColor=INK))
styles.add(ParagraphStyle(name='Witness',fontName='Libro',fontSize=10,leading=13,spaceAfter=9,textColor=INK))
styles.add(ParagraphStyle(name='Tag',fontName='LibroBold',fontSize=9,leading=13,spaceAfter=9,textColor=GOLD))
def P(text,style='BodyText'):return Paragraph(escape(str(text)),styles[style])
def story_for(c):
 if str(c['numero']) in relatos['porCaso']:return relatos['porCaso'][str(c['numero'])]
 pool=relatos['porTipo'][c['tipo']];return pool[(c['numero']//6)%len(pool)]

def pitch(c,sol=None,scale=1):
 # Las áreas mantienen B5–E6 y B1–E2 para respetar la lógica del tablero.
 # Son una adaptación del dibujo futbolístico, no un plano reglamentario.
 w,h=204,312;ox,oy=22,35;cw,ch=w/6,h/6;d=Drawing(250,401)
 turf=colors.white if args.tinta_reducida else colors.HexColor('#1e6749')
 marks=colors.HexColor('#424242') if args.tinta_reducida else colors.HexColor('#f2f5df')
 grid=colors.HexColor('#a1a1a1') if args.tinta_reducida else colors.HexColor('#7eae91')
 d.add(Rect(ox,oy,w,h,fillColor=turf,strokeColor=None))
 if not args.tinta_reducida:
  for row in [1,3,5]:d.add(Rect(ox,oy+row*ch,w,ch,fillColor=colors.HexColor('#185b40'),strokeColor=None))
 for coord in c['contacto']:
  col=ord(coord[0])-65;row=int(coord[1])-1;x=ox+col*cw;y=oy+(5-row)*ch
  d.add(Rect(x+1,y+1,cw-2,ch-2,fillColor=colors.Color(.91,.91,.91) if args.tinta_reducida else colors.HexColor('#c7b65a'),strokeColor=None))
  if args.tinta_reducida:
   for q in range(0,int(ch),8):d.add(Line(x+3,y+q+2,x+cw-3,y+q+2,strokeColor=colors.HexColor('#b2b2b2'),strokeWidth=.3))
 for i in range(1,6):
  d.add(Line(ox+i*cw,oy,ox+i*cw,oy+h,strokeColor=grid,strokeWidth=.45));d.add(Line(ox,oy+i*ch,ox+w,oy+i*ch,strokeColor=grid,strokeWidth=.45))
 d.add(Rect(ox,oy,w,h,fillColor=None,strokeColor=marks,strokeWidth=1.5))
 d.add(Line(ox,oy+h/2,ox+w,oy+h/2,strokeColor=marks,strokeWidth=1.1));d.add(Circle(ox+w/2,oy+h/2,32,fillColor=None,strokeColor=marks,strokeWidth=1.1));d.add(Circle(ox+w/2,oy+h/2,1.8,fillColor=marks,strokeColor=None))
 for top in [False,True]:
  y=oy+h-2*ch if top else oy;d.add(Rect(ox+cw,y,4*cw,2*ch,fillColor=None,strokeColor=marks,strokeWidth=1.1))
  y=oy+h-33 if top else oy;d.add(Rect(ox+2*cw,y,2*cw,33,fillColor=None,strokeColor=marks,strokeWidth=1.1))
  spot=oy+h-78 if top else oy+78;d.add(Circle(ox+w/2,spot,1.8,fillColor=marks,strokeColor=None))
  # Arcos de penalti, solo la parte situada fuera del área.
  arc=VectorPath(strokeColor=marks,strokeWidth=1,fillColor=None)
  points=[]
  for k in range(41):
   angle=(math.radians(46)+math.radians(88)*k/40)*(1 if not top else -1)
   points.append((ox+w/2+36*math.cos(angle),spot+36*math.sin(angle)))
  arc.moveTo(*points[0]);[arc.lineTo(*p) for p in points[1:]];d.add(arc)
  # Portería y red fuera del terreno.
  gy=oy+h if top else oy-10;d.add(Rect(ox+w/2-23,gy,46,10,fillColor=None,strokeColor=INK,strokeWidth=.8))
  for n in range(1,6):d.add(Line(ox+w/2-23+n*46/6,gy,ox+w/2-23+n*46/6,gy+10,strokeColor=INK,strokeWidth=.25))
  d.add(Line(ox+w/2-23,gy+5,ox+w/2+23,gy+5,strokeColor=INK,strokeWidth=.25))
 # Cuartos de círculo en las esquinas.
 for x,y,a in [(ox,oy,0),(ox+w,oy,90),(ox+w,oy+h,180),(ox,oy+h,270)]:
  arc=VectorPath(strokeColor=marks,strokeWidth=.7,fillColor=None)
  for k in range(11):
   theta=math.radians(a+k*9);px=x+7*math.cos(theta);py=y+7*math.sin(theta)
   if k==0:arc.moveTo(px,py)
   else:arc.lineTo(px,py)
  d.add(arc)
 for i in range(6):
  d.add(String(ox+(i+.5)*cw,oy+h+17,'ABCDEF'[i],fontName='LibroBold',fontSize=9,textAnchor='middle',fillColor=INK))
  d.add(String(ox-10,oy+(5-i+.5)*ch-3,str(i+1),fontName='LibroBold',fontSize=9,textAnchor='middle',fillColor=INK))
 for rival in c.get('rivales',[]):
  idx=rival['idx'];x=ox+(idx%6+1)*cw-8;y=oy+(5-idx//6+1)*ch-9
  d.add(Circle(x,y,6,fillColor=colors.white,strokeColor=INK));d.add(String(x,y-2,'R',fontName='LibroBold',fontSize=7,textAnchor='middle',fillColor=INK))
 positions=sol or {str(c['fijo']['id']):c['fijoIdx']}
 for id,idx in positions.items():
  x=ox+(idx%6+.5)*cw;y=oy+(5-idx//6+.5)*ch
  # Camiseta vectorial: hombros, mangas, cuerpo y cuello.
  shirt=VectorPath(fillColor=colors.white,strokeColor=INK,strokeWidth=.8)
  points=[(-7,12),(-15,6),(-11,-1),(-7,2),(-7,-12),(7,-12),(7,2),(11,-1),(15,6),(7,12),(3,12),(0,9),(-3,12)]
  shirt.moveTo(x+points[0][0],y+points[0][1]);[shirt.lineTo(x+a,y+b) for a,b in points[1:]];shirt.closePath();d.add(shirt)
  d.add(String(x,y-4,str(id),fontName='LibroBold',fontSize=11,textAnchor='middle',fillColor=INK))
 d.add(String(ox+w/2,386,'PORTERÍA RIVAL ↑',fontName='LibroBold',fontSize=8.5,textAnchor='middle',fillColor=INK))
 d.add(String(ox+w/2,7,'↓ NUESTRA PORTERÍA',fontName='LibroBold',fontSize=8.5,textAnchor='middle',fillColor=INK))
 d.scale(scale,scale);d.width*=scale;d.height*=scale;return d

story=[Spacer(1,26),P('FOOTBOKU','Tag'),P('El vestuario tiene un misterio','Title'),Spacer(1,8),P('Seis declaraciones. Un gol absurdo. Cero voluntarios.','Heading2'),P(f'{len(cases)} casos de fútbol para resolver con lógica.'),Spacer(1,14),pitch(cases[0]['caso'],scale=.78),Spacer(1,12),P('EDICIÓN EN TINTA REDUCIDA' if args.tinta_reducida else 'EDICIÓN A COLOR','Tag'),P('Línea de Pase · Cuaderno de muestra','SmallBook'),P('Equipo, jugadores y partidos ficticios. Pendiente de prueba con jugadores.','SmallBook'),PageBreak()]
story += [P('Antes de entrar al campo','Heading1'),P('El Atlético Ribera acaba de encajar un gol y nadie quiere hacerse cargo. Tú tienes la pizarra. Ellos tienen explicaciones. Solo una de esas dos cosas va a poner orden.')]
rules=[
 'Coloca las seis camisetas: una por fila y una por columna. La camiseta ya dibujada es un dato fijo y no se mueve.',
 'Columnas A–F y filas 1–6. Por delante es hacia arriba, hacia la portería rival. Una fila por delante no significa la misma columna.',
 'Zona clave: las casillas ámbar; en tinta reducida, las casillas sombreadas con rayas. Exactamente uno de los nuestros acaba allí: el responsable.',
 'Todas las declaraciones son verdaderas, también la del responsable. Solo cambia en los casos marcados MENTIROSO: allí miente el responsable y los demás dicen la verdad. Si una declaración tiene varias afirmaciones, basta con que una sea falsa.',
 'Pegado significa en una casilla contigua, también en diagonal. Las R son rivales de referencia: no consumen fila ni columna.',
 'Nuestra área: B5–E6. Área rival: B1–E2. Círculo central: C3–D4. Bandas: A y F. Nuestro campo: filas 4–6. Campo rival: filas 1–3.',
 'Las líneas del campo se adaptan al tablero. El puesto y el carácter no son pistas. Solo cuentan las declaraciones, el dato fijo y la zona clave.',
 'La introducción de vestuario aporta humor. Los hechos de la jugada y las declaraciones contienen las pistas. No hacen falta cálculos ni conocer futbolistas reales.'
]
for i,r in enumerate(rules,1):story.append(P(f'{i}. {r}'))
story.extend([P('Tu misión','Heading2'),P('Completa el campo y escribe el apellido del responsable. Marca descartes con lápiz. Las soluciones están separadas al final; el entrenador promete no mirar por encima de tu hombro.'),P('La dificultad es orientativa. Los casos tienen solución única verificada, pero la duración y la diversión todavía no se han medido con personas.','SmallBook'),PageBreak()])
for item in cases:
 c=item['caso'];q=item['calidad']
 story.extend([P(f'CASO {c["numero"]:02} · {q["dificultad"].upper()}'+(' · MENTIROSO' if c.get('mentiroso') else ''),'Tag'),P(c['titulo'].rstrip('.'),'Heading1'),P(story_for(c)),P('La jugada: '+c['entradilla'],'SmallBook')])
 if c.get('mentiroso'):story.append(P('AVISO DEL MÍSTER: hoy solo miente el responsable.','Tag'))
 statements=[P('LAS DECLARACIONES','Tag')]
 for p in c['jugadores']:
  name=f'{p["id"]} · {p["nombre"]}';statements.append(Paragraph(f'<b>{escape(name)}</b><br/>«{escape(p["texto"])}»',styles['Witness']))
 statements.append(P('Zona clave: '+', '.join(c['contacto'])+'. Solo uno de los nuestros estaba allí.','SmallBook'))
 if c.get('rivales'):statements.append(P('Rivales: '+' · '.join(r['nombre']+' en '+r['casilla'] for r in c['rivales'])+'.','SmallBook'))
 field=[pitch(c,scale=.88)]
 table=Table([[field,statements]],colWidths=[232,275]);table.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(0,0),12),('BACKGROUND',(1,0),(1,0),PALE),('LEFTPADDING',(1,0),(1,0),12),('RIGHTPADDING',(1,0),(1,0),10),('TOPPADDING',(1,0),(1,0),10),('BOTTOMPADDING',(1,0),(1,0),5)]))
 story.extend([table,Spacer(1,12),P('Mi pizarra','Heading2'),P('El responsable es: __________________________________________','BodyText'),P('Lo sé porque: ______________________________________________','SmallBook'),P('Mis descartes: _____________________________________________','SmallBook'),P('_________________________________________________________','SmallBook'),PageBreak()])
story.extend([Spacer(1,80),P('El míster abre la pizarra','Heading1'),P('Soluciones y deducciones','Heading2'),P('A partir de aquí aparecen todas las posiciones y los responsables. Si te falta una camiseta, todavía estás a tiempo de volver al campo.'),PageBreak()])
for item in cases:
 c=item['caso'];q=item['calidad'];sol=q['solucion'];culprit=next(p for p in c['jugadores'] if p['id']==q['culpable']);idx=sol[str(culprit['id'])];where='ABCDEF'[idx%6]+str(idx//6+1)
 story.extend([P(f'SOLUCIÓN · CASO {c["numero"]:02}','Tag'),P(c['titulo'].rstrip('.'),'Heading1'),P(f'Fue {culprit["nombre"]}, el {culprit["id"]}. Estaba en {where}: {c["zona"]["accion"]}.')])
 reasoning=c.get('razonamiento') or []
 if c.get('generacion'):reasoning=['La propagación cruza cada declaración con filas, columnas y zona clave. El informe exportado conserva las eliminaciones de candidatos.',f'Para identificar al responsable hacen falta {q["declaracionesParaCulpable"]} de {q["totalDeclaraciones"]} declaraciones.']
 steps=[P('CÓMO ENCAJA','Tag')]+[P(f'{i}. {r}','SmallBook') for i,r in enumerate(reasoning,1)]
 if c.get('mentiroso'):
  steps.append(P('Hipótesis del mentiroso','Heading2'))
  for h in item['deduccion'].get('hipotesis',[]):
   name=next(p['nombre'] for p in c['jugadores'] if p['id']==h['id']);steps.append(P(name+': '+('descartado; '+h['motivo'] if h['descartada'] else 'única hipótesis compatible y resuelta')+'.','SmallBook'))
 table=Table([[[pitch(c,sol,scale=.79)],steps]],colWidths=[214,293]);table.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),10)]));story.append(table)
 if c.get('cierre'):story.append(P(c['cierre']))
 excuses=culprit.get('excusas') or [];excuse=c.get('excusa') or (excuses[c['numero']%len(excuses)] if excuses else '')
 if excuse:story.append(P(culprit['nombre']+', tras el partido: «'+excuse+'»','SmallBook'))
 story.extend([P(f'Control lógico: solución única; {q["declaracionesParaCulpable"]}/{q["totalDeclaraciones"]} declaraciones necesarias para identificar al responsable.','SmallBook'),PageBreak()])
def footer(can,doc):
 can.saveState();can.setStrokeColor(GOLD);can.setLineWidth(.6);can.line(42,34,A4[0]-42,34);can.setFont('Libro',8);can.setFillColor(INK);can.drawString(42,21,'FOOTBOKU · LÍNEA DE PASE');can.drawRightString(A4[0]-42,21,str(doc.page));can.restoreState()
SimpleDocTemplate(args.salida,pagesize=A4,rightMargin=44,leftMargin=44,topMargin=36,bottomMargin=45,title='Footboku · El vestuario tiene un misterio',author='Línea de Pase').build(story,onFirstPage=footer,onLaterPages=footer)
print(args.salida)
