/* Laboratorio local: simula la fecha sin modificar ni publicar el catálogo.
   En cualquier dominio público se ignora ?simular= y no se modifica Date. */
(() => {
  const local = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (!local) return;
  const FechaReal=Date;window.FOOTBOKU_AHORA_REAL=()=>new FechaReal().toISOString();
  const query=new URLSearchParams(location.search);
  const day = query.get('simular') || (location.protocol==='file:' && !location.search ? '2026-12-21' : null);
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day)) && new Date(day).toISOString().slice(0,10) === day) {
    const RealDate = Date, delta = RealDate.parse(day+'T12:00:00Z') - RealDate.now();
    globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [RealDate.now()+delta])); } static now() { return RealDate.now()+delta; } };
  }
  document.addEventListener('DOMContentLoaded', () => {
    // Un enlace al directorio no abre index.html al usar file://.
    // El reloj real se recupera navegando al mismo archivo, sin parámetros.
    const home = location.protocol === 'file:' ? location.pathname.split('/').pop() : './';
    document.querySelectorAll('a[href="./"]').forEach(a => a.setAttribute('href',home));
    const box=document.createElement('nav');box.className='laboratorio';box.setAttribute('aria-label','Laboratorio local con fecha simulada');
    box.innerHTML='<b>Laboratorio local</b> · '+(day ? 'Fecha simulada: '+day : 'Reloj real')+' · <a href="?caso=1&simular=2026-12-12">Caso normal</a> · <a href="?caso=10&simular=2026-12-21">Rivales 6×6</a> · <a href="?caso=14&simular=2026-12-25">7×7</a> · <a href="?caso=13&simular=2026-12-24">8×8</a> · <a href="?caso=15&simular=2026-12-26">Rival por deducir</a> · <a href="?caso=8&simular=2026-12-19">Mentiroso</a> · <a id="reloj-real">Volver al reloj real</a>';
    box.querySelector('#reloj-real').setAttribute('href',home+'?reloj=real');
    document.body.prepend(box);
  });
})();
