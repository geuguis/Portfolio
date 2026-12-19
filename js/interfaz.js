const prefiereMovimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esPantallaPequena = window.innerWidth < 700;

(function() {
  const anioActual = new Date().getFullYear();
  document.querySelectorAll('.js-year').forEach(function(el) {
    el.textContent = anioActual;
  });
})();

(function() {
  if (prefiereMovimientoReducido) return;

  const lienzoParticulas = document.getElementById('overlay-particles');
  const contexto = lienzoParticulas.getContext('2d');
  let particulas = [];
  let cuadroAnimacion;

  function ajustarTamano() {
    lienzoParticulas.width = window.innerWidth;
    lienzoParticulas.height = window.innerHeight;
  }
  ajustarTamano();
  window.addEventListener('resize', ajustarTamano);

  const coloresParticulas = ['#95d5b2','#b7e4c7','#d8f3dc','#74c69d','#52b788'];

  function crearParticula() {
    const a = 0.08 + Math.random() * 0.18;
    return {
      x: Math.random() * lienzoParticulas.width,
      y: Math.random() * lienzoParticulas.height,
      r: 1.2 + Math.random() * 2.8,
      color: coloresParticulas[Math.floor(Math.random() * coloresParticulas.length)],
      alpha: a,
      baseAlpha: a,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.3,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.008 + Math.random() * 0.012
    };
  }

  const totalParticulas = esPantallaPequena ? 25 : 55;
  for (let i = 0; i < totalParticulas; i++) particulas.push(crearParticula());

  function dibujarParticulas() {
    contexto.clearRect(0, 0, lienzoParticulas.width, lienzoParticulas.height);
    particulas.forEach(p => {
      p.wobble += p.wobbleSpeed;
      p.x += p.vx + Math.sin(p.wobble) * 0.18;
      p.y += p.vy;
      if (p.y < -10) { p.y = lienzoParticulas.height + 10; p.x = Math.random() * lienzoParticulas.width; }
      p.alpha += (p.baseAlpha - p.alpha) * 0.1;
      contexto.beginPath();
      contexto.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      contexto.fillStyle = p.color;
      contexto.globalAlpha = p.alpha;
      contexto.fill();
      contexto.globalAlpha = 1;
    });
    cuadroAnimacion = requestAnimationFrame(dibujarParticulas);
  }

  cuadroAnimacion = requestAnimationFrame(function () {
    cuadroAnimacion = requestAnimationFrame(dibujarParticulas);
  });

  const pantallaEntrada = document.getElementById('entry-overlay');

  const observadorEntrada = new MutationObserver(() => {
    if (pantallaEntrada.classList.contains('hidden')) {
      cancelAnimationFrame(cuadroAnimacion);
      contexto.clearRect(0, 0, lienzoParticulas.width, lienzoParticulas.height);
    }
  });
  observadorEntrada.observe(pantallaEntrada, { attributes: true, attributeFilter: ['class'] });
})();

