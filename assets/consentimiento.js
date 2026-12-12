/* Analítica opcional: la etiqueta de Google solo se carga tras aceptar. */
(() => {
  'use strict';
  const ID = 'G-N6J2L7P4LP';
  const KEY = 'lineadepase-consentimiento-v1';
  const DURACION = 180 * 24 * 60 * 60 * 1000;
  let cargada = false;
  let memoria = null;
  let focoAnterior = null;
  function gtag() {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied'
  });

  /* Campaña de llegada (utm_*): se recuerda solo en esta pestaña para que,
     si la analítica se acepta en otra página, la visita conserve su origen. */
  const CAMPANA = 'lineadepase-campana';
  const FUENTES_CAMPANA = new Set(['facebook', 'instagram', 'linkedin', 'youtube', 'mypublicinbox',
    'whatsapp', 'newsletter', 'email', 'tiktok', 'threads', 'x', 'twitter', 'google',
    'lineadepase', 'realzaragoza', 'futpythontrader', 'football-data']);
  const MEDIOS_CAMPANA = new Set(['social', 'video', 'email', 'referral', 'organic', 'qr',
    'print', 'paid', 'cpc', 'newsletter', 'link', 'campaign', 'offline']);
  function limpiarCampana(dato) {
    if (!dato || typeof dato !== 'object') return null;
    const fuente = typeof dato.campaign_source === 'string' ? dato.campaign_source.trim().toLowerCase() : '';
    const medio = typeof dato.campaign_medium === 'string' ? dato.campaign_medium.trim().toLowerCase() : '';
    if (!FUENTES_CAMPANA.has(fuente)) return null;
    const limpia = {campaign_source: fuente};
    if (MEDIOS_CAMPANA.has(medio)) limpia.campaign_medium = medio;
    return limpia;
  }
  function campanaDeLaUrl() {
    const params = new URLSearchParams(location.search);
    return limpiarCampana({campaign_source: params.get('utm_source'), campaign_medium: params.get('utm_medium')});
  }
  const campanaActual = campanaDeLaUrl();
  try {
    if (campanaActual && leer() !== 'rechazado') sessionStorage.setItem(CAMPANA, JSON.stringify(campanaActual));
  }
  catch (_) { /* Sin almacenamiento de sesión, solo cuenta la campaña de esta página. */ }
  function campanaGuardada() {
    if (campanaActual) return campanaActual;
    try { return limpiarCampana(JSON.parse(sessionStorage.getItem(CAMPANA))); }
    catch (_) { return null; }
  }

  function urlAnaliticaSinParametros(valor) {
    if (!valor) return '';
    try {
      const url = new URL(valor);
      url.search = '';
      url.hash = '';
      return url.href;
    } catch (_) { return ''; }
  }
  function parametrosPaginaAnalitica() {
    const parametros = {page_location: urlAnaliticaSinParametros(location.href)};
    const referencia = urlAnaliticaSinParametros(document.referrer);
    if (referencia) parametros.page_referrer = referencia;
    return parametros;
  }
  function olvidarCampana() {
    try { sessionStorage.removeItem(CAMPANA); } catch (_) { /* Nada que borrar. */ }
  }

  function leer() {
    try {
      const dato = JSON.parse(localStorage.getItem(KEY));
      if (dato && ['aceptado', 'rechazado'].includes(dato.estado) &&
          Number.isFinite(dato.fecha) && dato.fecha <= Date.now() &&
          Date.now() - dato.fecha < DURACION) return dato.estado;
    } catch (_) { /* Sin almacenamiento, se conserva solo durante esta página. */ }
    return memoria;
  }

  function borrarCookies() {
    const nombres = document.cookie.split(';').map(c => c.trim().split('=')[0])
      .filter(n => /^_ga(?:_|$)/.test(n) || n === '_gid' || n === '_gat');
    const host = location.hostname;
    const dominios = ['', host, '.' + host, '.lineadepase.com'];
    const partes = location.pathname.split('/').filter(Boolean);
    const rutas = ['/'];
    for (let i = 1; i <= partes.length; i++) rutas.push('/' + partes.slice(0, i).join('/'));
    for (const nombre of nombres) for (const dominio of dominios) for (const ruta of rutas) {
      document.cookie = nombre + '=; Max-Age=0; path=' + ruta +
        (dominio ? '; domain=' + dominio : '') + '; SameSite=Lax; Secure';
    }
  }

  function cargar() {
    if (cargada) return;
    cargada = true;
    window['ga-disable-' + ID] = false;
    gtag('consent', 'update', {analytics_storage: 'granted'});
    gtag('js', new Date());
    gtag('config', ID, Object.assign(
      {allow_google_signals: false, allow_ad_personalization_signals: false},
      parametrosPaginaAnalitica(), campanaGuardada() || {}));
    olvidarCampana();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(script);
  }

  function iniciar() {
    const aviso = document.createElement('section');
    aviso.className = 'consentimiento';
    aviso.setAttribute('aria-labelledby', 'consentimiento-titulo');
    aviso.hidden = true;
    // Las páginas en inglés (/en/) muestran el aviso en su idioma.
    const T = ((document.documentElement && document.documentElement.lang) || '').toLowerCase().startsWith('en') ? {
      titulo: 'You choose whether visits are measured',
      texto: 'Línea de pase uses Google Analytics to see which content is read and to improve the site. It is only enabled if you accept. You can decline and keep using the site.',
      info: 'Privacy and cookies (in Spanish)', aceptar: 'Accept analytics', rechazar: 'Decline', cerrar: 'Close without changes',
      actual: 'Your current choice: analytics ', si: 'accepted.', no: 'declined.'
    } : {
      titulo: 'Tú eliges si medimos las visitas',
      texto: 'Usamos Google Analytics para conocer qué contenidos se consultan y mejorar Línea de pase. Solo se activará si aceptas. Puedes rechazarlo y seguir usando la web.',
      info: 'Información sobre privacidad y cookies', aceptar: 'Aceptar analítica', rechazar: 'Rechazar', cerrar: 'Cerrar sin cambiar',
      actual: 'Tu elección actual: analítica ', si: 'aceptada.', no: 'rechazada.'
    };
    aviso.innerHTML = '<div class="consentimiento-texto"><h2 id="consentimiento-titulo" tabindex="-1">' + T.titulo + '</h2>' +
      '<p>' + T.texto + '</p>' +
      '<a href="/privacidad/index.html">' + T.info + '</a>' +
      '<p class="consentimiento-estado" aria-live="polite"></p></div>' +
      '<div class="consentimiento-acciones"><button type="button" data-eleccion="aceptado">' + T.aceptar + '</button>' +
      '<button type="button" data-eleccion="rechazado">' + T.rechazar + '</button>' +
      '<button type="button" data-cerrar hidden>' + T.cerrar + '</button></div>';
    const salto = document.querySelector('a.saltar[href^="#"]');
    if (salto) salto.insertAdjacentElement('afterend', aviso);
    else document.body.prepend(aviso);
    const estado = aviso.querySelector('.consentimiento-estado');
    const cerrar = aviso.querySelector('[data-cerrar]');
    const mostrar = (enfocar = false) => {
      const actual = leer();
      estado.textContent = actual ? T.actual +
        (actual === 'aceptado' ? T.si : T.no) : '';
      cerrar.hidden = !actual;
      aviso.hidden = false;
      if (enfocar) {
        focoAnterior = document.activeElement;
        aviso.querySelector('h2').focus();
      }
    };
    const ocultar = () => {
      aviso.hidden = true;
      if (focoAnterior && focoAnterior.isConnected) focoAnterior.focus();
    };
    for (const boton of document.querySelectorAll('[data-preferencias-cookies]')) {
      boton.hidden = false;
      boton.addEventListener('click', () => mostrar(true));
    }
    cerrar.addEventListener('click', ocultar);
    aviso.addEventListener('keydown', e => {
      if (e.key === 'Escape' && leer()) ocultar();
    });
    for (const boton of aviso.querySelectorAll('[data-eleccion]')) {
      boton.addEventListener('click', () => {
        const eleccion = boton.dataset.eleccion;
        memoria = eleccion;
        try { localStorage.setItem(KEY, JSON.stringify({estado: eleccion, fecha: Date.now()})); }
        catch (_) { /* No se afirma que la elección se haya guardado entre páginas. */ }
        ocultar();
        if (eleccion === 'aceptado') cargar();
        else {
          window['ga-disable-' + ID] = true;
          borrarCookies();
          olvidarCampana();
          if (cargada) location.reload();
        }
      });
    }
    const inicial = leer();
    if (inicial === 'aceptado') cargar();
    else {
      window['ga-disable-' + ID] = true;
      borrarCookies();
      if (!inicial) mostrar();
    }
    window.addEventListener('storage', e => {
      if (e.key !== KEY) return;
      if (leer() === 'aceptado') { cargar(); ocultar(); }
      else {
        window['ga-disable-' + ID] = true;
        borrarCookies();
        if (cargada) location.reload();
        else if (!leer()) mostrar();
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
