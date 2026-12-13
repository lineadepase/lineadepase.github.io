"""Muestra editorial. ReportLab solo se usa fuera de la web.
node herramientas/exportar-libro.js libro.json
python herramientas/cuaderno-ribera.py libro.json cuaderno.pdf --tinta-reducida
"""
import argparse,json,math
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,Table,TableStyle,Flowable
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
ap=argparse.ArgumentParser();ap.add_argument('datos');ap.add_argument('salida');ap.add_argument('--cantidad',type=int,default=4);ap.add_argument('--tinta-reducida',action='store_true');args=ap.parse_args()
data=json.loads(Path(args.datos).read_text(encoding='utf-8-sig'));cases=data['casos'][:args.cantidad]
if not cases or args.cantidad<1:raise ValueError('Hace falta al menos un caso')
for regular,bold in [('C:/Windows/Fonts/arial.ttf','C:/Windows/Fonts/arialbd.ttf'),('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')]:
 if Path(regular).exists():
  pdfmetrics.registerFont(TTFont('Libro',regular));pdfmetrics.registerFont(TTFont('LibroBold',bold));break
else:raise RuntimeError('Hace falta Arial o DejaVu Sans')
pdfmetrics.registerFontFamily('Libro',normal='Libro',bold='LibroBold')
INK=colors.black if args.tinta_reducida else colors.HexColor('#153f30');GOLD=colors.HexColor('#555555') if args.tinta_reducida else colors.HexColor('#8b6718')
styles=getSampleStyleSheet()
for s in styles.byName.values():s.fontName='Libro';s.textColor=INK
styles['BodyText'].fontSize=10;styles['BodyText'].leading=14;styles['BodyText'].spaceAfter=7
styles['Title'].fontName='LibroBold';styles['Title'].fontSize=37;styles['Title'].leading=42
styles['Heading1'].fontName='LibroBold';styles['Heading1'].fontSize=25;styles['Heading1'].leading=29
styles['Heading2'].fontName='LibroBold';styles['Heading2'].fontSize=14;styles['Heading2'].leading=18
styles.add(ParagraphStyle(name='SmallBook',fontName='Libro',fontSize=9,leading=12,spaceAfter=6))
styles.add(ParagraphStyle(name='Tag',fontName='LibroBold',fontSize=9,leading=13,textColor=GOLD,spaceAfter=8))
def P(s,style='BodyText'):return Paragraph(escape(str(s)),styles[style])
def coord(i,N):return 'ABCDEFGH'[i%N]+str(i//N+1)
class Campo(Flowable):
 def __init__(self,c,sol=None,width=235):
  Flowable.__init__(self);self.c=c;self.sol=sol;self.width=width;self.height=width*1.52
 def draw(self):
  cv=self.canv;c=self.c;N=c.get('tamano',6);x0,y0=20,23;w=self.width-30;h=self.height-48;cw,ch=w/N,h/N
  cv.setFillColor(colors.white if args.tinta_reducida else colors.HexColor('#206b4b'));cv.rect(x0,y0,w,h,stroke=0,fill=1)
  if not args.tinta_reducida:
   cv.setFillColor(colors.HexColor('#185b40'))
   for r in range(0,N,2):cv.rect(x0,y0+r*ch,w,ch,stroke=0,fill=1)
  for s in c['contacto']:
   x=x0+'ABCDEFGH'.index(s[0])*cw;y=y0+(N-int(s[1:]))*ch
   cv.setFillColor(colors.HexColor('#dddddd') if args.tinta_reducida else colors.HexColor('#c6ac50'));cv.rect(x+1,y+1,cw-2,ch-2,stroke=0,fill=1)
   if args.tinta_reducida:
    cv.setStrokeColor(colors.HexColor('#999999'));cv.setLineWidth(.3)
    for k in range(3,int(ch)-2,7):cv.line(x+3,y+k,x+cw-3,y+k)
  marks=colors.HexColor('#666666') if args.tinta_reducida else colors.HexColor('#e5efd4')
  cv.setStrokeColor(marks);cv.setLineWidth(1.2);cv.rect(x0+2,y0+2,w-4,h-4,fill=0);cv.line(x0,y0+h/2,x0+w,y0+h/2);cv.circle(x0+w/2,y0+h/2,w*.16,fill=0)
  for arriba in [False,True]:
   y=y0+h-2*ch if arriba else y0;cv.rect(x0+cw,y,w-2*cw,2*ch,fill=0)
   y=y0+h-h*.075 if arriba else y0;cv.rect(x0+w*.34,y,w*.32,h*.075,fill=0)
   spot=y0+h-1.5*ch if arriba else y0+1.5*ch;cv.circle(x0+w/2,spot,1.3,stroke=1,fill=0)
   cv.saveState();clip=cv.beginPath();clip.rect(x0,y0 if arriba else y0+2*ch,w,h-2*ch);cv.clipPath(clip,stroke=0,fill=0);cv.circle(x0+w/2,spot,cw*.95,stroke=1,fill=0);cv.restoreState()
   gy=y0+h if arriba else y0-9;cv.setStrokeColor(INK);cv.setLineWidth(.7);cv.rect(x0+w*.4,gy,w*.2,9,fill=0)
   for k in range(1,5):cv.line(x0+w*.4+w*.04*k,gy,x0+w*.4+w*.04*k,gy+9)
   cv.line(x0+w*.4,gy+4.5,x0+w*.6,gy+4.5);cv.setStrokeColor(marks)
  cv.setLineWidth(.35);cv.setStrokeColor(colors.HexColor('#999999') if args.tinta_reducida else colors.HexColor('#83af96'))
  for k in range(1,N):cv.line(x0+k*cw,y0,x0+k*cw,y0+h);cv.line(x0,y0+k*ch,x0+w,y0+k*ch)
  cv.setFillColor(INK);cv.setFont('LibroBold',8)
  for k in range(N):cv.drawCentredString(x0+(k+.5)*cw,y0+h+12,'ABCDEFGH'[k]);cv.drawCentredString(x0-9,y0+(N-k-.5)*ch-3,str(k+1))
  pos=self.sol if self.sol is not None else c.get('posicionesFijas',{str(c['fijo']['id']):c['fijoIdx']});rivales={r['id']:r for r in c.get('rivales',[])} if c.get('reglasVersion')==2 else {}
  for id,idx in pos.items():
   x=x0+(idx%N+.5)*cw;y=y0+(N-idx//N-.5)*ch;red=id in rivales
   cv.setFillColor(colors.HexColor('#a42f39') if red and not args.tinta_reducida else colors.white);cv.setStrokeColor(INK);cv.setLineWidth(.6)
   u=min(cw*.36,12);v=min(ch*.32,15);p=cv.beginPath();points=[(-u*.5,v),(-u,v*.5),(-u*.7,0),(-u*.5,v*.2),(-u*.5,-v*.8),(u*.5,-v*.8),(u*.5,v*.2),(u*.7,0),(u,v*.5),(u*.5,v)]
   p.moveTo(x+points[0][0],y+points[0][1]);[p.lineTo(x+a,y+b) for a,b in points[1:]];p.close();cv.drawPath(p,stroke=1,fill=1)
   cv.setFillColor(colors.white if red and not args.tinta_reducida else INK);cv.setFont('LibroBold',min(10,cw*.30));cv.drawCentredString(x,y-3,str(id))
  cv.setFillColor(INK);cv.setFont('LibroBold',7);cv.drawCentredString(x0+w/2,self.height-3,'PORTERÍA RIVAL · POR DELANTE');cv.drawCentredString(x0+w/2,3,'NUESTRA PORTERÍA · POR DETRÁS')
def pagina(cv,doc):
 cv.setFillColor(INK);cv.setFont('Libro',8);cv.drawString(43,25,'FOOTBOKU · El archivo del Ribera · Prueba privada');cv.drawRightString(A4[0]-43,25,str(doc.page))
story=[P('FOOTBOKU','Tag'),P('El archivo del Ribera','Title'),P(f'{len(cases)} investigaciones exclusivas para papel.','Heading2'),Spacer(1,15)]
vacio={'contacto':['C5','D5'],'fijo':{'id':0},'fijoIdx':0,'posicionesFijas':{},'rivales':[]}
story.extend([Table([[Campo(vacio,{},270)]],colWidths=[507],style=TableStyle([('ALIGN',(0,0),(-1,-1),'CENTER')])),Spacer(1,10),P('EDICIÓN PARA IMPRIMIR' if args.tinta_reducida else 'EDICIÓN A COLOR','Tag'),P('Todo es ficticio, salvo las ganas del míster de encontrar una explicación.','SmallBook'),PageBreak(),P('¿Cómo hemos acabado aquí?','Heading1')])
story.extend([P('El Atlético Ribera tiene una vitrina vacía, doce sillas distintas en el vestuario y una cámara que graba con la fecha equivocada. El presidente ha pedido un informe. El míster ha entregado una servilleta con flechas. Nadie sabe si representa la defensa o un pedido de croquetas. Por eso estás aquí: tú analizas las jugadas; ellos explican por qué la culpa es de otro.'),P('Son partidos de once contra once. Solo reconstruyes el fragmento de campo y los protagonistas necesarios para entender el error.'),P('Cómo investigar','Heading2')])
for texto in ['Los nuestros ocupan filas y columnas diferentes. Las camisetas confirmadas no se mueven.','Los rivales solo bloquean su casilla. Pueden compartir fila y columna con cualquiera.','Por delante significa hacia arriba. Pegado incluye las diagonales. Puesto, apodo y bromas no añaden condiciones.','Solo uno de los nuestros estaba en la zona ámbar: cometió el error. Todas las declaraciones son ciertas salvo aviso de mentiroso.','Acusa y demuestra: escribe un apellido y su casilla. Puedes cerrar sin completar el resto si tu reconstrucción es coherente. Si dudas, usa una pista; el tiempo es opcional.']:story.append(P('• '+texto))
story.extend([P('Entrenamiento','Heading2'),P('En un tablero 3×3, el 1 está en A3. El 2 dice: «Una fila por delante del 3». El 3 dice: «A la izquierda del 2». Hay uno por fila y columna. ¿Dónde van el 2 y el 3?'),P('Después de pensarlo: al 2 solo le encaja C1 y al 3, B2. El 2 debe ir arriba del 3 y a su derecha; A3 reserva la fila 3 y la columna A.','SmallBook'),P('Guarda el apellido demostrado en los tres primeros casos: lo usarás para recuperar tres notas y resolver el misterio de las cajas.'),PageBreak()])
for it in cases:
 c=it['caso'];N=c.get('tamano',6)
 story.extend([P(f'EXPEDIENTE {c["numero"]:02} · {N}×{N} · {it["calidad"]["dificultad"]}','Tag'),P(c['titulo'],'Heading1'),P(c.get('relato') or c['entradilla']),P('Prueba del vídeo: '+c['entradilla'],'SmallBook')])
 declara=[P('DECLARACIONES Y FOTOS','Tag')]
 for p in c['jugadores']:declara.append(Paragraph(f'<b>{p["id"]} · {escape(p["nombre"])}</b><br/>{escape(p["texto"])}',styles['SmallBook']))
 for r in c.get('rivales',[]):declara.append(P(r.get('id','R')+' · '+r['nombre']+': '+(r.get('casilla') or ' / '.join(r['posibles']))+'.','SmallBook'))
 t=Table([[Campo(c,width=232),declara]],colWidths=[244,263]);t.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),10)]));story.append(t)
 story.extend([P('Zona clave: '+', '.join(c['contacto'])+'. Un único jugador nuestro estaba allí.','SmallBook'),P('Acuso a _____________________ en _______. Lo demuestro porque:','SmallBook'),P('________________________________________________________________','SmallBook'),P('Pistas usadas: _____  · Tiempo, si quieres: _______','SmallBook'),PageBreak()])