(function () {
  const jardinPlantas = document.getElementById('bpGarden');
  if (!jardinPlantas) return;

  const plantillaPlanta = `
    <g class="bp__branch" data-px="152.21" data-py="248.99" data-tx="48" data-ty="90" data-max="4.2" style="transform-origin: 152.21px 248.99px">
      <path class="bp__stalk bp__stalk--main bp__stroke--green" clip-path="url(#bp__stalk-shape--01-a)" d="M152.21,248.99C151.23,175.5,131.32,96.52,69.9,82.84c-37.38-8.32-49.43,8.14-49.43,8.14"/>
      <g transform="translate(-143, 24)"><g class="bp__flower-group" style="transition-delay: 2.35s"><use href="#bp__petals" class="bp__fill--blue"/><use href="#bp__center" class="bp__flower--b bp__fill--orange"/></g></g>
      <g class="bp__branch" data-px="142.23" data-py="168.82" data-tx="77" data-ty="149" data-max="5.8" style="transform-origin: 142.23px 168.82px">
        <path class="bp__stalk bp__stalk--sub bp__stroke--green" clip-path="url(#bp__stalk-shape--01-b)" d="M142.23,168.82c0,0-28.22-41.32-71.65-17.54"/>
        <g transform="translate(-90, 87)"><g class="bp__flower-group" style="--f-scale: 0.8; transition-delay: 2.05s"><use href="#bp__petals" class="bp__fill--orange"/><use href="#bp__center" class="bp__flower--b bp__fill--blue"/></g></g>
      </g>
      <g class="bp__branch" data-px="129.45" data-py="134.08" data-tx="167" data-ty="62" data-max="5.8" style="transform-origin: 129.45px 134.08px">
        <path class="bp__stalk bp__stalk--sub bp__stroke--green" clip-path="url(#bp__stalk-shape--01-c)" d="M129.45,134.08c0,0-10.42-42.56,37.64-71.71"/>
        <g transform="translate(0, 0)"><g class="bp__flower-group" style="transition-delay: 1.85s"><use href="#bp__petals" class="bp__fill--blue"/><use href="#bp__center" class="bp__flower--b bp__fill--orange"/></g></g>
      </g>
    </g>

    <g class="bp__branch" data-px="152.21" data-py="248.99" data-tx="280" data-ty="78" data-max="3.8" style="transform-origin: 152.21px 248.99px">
      <path class="bp__stalk bp__stalk--main bp__stroke--green-lighter" clip-path="url(#bp__stalk-shape--02-a)" d="M152.21,248.99c-0.55-22.47,1.07-45.07,5.49-67.13c4.07-20.28,10.54-40.29,20.59-58.43c9.06-16.36,21.21-31.2,36.74-41.8c18.08-12.34,40.13-18.2,61.92-17.93c19.69,0.25,39.14,5.35,57,13.49c1.75,0.8,3.49,1.63,5.21,2.49"/>
      <g transform="translate(170, 16)"><g class="bp__flower-group" style="transition-delay: 2.2s"><use href="#bp__petals" class="bp__fill--orange"/><use href="#bp__center" class="bp__flower--b bp__fill--blue"/></g></g>
      <g class="bp__branch" data-px="170.29" data-py="140.01" data-tx="135" data-ty="66" data-max="5.8" style="transform-origin: 170.29px 140.01px">
        <path class="bp__stalk bp__stalk--sub bp__stroke--green-lighter" clip-path="url(#bp__stalk-shape--02-b)" d="M170.29,140.01c0,0,9.06-46.47-39-77.63"/>
        <g transform="translate(-32, 4)"><g class="bp__flower-group" style="--f-scale: 0.8; transition-delay: 1.95s"><use href="#bp__petals" class="bp__fill--green"/><use href="#bp__center" class="bp__flower--b bp__fill--orange"/></g></g>
      </g>
    </g>

    <g class="bp__branch" data-px="152.21" data-py="248.99" data-tx="240" data-ty="55" data-max="4.0" style="transform-origin: 152.21px 248.99px">
      <path class="bp__stalk bp__stalk--main bp__stroke--green-light" clip-path="url(#bp__stalk-shape--03-a)" d="M152.21,248.99c0-28.02,8.33-54.97,27.52-75.82c22.39-24.31,53.95-35.09,80.8-53.24c17.5-11.83,35.64-27.29,39.07-49.34c3.04-19.55-4.69-37.93-21.46-48.71c-18.74-12.05-42.87-11.18-61.03,1.56c-2.68,1.88-5.2,3.96-7.57,6.22"/>
      <g transform="translate(43, -34)"><g class="bp__flower-group" style="--f-scale: 0.8; transition-delay: 2.0s"><use href="#bp__petals" class="bp__fill--orange"/><use href="#bp__center" class="bp__flower--b bp__fill--blue"/></g></g>
      <g class="bp__branch" data-px="162.2" data-py="199.3" data-tx="238" data-ty="173" data-max="5.8" style="transform-origin: 162.2px 199.3px">
        <path class="bp__stalk bp__stalk--sub bp__stroke--green-light" clip-path="url(#bp__stalk-shape--03-b)" d="M162.2,199.3c0,0,24.79-39.37,79.21-24.34"/>
        <g transform="translate(71, 111)"><g class="bp__flower-group" style="transition-delay: 2.25s"><use href="#bp__petals" class="bp__fill--blue"/><use href="#bp__center" class="bp__flower--b bp__fill--orange"/></g></g>
      </g>
    </g>
  `;

  const plantas = Array.prototype.slice.call(jardinPlantas.querySelectorAll('.bp-plant'));
  plantas.forEach(function (svg) {
    svg.innerHTML = plantillaPlanta;
  });

  function reiniciarTallos() {
    plantas.forEach(function (svg) {
      svg.classList.remove('is-blooming');
      svg.querySelectorAll('.bp__stalk').forEach(function (el) {
        const len = el.getTotalLength();
        el.style.transition = 'none';
        el.style.strokeDasharray = len;
        el.style.strokeDashoffset = len;
      });
    });
  }

  reiniciarTallos();

  window.startFlowers = function () {
    reiniciarTallos();
    jardinPlantas.getBoundingClientRect();
    plantas.forEach(function (svg, pIdx) {
      const retrasoBase = pIdx * 0.26;
      svg.querySelectorAll('.bp__stalk').forEach(function (el, i) {
        const esRamaSecundaria = el.classList.contains('bp__stalk--sub');
        const duracion = esRamaSecundaria ? '2.5s' : '3.2s';
        const retraso = retrasoBase + (esRamaSecundaria ? 0.55 + i * 0.1 : i * 0.12);
        el.style.transition = 'stroke-dashoffset ' + duracion + ' cubic-bezier(0.16, 1, 0.3, 1) ' + retraso.toFixed(2) + 's';
        el.style.strokeDashoffset = '0';
      });
      setTimeout(function () {
        svg.classList.add('is-blooming');
      }, retrasoBase * 1000);
    });
  };

  if (prefiereMovimientoReducido) return;

  const nodosRama = [];
  plantas.forEach(function (svg) {
    svg.querySelectorAll('.bp__branch').forEach(function (el) {
      nodosRama.push({
        svg: svg,
        el: el,
        px: parseFloat(el.getAttribute('data-px')),
        py: parseFloat(el.getAttribute('data-py')),
        tx: parseFloat(el.getAttribute('data-tx')),
        ty: parseFloat(el.getAttribute('data-ty')),
        max: parseFloat(el.getAttribute('data-max')) || 4.5,
        spx: 0,
        spy: 0,
        stx: 0,
        sty: 0,
        detSign: 1,
        angle: 0,
        vel: 0,
        target: 0
      });
    });
  });

  function actualizarCoordenadasPantalla() {
    nodosRama.forEach(function (b) {
      const matrizTransformacion = b.svg.getScreenCTM();
      if (!matrizTransformacion) return;
      b.spx = matrizTransformacion.a * b.px + matrizTransformacion.c * b.py + matrizTransformacion.e;
      b.spy = matrizTransformacion.b * b.px + matrizTransformacion.d * b.py + matrizTransformacion.f;
      b.stx = matrizTransformacion.a * b.tx + matrizTransformacion.c * b.ty + matrizTransformacion.e;
      b.sty = matrizTransformacion.b * b.tx + matrizTransformacion.d * b.ty + matrizTransformacion.f;
      const determinante = matrizTransformacion.a * matrizTransformacion.d - matrizTransformacion.b * matrizTransformacion.c;
      b.detSign = determinante < 0 ? -1 : 1;
    });
  }

  actualizarCoordenadasPantalla();
  window.addEventListener('resize', actualizarCoordenadasPantalla, { passive: true });

  let idAnimacion = null;
  let ultimoX = null;
  let ultimoY = null;
  let velSuaveX = 0;
  let velSuaveY = 0;

  function avanzarFisica() {
    let enMovimiento = false;
    for (let i = 0; i < nodosRama.length; i++) {
      const b = nodosRama[i];
      b.target *= 0.93;
      const fuerza = (b.target - b.angle) * 0.042;
      b.vel = (b.vel + fuerza) * 0.90;
      b.angle += b.vel;
      if (Math.abs(b.angle) > 0.008 || Math.abs(b.vel) > 0.008 || Math.abs(b.target) > 0.008) {
        enMovimiento = true;
        b.el.style.transform = 'rotate(' + b.angle.toFixed(2) + 'deg)';
      } else if (b.angle !== 0) {
        b.angle = 0;
        b.vel = 0;
        b.target = 0;
        b.el.style.transform = '';
      }
    }
    if (enMovimiento) {
      idAnimacion = requestAnimationFrame(avanzarFisica);
    } else {
      idAnimacion = null;
    }
  }

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    const mx = e.clientX;
    const my = e.clientY;
    const velBrutaX = ultimoX !== null ? Math.max(-22, Math.min(22, mx - ultimoX)) : 0;
    const velBrutaY = ultimoY !== null ? Math.max(-22, Math.min(22, my - ultimoY)) : 0;
    ultimoX = mx;
    ultimoY = my;
    velSuaveX = velSuaveX * 0.65 + velBrutaX * 0.35;
    velSuaveY = velSuaveY * 0.65 + velBrutaY * 0.35;

    let activado = false;
    const R = 145;

    for (let i = 0; i < nodosRama.length; i++) {
      const b = nodosRama[i];
      const dx = b.stx - b.spx;
      const dy = b.sty - b.spy;
      const longitudCuadrada = dx * dx + dy * dy;
      if (longitudCuadrada < 1) continue;

      const t = Math.max(0.18, Math.min(1, ((mx - b.spx) * dx + (my - b.spy) * dy) / longitudCuadrada));
      const cx = b.spx + t * dx;
      const cy = b.spy + t * dy;
      const distancia = Math.hypot(mx - cx, my - cy);

      if (distancia < R) {
        const atenuacion = 1 - distancia / R;
        const suavizado = atenuacion * atenuacion * (3 - 2 * atenuacion);
        const len = Math.sqrt(longitudCuadrada);
        const nx = -dy / len;
        const ny = dx / len;

        const desplazamientoLateral = ((mx - cx) * nx + (my - cy) * ny) / R;
        const separacionSuave = -Math.sin(desplazamientoLateral * Math.PI) * suavizado * b.max * 0.55;
        const brisa = ((velSuaveX * nx + velSuaveY * ny) * 0.22) * suavizado;
        const anguloDeseado = Math.max(-b.max, Math.min(b.max, (separacionSuave + brisa) * b.detSign * (0.45 + 0.55 * t)));

        b.target += (anguloDeseado - b.target) * 0.32;
        activado = true;
      }
    }

    if (activado && !idAnimacion) {
      idAnimacion = requestAnimationFrame(avanzarFisica);
    }
  }, { passive: true });
})();

