/* Footboku · motor de casos
   Funciona en el navegador (window.Footboku) y en Node (require).
   Un caso describe jugadores, declaraciones como restricciones y la zona del último toque. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Footboku = factory();
})(typeof self !== 'undefined' ? self : this, function crearMotor(N) {
  'use strict';
  N = N || 6;
  if (![6,7,8].includes(N)) throw new Error('Tamaño no admitido');
  const COLS = 'ABCDEFGH'.slice(0,N);
  const row = i => Math.floor(i / N), col = i => i % N;
  const coord = i => COLS[col(i)] + (row(i) + 1);
  const cell = c => (Number(c.slice(1)) - 1) * N + COLS.indexOf(c[0].toUpperCase());

  // Zonas fijas del dibujo del campo (filas 1-6 de arriba abajo, columnas A-F)
  const ZONAS = {
    area:        { nombre: 'nuestra área',        celdas: 'B5–E6',   test: i => row(i) >= N-2 && col(i) >= 1 && col(i) <= N-2 },
    areaRival:   { nombre: 'el área rival',       celdas: 'B1–E2',   test: i => row(i) <= 1 && col(i) >= 1 && col(i) <= N-2 },
    circulo:     { nombre: 'el círculo central',  celdas: 'C3–D4',   test: i => Math.abs(row(i)-(N-1)/2)<=1 && Math.abs(col(i)-(N-1)/2)<=1 },
    bandaDer:    { nombre: 'la banda derecha',    celdas: 'columna F', test: i => col(i) === N-1 },
    bandaIzq:    { nombre: 'la banda izquierda',  celdas: 'columna A', test: i => col(i) === 0 },
    campoPropio: { nombre: 'nuestro campo',       celdas: 'filas 4–6', test: i => row(i) >= Math.ceil(N/2) },
    campoRival:  { nombre: 'el campo rival',      celdas: 'filas 1–3', test: i => row(i) < Math.floor(N/2) }
  };
  // Mantiene también las etiquetas de exportación coherentes con cada tamaño.
  ZONAS.area.celdas='B'+(N-1)+'–'+COLS[N-2]+N;
  ZONAS.areaRival.celdas='B1–'+COLS[N-2]+'2';
  const centroMin=Math.ceil((N-1)/2-1),centroMax=Math.floor((N-1)/2+1);
  ZONAS.circulo.celdas=COLS[centroMin]+(centroMin+1)+'–'+COLS[centroMax]+(centroMax+1);
  ZONAS.bandaDer.celdas='columna '+COLS.at(-1);
  ZONAS.campoPropio.celdas='filas '+(Math.ceil(N/2)+1)+'–'+N;
  ZONAS.campoRival.celdas='filas 1–'+Math.floor(N/2);

  // Tipos de error. Cada caso marca una zona clave: el responsable es el único de los nuestros que está en ella.
  const TIPOS = {
    propia:  { etiqueta: 'Gol en propia',        zona: 'Zona del último toque', accion: 'desvió el balón a nuestra portería' },
    marca:   { etiqueta: 'Marca perdida',        zona: 'Zona del rematador',    accion: 'tenía que marcar al rematador y lo perdió' },
    perdida: { etiqueta: 'Pérdida en el centro', zona: 'Zona de la pérdida',    accion: 'perdió el balón con la defensa adelantada' },
    centro:  { etiqueta: 'Centro sin presión',   zona: 'Zona del centro',       accion: 'dejó centrar al rival sin salir a presionar' },
    fuera:   { etiqueta: 'Fuera de juego roto',  zona: 'Zona de la línea',      accion: 'se quedó atrás y habilitó al delantero rival' },
    salida:  { etiqueta: 'Salida en falso',      zona: 'Zona de la salida',     accion: 'salió a destiempo y dejó un hueco a su espalda' }
  };

  // Comprueba una restricción. Devuelve null si falta algún jugador por colocar.
  function evaluar(r, pos) {
    const a = pos[r.j], b = r.ref !== undefined ? pos[r.ref] : 0;
    if (a === undefined || b === undefined) return null;
    switch (r.t) {
      case 'zona':    return ZONAS[r.z].test(a);
      case 'noZona':  return !ZONAS[r.z].test(a);
      case 'filas':   return row(a) - row(b) === r.d;          // d<0: por delante; d>0: por detrás
      case 'izq':     return col(a) < col(b);
      case 'der':     return col(a) > col(b);
      case 'columnas':return col(a) - col(b) === r.d;          // d<0: a la izquierda
      case 'pegado':  return a !== b && Math.abs(row(a) - row(b)) <= 1 && Math.abs(col(a) - col(b)) <= 1;
      case 'noPegado':return !(Math.abs(row(a) - row(b)) <= 1 && Math.abs(col(a) - col(b)) <= 1);
      default: throw new Error('Restricción desconocida: ' + r.t);
    }
  }

  const activos = c => c.activos || c.ids;
  const clave = id => /^R\d+$/.test(String(id)) ? String(id) : Number(id);
  const esNuestro = (c,id) => c.ids.includes(clave(id));
  function nombre(c,id) { return (c.entidades || c.jugadores).find(p=>p.id===clave(id))?.nombre || String(id); }
  function compatibles(c,id,a,otro,b) {
    return esNuestro(c,id) && esNuestro(c,otro) ? row(a)!==row(b) && col(a)!==col(b) : a!==b;
  }
  function iniciales(c) { return c.posicionesFijas || {[c.fijo.id]:c.fijoIdx}; }
  function dominio(c,id) { return Object.hasOwn(iniciales(c),id) ? [iniciales(c)[id]] : c.dominiosIniciales?.[id] || [...Array(N*N).keys()]; }

  function n(k, uno, varios) { return k === 1 ? uno : varios; }
  const NUM = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete'];

  // Texto automático (el generador lo usa como borrador)
  function textoRestriccion(c, r) {
    const ref = r.ref !== undefined ? nombre(c, r.ref) : '';
    switch (r.t) {
      case 'zona': return 'estaba en ' + ZONAS[r.z].nombre;
      case 'noZona': return 'no estaba en ' + ZONAS[r.z].nombre;
      case 'filas': return NUM[Math.abs(r.d)] + ' ' + n(Math.abs(r.d), 'fila', 'filas') + (r.d < 0 ? ' por delante de ' : ' por detrás de ') + ref;
      case 'izq': return 'más a la izquierda que ' + ref;
      case 'der': return 'más a la derecha que ' + ref;
      case 'columnas': return NUM[Math.abs(r.d)] + ' ' + n(Math.abs(r.d), 'columna', 'columnas') + (r.d < 0 ? ' a la izquierda de ' : ' a la derecha de ') + ref;
      case 'pegado': return 'pegado a ' + ref;
      case 'noPegado': return 'no estaba pegado a ' + ref;
    }
  }

  // Sustituye {4} por el apellido del dorsal 4 en los textos
  function rellenar(txt, c) { return String(txt).replace(/\{(\d+)\}/g, (_, d) => { const p = c.jugadores.find(x => x.id === Number(d)); return p ? p.nombre : '[?' + d + ']'; }); }

  function preparar(c, plantilla) {
    const fichas = plantilla ? plantilla.jugadores : [];
    c.jugadores = c.jugadores.map(p => {
      const f = fichas.find(x => x.dorsal === p.id) || {};
      return { ...f, ...p, nombre: p.nombre || f.apellido || ('Dorsal ' + p.id), rol: p.rol || f.puesto || '' };
    });
    c.jugadores.forEach(p => { if (p.texto) p.texto = rellenar(p.texto, c); });
    ['entradilla', 'cierre', 'pistaInicial', 'excusa'].forEach(k => { if (c[k]) c[k] = rellenar(c[k], c); });
    if (c.razonamiento) c.razonamiento = c.razonamiento.map(t => rellenar(t, c));
    c.tipo = c.tipo || 'propia';
    const t = TIPOS[c.tipo] || TIPOS.propia;
    c.zona = { ...t, ...(c.zona || {}), casillas: (c.zona && c.zona.casillas) || c.contacto };
    c.contacto = c.zona.casillas;
    c.contactoIdx = c.contacto.map(cell);
    c.rivales = (c.rivales || []).map((r,k) => ({ ...r, id: r.id || 'R'+(r.dorsal || k+1), idx: r.casilla ? cell(r.casilla) : undefined, rival:true, rol:'Rival · '+(r.rol || 'testigo'), nombre:r.nombre || 'Rival '+r.dorsal }));
    c.fijoIdx = cell(c.fijo.casilla);
    c.ids = c.jugadores.map(p => p.id);
    c.fijos = c.fijos || [c.fijo];
    c.posicionesFijas = Object.fromEntries(c.fijos.map(p=>[p.id,cell(p.casilla)]));
    c.entidades = c.reglasVersion === 2 ? [...c.jugadores,...c.rivales] : c.jugadores;
    c.activos = c.entidades.map(p=>p.id);
    c.dominiosIniciales = {};
    if (c.reglasVersion===2) for(const r of c.rivales) {
      if(r.casilla) c.posicionesFijas[r.id]=r.idx;
      if(r.posibles) c.dominiosIniciales[r.id]=r.posibles.map(cell);
    }
    c.restricciones = [];
    c.entidades.forEach(p => (p.declaracion || []).forEach(r => c.restricciones.push({ ...r, de: p.id })));
    return c;
  }

  // ¿Es válida una colocación completa? En modo mentiroso, el responsable miente y el resto dice la verdad.
  function valida(c, pos, usar) {
    const actores=activos(c);
    if(actores.some(id=>!Number.isInteger(pos[id]) || !dominio(c,id).includes(pos[id]))) return false;
    if(actores.some((id,k)=>actores.some((otro,l)=>l>k && !compatibles(c,id,pos[id],otro,pos[otro])))) return false;
    const enZona = c.ids.filter(id => c.contactoIdx.includes(pos[id]));
    if (enZona.length !== 1) return false;
    const resp = enZona[0];
    for (const id of activos(c)) {
      if (usar && !usar.has(id)) continue;
      const rs = c.restricciones.filter(r => r.de === id);
      if (!rs.length) { if (c.mentiroso && id === resp) return false; continue; }
      const cierta = rs.every(r => evaluar(r, pos));
      if (c.mentiroso && id === resp) { if (cierta) return false; }
      else if (!cierta) return false;
    }
    return true;
  }

  // Búsqueda exhaustiva. usar: conjunto de ids cuyas declaraciones cuentan (por defecto todas)
  function soluciones(c, usar, limite = Infinity, colocadas = {}, distintoDe) {
    const ids=activos(c), rs=c.restricciones.filter(r=>!usar || usar.has(r.de)), out=[];
    if(!colocadas || typeof colocadas!=='object' || Array.isArray(colocadas)) return out;
    const fijos=iniciales(c);
    if(Object.entries(fijos).some(([id,i])=>colocadas[id]!==undefined && colocadas[id]!==i)) return out;
    const pos={...colocadas,...fijos};
    if(Object.entries(pos).some(([id,i])=>!ids.includes(clave(id)) || !Number.isInteger(i) || !dominio(c,clave(id)).includes(i))) return out;
    function ok() {
      if(distintoDe!==undefined && c.contactoIdx.includes(pos[distintoDe])) return false;
      const entries=Object.entries(pos);
      for(let a=0;a<entries.length;a++) for(let b=a+1;b<entries.length;b++)
        if(!compatibles(c,entries[a][0],entries[a][1],entries[b][0],entries[b][1])) return false;
      if(!c.mentiroso && rs.some(r=>evaluar(r,pos)===false)) return false;
      return c.ids.filter(id=>pos[id]!==undefined && c.contactoIdx.includes(pos[id])).length<=1;
    }
    if(!ok()) return out;
    function rec() {
      if(out.length>=limite) return;
      const pendientes=ids.filter(id=>!Object.hasOwn(pos,id));
      if(!pendientes.length) { if(valida(c,pos,usar)) out.push({...pos}); return; }
      let id, candidatos;
      for(const candidato of pendientes) {
        const ds=dominio(c,candidato).filter(i=>{pos[candidato]=i; const valido=ok(); delete pos[candidato]; return valido;});
        if(!ds.length) return;
        if(!candidatos || ds.length<candidatos.length) {id=candidato;candidatos=ds;}
      }
      for(const i of candidatos) {pos[id]=i;rec();delete pos[id];if(out.length>=limite) break;}
    }
    rec();return out;
  }

  // Se llama al confirmar, nunca como oráculo durante una colocación.
  function validarAcusacion(c, posiciones, id, casilla) {
    if (!c.ids.includes(id) || !Number.isInteger(casilla) || casilla < 0 || casilla >= N*N || !c.contactoIdx.includes(casilla)) return false;
    const posibles = soluciones(c, null, 2, posiciones);
    return posibles.length === 1 && culpableDe(c, posibles[0]) === id && posibles[0][id] === casilla;
  }
  const culpableDe = (c, pos) => c.ids.find(id => c.contactoIdx.includes(pos[id]));

  // Fecha compartida para web y herramientas; no depende del huso del visitante.
  function hoyISO(fecha = new Date()) {
    const partes = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(fecha);
    const get = t => partes.find(p => p.type === t).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  function fechaValida(f) { return typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(f)) && new Date(f).toISOString().slice(0, 10) === f; }
  function siguienteFecha(f, dias = 1) { return new Date(Date.parse(f) + dias * 86400000).toISOString().slice(0, 10); }
  function validarEstructura(c) {
    if (!c || typeof c !== 'object' || !Array.isArray(c.jugadores) || c.jugadores.some(p => !p || typeof p !== 'object')) return ['Lista de jugadores inválida'];
    const errores = [], ids = (c.jugadores || []).map(p => p.id), casilla = s => typeof s === 'string' && new RegExp('^[A-'+COLS.at(-1)+'][1-'+N+']$').test(s);
    if(c.mentiroso!==undefined&&typeof c.mentiroso!=='boolean')errores.push('Modo mentiroso inválido');
    if(c.reglasVersion!==undefined&&![1,2].includes(c.reglasVersion))errores.push('Versión de reglas desconocida');
    if(c.tamano!==undefined&&c.tamano!==N)errores.push('Tamaño del tablero incompatible con el motor');
    if(c.fijos!==undefined&&(!Array.isArray(c.fijos)||!c.fijos.length||c.fijos.some(f=>!f||typeof f!=='object')))errores.push('Fotos propias inválidas');
    if(c.rivales!==undefined&&(!Array.isArray(c.rivales)||c.rivales.some(r=>!r||typeof r!=='object')))errores.push('Lista de rivales inválida');
    if(c.zona!==undefined&&(!c.zona||typeof c.zona!=='object'||Array.isArray(c.zona)))errores.push('Zona inválida');
    if(c.contacto!==undefined&&!Array.isArray(c.contacto))errores.push('Contacto inválido');
    if(errores.length)return errores;
    if (ids.length !== N || new Set(ids).size !== N || ids.some(id => !Number.isInteger(id) || id < 1)) errores.push('Se necesitan '+N+' dorsales diferentes y válidos');
    if (!c.fijo || !ids.includes(c.fijo.id) || !casilla(c.fijo.casilla)) errores.push('Posición inicial inválida');
    if(errores.length)return errores;
    const zona = c.zona?.casillas || c.contacto;
    if (!Array.isArray(zona) || !zona.length || zona.some(s => !casilla(s)) || new Set(zona).size !== zona.length) errores.push('Zona clave inválida');
    if(c.contacto&&c.zona?.casillas&&JSON.stringify([...c.contacto].sort())!==JSON.stringify([...c.zona.casillas].sort()))errores.push('Contacto y zona no coinciden');
    if(errores.length)return errores;
    const fijos=c.fijos || [c.fijo], rivales=c.reglasVersion===2 ? c.rivales || [] : [];
    const todos=[...ids,...rivales.map(r=>r.id)];
    if(new Set(todos).size!==todos.length) errores.push('Identidades repetidas');
    for(const f of fijos) if(!ids.includes(f.id) || !casilla(f.casilla)) errores.push('Posición fija inválida');
    if(new Set(fijos.map(f=>f.id)).size!==fijos.length)errores.push('Fotos repetidas para un mismo jugador');
    if(!fijos.some(f=>f.id===c.fijo.id&&f.casilla===c.fijo.casilla))errores.push('El dato inicial contradice las fotos');
    const propiasValidas=fijos.filter(f=>casilla(f.casilla));
    if(new Set(propiasValidas.map(f=>row(cell(f.casilla)))).size!==propiasValidas.length||new Set(propiasValidas.map(f=>col(cell(f.casilla)))).size!==propiasValidas.length)errores.push('Fotos propias incompatibles en fila o columna');
    for(const r of rivales) if(!/^R\d+$/.test(r.id) || (!casilla(r.casilla) && (!Array.isArray(r.posibles) || !r.posibles.length || r.posibles.some(s=>!casilla(s))))) errores.push('Rival sin identidad o foto válida');
    for(const r of rivales)if(r.posibles!==undefined&&(!Array.isArray(r.posibles)||new Set(r.posibles).size!==r.posibles.length||r.casilla!==undefined))errores.push('Foto de rival ambigua o repetida');
    const ocupadas=[...fijos.map(f=>f.casilla),...rivales.filter(r=>r.casilla).map(r=>r.casilla)];
    if(new Set(ocupadas).size!==ocupadas.length)errores.push('Dos fotos ocupan la misma casilla');
    const tipos = new Set(['zona', 'noZona', 'filas', 'columnas', 'izq', 'der', 'pegado', 'noPegado']);
    for (const p of [...c.jugadores,...rivales]) {
      if (p.declaracion !== undefined && (!Array.isArray(p.declaracion) || p.declaracion.some(r => !r || typeof r !== 'object'))) return ['Declaración inválida del dorsal ' + p.id];
    }
    for (const p of [...c.jugadores,...rivales]) for (const r of p.declaracion || []) {
      if (!tipos.has(r.t) || r.j !== p.id) errores.push('Restricción inválida del dorsal ' + p.id);
      if (['zona', 'noZona'].includes(r.t)) { if (!ZONAS[r.z]) errores.push('Zona desconocida: ' + r.z); }
      else if (!todos.includes(r.ref) || r.ref === r.j) errores.push('Referencia inválida del dorsal ' + p.id);
      if (['filas', 'columnas'].includes(r.t) && (!Number.isInteger(r.d) || !r.d || Math.abs(r.d) >= N)) errores.push('Distancia inválida');
    }
    if (c.tipo && !TIPOS[c.tipo]) errores.push('Tipo de caso desconocido');
    return [...new Set(errores)];
  }

  // Propagación por rondas simultáneas. Las eliminaciones siempre leen la ronda
  // anterior; reordenar jugadores o declaraciones no cambia el resultado.
  function propagar(c, responsable) {
    const ids = [...activos(c)].sort((a,b)=>String(a).localeCompare(String(b))), propios=c.ids, dom = {};
    for (const id of ids) dom[id] = new Set(dominio(c,id));
    const orden = ids.filter(id=>dom[id].size===1), rondas = orden.map(()=>0), traza = [];
    let ronda = 0, momentoResponsable = null;
    const libre = (id,a,otro,b) => compatibles(c,id,a,otro,b);
    for (; ronda < 100;) {
      ronda++;
      const next = Object.fromEntries(ids.map(id => [id, new Set(dom[id])])), motivos = Object.fromEntries(ids.map(id => [id, new Set()]));
      let cambio = false;
      const quitar = (id, i, razon) => { if (next[id].delete(i)) { cambio = true; motivos[id].add(razon); } };
      if (responsable !== undefined) for (const id of propios) for (const i of dom[id])
        if (c.contactoIdx.includes(i) !== (id === responsable)) quitar(id, i, 'Hipótesis de responsable y zona clave');
      for (const r of c.restricciones) {
        if (c.mentiroso && r.de === responsable) continue;
        for (const a of dom[r.j]) {
          const ok = r.ref === undefined ? evaluar(r, { [r.j]: a }) : [...dom[r.ref]].some(b => libre(r.j,a,r.ref,b) && evaluar(r, { [r.j]: a, [r.ref]: b }));
          if (!ok) quitar(r.j, a, 'Declaración de ' + nombre(c, r.de));
        }
        if (r.ref !== undefined) for (const b of dom[r.ref])
          if (![...dom[r.j]].some(a => libre(r.j,a,r.ref,b) && evaluar(r, { [r.j]: a, [r.ref]: b }))) quitar(r.ref, b, 'Declaración de ' + nombre(c, r.de));
      }
      // Si una declaración compuesta es falsa, al menos una de sus partes es falsa.
      // Se buscan soportes locales de esa declaración, no soluciones completas.
      if (c.mentiroso && responsable !== undefined) {
        const reglas = c.restricciones.filter(r => r.de === responsable);
        const variables = [...new Set(reglas.flatMap(r => r.ref === undefined ? [r.j] : [r.j, r.ref]))];
        const soporte = Object.fromEntries(variables.map(id => [id, new Set()])), pos = {};
        (function visitar(k) {
          if (k === variables.length) {
            if (reglas.length && !reglas.every(r => evaluar(r, pos))) for (const id of variables) soporte[id].add(pos[id]);
            return;
          }
          const id = variables[k];
          for (const i of dom[id]) if (Object.entries(pos).every(([otro,j]) => libre(id,i,otro,j))) { pos[id] = i; visitar(k + 1); delete pos[id]; }
        })(0);
        if (!reglas.length) return { resuelto: false, contradiccion: true, motivo: 'El responsable no tiene una declaración falsa', orden, rondas, traza };
        for (const id of variables) for (const i of dom[id]) if (!soporte[id].has(i)) quitar(id, i, 'La declaración del responsable debe ser falsa');
      }
      // Parejas: toda posición necesita alguna posición compatible de cada compañero.
      for (const id of ids) for (const otro of ids) if (otro !== id)
        for (const i of dom[id]) if (![...dom[otro]].some(j => libre(id,i,otro,j))) quitar(id, i, 'Fila y columna reservadas para ' + nombre(c, otro));
      // Subconjuntos de Hall para cada eje: k jugadores en k filas/columnas
      // reservan esas filas/columnas. Evita depender del orden del bucle.
      for (const eje of [row, col]) for (let mask = 1; mask < (1 << propios.length); mask++) {
        const grupo = propios.filter((_, k) => mask >> k & 1), valores = new Set(grupo.flatMap(id => [...dom[id]].map(eje)));
        if (valores.size < grupo.length) return { resuelto: false, contradiccion: true, motivo: 'No caben los jugadores en filas o columnas distintas', orden, rondas, traza };
        if (valores.size === grupo.length && grupo.length < propios.length) for (const id of propios) if (!grupo.includes(id))
          for (const i of dom[id]) if (valores.has(eje(i))) quitar(id, i, 'Filas o columnas reservadas por otros compañeros');
      }
      const puede = propios.filter(id => [...dom[id]].some(i => c.contactoIdx.includes(i)));
      const seguro = propios.filter(id => dom[id].size && [...dom[id]].every(i => c.contactoIdx.includes(i)));
      if (!puede.length || seguro.length > 1) return { resuelto: false, contradiccion: true, motivo: 'La zona clave no puede contener exactamente un jugador', orden, rondas, traza };
      if (puede.length === 1) for (const i of dom[puede[0]]) if (!c.contactoIdx.includes(i)) quitar(puede[0], i, 'Solo este jugador puede ocupar la zona clave');
      if (seguro.length === 1) for (const id of propios) if (id !== seguro[0]) for (const i of c.contactoIdx) quitar(id, i, 'La zona clave ya tiene un único responsable');
      for (const id of ids) if (next[id].size < dom[id].size) traza.push({ ronda, id, antes: [...dom[id]], despues: [...next[id]], motivos: [...motivos[id]] });
      for (const id of ids) dom[id] = next[id];
      if (ids.some(id => !dom[id].size)) return { resuelto: false, contradiccion: true, motivo: 'Las declaraciones dejan a un jugador sin casillas', orden, rondas, traza };
      const candidatos = propios.filter(id => [...dom[id]].some(i => c.contactoIdx.includes(i)));
      if (momentoResponsable === null && candidatos.length === 1) momentoResponsable = ronda;
      for (const id of ids) if (dom[id].size === 1 && !orden.includes(id)) { orden.push(id); rondas.push(ronda); }
      if (!cambio) break;
    }
    const completa = ids.every(id => dom[id].size === 1), pos = Object.fromEntries(ids.map(id => [id, [...dom[id]][0]]));
    return { resuelto: completa && valida(c, pos), orden, rondas, dom, traza, momentoResponsable, rondasTotales: Math.max(...rondas), contradiccion: false };
  }
  function deducir(c) {
    if (!c.mentiroso) return propagar(c);
    const hipotesis = [], viables = [];
    for (const id of [...c.ids].sort((a, b) => a - b)) {
      const d = propagar(c, id);
      hipotesis.push({ id, descartada: !!d.contradiccion, motivo: d.motivo || 'La hipótesis aún es compatible' });
      if (!d.contradiccion) viables.push({ id, d });
    }
    if (viables.length === 1) return { ...viables[0].d, hipotesis, mentiroso: true, metodo: 'Descarte de responsables por contradicción local' };
    return { resuelto: false, orden: [c.fijo.id], rondas: [0], rondasTotales: 0, hipotesis, mentiroso: true, motivo: 'La propagación no distingue todas las hipótesis' };
  }

  function analizar(c) {
    const problemas = validarEstructura(c);
    const informe = { unica: false, solucion: null, problemas };
    if (problemas.length) return informe;
    const todas = soluciones(c, null, 2);
    informe.unica = todas.length === 1; informe.solucion = todas[0] || null;
    if (!informe.unica) { problemas.push(todas.length ? 'Hay más de una solución' : 'No tiene solución'); return informe; }
    const decl = [...activos(c)].sort((a,b)=>String(a).localeCompare(String(b))).filter(id => c.restricciones.some(r => r.de === id));
    informe.culpable = culpableDe(c, todas[0]);
    informe.sobran = decl.filter(id => soluciones(c, new Set(decl.filter(x => x !== id)), 2).length === 1);
    let minimo = decl.length;
    // Incluye el conjunto vacío: una zona o dato inicial no debe delatar al autor.
    for (let m = 0; m < 1 << decl.length; m++) {
      const sub = decl.filter((_, k) => m >> k & 1);
      if (sub.length >= minimo) continue;
      const contraejemplo = soluciones(c, new Set(sub), 1, {}, informe.culpable);
      if (!contraejemplo.length) minimo = sub.length;
    }
    const d = deducir(c);
    informe.declaracionesParaCulpable = minimo; informe.totalDeclaraciones = decl.length;
    informe.sinTantear = d.resuelto; informe.ordenDeduccion = d.orden; informe.rondas = d.rondasTotales;
    informe.momentoResponsable = d.momentoResponsable ?? null;
    // La garantía editorial se expresa en pistas necesarias, no en el orden de
    // la lista de jugadores ni en una excepción para el modo mentiroso.
    informe.culpableAlFinal = minimo >= Math.max(1, decl.length - 1);
    if (informe.sobran.length) problemas.push('Sobran declaraciones: ' + informe.sobran.map(id => nombre(c, id)).join(', '));
    if (!d.resuelto) problemas.push('No se resuelve con el método lógico admitido, sin tantear');
    if (!informe.culpableAlFinal) problemas.push(`El responsable se sabe con solo ${minimo} de ${decl.length} declaraciones`);
    informe.dificultad = c.mentiroso ? 'Difícil' : informe.rondas <= 4 ? 'Fácil' : informe.rondas <= 7 ? 'Media' : 'Difícil';
    informe.metodo = d.metodo || 'Propagación simultánea de candidatos';
    return informe;
  }

  // Una pista gradual no mueve camisetas: el jugador conserva la decisión.
  function ayuda(c, pos, nivel = 0) {
    const d = deducir(c), solucion = soluciones(c, null, 1)[0];
    if (!solucion) return { texto: 'Este caso necesita revisión.', referencias: [] };
    const mal = activos(c).find(id => pos[id] !== undefined && pos[id] !== solucion[id]);
    if (mal !== undefined) return { texto: 'Revisa la posición de ' + nombre(c, mal) + ' con su declaración antes de continuar.', referencias: [mal] };
    const responsable = culpableDe(c, solucion), pendientes = d.orden.filter(id => id !== c.fijo.id && pos[id] !== solucion[id]);
    const id = pendientes.find(id => id !== responsable) ?? pendientes[0];
    if (id === undefined) return { texto: 'La escena está completa. Compruébala y observa la zona clave.', referencias: [] };
    const rs = c.restricciones.filter(r => r.j === id || r.ref === id), refs = [...new Set([id, ...rs.map(r => r.de)])];
    if (nivel === 0) return { texto: c.pistaInicial || 'Cruza las declaraciones de ' + refs.map(x => nombre(c, x)).join(' y ') + '.', referencias: refs };
    if (nivel === 1) {
      if (c.mentiroso) {
        const h = d.hipotesis?.find(h => h.descartada && h.id !== responsable);
        return { texto: h ? `Prueba por contradicción con ${nombre(c, h.id)}: ${h.motivo.toLowerCase()}. Esa hipótesis no encaja.` : 'Solo la declaración del responsable es falsa; comprueba qué relaciones se contradicen al situarlo en la zona.', referencias: h ? [h.id] : refs };
      }
      const paso = d.traza?.find(t => t.id === id && t.despues.length && t.motivos.some(m => m.startsWith('Declaración')));
      if (paso) {
        const filas = [...new Set(paso.despues.map(row))].sort(), cols = [...new Set(paso.despues.map(col))].sort();
        const antesF = new Set(paso.antes.map(row)), antesC = new Set(paso.antes.map(col));
        const eliminadasF = [...antesF].filter(r => !filas.includes(r)), eliminadasC = [...antesC].filter(k => !cols.includes(k));
        const detalle = eliminadasF.length ? 'quedan descartadas las filas ' + eliminadasF.map(r => r + 1).join(', ') : eliminadasC.length ? 'quedan descartadas las columnas ' + eliminadasC.map(k => COLS[k]).join(', ') : 'se reducen sus casillas posibles';
        return { texto: `${paso.motivos.join('; ')}: para ${nombre(c, id)} ${detalle}. Relaciónalo con las camisetas ya colocadas.`, referencias: refs };
      }
      return { texto: 'Usa las filas y columnas que ya ocupan los compañeros mencionados en su declaración.', referencias: refs };
    }
    return { texto: `${nombre(c, id)} estaba en ${coord(solucion[id])}. Comprueba cómo encaja con su declaración.`, referencias: [id], revela: true };
  }

  return { para: crearMotor, activos, clave, compatibles, iniciales, dominio, nombre, validarAcusacion, N, TIPOS, rellenar, valida, row, col, coord, cell, ZONAS, evaluar, textoRestriccion, preparar, soluciones, deducir, analizar, culpableDe, hoyISO, fechaValida, siguienteFecha, validarEstructura, ayuda };
});
