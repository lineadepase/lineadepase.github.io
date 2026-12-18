"""Genera un informe imprimible con resultados agregados y límites."""
from pathlib import Path
import json
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak

RAIZ = Path(__file__).resolve().parent


def leer(nombre):
    texto = (RAIZ.parent / nombre).read_text(encoding="utf-8-sig")
    return json.loads(texto.split(" = ", 1)[1].rstrip(";\n"))


def generar():
    datos = leer("secuencias-datos.js")
    sensibilidad = leer("sensibilidad-datos.js")
    fuente = RAIZ.parent.parent / "analisis/comun/fuentes/Archivo-Regular.ttf"
    pdfmetrics.registerFont(TTFont("Archivo", str(fuente)))
    estilos = getSampleStyleSheet()
    for nombre in ("Title", "Heading1", "Heading2", "BodyText"):
        estilos[nombre].fontName = "Archivo"
        estilos[nombre].textColor = colors.HexColor("#183527")
    estilos["BodyText"].leading = 17
    estilos["BodyText"].spaceAfter = 10
    def par(texto, estilo="BodyText"):
        return Paragraph(texto, estilos[estilo])
    def numero(n):
        return f"{n:.4f}".replace(".", ",")
    def tabla(filas, anchos):
        t = Table(filas, colWidths=anchos, repeatRows=1, hAlign="LEFT")
        t.setStyle(TableStyle([("FONTNAME", (0, 0), (-1, -1), "Archivo"),
            ("FONTSIZE", (0, 0), (-1, -1), 9), ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#dcece0")),
            ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#183527")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f1f5f1")]),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 9), ("TOPPADDING", (0, 0), (-1, -1), 9)]))
        return t
    nombres = {"Spain":"LaLiga", "Italy":"Serie A", "England":"Premier League", "France":"Ligue 1", "Germany":"Bundesliga"}
    contenido = [par("Línea de Pase", "Title"), par("Contexto y valor de los pases", "Heading1"),
        par("Informe exploratorio · Temporada 2017/18 · Ángel G. Marqueta Alonso"),
        par("Pregunta de investigación", "Heading2"),
        par("¿Mejora la estimación del acierto al conocer el pase anterior? Se comparan dos modelos de árboles calibrados sobre pases con una acción anterior enlazable."),
        par("Resultados", "Heading2")]
    filas = [["Liga", "Sin contexto", "Con contexto", "Mejora por partido"]]
    for clave, nombre in nombres.items():
        r = datos["ligas"][clave]
        e = r["estabilidad"]
        filas.append([nombre, numero(r["sin_contexto"]), numero(r["con_contexto"]), f'{e["mejora"]} / {e["partidos"]}'])
    contenido += [tabla(filas, [108, 100, 100, 135]), Spacer(1, 14),
        par("Brier mide el error cuadrático de las probabilidades. Un valor menor indica menos error. La columna final cuenta partidos donde el modelo con contexto obtuvo menor error medio."),
        par("Interpretación", "Heading2"),
        par("El contexto mejora el promedio en las cinco ligas examinadas. La mejora varía entre partidos. Los modelos conocen el destino registrado del pase actual, que puede diferir del destino pretendido.")]
    contenido += [PageBreak(), par("Estabilidad y límites", "Heading1")]
    for clave, nombre in nombres.items():
        e = datos["ligas"][clave]["estabilidad"]
        equipos = datos["ligas"][clave]["equipos"]
        contenido.append(par(f'{nombre}. Diferencia media de Brier {numero(e["diferencia_media"])}. Intervalo del 95 % entre {numero(e["intervalo"][0])} y {numero(e["intervalo"][1])}. Mejoran {equipos["mejora"]} de {equipos["equipos"]} equipos.'))
    contenido += [par("Método", "Heading2"),
        par("Se enlazan pases del mismo equipo separados por un máximo de 15 segundos sin eventos intermedios que corten la cadena. Se usan desplazamientos y tiempo del pase anterior. El ajuste y la calibración utilizan tramos separados de LaLiga. Se reservan fechas posteriores y cuatro ligas completas."),
        par("Los intervalos remuestrean partidos completos con igual peso. Equipos y temporada compartidos pueden introducir dependencia. La evaluación es retrospectiva y la selección de secuencias limita la generalización.")]
    contenido += [PageBreak(), par("Sensibilidad del valor espacial", "Heading1"),
        par("El cambio esperado se calcula como probabilidad de acierto por valor de destino, menos valor de origen y menos probabilidad de fallo por coste hipotético. Los costes se expresan en puntos de valor espacial.")]
    filas = [["Destino"] + [f"Coste {100*c:g}" for c in sensibilidad["costes"]]]
    # Se utiliza una probabilidad ilustrativa común para aislar el efecto del coste.
    p = .7
    for d in sensibilidad["destinos"]:
        filas.append([d["nombre"]] + [f'{100*(p*d["valor"]-sensibilidad["origen"])-(1-p)*100*c:.2f}'.replace(".", ",")
                                     for c in sensibilidad["costes"]])
    contenido += [par("Ejemplo ilustrativo con 70 % de acierto en todos los destinos."), tabla(filas, [115, 82, 82, 82, 82]),
        Spacer(1, 16), par("Los costes son supuestos elegidos para explorar sensibilidad. No representan pérdidas medidas. La posición de rivales y compañeros no está disponible."),
        par("Fuente y reproducción", "Heading2"),
        par("Datos recopilados por Wyscout. Pappalardo y colaboradores, Scientific Data, 2019. DOI 10.1038/s41597-019-0247-7. Licencia CC BY 4.0. Se han filtrado y transformado los datos. No se incluyen eventos originales."),
        par("Código y método disponibles en el laboratorio de Línea de Pase. Los resultados sirven para investigación exploratoria y enseñanza. Una temporada independiente sigue pendiente.")]
    destino = RAIZ.parent / "informe-secuencias.pdf"
    doc = SimpleDocTemplate(str(destino), pagesize=A4, rightMargin=55, leftMargin=55, topMargin=55, bottomMargin=55)
    doc.build(contenido)


if __name__ == "__main__":
    generar()
