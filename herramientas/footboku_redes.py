"""Materiales sin spoilers del juego de investigación. No publica en cuentas.
python herramientas/footboku_redes.py --fecha 2026-12-13 --salida work/footboku-redes
"""
import argparse, hashlib, json, subprocess
from datetime import datetime
from pathlib import Path
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1]
def font(size,bold=False):
 for name in [Path('C:/Windows/Fonts')/('arialbd.ttf' if bold else 'arial.ttf'),Path('/usr/share/fonts/truetype/dejavu')/('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')]:
  if name.exists():return ImageFont.truetype(str(name),size)
 raise RuntimeError('Falta Arial o DejaVu Sans')
def wrap(draw,text,x,y,width,size=32,fill='#18392f',bold=False,gap=10):
 f=font(size,bold);line=''
 for word in text.split():
  trial=(line+' '+word).strip()
  if draw.textlength(trial,font=f)>width and line:
   draw.text((x,y),line,font=f,fill=fill);y+=size+gap;line=word
  else:line=trial
 if line:draw.text((x,y),line,font=f,fill=fill);y+=size+gap
 return y
def pitch(draw,c,x,y,w):
 n=c.get('tamano',6);h=w*1.25;cw=w/n;ch=h/n
 for r in range(n):draw.rectangle((x,y+r*ch,x+w,y+(r+1)*ch),fill='#196747' if r%2==0 else '#145b3c')
 for coord in c['contacto']:
  col=ord(coord[0])-65;row=int(coord[1:])-1;draw.rectangle((x+col*cw+3,y+row*ch+3,x+(col+1)*cw-3,y+(row+1)*ch-3),fill='#b5aa4a')
 for i in range(n+1):
  draw.line((x+i*cw,y,x+i*cw,y+h),fill='#bfd6ad',width=2);draw.line((x,y+i*ch,x+w,y+i*ch),fill='#bfd6ad',width=2)
 draw.line((x,y+h/2,x+w,y+h/2),fill='#e5edcf',width=3);draw.ellipse((x+w*.34,y+h*.37,x+w*.66,y+h*.63),outline='#e5edcf',width=3)
 for arriba in [True,False]:
  by=y if arriba else y+h-2*ch;draw.rectangle((x+cw,by,x+w-cw,by+2*ch),outline='#e5edcf',width=3)
  by=y if arriba else y+h-ch*.6;draw.rectangle((x+2*cw,by,x+w-2*cw,by+ch*.6),outline='#e5edcf',width=3)
 posiciones=c.get('posicionesFijas',{str(c['fijo']['id']):c['fijoIdx']})
 for id,idx in posiciones.items():
  cx=x+(idx%n+.5)*cw;cy=y+(idx//n+.5)*ch;radio=min(22,cw*.33);rival=str(id).startswith('R')
  draw.ellipse((cx-radio,cy-radio,cx+radio,cy+radio),fill='#a42f39' if rival else '#f8df91');draw.text((cx,cy),str(id),font=font(min(27,int(cw*.36)),True),anchor='mm',fill='white' if rival else '#18392f')
 return y+h

def image(c,kind,out,url):
 sizes={'historia-1080x1920.png':(1080,1920),'publicacion-1080x1350.png':(1080,1350),'linkedin-1200x1200.png':(1200,1200)}
 w,h=sizes[kind];im=Image.new('RGB',(w,h),'#f4efe4');d=ImageDraw.Draw(im)
 d.rectangle((0,0,w,155),fill='#123d30');d.text((60,44),'Footboku',font=font(68,True),fill='#f8df91');d.text((60,175),f'CASO #{c["numero"]} · {c["fecha"]}',font=font(29,True),fill='#17553c')
 y=wrap(d,'¿Quién tuvo la culpa del gol?',60,230,w-120,58,bold=True)
 y=wrap(d,c['titulo'],60,y+6,w-120,34)
 field_w=620 if h>1500 else 520 if h>=1350 else 420;field_x=(w-field_w)/2
 y+=25;d.text((w/2,y),'↑ PORTERÍA RIVAL',font=font(24,True),anchor='mt',fill='#17553c');y+=38
 bottom=pitch(d,c,field_x,y,field_w)
 y=wrap(d,f'{len(c["jugadores"])} jugadores del Ribera. {len(c.get("activos",c["ids"]))-len(c.get("posicionesFijas",{c["fijo"]["id"]:c["fijoIdx"]}))} fichas por deducir. Cruza las declaraciones y descubre al responsable.',60,bottom+30,w-120,30 if h<1500 else 34)
 if c.get('mentiroso'):y=wrap(d,'HOY: el responsable miente.',60,y+10,w-120,30,bold=True)
 d.text((60,h-115),'Juega el caso en la web',font=font(29,True),fill='#17553c');d.text((60,h-65),'lineadepase.com/footboku/?caso='+str(c['numero']),font=font(27),fill='#18392f')
 im.save(out/kind)
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--fecha',default=datetime.now(ZoneInfo('Europe/Madrid')).date().isoformat());ap.add_argument('--salida',default=str(ROOT/'work/footboku-redes'));ap.add_argument('--verificar-web',action='store_true');a=ap.parse_args()
 datetime.strptime(a.fecha,'%Y-%m-%d')
 if a.verificar_web:
  subprocess.run(['node',str(ROOT/'footboku/herramientas/comprobar-publicacion.js')],cwd=ROOT,check=True)
 code="const fs=require('fs'),vm=require('vm'),Base=require('./footboku/motor.js'),x={window:{}};for(const f of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync('footboku/'+f,'utf8'),x);const raw=x.window.FOOTBOKU_CASOS.find(c=>c.fecha===process.argv[1]);if(!raw)throw Error('No hay caso para esa fecha');const F=Base.para(raw.tamano||6);console.log(JSON.stringify(F.preparar(raw,x.window.FOOTBOKU_PLANTILLA)))"
 c=json.loads(subprocess.check_output(['node','-e',code,a.fecha],cwd=ROOT,text=True,encoding='utf-8'));out=Path(a.salida);out.mkdir(parents=True,exist_ok=True)
 url='https://lineadepase.com/footboku/?caso='+str(c['numero'])
 for kind in ['historia-1080x1920.png','publicacion-1080x1350.png','linkedin-1200x1200.png']:image(c,kind,out,url)
 common=f'⚽ Footboku #{c["numero"]}: {c["titulo"]}\n\nAbrimos una jugada del archivo del Ribera. Los protagonistas cuentan dónde estaban. Reconstruye la jugada con sus declaraciones y descubre al responsable.'
 texts={'facebook':common+'\n\n¿Sabrías resolverlo? Comparte tu resultado sin decir quién fue.\n'+url,'instagram':common+'\n\nJuega en lineadepase.com/footboku/ y comparte tu resultado sin spoilers.\n#Footboku #LineadePase #Fútbol #Lógica','linkedin':f'Una pausa para pensar con fútbol.\n\nFootboku #{c["numero"]}: {c["titulo"]}. Cruza las declaraciones de los protagonistas ficticios, reconstruye la jugada y descubre quién tuvo la culpa del gol.\n\nNo necesitas conocer estadísticas ni futbolistas: las pistas están en el caso.\n'+url}
 plan=[];weekday=datetime.fromisoformat(a.fecha).weekday()
 for network,fmt,time,media in [('instagram','story','07:15','historia-1080x1920.png'),('facebook','story','07:20','historia-1080x1920.png'),('facebook','feed','10:05','publicacion-1080x1350.png'),('linkedin','feed','11:05','linkedin-1200x1200.png')]+([('instagram','feed','07:45','publicacion-1080x1350.png')] if weekday in (0,2,4) else []):
  plan.append({'network':network,'format':fmt,'publish_at':a.fecha+'T'+time+':00','timezone':'Europe/Madrid','text':'' if fmt=='story' else texts[network],'media':media,'alt':f'Footboku, caso {c["numero"]}: {c["titulo"]}. Campo de {c.get("tamano",6)} por {c.get("tamano",6)}, zona clave y posiciones confirmadas. Juega en '+url})
 (out/'plan-publicacion.json').write_text(json.dumps({'version':4,'fecha':a.fecha,'caso':c['numero'],'url':url,'publicaciones':plan},ensure_ascii=False,indent=2),encoding='utf-8')
 print(out)
if __name__=='__main__':main()