(function () {
  var interruptorTema = document.getElementById('theme-switch');
  if (!interruptorTema) return;
  var raizDocumento = document.documentElement;
  var metaColorTema = document.querySelector('meta[name="theme-color"]');

  function esTemaOscuro() {
    return raizDocumento.getAttribute('data-theme') === 'dark';
  }

  function aplicarTema(dark) {
    if (dark) {
      raizDocumento.setAttribute('data-theme', 'dark');
    } else {
      raizDocumento.removeAttribute('data-theme');
    }
    if (metaColorTema) {
      metaColorTema.setAttribute('content', dark ? '#0f1512' : '#2d6a4f');
    }
    interruptorTema.checked = dark;
  }

  aplicarTema(esTemaOscuro());

  interruptorTema.addEventListener('change', function () {
    aplicarTema(interruptorTema.checked);
    try { localStorage.setItem('theme-v2', interruptorTema.checked ? 'dark' : 'light'); } catch (e) {}
  });
})();

(function () {
  const grupoDisponibilidad = document.getElementById('availabilityCluster');
  if (grupoDisponibilidad) {
    const etiquetas = Array.prototype.slice.call(grupoDisponibilidad.querySelectorAll('.avail-badge'));
    let etiquetaActiva = null;

    function actualizarEtiquetas() {
      etiquetas.forEach(function (b) {
        const estaEncima = b === etiquetaActiva;
        const estaAtenuada = etiquetaActiva !== null && !estaEncima;
        b.classList.toggle('is-hovered', estaEncima);
        b.classList.toggle('is-dimmed', estaAtenuada);
      });
    }

    etiquetas.forEach(function (badge) {
      badge.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        etiquetaActiva = badge;
        actualizarEtiquetas();
      });
      badge.addEventListener('pointerleave', function (e) {
        if (e.pointerType === 'touch') return;
        if (etiquetaActiva === badge) etiquetaActiva = null;
        actualizarEtiquetas();
      });
    });
  }
})();
