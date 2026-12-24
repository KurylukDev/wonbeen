const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const duracion = (milisegundos) => (reducirMovimiento ? 1 : milisegundos);

/* ---------- Elementos de la página ---------- */
const cuerpo = document.body;
const regalo = document.getElementById('regalo');
const tapa = document.querySelector('.tapa');
const brillo = document.querySelector('.brillo');
const corazon = document.querySelector('.corazon');
const latido = document.querySelector('.latido');
const surfista = document.querySelector('.surfista');
const olaFondo = document.querySelector('.ola-fondo');
const olaFrente = document.querySelector('.ola-frente');
const lienzoEstrellas = document.getElementById('estrellas');
const lienzoFuegos = document.getElementById('fuegos');
const dibujoEstrellas = lienzoEstrellas.getContext('2d');
const dibujoFuegos = lienzoFuegos.getContext('2d');

/* ---------- Colores: se leen de estilos.css ---------- */
const estiloRaiz = getComputedStyle(document.documentElement);
const leerColor = (nombre) => estiloRaiz.getPropertyValue(nombre).trim();
const coloresFuegos = [
  '--fuego-celeste', '--fuego-blanco', '--fuego-rosa', '--fuego-dorado',
  '--fuego-violeta', '--fuego-rojo', '--fuego-verde',
].map(leerColor);
const colorBlanco = leerColor('--fuego-blanco');
const colorEstrella = leerColor('--estrella');

/* ---------- Tamaño de los lienzos ---------- */
let ancho = 0;
let alto = 0;

function ajustarLienzos() {
  const densidad = window.devicePixelRatio || 1;
  ancho = window.innerWidth;
  alto = window.innerHeight;
  [lienzoEstrellas, lienzoFuegos].forEach((lienzo) => {
    lienzo.width = ancho * densidad;
    lienzo.height = alto * densidad;
    lienzo.getContext('2d').setTransform(densidad, 0, 0, densidad, 0, 0);
  });
}
window.addEventListener('resize', ajustarLienzos);
ajustarLienzos();

/* =====================================================
   Animaciones del regalo (se abren y se cierran al revés)
   ===================================================== */
function crearAnimacion(elemento, fotogramas, opciones) {
  const animacion = elemento.animate(fotogramas, { fill: 'both', ...opciones });
  animacion.pause();
  return animacion;
}

const animacionTapa = crearAnimacion(
  tapa,
  [
    { transform: 'translate(0px, 0px) rotate(0deg)' },
    { transform: 'translate(34px, -52px) rotate(24deg)' },
  ],
  { duration: duracion(700), easing: 'cubic-bezier(.3, 1.3, .5, 1)' }
);

const animacionBrillo = crearAnimacion(
  brillo,
  [{ opacity: 0 }, { opacity: 1 }],
  { duration: duracion(600), delay: duracion(200) }
);

const animacionCorazon = crearAnimacion(
  corazon,
  [
    { opacity: 0, transform: 'scale(0) translateY(60px)' },
    { opacity: 1, transform: 'scale(1) translateY(0px)' },
  ],
  { duration: duracion(900), delay: duracion(550), easing: 'cubic-bezier(.2, 1.4, .4, 1)' }
);

const animacionLatido = latido.animate(
  [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }],
  { duration: 1600, delay: 1600, iterations: Infinity, easing: 'ease-in-out' }
);
animacionLatido.pause();

function reproducirRegalo(abrir) {
  [animacionTapa, animacionBrillo, animacionCorazon].forEach((animacion) => {
    animacion.playbackRate = abrir ? 1 : -1;
    animacion.play();
  });
  if (abrir && !reducirMovimiento) {
    animacionLatido.currentTime = 0;
    animacionLatido.play();
  } else {
    animacionLatido.pause();
    animacionLatido.currentTime = 0;
  }
}

/* =====================================================
   Animaciones del paisaje (siempre en movimiento)
   ===================================================== */