meta=data.get('meta')
if meta and len(cases)>=3:
 codes=dict(zip(['termo','cámara','acta','pizarra'],'ABCD'))
 story.extend([P('EL EXPEDIENTE FINAL','Tag'),P('Las cuatro cajas del delegado','Heading1'),P('El delegado ha guardado un termo, una cámara, un acta y una pizarra en cajas del 1 al 4, una cosa por caja.'),P(' · '.join(k+' = '+x for x,k in codes.items()),'SmallBook'),P('En cada caso, busca el apellido que demostraste. Recupera sus tres notas. «A antes de B» significa que A tiene un número de caja menor que B, sin exigir que sean consecutivos.')])
 filas=[['Caso','Apellido demostrado','Nota recuperada']]
 for k,it in enumerate(cases[:3]):
  real=it['calidad']['culpable'];r=meta['pistas'][k];rel={'antes':'antes de','junto':'junto a','separado':'no junto a','distancia2':'a dos cajas de'};neg={'antes':'después de','junto':'no junto a','separado':'junto a','distancia2':'no a dos cajas de'};verdad=codes[r['a']]+' '+rel[r.get('t','antes')]+' '+codes[r['b']];falsa=codes[r['a']]+' '+neg[r.get('t','antes')]+' '+codes[r['b']]
  for p in it['caso']['jugadores']:filas.append([str(k+1),p['nombre'],verdad if p['id']==real else falsa])
 t=Table(filas,colWidths=[55,200,252]);t.setStyle(TableStyle([('FONTNAME',(0,0),(-1,0),'LibroBold'),('FONTNAME',(0,1),(-1,-1),'Libro'),('FONTSIZE',(0,0),(-1,-1),9),('GRID',(0,0),(-1,-1),.3,GOLD),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4)]));story.append(t)
 story.extend([P('Orden: 1 ______  2 ______  3 ______  4 ______'),P('¿En qué caja está '+meta.get('preguntaConArticulo',meta['pregunta'])+'? _______'),PageBreak()])
