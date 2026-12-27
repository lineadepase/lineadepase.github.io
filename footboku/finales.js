/* Remates editoriales: solo se muestran después de resolver el caso.
   La revisión exacta evita aplicar una broma a otra edición de la jugada. */
(function(root) {
'use strict';
const remates = {
  1: 'He metido la pata. El café, por una vez, se ha quedado dentro.',
  2: 'Yo entendí que había que cerrar la tortilla. Lo de los espacios estaba debajo de una mancha.',
  3: 'Con tantas instrucciones elegí la única que nadie había dado: marcar en la nuestra.',
  4: 'La salida no ha sido limpia, pero el utilero ya tiene preparada la fregona.',
  5: 'Pensé que aquel delantero venía con invitación. Entró sin que nadie le pidiera el nombre.',
  6: 'La banda era de acceso libre. Lo de acompañar al visitante no venía en las condiciones.',
  7: 'El brazo lo levanté a tiempo. El resto del cuerpo no recibió el aviso.',
  8: 'La firma no era mía. La excusa sí. Esa la reconozco.',
  9: 'Oí «sal» y salí. Para la próxima pido una frase con sujeto y destino.',
  10: 'El banderín estaba torcido, pero el desvío me salió perfectamente recto. Hacia la nuestra.',
  11: 'Mi imán se movía solo. Yo, por desgracia, también.',
  12: 'Puse el pulgar al mensaje de «con calma». Me faltó avisar al balón.',
  13: 'En la radio daban calma en la banda. Yo seguí el pronóstico.',
  14: 'El presidente se quedó enganchado al asiento y yo a la protesta. El delantero fue el único que siguió.',
  15: 'Con la cuchara parecía que había menos distancia. Y más salsa.',
  16: 'En la foto salgo borroso. Ojalá el toque también hubiera salido así.',
  17: 'El presidente quería un balón histórico. Creo que se refería a otro tipo de recuerdo.',
  18: 'He visto el cartel de «se busca una marca». Me habría venido bien antes del córner.',
  19: 'Cuidé mis posesiones: botas, espinilleras, móvil. Se me escapó la que botaba.',
  20: 'El paraguas cubría media banda. Yo confié en que cubriera la otra media.',
  21: 'El cronista solo tuvo que añadir una interrogación. Yo voy a necesitar una pretemporada.',
  22: 'La palabra tachada era «demasiado». Iba justo antes de «valiente».',
  23: 'Pedí que no repitieran mi toque. Me pusieron otro café y lo repitieron igual.',
  24: 'La camiseta ya está en su montón. Mi marca sigue sin aparecer.',
  25: 'Cuando el míster aplaudió, pensé que el pase había acabado bien. No miré quién lo había recibido.',
  26: 'El delegado atendía al bocadillo y al centro. Yo llevaba una cosa menos y tampoco llegué.',
  27: 'La cuerda se quedó en el almacén. Yo tampoco salí de donde estaba.',
  28: 'Con la cuchara entendí la salida. Lo que no entendí fue cuándo había que volver.',
  29: 'Para el saludo del aniversario dije «a por otro año». No dije nada de regalarles otro gol.',
  30: 'Si levantamos acta, que conste que el imán no tiene agujetas y yo sí.',
  31: 'He cambiado la contraseña. Ahora es «NoPerderElBalon2». Por ir probando.',
  32: 'Cuando desplegaron lo de «cerramos todos juntos», el centro ya había pasado.',
  33: 'Estaba esperando el silbato de repuesto. Resulta que el del banquillo no cuenta.',
  34: 'En el plano de la lavandería había una salida clarísima. No llevaba de vuelta al área.',
  35: 'Si ponen una placa en el escaparate, prefiero que el nombre vaya por debajo del balón.',
  36: 'Mi asiento del autobús sí estaba asignado. Lo del delantero lo dejamos para luego.',
  37: 'La nota de «asegurar» sigue sujetando la puerta. Al balón no llegué a pegársela.',
  38: 'La taquilla cerró la ventanilla. A mí se me olvidó cerrar la banda.',
  39: 'En el mantel estaba en línea. El problema llegó cuando trajeron el postre.',
  40: 'La tabla del banquillo ya está reparada. El hueco que dejé necesita más tornillos.',
  41: 'Si el micrófono seguía abierto, que conste que yo también pedí azúcar. Lo otro ya lo han visto.',
  42: 'Hay doce petos y una marca menos. Esta vez las cuentas salen fatal.',
  43: 'El delegado apartó el café por seguridad. Yo debería haber apartado el balón.',
  44: 'Podemos acortar el himno. El centro habría que haberlo cortado antes.',
  45: 'En la foto oficial mantengo la línea de maravilla. Será porque ahí nadie corre.',
  46: 'La carpeta ya cierra. El hueco de mi salida, por lo visto, no.'
};
// Estas revisiones pertenecen al catálogo editorial original, no a futuros casos.
const revisiones = {
  "1": "ee7118ac88a18c480ae531d3b2a93842db4178282e7e6778150035f3672b5540",
  "2": "93511e0da7fce6b669c54d28ed05f3b3180f1d419b10ac8f002b01047a0d16f6",
  "3": "ac6635ad61be172876167dda70ed7a2b48efa880748f2ab08be80f5b615a433a",
  "4": "2aa33d6a2f6ae8972b9bf4b8401e0ecdf96d6ce716f2262c5fd770db6087bfa0",
  "5": "a07729974baa9985fc9ba763e0809263d00c533c457a2b9499307e2b759134f9",
  "6": "990649eac5af574b7043a57641b02bd4a33cc713ebbb4c27f11fb19f1322ba78",
  "7": "591258ae1cf14c9d65a149c0d18192b392783eeee935715d98b79e3fa1b4f272",
  "8": "27d8bac20f4beb1248d328832767286b4642a34ee9c54f7fcb9ae518f808ad1b",
  "9": "8ee19ed4b2a75d6ba3f11b58f630f74ec70e1f673b12e40f9338772a45c1f5df",
  "10": "2e0532729b853953d9c176b18efd1fb4a816701d2edabdd5de512961dab8ace5",
  "11": "f18090c9145371da9bb95f00c89413c6b1e216dcb2d09aca96b159a78f9de79f",
  "12": "04924ebe49963a1368ff40d2067eaa49ecdcbd81a4f48b24119cb3dd38d059e4",
  "13": "fe2fc65e0637d4185d1d3e5de82a91642c5a1ba1578ab5c2475c667bcb836b4c",
  "14": "3784f95d6cf891964a2221b4115a6a0b58c860a83324151b5f877e3ad82c9e93",
  "15": "2b70e41b28761640ee548bc72acd1e6a68af28bf5eee0695b12ed1e1978ec44b",
  "16": "76ef4baccc417d655e6cd1cb23091f68385e364e77b3b01fcf7c480179df8802",
  "17": "5a9c66fbf396528e8b59c31a0cc0e76864ee64a2f6fd0439a1008c1acef38710",
  "18": "817123dff90a043059b9b4ab8e876c6bd2f5a8bb175a8c7b35c06a8c6b16bb41",
  "19": "dae6d7d5059ced731caa3687a8eb778c4cbfc438380544d9437a41f74bae6de4",
  "20": "ddb2f30ce03d8eb981075ce445589d29e8dc314c458431034f172728134d3bfa",
  "21": "81c38232730581ffa7c51c0b9b9c7657579c4d68b0b8ce4811d186d0eb30aa4e",
  "22": "6d8596f34c06b2d119995a720217497520d53801c2efeec5e2df405b9d7b87af",
  "23": "523379ca25d1faf420ddd556adf5caedc0b0d0bd5389b848cbdc2ddad261a72f",
  "24": "32d9f3c8082875b1d9baadcc43c196a0147e6099ed62737b4f83d2caad2c9ad9",
  "25": "f4d5e6be7feef2a3c2ae5a228f3bbb9f2705343a571a799cda1b768c3649bb0b",
  "26": "eb7786172e710f7c7b26896dbcda73422655e416c40b0271538671c4a6a25082",
  "27": "2958bd8085d906dfc868ec0cecdbee403b60fd0448697354ef08feced2154421",
  "28": "ab5de6adb1b6e8170cc97b0ed440cab25bb5bd41d0dde3d1590ae465d1452813",
  "29": "a97bb0ff27d6c01b320f162b4ff94c7d03f77759cb27eb2c0d45d81408220cdb",
  "30": "c896d33ee05287ecc0ae1f46d5ff9f3bcd623675fa561f675b898861b3dd9052",
  "31": "7c2ec7291db30e52111afd75e2366e7d0551f7f30cda44f8ea02d89e4f84b51b",
  "32": "a15453423fbc48217d2850eca71e1e6bff86fb65360e6425c8cf91481bde2d0d",
  "33": "7745c45c2e45b488d868c9d770145256e12b6b31e234dcc8e7c4b60ff8f11cdb",
  "34": "e1ef71dcb1c0c37b67d57f8c74c2e33217a5efa99665619937b19bb4f659ace2",
  "35": "80f80db4d8fac5489c3b08242b1e161c099203a73171dc3dc07abeab362b1593",
  "36": "afcdb7a984f376d9b015277a6fce2164acd4c0a3643755ce4cf184be49ce5908",
  "37": "603d1251038630a5b3e0b02ce879e08f49bd7054bf377b42bb11b654cb6258b2",
  "38": "a593ae0470ea85e5ae1cfba3104e48cad413d45de75f327fa605e6361403b25a",
  "39": "29201223eabc87c12eaa475c268cdd7974b0b575452166e271a57078463e3106",
  "40": "ffb9d1bf3b3849810f89924fe0cfa0942419844c5b833039ac1a45c5023d213d",
  "41": "34236b3dbd0ac2c4bf303e338ad18ab44db7f181e5f2421146a1f5c4c2c2ca42",
  "42": "59323d0ff8030caa460117e6c6d1aa5af2731486aeac929a95946bb5534339c9",
  "43": "4753445f6b8c6d3d620744e8e9b3ee80c1026361581015d94701134dc5a7c66b",
  "44": "6e7f733d0e7c602cda513dfcacf99858524e83eae07460e928e323026db67d26",
  "45": "0f91cc8a7682762e30144c6a0793de2d45d3d75bafe37a142aef6199e2a86be1",
  "46": "c8bc8c4fba9d74be074477b3126d6b5fff37050fa9a0ac3346a0d6f91d5c4e26"
};
function excusa(caso, jugador) {
  if (caso.excusa) return caso.excusa;
  if (Object.hasOwn(revisiones, caso.numero) && revisiones[caso.numero] === caso.revision) return remates[caso.numero];
  return jugador?.excusas?.length ? jugador.excusas[caso.numero % jugador.excusas.length] : '';
}
function pendiente(casos, actual, hoy, resueltos) {
  const abiertos = casos.filter(c => c.fecha <= hoy && c.numero !== actual.numero && !resueltos[c.numero])
    .sort((a,b) => a.fecha.localeCompare(b.fecha));
  return abiertos.find(c => c.fecha > actual.fecha) || abiertos[0] || null;
}
const api = {excusa, pendiente};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.FootbokuFinales = api;
})(typeof window !== 'undefined' ? window : globalThis);
