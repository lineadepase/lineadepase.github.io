import json
from pathlib import Path
from sensibilidad_pases import calcular

raiz = Path(__file__).resolve().parent
(raiz.parent / "sensibilidad-datos.js").write_text(
    "// Escenarios hipotéticos de coste.\nwindow.SENSIBILIDAD_PASES = "
    + json.dumps(calcular(), ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