story.extend([P('Si el segundo entrenador ayuda','Heading1'),P('Lee solo las pistas del caso que estás investigando.','SmallBook')])
for it in cases:
 story.append(P('Caso '+str(it['caso']['numero']),'Heading2'))
 for k,p in enumerate(it.get('pistas',[])):story.append(P(str(k+1)+'. '+p))
story.extend([PageBreak(),P('SOLUCIONES · AQUÍ HAY RESPUESTAS','Tag'),P('El míster abre la carpeta','Heading1'),P('Antes de pasar de página, comprueba si todavía quieres seguir investigando.'),PageBreak()])
for it in cases:
 c=it['caso'];q=it['calidad'];sol=q['solucion'];N=c.get('tamano',6);nom=lambda id:next(p['nombre'] for p in c.get('entidades',c['jugadores']) if p['id']==id)
 story.extend([P(f'SOLUCIÓN {c["numero"]:02}','Tag'),P(c['titulo'],'Heading1'),P('Fue '+nom(q['culpable'])+' en '+coord(sol[str(q['culpable'])],N)+'.','Heading2'),Campo(c,sol,width=235),P('La deducción','Heading2')])
 d=it['deduccion']
 for k,id in enumerate(d['orden']):story.append(P(('Dato confirmado' if d['rondas'][k]==0 else 'Deducción, ronda '+str(d['rondas'][k]))+': '+nom(id)+' en '+coord(sol[str(id)],N)+'.','SmallBook'))
 story.extend([P(f'Requiere {q["declaracionesParaCulpable"]} de las {q["totalDeclaraciones"]} declaraciones para identificar al responsable. Solución única verificada.','SmallBook'),PageBreak()])