function moverPaisaje() {
  if (reducirMovimiento) return;
  const moverOla = (ola, milisegundos, direccion) => ola.animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }],
    { duration: milisegundos, iterations: Infinity, easing: 'linear', direction: direccion }
  );
  moverOla(olaFondo, 18000, 'reverse');
  moverOla(olaFrente, 11000, 'normal');

  surfista.animate(
    [{ transform: 'translateX(-140px)' }, { transform: `translateX(${ancho}px)` }],
    { duration: 16000, iterations: Infinity, easing: 'linear' }
  );
  surfista.querySelector('svg').animate(
    [
      { transform: 'translateY(0px) rotate(0deg)' },
      { transform: 'translateY(-6px) rotate(-3deg)' },
      { transform: 'translateY(0px) rotate(0deg)' },
    ],
    { duration: 2200, iterations: Infinity, easing: 'ease-in-out' }
  );
}

/* ---------- Luces que titilan ---------- */
function crearGuirnalda() {
  const guirnalda = document.querySelector('.luces');
  const cantidad = Math.max(8, Math.round(ancho / 46));
  for (let i = 0; i < cantidad; i++) {
    const foco = document.createElement('span');
    foco.className = 'foco';
    guirnalda.appendChild(foco);
  }
}

function hacerTitilar(focos, retrasoPorFoco) {
  if (reducirMovimiento) return;
  focos.forEach((foco, posicion) => {
    foco.animate(
      [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }],
      { duration: 1800, delay: posicion * retrasoPorFoco, iterations: Infinity, easing: 'ease-in-out' }
    );
  });
}

/* ---------- Estrellas del cielo ---------- */
const cantidadEstrellas = reducirMovimiento ? 30 : 90;
const estrellas = Array.from({ length: cantidadEstrellas }, () => ({
  x: Math.random() * ancho,
  y: Math.random() * alto * 0.75,
  radio: 0.6 + Math.random() * 1.4,
  fase: Math.random() * 6.3,
}));

function dibujarEstrellas(tiempo) {
  dibujoEstrellas.clearRect(0, 0, ancho, alto);
  dibujoEstrellas.fillStyle = colorEstrella;
  estrellas.forEach((estrella) => {
    const titileo = 0.5 + 0.5 * Math.sin(tiempo / 700 + estrella.fase);
    dibujoEstrellas.globalAlpha = reducirMovimiento ? 0.6 : 0.25 + 0.6 * titileo;
    dibujoEstrellas.beginPath();
    dibujoEstrellas.arc(estrella.x, estrella.y, estrella.radio, 0, Math.PI * 2);
    dibujoEstrellas.fill();
  });
  if (!reducirMovimiento) requestAnimationFrame(dibujarEstrellas);
}

/* =====================================================
   Fuegos artificiales
   ===================================================== */
let cohetes = [];
let chispas = [];
let temporizadorFuegos = null;
let cuadroFuegos = null;

function lanzarCohete() {
  const caja = regalo.getBoundingClientRect();
  if (caja.bottom < 0) return; // el regalo ya no se ve en pantalla
  const salidaX = caja.left + caja.width / 2;
  const salidaY = caja.top + caja.height * 0.3;
  const destinoX = ancho * (0.12 + Math.random() * 0.76);
  const destinoY = alto * (0.1 + Math.random() * 0.4);
  const cuadros = 38 + Math.random() * 14;
  cohetes.push({
    x: salidaX,
    y: salidaY,
    velocidadX: (destinoX - salidaX) / cuadros,
    velocidadY: (destinoY - salidaY) / cuadros,
    vida: cuadros,
    color: coloresFuegos[Math.floor(Math.random() * coloresFuegos.length)],
  });
}

function explotar(x, y, color) {
  const cantidad = reducirMovimiento ? 24 : 70;
  for (let i = 0; i < cantidad; i++) {
    const angulo = (Math.PI * 2 * i) / cantidad;
    const fuerza = 1.2 + Math.random() * 3.2;
    chispas.push({
      x, y,
      velocidadX: Math.cos(angulo) * fuerza,
      velocidadY: Math.sin(angulo) * fuerza,
      vida: 60 + Math.random() * 30,
      vidaTotal: 90,
      color: Math.random() < 0.7 ? color : colorBlanco,
    });
  }
}

