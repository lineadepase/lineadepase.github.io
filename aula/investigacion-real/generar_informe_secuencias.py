"""Genera un informe imprimible con resultados agregados y límites."""
from pathlib import Path
import json
RAIZ = Path(__file__).resolve().parent


def leer(nombre):
    texto = (RAIZ.parent / nombre).read_text(encoding="utf-8-sig")
    return json.loads(texto.split(" = ", 1)[1].rstrip(";\n"))


def generar():
    datos = leer("secuencias-datos.js")
    nombres = {"Spain":"LaLiga", "Italy":"Serie A", "England":"Premier League", "France":"Ligue 1", "Germany":"Bundesliga"}
    def numero(n):
        return f"{n:.4f}".replace(".", ",")
    filas = []
    detalles = []
    for clave, nombre in nombres.items():
        r = datos["ligas"][clave]
        e = r["estabilidad"]
        filas.append(f'<tr><th scope="row">{nombre}</th><td>{numero(r["sin_contexto"])}</td><td>{numero(r["con_contexto"])}</td><td>{e["mejora"]} de {e["partidos"]}</td></tr>')
        detalles.append(f'<li>{nombre}. Diferencia media {numero(e["diferencia_media"])}. Intervalo del 95 % entre {numero(e["intervalo"][0])} y {numero(e["intervalo"][1])}. Mejoran {r["equipos"]["mejora"]} de {r["equipos"]["equipos"]} equipos.</li>')
    html = """<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="https://lineadepase.com/aula/informe-secuencias.html"><meta property="og:image" content="https://lineadepase.com/aula/share-card.png?v=10.86.0"><meta property="og:image:alt" content="Aula de datos de Línea de Pase"><meta name="twitter:image" content="https://lineadepase.com/aula/share-card.png?v=10.86.0"><meta name="twitter:image:alt" content="Aula de datos de Línea de Pase"><meta name="twitter:card" content="summary_large_image"><title>Contexto y valor de los pases · Línea de Pase</title><link rel="stylesheet" href="informe-secuencias.css"></head><body>
<main><h1>Contexto y valor de los pases</h1><p>Línea de Pase · Ángel G. Marqueta Alonso · Informe exploratorio 2017/18</p>
<h2>Pregunta</h2><p>¿Ayuda conocer el pase anterior a estimar el acierto del pase actual? Se comparan árboles calibrados sobre pases con una acción anterior enlazable.</p>
<h2>Resultados</h2><table><caption>Error Brier por liga</caption><thead><tr><th scope="col">Liga</th><th scope="col">Sin contexto</th><th scope="col">Con contexto</th><th scope="col">Partidos con mejora</th></tr></thead><tbody>""" + "".join(filas) + """</tbody></table>
<p>Un Brier menor indica menos error. El contexto mejora el promedio en las cinco ligas. Los modelos conocen el destino registrado, que puede diferir del pretendido.</p>
<h2>Estabilidad</h2><ul>""" + "".join(detalles) + """</ul>
<h2>Método y límites</h2><p>Se enlazan pases del mismo equipo separados por hasta 15 segundos sin eventos intermedios. Se añaden el desplazamiento del pase anterior y el tiempo transcurrido. El ajuste y la calibración utilizan fechas separadas de LaLiga. Se reservan fechas posteriores y cuatro ligas completas.</p>
<p>Los intervalos remuestrean partidos completos con igual peso. Equipos compartidos y una sola temporada limitan la independencia. El modelo interactivo principal sigue usando la geometría del pase actual.</p>
<h2>Sensibilidad del valor espacial</h2><p>El cambio esperado es el acierto estimado por el valor de destino, menos el valor de origen y menos la probabilidad de fallo por un coste hipotético. Los costes de 0, 0,5, 1 y 2 puntos permiten explorar supuestos. El coste real del rival no se ha medido.</p>
<h2>Fuente y reproducción</h2><p>Datos recopilados por Wyscout. Pappalardo y colaboradores, Scientific Data, 2019. DOI 10.1038/s41597-019-0247-7. Licencia CC BY 4.0. Se han filtrado y transformado los datos. No se incluyen eventos originales.</p>
<p>El código y el método están disponibles en el laboratorio de Línea de Pase. Los resultados son exploratorios. Una temporada independiente sigue pendiente.</p></main></body></html>"""
    (RAIZ.parent / "informe-secuencias.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    generar()