if meta and len(cases)>=3:story.extend([P('SOLUCIÓN DEL EXPEDIENTE FINAL','Tag'),P('Todo en su caja','Heading1'),P('Las notas: '+'; '.join(r['texto'] for r in meta['pistas'])),P('; '.join('Caja '+str(k+1)+': '+x for k,x in enumerate(meta['orden']))+'.'),P('Por tanto, '+meta['pregunta']+' está en la caja '+str(meta['respuesta'])+'. El delegado firma el inventario y pregunta dónde habéis dejado el bolígrafo.'),PageBreak()])
story.extend([P('Tu prueba con el juego','Heading1'),P('¿Qué pista te ha hecho decir «ahora lo veo»? ¿En qué momento te has atascado? ¿Jugarías otro mañana?'),P('Caso favorito: __________________________'),P('Lo que cambiaría: _______________________'),P('La lógica se ha verificado. La diversión todavía necesita pruebas con jugadores.','SmallBook'),PageBreak()])
class Recortables(Flowable):
 def __init__(self):Flowable.__init__(self);self.width=507;self.height=480
 def draw(self):
  cv=self.canv;ids=sorted({str(p['id']) for it in cases for p in it['caso']['jugadores']},key=int)+['R7','R9']
  for k,id in enumerate(ids*2):
   col,fila=k%8,k//8;x=col*63+20;y=450-fila*65;cv.setDash(2,2);cv.setStrokeColor(GOLD);cv.rect(x-12,y-17,24,34,fill=0);cv.setDash()
   rojo=id.startswith('R');cv.setFillColor(colors.HexColor('#a42f39') if rojo and not args.tinta_reducida else colors.white);cv.setStrokeColor(INK)
   p=cv.beginPath();p.moveTo(x-5,y+10)
   for a,b in [(-9,6),(-7,1),(-5,3),(-5,-10),(5,-10),(5,3),(7,1),(9,6),(5,10)]:p.lineTo(x+a,y+b)
   p.close();cv.drawPath(p,stroke=1,fill=1);cv.setFillColor(colors.white if rojo and not args.tinta_reducida else INK);cv.setFont('LibroBold',8);cv.drawCentredString(x,y-3,id)
story.extend([P('Camisetas para tu pizarra','Heading1'),P('Imprime al 100 %, recorta por la línea discontinua y coloca las fichas sobre el campo. Las fichas miden 24×34 puntos: caben en la casilla de esta muestra. Las R distinguen rivales incluso sin color.','SmallBook'),Recortables()])
doc=SimpleDocTemplate(args.salida,pagesize=A4,leftMargin=44,rightMargin=44,topMargin=40,bottomMargin=40,title='Footboku · El archivo del Ribera',author='Línea de Pase')
doc.build(story,onFirstPage=pagina,onLaterPages=pagina);print(args.salida)
