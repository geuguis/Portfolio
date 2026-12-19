(function () {
  const botonAbrirQr = document.getElementById('qrTreeBtn');
  const modalQr = document.getElementById('qrTreeModal');
  const botonCerrarQr = document.getElementById('qrModalClose');
  const contenedorLienzoQr = document.getElementById('qrCanvasWrap');
  const estadoQr = document.getElementById('qrStatus');
  const textoEstadoQr = document.getElementById('qrStatusText');
  const botonDescargarQr = document.getElementById('qrDownloadBtn');
  const selectorDestinoQr = document.getElementById('qrTargetSelect');
  const interruptorTema = document.getElementById('theme-switch');
  const vistaPortfolio = document.getElementById('portfolio-view');
  const envoltorioTema = document.querySelector('.theme-toggle');
  const reproductorMusica = document.getElementById('musicPlayer');

  if (!botonAbrirQr || !modalQr || !contenedorLienzoQr) return;

  let libreriasCargadas = false;
  let promesaLibrerias = null;
  let motorIniciado = false;
  let modalAbierto = false;
  let vistaPlana = false;
  let progresoTransicion = 0;
  let animDesde = 0;
  let animHasta = 0;
  let inicioAnimacion = 0;
  const DURACION_ANIMACION = 1650;
  let idAnimacionQr = null;

  let escena, camara, renderizador, grupoArbol, luzAmbiente, luzDireccional, luzHemisferica;
  let mallaHojas, mallaCesped, mallaCasillas, grupoTronco, basePedestal;
  const datosHojas = [];
  const datosCesped = [];
  let objetoAuxiliar = null;
  let frustumActual = 46;

  const COPAS_FOLLAJE = [
    { cx: 0.0, cz: 0.0, cy: 15.6, rx: 6.2, ry: 3.2, rz: 6.2 },
    { cx: -6.2, cz: -4.8, cy: 11.2, rx: 5.2, ry: 2.6, rz: 5.0 },
    { cx: 6.4, cz: -4.5, cy: 11.8, rx: 5.0, ry: 2.5, rz: 4.8 },
    { cx: -5.8, cz: 5.4, cy: 10.6, rx: 5.4, ry: 2.6, rz: 5.2 },
    { cx: 6.0, cz: 5.2, cy: 11.4, rx: 5.0, ry: 2.5, rz: 5.0 },
    { cx: -2.8, cz: 0.8, cy: 13.6, rx: 5.2, ry: 2.7, rz: 5.2 },
    { cx: 3.2, cz: -0.6, cy: 13.8, rx: 5.0, ry: 2.7, rz: 5.0 }
  ];

  function cargarScript(src, integrity) {
    return new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      if (integrity) {
        s.integrity = integrity;
        s.crossOrigin = 'anonymous';
      }
      s.onload = resolve;
      s.onerror = function (err) {
        s.remove();
        reject(err);
      };
      document.head.appendChild(s);
    });
  }

  function asegurarLibrerias() {
    if (libreriasCargadas && window.qrcode && window.THREE) return Promise.resolve();
    if (promesaLibrerias) return promesaLibrerias;
    const tareasCarga = [];
    if (!window.qrcode) {
      tareasCarga.push(cargarScript(
        'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
        'sha512-ZDSPMa/JM1D+7kdg2x3BsruQ6T/JpJo3jWDWkCZsP+5yVyp1KfESqLI+7RqB5k24F7p2cV7i2YHh/890y6P6Sw=='
      ));
    }
    if (!window.THREE) {
      tareasCarga.push(cargarScript(
        'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
        'sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ=='
      ));
    }
    promesaLibrerias = Promise.all(tareasCarga).then(function () {
      libreriasCargadas = true;
    }).catch(function (err) {
      promesaLibrerias = null;
      throw err;
    });
    return promesaLibrerias;
  }

  function aleatorioConSemilla(x, z, seed) {
    const n = Math.sin(x * 127.1 + z * 311.7 + (seed || 1) * 43.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function esModoOscuro() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function obtenerColoresTema() {
    return {
      sceneBg: esModoOscuro() ? 0x141d18 : 0xf6f1e7,
      leafPalette: [
        new THREE.Color(0x1b432c),
        new THREE.Color(0x245838),
        new THREE.Color(0x2f6e46),
        new THREE.Color(0x3f8554),
        new THREE.Color(0x569c66),
        new THREE.Color(0x74b57c)
      ],
      tilePalette: [
        new THREE.Color(0xf4efe4),
        new THREE.Color(0xefe9dc),
        new THREE.Color(0xf7f3e9)
      ]
    };
  }

  function iniciarMotor3D() {
    if (motorIniciado) return;
    motorIniciado = true;
    objetoAuxiliar = new THREE.Object3D();

    const w = contenedorLienzoQr.clientWidth || 420;
    const h = contenedorLienzoQr.clientHeight || 420;
    const relacionAspecto = w / h;

    escena = new THREE.Scene();
    escena.background = new THREE.Color(obtenerColoresTema().sceneBg);

    camara = new THREE.OrthographicCamera(
      -frustumActual * relacionAspecto / 2,
      frustumActual * relacionAspecto / 2,
      frustumActual / 2,
      -frustumActual / 2,
      0.1,
      1000
    );

    renderizador = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderizador.setSize(w, h);
    renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    contenedorLienzoQr.appendChild(renderizador.domElement);

    luzAmbiente = new THREE.AmbientLight(0xffffff, 0.48);
    escena.add(luzAmbiente);

    luzHemisferica = new THREE.HemisphereLight(0xfffdf7, 0x14261c, 0.28);
    escena.add(luzHemisferica);

    luzDireccional = new THREE.DirectionalLight(0xfff4e0, 0.62);
    luzDireccional.position.set(26, 54, 22);
    escena.add(luzDireccional);

    grupoArbol = new THREE.Group();
    escena.add(grupoArbol);

    construirArbolQr(selectorDestinoQr.value);
    actualizarTransicionEscena(progresoTransicion);
  }

  function asignarHojaACopa(dx, dz, c, r, s) {
    let mejorCopa = COPAS_FOLLAJE[0];
    let mejorPuntaje = Infinity;

    for (let i = 0; i < COPAS_FOLLAJE.length; i++) {
      const p = COPAS_FOLLAJE[i];
      const ndx = (dx - p.cx) / p.rx;
      const ndz = (dz - p.cz) / p.rz;
      const d2 = ndx * ndx + ndz * ndz + (aleatorioConSemilla(c, r, s + i * 7) - 0.5) * 0.25;
      if (d2 < mejorPuntaje) {
        mejorPuntaje = d2;
        mejorCopa = p;
      }
    }

    const angle = aleatorioConSemilla(c, r, s * 13 + 3) * Math.PI * 2;
    const factorRadio = Math.pow(aleatorioConSemilla(c, r, s * 29 + 7), 0.55);
    const xLocal = (dx - mejorCopa.cx) * 0.52 + Math.cos(angle) * mejorCopa.rx * 0.42 * factorRadio;
    const zLocal = (dz - mejorCopa.cz) * 0.52 + Math.sin(angle) * mejorCopa.rz * 0.42 * factorRadio;

    const radioNorm = Math.min(1, Math.hypot(xLocal / mejorCopa.rx, zLocal / mejorCopa.rz));
    const cupula = Math.sqrt(Math.max(0.08, 1 - radioNorm * radioNorm));
    const dispersionVertical = (aleatorioConSemilla(c, r, s * 41 + 11) - 0.38) * mejorCopa.ry * cupula;

    const x3D = mejorCopa.cx + xLocal;
    const z3D = mejorCopa.cz + zLocal;
    const y3D = mejorCopa.cy + cupula * mejorCopa.ry * 0.75 + dispersionVertical;

    return { x3D: x3D, y3D: y3D, z3D: z3D };
  }

  function agregarTramoRama(group, mat, x1, y1, z1, x2, y2, z2, rBottom, rTop) {
    const start = new THREE.Vector3(x1, y1, z1);
    const end = new THREE.Vector3(x2, y2, z2);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(rTop, rBottom, len, 10);
    geo.translate(0, len / 2, 0);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(start);
    mesh.lookAt(end);
    group.add(mesh);

    const joint = new THREE.Mesh(new THREE.SphereGeometry(rTop * 0.98, 8, 8), mat);
    joint.position.copy(end);
    group.add(joint);
  }

  function construirTronco() {
    const group = new THREE.Group();
    const materialCorteza = new THREE.MeshLambertMaterial({ color: 0x543824 });

    agregarTramoRama(group, materialCorteza, 0, 0.1, 0, -0.3, 2.8, 0.2, 2.3, 1.45);
    agregarTramoRama(group, materialCorteza, -0.3, 2.8, 0.2, 0.2, 6.2, -0.1, 1.42, 1.05);
    agregarTramoRama(group, materialCorteza, 0.2, 6.2, -0.1, 0.0, 10.2, 0.0, 1.02, 0.62);
    agregarTramoRama(group, materialCorteza, 0.0, 10.2, 0.0, 0.0, 14.5, 0.0, 0.60, 0.22);

    const raices = [
      [2.2, 0.15, 0.8],
      [-2.1, 0.15, 0.9],
      [0.7, 0.15, 2.2],
      [-0.8, 0.15, -2.1],
      [1.8, 0.15, -1.6]
    ];
    raices.forEach(function (rt) {
      agregarTramoRama(group, materialCorteza, 0, 1.1, 0, rt[0], rt[1], rt[2], 0.85, 0.28);
    });

    const ramas = [
      { sx: -0.1, sy: 5.6, sz: 0.0, mx: -3.2, my: 8.2, mz: -2.4, ex: -6.0, ey: 10.8, ez: -4.6, r1: 0.72, r2: 0.45, r3: 0.20 },
      { sx: 0.1, sy: 6.0, sz: -0.1, mx: 3.4, my: 8.6, mz: -2.2, ex: 6.2, ey: 11.4, ez: -4.4, r1: 0.68, r2: 0.42, r3: 0.18 },
      { sx: -0.1, sy: 5.4, sz: 0.1, mx: -3.0, my: 7.8, mz: 2.8, ex: -5.6, ey: 10.2, ez: 5.2, r1: 0.74, r2: 0.46, r3: 0.20 },
      { sx: 0.2, sy: 5.8, sz: 0.1, mx: 3.1, my: 8.4, mz: 2.6, ex: 5.8, ey: 11.0, ez: 5.0, r1: 0.66, r2: 0.40, r3: 0.18 },
      { sx: -0.1, sy: 8.8, sz: 0.0, mx: -1.6, my: 11.2, mz: 0.5, ex: -2.8, ey: 13.2, ez: 0.8, r1: 0.50, r2: 0.32, r3: 0.16 },
      { sx: 0.1, sy: 9.0, sz: 0.0, mx: 1.8, my: 11.4, mz: -0.4, ex: 3.1, ey: 13.4, ez: -0.6, r1: 0.48, r2: 0.30, r3: 0.16 }
    ];
    ramas.forEach(function (b) {
      agregarTramoRama(group, materialCorteza, b.sx, b.sy, b.sz, b.mx, b.my, b.mz, b.r1, b.r2);
      agregarTramoRama(group, materialCorteza, b.mx, b.my, b.mz, b.ex, b.ey, b.ez, b.r2, b.r3);
    });

    return group;
  }

  function construirArbolQr(url) {
    if (!grupoArbol) return;
    while (grupoArbol.children.length > 0) {
      const obj = grupoArbol.children[0];
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
      grupoArbol.remove(obj);
    }
    datosHojas.length = 0;
    datosCesped.length = 0;

    const qr = window.qrcode(4, 'M');
    qr.addData(url || 'https://geuguis.github.io/Portfolio/');
    qr.make();

    const tamanoCuadricula = qr.getModuleCount();
    const zonaSilencio = 2;
    const cuadriculaTotal = tamanoCuadricula + zonaSilencio * 2;
    const mitadTotal = cuadriculaTotal / 2;
    const radioCopa = tamanoCuadricula * 0.44;

    frustumActual = cuadriculaTotal * 1.32;
    ajustarRenderizador();

    const geometriaCaja = new THREE.BoxGeometry(1, 1, 1);
    const materialHoja = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const materialCesped = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const materialCasilla = new THREE.MeshLambertMaterial({ color: 0xffffff });

    let cantidadHojas = 0;
    let cantidadCesped = 0;
    let cantidadCasillas = 0;
    const celdas = [];

    for (let r = -zonaSilencio; r < tamanoCuadricula + zonaSilencio; r++) {
      for (let c = -zonaSilencio; c < tamanoCuadricula + zonaSilencio; c++) {
        const dentroLimites = r >= 0 && r < tamanoCuadricula && c >= 0 && c < tamanoCuadricula;
        const esModuloOscuro = dentroLimites ? qr.isDark(r, c) : false;
        const dx = (c + zonaSilencio) - mitadTotal + 0.5;
        const dz = (r + zonaSilencio) - mitadTotal + 0.5;
        const distancia = Math.sqrt(dx * dx + dz * dz);

        const esPatronEsquina = dentroLimites && (
          (r < 8 && c < 8) ||
          (r < 8 && c >= tamanoCuadricula - 8) ||
          (r >= tamanoCuadricula - 8 && c < 8)
        );
        const enCopa = dentroLimites && distancia < radioCopa && !esPatronEsquina;

        cantidadCasillas++;

        if (esModuloOscuro) {
          if (enCopa) {
            const distanciaNorm = Math.max(0, 1 - (distancia / radioCopa));
            const capasApiladas = 3 + Math.floor(distanciaNorm * 3 + aleatorioConSemilla(c, r, 2) * 2);
            cantidadHojas += capasApiladas;
            celdas.push({ type: 'leaf', c: c, r: r, dx: dx, dz: dz, normDist: distanciaNorm, stackCount: capasApiladas });
          } else {
            const briznas = 2;
            cantidadCesped += briznas;
            celdas.push({ type: 'grass', c: c, r: r, dx: dx, dz: dz, blades: briznas });
          }
        } else {
          celdas.push({ type: 'empty', c: c, r: r, dx: dx, dz: dz });
        }
      }
    }

    mallaCasillas = new THREE.InstancedMesh(geometriaCaja, materialCasilla, cantidadCasillas);
    mallaHojas = new THREE.InstancedMesh(geometriaCaja, materialHoja, cantidadHojas);
    mallaCesped = new THREE.InstancedMesh(geometriaCaja, materialCesped, cantidadCesped);

    const coloresTema = obtenerColoresTema();
    let tIdx = 0;
    let lIdx = 0;
    let gIdx = 0;

    celdas.forEach(function (cell) {
      const alturaCasilla = 0.24;
      objetoAuxiliar.position.set(cell.dx, alturaCasilla / 2, cell.dz);
      objetoAuxiliar.rotation.set(0, 0, 0);
      objetoAuxiliar.scale.set(1.02, alturaCasilla, 1.02);
      objetoAuxiliar.updateMatrix();
      mallaCasillas.setMatrixAt(tIdx, objetoAuxiliar.matrix);
      const lCol = coloresTema.tilePalette[Math.floor(aleatorioConSemilla(cell.c, cell.r, 10) * coloresTema.tilePalette.length)];
      mallaCasillas.setColorAt(tIdx, lCol);
      tIdx++;

      if (cell.type === 'grass') {
        for (let b = 0; b < cell.blades; b++) {
          const esCasillaBase = b === 0;
          const h3D = esCasillaBase ? 0.32 : (0.65 + aleatorioConSemilla(cell.c, cell.r, b + 3) * 0.55);
          const sx3D = esCasillaBase ? 0.94 : 0.28;
          const sz3D = esCasillaBase ? 0.94 : 0.28;
          const rx3D = esCasillaBase ? 0 : (aleatorioConSemilla(cell.c, cell.r, b + 30) - 0.5) * 0.4;
          const rz3D = esCasillaBase ? 0 : (aleatorioConSemilla(cell.c, cell.r, b + 40) - 0.5) * 0.4;
          const ox3D = esCasillaBase ? 0 : (aleatorioConSemilla(cell.c, cell.r, b + 50) - 0.5) * 0.28;
          const oz3D = esCasillaBase ? 0 : (aleatorioConSemilla(cell.c, cell.r, b + 60) - 0.5) * 0.28;

          datosCesped.push({
            x3D: cell.dx + ox3D,
            y3D: h3D / 2 + 0.14,
            z3D: cell.dz + oz3D,
            x2D: cell.dx,
            y2D: 0.28,
            z2D: cell.dz,
            rx3D: rx3D,
            rz3D: rz3D,
            sx3D: sx3D,
            sy3D: h3D,
            sz3D: sz3D,
            sx2D: esCasillaBase ? 1.02 : 0.001,
            sy2D: 0.22,
            sz2D: esCasillaBase ? 1.02 : 0.001,
            index: gIdx
          });

          const gCol = coloresTema.leafPalette[Math.floor(aleatorioConSemilla(cell.c, cell.r, b + 4) * 4)];
          mallaCesped.setColorAt(gIdx, gCol);
          gIdx++;
        }
      } else if (cell.type === 'leaf') {
        for (let s = 0; s < cell.stackCount; s++) {
          const esCapaSuperior = s === 0;
          const pos3D = asignarHojaACopa(cell.dx, cell.dz, cell.c, cell.r, s);

          const anguloRadial = Math.atan2(pos3D.z3D, pos3D.x3D);
          const inclinacionExterna = 0.25 + aleatorioConSemilla(cell.c, cell.r, s + 44) * 0.45;
          const rx3D = Math.sin(anguloRadial) * inclinacionExterna + (aleatorioConSemilla(cell.c, cell.r, s + 45) - 0.5) * 0.35;
          const ry3D = -anguloRadial + (aleatorioConSemilla(cell.c, cell.r, s + 55) - 0.5) * 0.8;
          const rz3D = -Math.cos(anguloRadial) * inclinacionExterna + (aleatorioConSemilla(cell.c, cell.r, s + 66) - 0.5) * 0.35;

          const escalaHoja = 0.85 + aleatorioConSemilla(cell.c, cell.r, s + 77) * 0.45;

          datosHojas.push({
            x3D: pos3D.x3D,
            y3D: pos3D.y3D,
            z3D: pos3D.z3D,
            x2D: cell.dx,
            y2D: 0.3,
            z2D: cell.dz,
            rx3D: rx3D,
            ry3D: ry3D,
            rz3D: rz3D,
            sx3D: escalaHoja * 0.98,
            sy3D: escalaHoja * 0.18,
            sz3D: escalaHoja * 0.68,
            sx2D: esCapaSuperior ? 1.02 : 0.001,
            sy2D: 0.22,
            sz2D: esCapaSuperior ? 1.02 : 0.001,
            index: lIdx
          });

          const alturaNorm = Math.min(1, Math.max(0, (pos3D.y3D - 8.5) / 9.8));
          const nivelSombra = alturaNorm * 0.78 + aleatorioConSemilla(cell.c, cell.r, s + 20) * 0.22;
          const indicePaleta = Math.min(
            coloresTema.leafPalette.length - 1,
            Math.max(0, Math.floor(nivelSombra * coloresTema.leafPalette.length))
          );
          mallaHojas.setColorAt(lIdx, coloresTema.leafPalette[indicePaleta]);
          lIdx++;
        }
      }
    });

    const geometriaPedestal = new THREE.BoxGeometry(cuadriculaTotal + 0.5, 1.0, cuadriculaTotal + 0.5);
    const materialPedestal = new THREE.MeshLambertMaterial({ color: 0xd5ccb8 });
    basePedestal = new THREE.Mesh(geometriaPedestal, materialPedestal);
    basePedestal.position.set(0, -0.5, 0);

    grupoTronco = construirTronco();

    grupoArbol.add(basePedestal);
    grupoArbol.add(mallaCasillas);
    grupoArbol.add(mallaCesped);
    grupoArbol.add(mallaHojas);
    grupoArbol.add(grupoTronco);
  }

  function suavizadoQuintico(x) {
    return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
  }

  function actualizarTransicionEscena(p) {
    if (!mallaHojas || !mallaCesped || !camara) return;

    for (let i = 0; i < datosHojas.length; i++) {
      const d = datosHojas[i];
      objetoAuxiliar.position.set(
        THREE.MathUtils.lerp(d.x3D, d.x2D, p),
        THREE.MathUtils.lerp(d.y3D, d.y2D, p),
        THREE.MathUtils.lerp(d.z3D, d.z2D, p)
      );
      objetoAuxiliar.rotation.set(
        THREE.MathUtils.lerp(d.rx3D, 0, p),
        THREE.MathUtils.lerp(d.ry3D, 0, p),
        THREE.MathUtils.lerp(d.rz3D, 0, p)
      );
      objetoAuxiliar.scale.set(
        THREE.MathUtils.lerp(d.sx3D, d.sx2D, p),
        THREE.MathUtils.lerp(d.sy3D, d.sy2D, p),
        THREE.MathUtils.lerp(d.sz3D, d.sz2D, p)
      );
      objetoAuxiliar.updateMatrix();
      mallaHojas.setMatrixAt(d.index, objetoAuxiliar.matrix);
    }
    mallaHojas.instanceMatrix.needsUpdate = true;

    for (let j = 0; j < datosCesped.length; j++) {
      const g = datosCesped[j];
      objetoAuxiliar.position.set(
        THREE.MathUtils.lerp(g.x3D, g.x2D, p),
        THREE.MathUtils.lerp(g.y3D, g.y2D, p),
        THREE.MathUtils.lerp(g.z3D, g.z2D, p)
      );
      objetoAuxiliar.rotation.set(
        THREE.MathUtils.lerp(g.rx3D, 0, p),
        0,
        THREE.MathUtils.lerp(g.rz3D, 0, p)
      );
      objetoAuxiliar.scale.set(
        THREE.MathUtils.lerp(g.sx3D, g.sx2D, p),
        THREE.MathUtils.lerp(g.sy3D, g.sy2D, p),
        THREE.MathUtils.lerp(g.sz3D, g.sz2D, p)
      );
      objetoAuxiliar.updateMatrix();
      mallaCesped.setMatrixAt(g.index, objetoAuxiliar.matrix);
    }
    mallaCesped.instanceMatrix.needsUpdate = true;

    if (grupoTronco) {
      grupoTronco.scale.set(
        Math.max(0.001, 1 - p * 1.15),
        Math.max(0.001, 1 - p * 1.3),
        Math.max(0.001, 1 - p * 1.15)
      );
      grupoTronco.visible = p < 0.85;
    }
    if (basePedestal) {
      basePedestal.visible = p < 0.92;
    }

    luzAmbiente.intensity = THREE.MathUtils.lerp(0.48, 1.28, p);
    luzHemisferica.intensity = THREE.MathUtils.lerp(0.28, 0.0, p);
    luzDireccional.intensity = THREE.MathUtils.lerp(0.62, 0.0, p);

    const angle = THREE.MathUtils.lerp(Math.PI * 0.25, 0, p);
    const radioHorizontal = THREE.MathUtils.lerp(48, 0.001, p);
    const alturaCamara = THREE.MathUtils.lerp(26, 58, p);

    camara.position.set(
      Math.sin(angle) * radioHorizontal,
      alturaCamara,
      Math.cos(angle) * radioHorizontal
    );
    camara.lookAt(0, THREE.MathUtils.lerp(6.8, 0, p), 0);
    camara.zoom = THREE.MathUtils.lerp(0.92, 1.15, p);
    camara.updateProjectionMatrix();
  }

  function bucleRenderQr(now) {
    if (!modalAbierto) {
      idAnimacionQr = null;
      return;
    }
    if (inicioAnimacion > 0) {
      const transcurrido = now - inicioAnimacion;
      const tiempoBruto = Math.min(1, transcurrido / DURACION_ANIMACION);
      const tiempoSuavizado = suavizadoQuintico(tiempoBruto);
      progresoTransicion = animDesde + (animHasta - animDesde) * tiempoSuavizado;
      if (tiempoBruto >= 1) {
        progresoTransicion = animHasta;
        inicioAnimacion = 0;
      }
    }
    actualizarTransicionEscena(progresoTransicion);
    renderizador.render(escena, camara);
    idAnimacionQr = requestAnimationFrame(bucleRenderQr);
  }

  function cambiarEstadoPlano(flat, instant) {
    vistaPlana = flat;
    animDesde = progresoTransicion;
    animHasta = vistaPlana ? 1 : 0;
    contenedorLienzoQr.setAttribute('aria-pressed', vistaPlana ? 'true' : 'false');
    if (instant) {
      progresoTransicion = animHasta;
      inicioAnimacion = 0;
      actualizarTransicionEscena(progresoTransicion);
    } else {
      inicioAnimacion = performance.now();
    }
  }

  function alternarVistaPlana() {
    if (!motorIniciado) return;
    cambiarEstadoPlano(!vistaPlana, false);
  }

  function descargarImagenQr() {
    if (!motorIniciado || !renderizador) return;
    const progresoPrevio = progresoTransicion;
    actualizarTransicionEscena(1);
    renderizador.render(escena, camara);

    const opcionElegida = selectorDestinoQr.options[selectorDestinoQr.selectedIndex];
    const nombreArchivo = (opcionElegida && opcionElegida.getAttribute('data-name')) || 'QR-Guillermo-Eugui';
    const imagenBase64 = renderizador.domElement.toDataURL('image/png');

    const link = document.createElement('a');
    link.download = nombreArchivo + '.png';
    link.href = imagenBase64;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    actualizarTransicionEscena(progresoPrevio);
    renderizador.render(escena, camara);
  }

  function ajustarRenderizador() {
    if (!motorIniciado || !renderizador || !camara) return;
    const w = contenedorLienzoQr.clientWidth || 420;
    const h = contenedorLienzoQr.clientHeight || 420;
    const relacionAspecto = w / h;
    camara.left = -frustumActual * relacionAspecto / 2;
    camara.right = frustumActual * relacionAspecto / 2;
    camara.top = frustumActual / 2;
    camara.bottom = -frustumActual / 2;
    camara.updateProjectionMatrix();
    renderizador.setSize(w, h);
  }

  function bloquearFondo(state) {
    if (!('inert' in HTMLElement.prototype)) return;
    if (vistaPortfolio) vistaPortfolio.inert = state;
    if (envoltorioTema) envoltorioTema.inert = state;
    if (reproductorMusica) reproductorMusica.inert = state;
  }

  function abrirModalQr() {
    modalAbierto = true;
    bloquearFondo(true);
    modalQr.classList.add('is-open');
    modalQr.setAttribute('aria-hidden', 'false');
    botonCerrarQr.focus();
    if (!motorIniciado && estadoQr) {
      estadoQr.classList.remove('is-hidden', 'is-error');
      if (textoEstadoQr) textoEstadoQr.textContent = 'Cargando visor 3D…';
    }
    asegurarLibrerias().then(function () {
      if (!modalAbierto) return;
      iniciarMotor3D();
      if (estadoQr) estadoQr.classList.add('is-hidden');
      cambiarEstadoPlano(false, true);
      ajustarRenderizador();
      if (!idAnimacionQr) {
        idAnimacionQr = requestAnimationFrame(bucleRenderQr);
      }
    }).catch(function () {
      if (estadoQr) {
        estadoQr.classList.remove('is-hidden');
        estadoQr.classList.add('is-error');
        if (textoEstadoQr) textoEstadoQr.textContent = 'Error al cargar el visor 3D';
      }
      if (window.showToast) {
        window.showToast('Error al cargar el visor 3D');
      }
    });
  }

  function cerrarModalQr() {
    modalAbierto = false;
    bloquearFondo(false);
    modalQr.classList.remove('is-open');
    modalQr.setAttribute('aria-hidden', 'true');
    if (idAnimacionQr) {
      cancelAnimationFrame(idAnimacionQr);
      idAnimacionQr = null;
    }
    botonAbrirQr.focus();
  }

  botonAbrirQr.addEventListener('click', abrirModalQr);
  botonCerrarQr.addEventListener('click', cerrarModalQr);
  modalQr.addEventListener('click', function (e) {
    if (e.target === modalQr) cerrarModalQr();
  });
  document.addEventListener('keydown', function (e) {
    if (!modalAbierto) return;
    if (e.key === 'Escape') {
      cerrarModalQr();
      return;
    }
    if (e.key === 'Tab') {
      const elementosEnfocables = modalQr.querySelectorAll('button, [href], select, [tabindex]:not([tabindex="-1"])');
      if (!elementosEnfocables.length) return;
      const first = elementosEnfocables[0];
      const last = elementosEnfocables[elementosEnfocables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  contenedorLienzoQr.addEventListener('click', alternarVistaPlana);
  contenedorLienzoQr.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      alternarVistaPlana();
    }
  });
  if (botonDescargarQr) {
    botonDescargarQr.addEventListener('click', descargarImagenQr);
  }

  selectorDestinoQr.addEventListener('change', function () {
    if (!motorIniciado) return;
    construirArbolQr(selectorDestinoQr.value);
    actualizarTransicionEscena(progresoTransicion);
  });

  (function iniciarSelectorQr() {
    const dd = document.getElementById('qrDropdown');
    const disparadorMenu = document.getElementById('qrDropdownTrigger');
    const textoValorMenu = document.getElementById('qrDropdownValue');
    const list = document.getElementById('qrDropdownList');
    const resaltadoMenu = document.getElementById('qrDropdownHighlight');
    if (!dd || !disparadorMenu || !textoValorMenu || !list || !resaltadoMenu) return;
    const items = Array.from(list.querySelectorAll('.r-dd-item'));
    let menuDesplegado = false;

    function moverResaltado(el) {
      if (!el) {
        resaltadoMenu.classList.remove('is-visible');
        return;
      }
      resaltadoMenu.style.transform = 'translateY(' + el.offsetTop + 'px)';
      resaltadoMenu.style.height = el.offsetHeight + 'px';
      resaltadoMenu.classList.add('is-visible');
    }

    function cambiarEstadoMenu(next) {
      menuDesplegado = next;
      dd.dataset.state = next ? 'open' : 'closed';
      disparadorMenu.setAttribute('aria-expanded', String(next));
      if (next) {
        const elementoElegido = items.find((it) => it.getAttribute('aria-selected') === 'true') || items[0];
        requestAnimationFrame(() => {
          moverResaltado(elementoElegido);
          elementoElegido?.focus();
        });
      } else {
        resaltadoMenu.classList.remove('is-visible');
      }
    }

    function elegirOpcion(item) {
      const val = item.dataset.value;
      const label = item.querySelector('.r-dd-item-label')?.textContent?.trim() || '';
      items.forEach((it) => it.setAttribute('aria-selected', String(it === item)));
      textoValorMenu.textContent = label;
      if (selectorDestinoQr.value !== val) {
        selectorDestinoQr.value = val;
        selectorDestinoQr.dispatchEvent(new Event('change'));
      }
      cambiarEstadoMenu(false);
      disparadorMenu.focus();
    }

    disparadorMenu.addEventListener('click', function (e) {
      e.stopPropagation();
      cambiarEstadoMenu(!menuDesplegado);
    });

    disparadorMenu.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        cambiarEstadoMenu(true);
      }
    });

    items.forEach((item, idx) => {
      item.addEventListener('mouseenter', () => moverResaltado(item));
      item.addEventListener('focus', () => moverResaltado(item));
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        elegirOpcion(item);
      });
      item.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          items[(idx + 1) % items.length].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          items[(idx - 1 + items.length) % items.length].focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          elegirOpcion(item);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          cambiarEstadoMenu(false);
          disparadorMenu.focus();
        }
      });
    });

    list.addEventListener('mouseleave', () => resaltadoMenu.classList.remove('is-visible'));
    document.addEventListener('click', (e) => {
      if (menuDesplegado && !dd.contains(e.target)) cambiarEstadoMenu(false);
    });
  })();

  window.addEventListener('resize', function () {
    if (modalAbierto) ajustarRenderizador();
  });

  if (interruptorTema) {
    interruptorTema.addEventListener('change', function () {
      if (escena) {
        escena.background = new THREE.Color(obtenerColoresTema().sceneBg);
      }
    });
  }
})();
