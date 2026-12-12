/* Tarjeta de resultado creada localmente: nunca incluye la solución. */
window.FootbokuCard = {
  create({number, date, time, hints, checks}) {
    const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return Promise.reject(new Error('Canvas no disponible'));
    ctx.fillStyle = '#f4efe3'; ctx.fillRect(0, 0, 1080, 1920);
    ctx.fillStyle = '#18392f'; ctx.fillRect(0, 0, 1080, 35);
    const text = (value, x, y, size, bold = false, color = '#18392f') => {
      ctx.fillStyle = color; ctx.font = `${bold ? '800' : '400'} ${size}px system-ui, sans-serif`; ctx.fillText(value, x, y);
    };
    text('LÍNEA DE PASE / EL RETO DIARIO', 85, 290, 27, true);
    text('Footboku', 78, 445, 132, true);
    text(`RETO #${String(number).padStart(3, '0')} · ${date}`, 85, 525, 31, true, '#15543d');
    ctx.fillStyle = '#15543d'; ctx.fillRect(85, 620, 910, 610);
    text('PARTIDO', 140, 740, 78, true, '#fffdf5');
    text('RESUELTO', 140, 840, 78, true, '#f5d25f');
    text(time, 140, 1020, 120, true, '#fffdf5');
    text(`${hints} ${hints === 1 ? 'ayuda' : 'ayudas'}`, 145, 1100, 36, false, '#fffdf5');
    text(`${checks} ${checks === 1 ? 'comprobación' : 'comprobaciones'}`, 145, 1160, 36, false, '#fffdf5');
    text(hints === 0 && checks === 0 ? 'Sin ayudas. Todo deducción.' : 'Un reto más en el vestuario.', 85, 1345, 37, true);
    text('¿Te apuntas al partido de hoy?', 85, 1440, 36);
    text('lineadepase.com/footboku/', 85, 1530, 39, true, '#15543d');
    text('Seis dorsales. Un nuevo tablero cada día.', 85, 1620, 29);
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No se pudo crear la imagen')), 'image/png'));
  }
};