function dibujarPunto(x, y, color) {
  dibujoFuegos.fillStyle = color;
  dibujoFuegos.beginPath();
  dibujoFuegos.arc(x, y, 2, 0, Math.PI * 2);
  dibujoFuegos.fill();
}

function dibujarFuegos() {
  // Se borra un poco en cada cuadro para dejar estela
  dibujoFuegos.globalCompositeOperation = 'destination-out';
  dibujoFuegos.fillStyle = 'rgba(0, 0, 0, 0.2)';
  dibujoFuegos.fillRect(0, 0, ancho, alto);
  dibujoFuegos.globalCompositeOperation = 'lighter';

  for (let i = cohetes.length - 1; i >= 0; i--) {
    const cohete = cohetes[i];
    cohete.x += cohete.velocidadX;
    cohete.y += cohete.velocidadY;
    cohete.vida--;
    dibujarPunto(cohete.x, cohete.y, cohete.color);
    if (cohete.vida <= 0) {
      explotar(cohete.x, cohete.y, cohete.color);
      cohetes.splice(i, 1);
    }
  }

  for (let i = chispas.length - 1; i >= 0; i--) {
    const chispa = chispas[i];
    chispa.velocidadX *= 0.97;
    chispa.velocidadY = chispa.velocidadY * 0.97 + 0.045; // la gravedad las baja
    chispa.x += chispa.velocidadX;
    chispa.y += chispa.velocidadY;
    chispa.vida--;
    dibujoFuegos.globalAlpha = Math.max(chispa.vida / chispa.vidaTotal, 0);
    dibujarPunto(chispa.x, chispa.y, chispa.color);
    if (chispa.vida <= 0) chispas.splice(i, 1);
  }
  dibujoFuegos.globalAlpha = 1;

  if (chispas.length || cohetes.length || temporizadorFuegos) {
    cuadroFuegos = requestAnimationFrame(dibujarFuegos);
  } else {
    cuadroFuegos = null;
    dibujoFuegos.clearRect(0, 0, ancho, alto);
  }
}

function comenzarFuegos() {
  lanzarCohete();
  setTimeout(lanzarCohete, 250);
  setTimeout(lanzarCohete, 500);
  temporizadorFuegos = setInterval(lanzarCohete, reducirMovimiento ? 1400 : 650);
  if (!cuadroFuegos) cuadroFuegos = requestAnimationFrame(dibujarFuegos);
}

function detenerFuegos() {
  clearInterval(temporizadorFuegos);
  temporizadorFuegos = null;
}

/* =====================================================
   Abrir y cerrar el regalo
   ===================================================== */
function alternarRegalo() {
  const abrir = !cuerpo.classList.contains('abierto');
  cuerpo.classList.toggle('abierto', abrir);
  regalo.setAttribute('aria-pressed', abrir);
  regalo.setAttribute(
    'aria-label',
    abrir ? 'Cerrar regalo / Close gift / 선물 닫기' : 'Abrir regalo / Open gift / 선물 열기'
  );
  reproducirRegalo(abrir);
  if (abrir) comenzarFuegos();
  else detenerFuegos();
}
regalo.addEventListener('click', alternarRegalo);

/* =====================================================
   Las frases del mensaje aparecen al bajar
   ===================================================== */
function mostrarFrase(frase) {
  frase.animate(
    [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0px)' }],
    { duration: 900, easing: 'ease', fill: 'forwards' }
  );
}

function prepararMensaje() {
  if (reducirMovimiento) return; // el CSS ya las deja visibles
  const frases = document.querySelectorAll('.carta p');
  if (!('IntersectionObserver' in window)) {
    frases.forEach(mostrarFrase);
    return;
  }
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      mostrarFrase(entrada.target);
      observador.unobserve(entrada.target);
    });
  }, { threshold: 0.4 });
  frases.forEach((frase) => observador.observe(frase));
}

/* ---------- Todo en marcha ---------- */
crearGuirnalda();
hacerTitilar(document.querySelectorAll('.luces .foco'), 230);
hacerTitilar(document.querySelectorAll('.escena .foco'), 200);
moverPaisaje();
requestAnimationFrame(dibujarEstrellas);
prepararMensaje();
