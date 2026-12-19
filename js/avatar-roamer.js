(function () {
  'use strict';

  const URL_THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  const SRI_THREE = 'sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==';
  const ANCHO_SPRITE = 260;
  const ALTO_SPRITE = 310;
  const RADIO_PROXIMIDAD = 330;
  const RADIO_CERCANO = 115;

  function cargarThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    return new Promise(function (resolve, reject) {
      const scriptExistente = document.querySelector('script[data-jv-three="1"]');
      if (scriptExistente) {
        scriptExistente.addEventListener('load', () => resolve(window.THREE));
        scriptExistente.addEventListener('error', reject);
        return;
      }
      const s = document.createElement('script');
      s.src = URL_THREE;
      s.async = true;
      s.integrity = SRI_THREE;
      s.crossOrigin = 'anonymous';
      s.dataset.jvThree = '1';
      s.onload = () => resolve(window.THREE);
      s.onerror = (err) => {
        s.remove();
        reject(err);
      };
      document.head.appendChild(s);
    });
  }

  function crearTexturaCara(THREE) {
    const W = 1024, H = 512;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#ebbfa2';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d3a283';
    ctx.fillRect(0, H * 0.80, W, H * 0.20);

    const cx = W * 0.5;
    const ojoY = H * 0.56;
    const separacionOjos = 68;

    for (const lado of [-1, 1]) {
      const ex = cx + lado * separacionOjos;
      const ey = ojoY;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 33, ey + 2);
      ctx.quadraticCurveTo(ex, ey - 18, ex + 33, ey + 1);
      ctx.quadraticCurveTo(ex, ey + 17, ex - 33, ey + 2);
      ctx.closePath();
      ctx.fillStyle = '#fafafa';
      ctx.fill();
      ctx.clip();

      ctx.fillStyle = '#322015';
      ctx.beginPath();
      ctx.arc(ex, ey - 1, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#120b08';
      ctx.beginPath();
      ctx.arc(ex, ey - 1, 8.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 5, ey - 5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#140f0c';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 35, ey + 2);
      ctx.quadraticCurveTo(ex, ey - 20, ex + 35, ey + 1);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(20, 15, 12, 0.42)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - 20, ey + 11);
      ctx.quadraticCurveTo(ex, ey + 16, ex + 20, ey + 11);
      ctx.stroke();
    }

    ctx.fillStyle = '#231811';

    ctx.beginPath();
    ctx.moveTo(cx - separacionOjos - 38, ojoY - 24);
    ctx.quadraticCurveTo(cx - separacionOjos - 2, ojoY - 36, cx - separacionOjos + 34, ojoY - 26);
    ctx.lineTo(cx - separacionOjos + 32, ojoY - 14);
    ctx.quadraticCurveTo(cx - separacionOjos - 2, ojoY - 23, cx - separacionOjos - 36, ojoY - 15);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + separacionOjos + 38, ojoY - 24);
    ctx.quadraticCurveTo(cx + separacionOjos + 2, ojoY - 36, cx + separacionOjos - 34, ojoY - 26);
    ctx.lineTo(cx + separacionOjos - 32, ojoY - 14);
    ctx.quadraticCurveTo(cx + separacionOjos + 2, ojoY - 23, cx + separacionOjos + 36, ojoY - 15);
    ctx.closePath();
    ctx.fill();

    const ny = ojoY + 34;
    ctx.fillStyle = '#cf9a79';
    ctx.beginPath();
    ctx.ellipse(cx, ny + 2, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 10, ny + 3);
    ctx.quadraticCurveTo(cx, ny + 9, cx + 10, ny + 3);
    ctx.stroke();

    const my = ojoY + 72;
    ctx.fillStyle = '#d69080';
    ctx.beginPath();
    ctx.ellipse(cx, my + 2, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 34, my + 1);
    ctx.quadraticCurveTo(cx, my + 8, cx + 34, my - 1);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  function crearTexturaSudadera(THREE) {

    const W = 1024, H = 512;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#333b2c';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#252b20';
    ctx.fillRect(0, H * 0.87, W, H * 0.13);

    const cx = W * 0.5;

    const px = cx - 156;
    const py = H * 0.32;
    const pw = 116;
    const ph = 195;
    ctx.fillStyle = '#4a3d31';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#1d1813';
    ctx.lineWidth = 7;
    ctx.strokeRect(px, py, pw, ph);

    ctx.fillStyle = '#141517';
    ctx.fillRect(px + pw - 22, py + 12, 10, ph - 24);
    ctx.fillStyle = '#2c2f34';
    ctx.fillRect(px + pw - 26, py + 20, 18, 22);

    ctx.fillStyle = '#a3804c';
    ctx.beginPath();
    ctx.ellipse(px + 44, py + 116, 23, 19, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5e4424';
    ctx.beginPath();
    ctx.ellipse(px + 48, py + 113, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ecdcba';
    ctx.fillRect(px + 54, py + 118, 10, 4);

    ctx.fillStyle = '#131416';
    ctx.fillRect(cx - 12, 0, 24, H);
    ctx.strokeStyle = '#2f3338';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, H);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#1b1d21';
    ctx.fillRect(cx - 10, 24, 20, 42);
    ctx.strokeStyle = '#4c5158';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 10, 24, 20, 42);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  function crearTexturaVaqueros(THREE) {
    const W = 512, H = 512;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#9bb6c6';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#aac3d2';
    ctx.fillRect(0, H * 0.18, W, H * 0.42);
    ctx.fillStyle = '#84a0b2';
    ctx.fillRect(0, 0, W, 24);
    ctx.fillRect(0, H * 0.90, W, H * 0.10);

    ctx.strokeStyle = '#6d8898';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W * 0.25, 0);
    ctx.lineTo(W * 0.25, H);
    ctx.moveTo(W * 0.75, 0);
    ctx.lineTo(W * 0.75, H);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  function crearTexturaZapatillas(THREE) {
    const W = 512, H = 256;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#1b1d21';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f5f6f8';
    ctx.fillRect(0, H * 0.70, W, H * 0.30);
    ctx.fillStyle = '#16181c';
    ctx.fillRect(0, H * 0.72, W, 7);

    ctx.strokeStyle = '#f5f6f8';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    for (const lado of [W * 0.25, W * 0.75]) {
      ctx.beginPath();
      ctx.moveTo(lado - 55, H * 0.56);
      ctx.quadraticCurveTo(lado, H * 0.34, lado + 55, H * 0.54);
      ctx.stroke();
    }

    const cx = W * 0.5;
    ctx.fillStyle = '#f5f6f8';
    for (const ly of [72, 98, 124, 148]) {
      ctx.fillRect(cx - 34, ly, 68, 11);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function construirGeometriaPelo(THREE, rx, ry, rz) {
    const segmentosU = 36;
    const segmentosV = 10;

    function lineaPeloPhi(theta) {
      const a = Math.abs(theta);
      if (a < 0.92) {

        let base = 0.37 * Math.PI;

        const mechon1 = Math.max(0, 1.0 - Math.abs(theta - 0.14) / 0.24) * 0.12 * Math.PI;

        const mechon2 = Math.max(0, 1.0 - Math.abs(theta - 0.55) / 0.22) * 0.10 * Math.PI;

        const mechon3 = Math.max(0, 1.0 - Math.abs(theta + 0.36) / 0.28) * 0.11 * Math.PI;

        const muesca = Math.max(0, 1.0 - Math.abs(theta + 0.08) / 0.11) * 0.055 * Math.PI;
        return base + Math.max(mechon1, mechon2, mechon3) - muesca;
      } else if (a < 1.38) {

        const t = (a - 0.92) / (1.38 - 0.92);
        const patilla = Math.sin(t * Math.PI) * 0.14 * Math.PI;
        return 0.44 * Math.PI + patilla;
      } else if (a < 1.82) {

        const t = (a - 1.38) / (1.82 - 1.38);
        return 0.44 * Math.PI + t * 0.18 * Math.PI;
      } else {

        const t = Math.min(1, (a - 1.82) / (Math.PI - 1.82));
        return 0.62 * Math.PI + Math.sin(t * Math.PI * 0.5) * 0.12 * Math.PI;
      }
    }

    const posiciones = [];
    const normales = [];
    const coordenadasUv = [];
    const indicesMalla = [];

    for (let iv = 0; iv <= segmentosV; iv++) {
      const v = iv / segmentosV;
      for (let iu = 0; iu <= segmentosU; iu++) {
        const u = iu / segmentosU;
        const theta = (u - 0.5) * Math.PI * 2.0;
        const phiMaximo = lineaPeloPhi(theta);
        const phi = v * phiMaximo;

        const sp = Math.sin(phi);
        const cp = Math.cos(phi);
        const st = Math.sin(theta);
        const ct = Math.cos(theta);

        const volumenFrontal = Math.max(0, ct) * 0.055;
        const volumenCoronilla = (1.0 - v) * 0.04;
        const ondulacionFaceta = 0.018 * Math.sin(theta * 6.0 + v * 2.5) * Math.sin(v * Math.PI);

        const vueloBorde = v > 0.85 ? (v - 0.85) * 0.14 * Math.max(0.2, ct) : 0.0;
        const scale = 1.07 + volumenFrontal + volumenCoronilla + ondulacionFaceta + vueloBorde;

        const px = sp * st * rx * scale;
        const py = cp * ry * (scale + 0.02) + 0.015;
        const pz = sp * ct * rz * scale;

        posiciones.push(px, py, pz);
        const nLen = Math.hypot(sp * st, cp, sp * ct) || 1;
        normales.push((sp * st) / nLen, cp / nLen, (sp * ct) / nLen);
        coordenadasUv.push(u, 1.0 - v);
      }
    }

    const stride = segmentosU + 1;
    for (let iv = 0; iv < segmentosV; iv++) {
      for (let iu = 0; iu < segmentosU; iu++) {
        const a = iv * stride + iu;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        if (iv > 0) indicesMalla.push(a, c, b);
        indicesMalla.push(b, c, d);
      }
    }

    const inicioBorde = posiciones.length / 3;
    const filaBordeExterior = segmentosV * stride;
    for (let iu = 0; iu <= segmentosU; iu++) {
      const idx = filaBordeExterior + iu;
      const ox = posiciones[idx * 3];
      const oy = posiciones[idx * 3 + 1];
      const oz = posiciones[idx * 3 + 2];

      posiciones.push(ox * 0.90, oy * 0.96, oz * 0.90);
      normales.push(0, -1, 0);
      coordenadasUv.push(iu / segmentosU, 0);
    }
    for (let iu = 0; iu < segmentosU; iu++) {
      const o0 = filaBordeExterior + iu;
      const o1 = o0 + 1;
      const i0 = inicioBorde + iu;
      const i1 = i0 + 1;
      indicesMalla.push(o0, i0, o1);
      indicesMalla.push(o1, i0, i1);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(coordenadasUv, 2));
    geo.setIndex(indicesMalla);
    geo.computeVertexNormals();
    return geo;
  }

  function construirGeometriaZapatilla(THREE) {

    const geo = new THREE.SphereGeometry(1, 16, 12);

    geo.rotateY(-Math.PI * 0.5);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      x *= 0.076;
      if (y < 0) {

        y = Math.max(-0.42, y * 0.52) * 0.115;
      } else {

        y *= 0.078;
      }

      if (z > 0) {
        z *= 0.145;
      } else {
        z *= 0.090;
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function construirGeometriaPierna(THREE, rTop, rBot, length, radialSegs, heightSegs) {
    const geo = new THREE.CylinderGeometry(rTop, rBot, length, radialSegs, heightSegs, false);

    geo.translate(0, -length * 0.5, 0);
    geo.rotateY(Math.PI);

    const posicionReposo = new Float32Array(geo.attributes.position.array);
    geo.userData.restPos = posicionReposo;
    geo.userData.length = length;
    return geo;
  }

  function deformarPierna(geo, kneeAngle) {
    const pos = geo.attributes.position;
    const rest = geo.userData.restPos;
    const rodillaY = -geo.userData.length * 0.5;
    const cosK = Math.cos(kneeAngle);
    const sinK = Math.sin(kneeAngle);

    for (let i = 0; i < pos.count; i++) {
      const rx = rest[i * 3];
      const ry = rest[i * 3 + 1];
      const rz = rest[i * 3 + 2];

      if (ry >= rodillaY + 0.05) {
        pos.setXYZ(i, rx, ry, rz);
      } else {

        const w = Math.min(1.0, (rodillaY + 0.05 - ry) / 0.10);
        const a = kneeAngle * w;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const dy = ry - rodillaY;
        const ny = rodillaY + dy * ca - rz * sa;
        const nz = dy * sa + rz * ca;
        pos.setXYZ(i, rx, ny, nz);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  function crearMaterialToon(THREE, opts) {
    const tieneTextura = !!opts.map;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(opts.color || 0xffffff) },
        uMap: { value: opts.map || null },
        uHasMap: { value: tieneTextura ? 1.0 : 0.0 },
        uLightDir: { value: new THREE.Vector3(0.45, 0.72, 0.55).normalize() },
        uShadowThreshold: { value: 0.08 },
        uShadowBrightness: { value: 0.76 },
      },
      vertexShader: [
        'varying vec3 vNormalW;',
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  vNormalW = normalize(mat3(modelMatrix) * normal);',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}',
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uColor;',
        'uniform sampler2D uMap;',
        'uniform float uHasMap;',
        'uniform vec3 uLightDir;',
        'uniform float uShadowThreshold;',
        'uniform float uShadowBrightness;',
        'varying vec3 vNormalW;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec3 base = uColor;',
        '  if (uHasMap > 0.5) {',
        '    base *= texture2D(uMap, vUv).rgb;',
        '  }',
        '  float ndl = dot(normalize(vNormalW), normalize(uLightDir));',
        '  float band = step(uShadowThreshold, ndl);',
        '  float shade = mix(uShadowBrightness, 1.0, band);',
        '  gl_FragColor = vec4(base * shade, 1.0);',
        '}',
      ].join('\n'),
    });
  }

  function crearMaterialContorno(THREE, thickness) {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uThickness: { value: thickness },
        uOutlineColor: { value: new THREE.Color(0x0b0b0e) },
      },
      vertexShader: [
        'uniform float uThickness;',
        'void main() {',
        '  vec3 extruded = position + normalize(normal) * uThickness;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);',
        '}',
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uOutlineColor;',
        'void main() {',
        '  gl_FragColor = vec4(uOutlineColor, 1.0);',
        '}',
      ].join('\n'),
    });
  }

  function agregarMallaConContorno(THREE, parent, geo, mat, outlineThickness) {
    const group = new THREE.Group();
    const base = new THREE.Mesh(geo, mat);
    const out = new THREE.Mesh(geo, crearMaterialContorno(THREE, outlineThickness));
    group.add(base);
    group.add(out);
    parent.add(group);
    return group;
  }

  function construirPersonaje(THREE) {
    const root = new THREE.Group();
    const caderas = new THREE.Group();
    caderas.position.set(0, 0.51, 0);
    root.add(caderas);

    const columna = new THREE.Group();
    columna.position.set(0, 0.14, 0);
    caderas.add(columna);

    const pivoteCabeza = new THREE.Group();
    pivoteCabeza.position.set(0, 0.43, 0);
    columna.add(pivoteCabeza);

    const pivoteManoIzq = new THREE.Group();
    pivoteManoIzq.position.set(0.35, 0.06, 0.10);
    columna.add(pivoteManoIzq);

    const pivoteManoDer = new THREE.Group();
    pivoteManoDer.position.set(-0.35, 0.06, 0.10);
    columna.add(pivoteManoDer);

    const pivotePiernaIzq = new THREE.Group();
    pivotePiernaIzq.position.set(0.118, -0.05, 0);
    caderas.add(pivotePiernaIzq);

    const pivotePiernaDer = new THREE.Group();
    pivotePiernaDer.position.set(-0.118, -0.05, 0);
    caderas.add(pivotePiernaDer);

    const matCara = crearMaterialToon(THREE, { map: crearTexturaCara(THREE) });
    const matPiel = crearMaterialToon(THREE, { color: 0xebbfa2 });
    const matPelo = crearMaterialToon(THREE, { color: 0x312318 });
    const matSudadera = crearMaterialToon(THREE, { map: crearTexturaSudadera(THREE) });
    const matCuello = crearMaterialToon(THREE, { color: 0x2b3225 });
    const matVaqueros = crearMaterialToon(THREE, { map: crearTexturaVaqueros(THREE) });
    const matZapatillas = crearMaterialToon(THREE, { map: crearTexturaZapatillas(THREE) });

    const hrx = 0.275, hry = 0.258, hrz = 0.258;
    const geoCabeza = new THREE.SphereGeometry(1, 24, 18);
    geoCabeza.scale(hrx, hry, hrz);
    geoCabeza.rotateY(-Math.PI * 0.5);
    const mallaCabeza = agregarMallaConContorno(THREE, pivoteCabeza, geoCabeza, matCara, 0.017);
    mallaCabeza.position.set(0, 0.12, 0);

    const geoOreja = new THREE.SphereGeometry(0.056, 10, 8);
    geoOreja.scale(0.85, 1.08, 0.72);
    const orejaIzq = agregarMallaConContorno(THREE, pivoteCabeza, geoOreja, matPiel, 0.013);
    orejaIzq.position.set(hrx * 0.96, 0.09, -0.01);
    const orejaDer = agregarMallaConContorno(THREE, pivoteCabeza, geoOreja, matPiel, 0.013);
    orejaDer.position.set(-hrx * 0.96, 0.09, -0.01);

    const geoPelo = construirGeometriaPelo(THREE, hrx, hry, hrz);
    const mallaPelo = agregarMallaConContorno(THREE, pivoteCabeza, geoPelo, matPelo, 0.017);
    mallaPelo.position.set(0, 0.12, 0);

    const geoTorso = new THREE.CylinderGeometry(0.178, 0.236, 0.41, 22, 1, false);
    geoTorso.scale(1.0, 1.0, 0.84);
    geoTorso.rotateY(Math.PI);
    const mallaTorso = agregarMallaConContorno(THREE, columna, geoTorso, matSudadera, 0.016);
    mallaTorso.position.set(0, 0.115, 0);

    const geoCuello = new THREE.CylinderGeometry(0.132, 0.155, 0.095, 18, 1, false);
    geoCuello.scale(1.0, 1.0, 0.90);
    const mallaCuello = agregarMallaConContorno(THREE, columna, geoCuello, matCuello, 0.013);
    mallaCuello.position.set(0, 0.33, 0);

    const geoMano = new THREE.SphereGeometry(0.102, 16, 12);
    agregarMallaConContorno(THREE, pivoteManoIzq, geoMano, matPiel, 0.016);
    agregarMallaConContorno(THREE, pivoteManoDer, geoMano, matPiel, 0.016);

    const geoPelvis = new THREE.CylinderGeometry(0.195, 0.198, 0.125, 20);
    geoPelvis.scale(1.0, 1.0, 0.72);
    geoPelvis.rotateY(Math.PI);
    const mallaPelvis = agregarMallaConContorno(THREE, caderas, geoPelvis, matVaqueros, 0.014);
    mallaPelvis.position.set(0, -0.01, 0);

    function construirPierna(pivot, toeOutSign) {
      const largoPierna = 0.40;
      const geoPierna = construirGeometriaPierna(THREE, 0.076, 0.082, largoPierna, 16, 10);
      agregarMallaConContorno(THREE, pivot, geoPierna, matVaqueros, 0.014);

      const pivotePie = new THREE.Group();
      pivotePie.position.set(0, -largoPierna, 0);
      pivotePie.rotation.y = toeOutSign * 0.09;
      pivot.add(pivotePie);

      const geoZapatilla = construirGeometriaZapatilla(THREE);
      const zapatilla = agregarMallaConContorno(THREE, pivotePie, geoZapatilla, matZapatillas, 0.014);
      zapatilla.position.set(0, -0.012, 0.032);

      return { legGeo: geoPierna, footPivot: pivotePie, legLen: largoPierna };
    }
    const partesPiernaIzq = construirPierna(pivotePiernaIzq, 1);
    const partesPiernaDer = construirPierna(pivotePiernaDer, -1);

    const geoSombra = new THREE.CircleGeometry(0.28, 22);
    geoSombra.rotateX(-Math.PI * 0.5);
    const matSombra = new THREE.MeshBasicMaterial({
      color: 0x0b1410,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const mallaSombra = new THREE.Mesh(geoSombra, matSombra);
    mallaSombra.position.set(0, 0.002, 0.025);
    root.add(mallaSombra);

    return {
      root,
      hips: caderas,
      spine: columna,
      headPivot: pivoteCabeza,
      handLPivot: pivoteManoIzq,
      handRPivot: pivoteManoDer,
      legLPivot: pivotePiernaIzq,
      legRPivot: pivotePiernaDer,
      legLGeo: partesPiernaIzq.legGeo,
      legRGeo: partesPiernaDer.legGeo,
      footLPivot: partesPiernaIzq.footPivot,
      footRPivot: partesPiernaDer.footPivot,
      legLen: partesPiernaIzq.legLen,
      shadowMesh: mallaSombra,
    };
  }

  function inyectarInterfazAvatar() {
    const style = document.createElement('style');
    style.textContent = [
      '#jv-avatar-sprite {',
      '  position: fixed;',
      '  left: 0;',
      '  top: 0;',
      '  width: ' + ANCHO_SPRITE + 'px;',
      '  height: ' + ALTO_SPRITE + 'px;',
      '  z-index: 108;',
      '  pointer-events: none;',
      '  will-change: transform;',
      '  transition: opacity 0.35s ease;',
      '}',
      '#jv-avatar-sprite.jv-hidden {',
      '  opacity: 0;',
      '  visibility: hidden;',
      '}',
      '#jv-avatar-sprite canvas {',
      '  display: block;',
      '  width: 100%;',
      '  height: 100%;',
      '  pointer-events: none;',
      '}',
      '#jv-avatar-hit {',
      '  position: absolute;',
      '  left: 22%;',
      '  top: 26%;',
      '  width: 56%;',
      '  height: 64%;',
      '  border-radius: 50%;',
      '  pointer-events: auto;',
      '  cursor: pointer;',
      '  background: transparent;',
      '  border: none;',
      '}',
      '#jv-pet-hand {',
      '  position: absolute;',
      '  left: 50%;',
      '  top: 17%;',
      '  width: 118px;',
      '  height: 118px;',
      '  margin-left: -62px;',
      '  pointer-events: none;',
      '  opacity: 0;',
      '  z-index: 2;',
      '  will-change: opacity;',
      '}',
      '@media (max-width: 640px) {',
      '  #jv-avatar-sprite { width: 180px; height: 220px; }',
      '  #jv-pet-hand { width: 88px; height: 88px; margin-left: -46px; }',
      '}',
    ].join('\n');
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'jv-avatar-sprite';
    wrap.className = 'jv-hidden';
    wrap.setAttribute('aria-hidden', 'true');

    const manoAcariciar = document.createElement('img');
    manoAcariciar.id = 'jv-pet-hand';
    manoAcariciar.src = 'img/pet-hand.gif';
    manoAcariciar.alt = '';
    manoAcariciar.draggable = false;
    wrap.appendChild(manoAcariciar);

    const hit = document.createElement('button');
    hit.id = 'jv-avatar-hit';
    hit.type = 'button';
    hit.setAttribute('aria-label', 'Avatar 3D de Guillermo');
    wrap.appendChild(hit);

    document.body.appendChild(wrap);
    return { wrap, hit, petHand: manoAcariciar };
  }

  function iniciarAvatar(THREE) {
    const { wrap, hit, petHand: manoAcariciar } = inyectarInterfazAvatar();

    const retratoDock = document.getElementById('jvDockPortrait');
    const botonInvocar = document.getElementById('jvSummonBtn');

    const renderizador = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderizador.setClearColor(0x000000, 0);

    const escena = new THREE.Scene();
    const camara = new THREE.PerspectiveCamera(34, ANCHO_SPRITE / ALTO_SPRITE, 0.1, 20);
    const objetivoCamara = new THREE.Vector3(0, 1.00, 0);

    const esqueleto = construirPersonaje(THREE);
    escena.add(esqueleto.root);

    const grupoNube = new THREE.Group();
    escena.add(grupoNube);

    const matNubeClara = crearMaterialToon(THREE, { color: 0x52b788 });
    const matNubeOscura = crearMaterialToon(THREE, { color: 0x2d6a4f });
    const matContornoNube = crearMaterialContorno(THREE, 0.022);
    const geoNube = new THREE.IcosahedronGeometry(0.24, 1);

    const datosNube = [
      [0.00, 0.85, 0.18, 1.35, true],
      [-0.32, 0.92, 0.12, 1.15, false],
      [0.34, 0.90, 0.10, 1.18, true],
      [-0.24, 0.52, 0.20, 1.10, true],
      [0.26, 0.54, 0.18, 1.08, false],
      [0.02, 0.44, 0.24, 1.16, true],
      [0.00, 1.24, 0.10, 1.05, true],
      [-0.28, 1.22, -0.04, 0.92, false],
      [0.28, 1.20, -0.04, 0.96, true],
      [-0.44, 0.72, -0.06, 0.95, true],
      [0.44, 0.70, -0.06, 0.95, false],
      [0.00, 0.86, -0.22, 1.25, false],
      [-0.18, 0.22, 0.12, 0.86, true],
      [0.20, 0.22, 0.12, 0.88, false],
    ];
    const coposNube = datosNube.map((sp, idx) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(geoNube, sp[4] ? matNubeClara : matNubeOscura));
      g.add(new THREE.Mesh(geoNube, matContornoNube));
      g.position.set(sp[0], sp[1], sp[2]);
      g.rotation.set(idx * 0.7, idx * 1.1, idx * 0.5);
      g.visible = false;
      grupoNube.add(g);
      return {
        mesh: g,
        bx: sp[0],
        by: sp[1],
        bz: sp[2],
        baseScale: sp[3],
        phase: idx * 0.65,
      };
    });

    let mode = retratoDock ? 'docked' : 'roaming';
    let temporizadorNube = 0;
    const DURACION_NUBE = 1.15;
    let temporizadorSaltoDock = 0;

    function montarEnDock() {
      if (!retratoDock) return;
      const w = Math.max(120, Math.round(retratoDock.clientWidth || 204));
      const h = Math.max(140, Math.round(retratoDock.clientHeight || 222));
      renderizador.setSize(w, h, false);
      camara.aspect = w / h;
      camara.updateProjectionMatrix();
      retratoDock.insertBefore(renderizador.domElement, retratoDock.firstChild);
      retratoDock.classList.remove('is-away');
      wrap.classList.add('jv-hidden');
      wrap.setAttribute('aria-hidden', 'true');
      esqueleto.root.visible = true;
      esqueleto.root.scale.set(1, 1, 1);
      if (botonInvocar) {
        botonInvocar.disabled = false;
        botonInvocar.setAttribute('aria-label', 'Hacer aparecer a Guillermo 3D');
      }
    }

    function montarEnEscena() {
      renderizador.setSize(ANCHO_SPRITE, ALTO_SPRITE, false);
      camara.aspect = ANCHO_SPRITE / ALTO_SPRITE;
      camara.updateProjectionMatrix();
      wrap.insertBefore(renderizador.domElement, manoAcariciar);
      wrap.classList.remove('jv-hidden');
      wrap.setAttribute('aria-hidden', 'false');
      if (retratoDock) retratoDock.classList.add('is-away');
    }

    if (mode === 'docked') {
      montarEnDock();
    } else {
      montarEnEscena();
    }

    window.addEventListener('resize', function () {
      if (mode === 'docked' && retratoDock) {
        const w = Math.max(120, Math.round(retratoDock.clientWidth || 204));
        const h = Math.max(140, Math.round(retratoDock.clientHeight || 222));
        renderizador.setSize(w, h, false);
        camara.aspect = w / h;
        camara.updateProjectionMatrix();
      }
    });

    if (botonInvocar) {
      botonInvocar.addEventListener('click', function () {
        if (mode === 'docked') {

          mode = 'summoning';
          temporizadorNube = DURACION_NUBE;
          posX = window.innerWidth * 0.5;
          posY = window.innerHeight * 0.52;
          targetX = posX;
          targetY = posY;
          estaCaminando = false;
          estaCorriendo = false;
          temporizadorCaricia = 0;
          anguloMirada = 0.0;
          esqueleto.root.visible = false;
          montarEnEscena();
          botonInvocar.disabled = true;
          botonInvocar.setAttribute('aria-label', 'Apareciendo Guillermo 3D');
        } else if (mode === 'roaming') {

          mode = 'returning';
          temporizadorNube = DURACION_NUBE;
          estaCaminando = false;
          estaCorriendo = false;
          temporizadorCaricia = 0;
          temporizadorSaltoHover = 0;
          manoAcariciar.style.opacity = '0';
          botonInvocar.disabled = true;
          botonInvocar.setAttribute('aria-label', 'Devolviendo a Guillermo 3D al marco');
        }
      });
    }

    const grupoEfectos = new THREE.Group();
    escena.add(grupoEfectos);

    const geoPolvo = new THREE.IcosahedronGeometry(0.085, 1);
    const matPolvo = new THREE.MeshBasicMaterial({ color: 0xf7f7f4 });
    const matContornoPolvo = crearMaterialContorno(THREE, 0.011);
    const bancoPolvo = [];
    for (let i = 0; i < 10; i++) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(geoPolvo, matPolvo));
      g.add(new THREE.Mesh(geoPolvo, matContornoPolvo));
      g.visible = false;
      grupoEfectos.add(g);
      bancoPolvo.push({ mesh: g, life: 0, maxLife: 0.42, vx: 0, vy: 0, vz: 0, baseScale: 1 });
    }
    let indicePolvo = 0;

    function lanzarPolvo(backYaw, sideOffset, scaleMult) {
      const p = bancoPolvo[indicePolvo];
      indicePolvo = (indicePolvo + 1) % bancoPolvo.length;
      const bx = -Math.sin(backYaw);
      const bz = -Math.cos(backYaw);
      const sx = Math.cos(backYaw);
      const sz = -Math.sin(backYaw);
      p.mesh.position.set(
        bx * 0.14 + sx * sideOffset,
        0.065 + Math.random() * 0.03,
        bz * 0.14 + sz * sideOffset
      );
      p.vx = bx * (0.65 + Math.random() * 0.35) + sx * (Math.random() - 0.5) * 0.25;
      p.vy = 0.26 + Math.random() * 0.18;
      p.vz = bz * (0.65 + Math.random() * 0.35) + sz * (Math.random() - 0.5) * 0.25;
      p.maxLife = 0.36 + Math.random() * 0.14;
      p.life = p.maxLife;
      p.baseScale = (0.72 + Math.random() * 0.38) * (scaleMult || 1);
      p.mesh.visible = true;
    }

    const geoEstela = new THREE.CylinderGeometry(0.006, 0.014, 0.42, 6);
    geoEstela.rotateX(Math.PI * 0.5);
    const matEstela = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
    const grupoEstelas = new THREE.Group();
    const datosEstelas = [
      [-0.22, 0.72, -0.34],
      [0.24, 0.56, -0.38],
      [-0.14, 0.34, -0.32],
    ];
    const estelas = datosEstelas.map((sp) => {
      const m = new THREE.Mesh(geoEstela, matEstela);
      m.position.set(sp[0], sp[1], sp[2]);
      grupoEstelas.add(m);
      return m;
    });
    grupoEstelas.visible = false;
    esqueleto.root.add(grupoEstelas);

    let ultimaMitadPaso = 0;
    let estabaCorriendo = false;

    const margen = 110;
    let posX = Math.max(margen, window.innerWidth - 155);
    let posY = Math.max(margen, window.innerHeight - 235);
    let targetX = posX;
    let targetY = posY;
    let anguloMirada = -0.25;
    let temporizadorPausa = 1.6;
    let estaCaminando = false;
    let estaCorriendo = false;
    let estabaMuyCerca = false;
    let reaccionHover = 'none';
    let temporizadorSaltoHover = 0;
    const DURACION_SALTO_HOVER = 0.72;

    const distanciaCamara = 3.95;
    let giroCamara = 0.0;
    let inclinacionCamara = 0.11;
    let giroCamaraObj = 0.0;
    let inclinacionCamaraObj = 0.11;

    let ratonX = -9999;
    let ratonY = -9999;
    let hayRaton = false;

    window.addEventListener('pointermove', function (e) {
      ratonX = e.clientX;
      ratonY = e.clientY;
      hayRaton = true;
    }, { passive: true });

    window.addEventListener('pointerleave', function () {
      hayRaton = false;
    });

    let temporizadorCaricia = 0;
    const DURACION_CARICIA = 1.0;
    hit.addEventListener('click', function (e) {
      e.stopPropagation();
      if (mode !== 'roaming') return;

      manoAcariciar.src = 'img/pet-hand.gif?t=' + Date.now();
      temporizadorCaricia = DURACION_CARICIA;
    });

    function elegirSiguienteDestino(forceRun) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const zonas = [
        [margen, Math.min(w * 0.22, 240), margen + 40, h - 130],
        [Math.max(w * 0.78, w - 240), w - margen, margen + 40, h - 150],
        [margen + 60, w - margen - 60, h - 190, h - 115],
        [margen + 60, w - margen - 60, margen + 20, Math.min(h * 0.24, 190)],
      ];
      const z = zonas[Math.floor(Math.random() * zonas.length)];
      targetX = z[0] + Math.random() * Math.max(10, z[1] - z[0]);
      targetY = z[2] + Math.random() * Math.max(10, z[3] - z[2]);
      const distancia = Math.hypot(targetX - posX, targetY - posY);
      estaCaminando = true;

      estaCorriendo = typeof forceRun === 'boolean' ? forceRun : (distancia > 220 && Math.random() < 0.42);
    }

    function interpolarAngulo(a, b, t) {
      const dosPi = Math.PI * 2;
      const diferencia = ((((b - a + Math.PI) % dosPi) + dosPi) % dosPi) - Math.PI;
      return a + diferencia * t;
    }

    const objetivoManoIzq = new THREE.Vector3(0.35, 0.06, 0.10);
    const objetivoManoDer = new THREE.Vector3(-0.35, 0.06, 0.10);
    let velocidadSuave = 0;
    let anguloRodillaIzq = 0;
    let anguloRodillaDer = 0;

    function actualizarPierna(hipP, geoPierna, footP, targetHip, targetKnee, targetFoot, lerpRate) {
      hipP.rotation.x = THREE.MathUtils.lerp(hipP.rotation.x, targetHip, lerpRate);
      const isL = (hipP === esqueleto.legLPivot);
      let k = isL ? anguloRodillaIzq : anguloRodillaDer;
      k = THREE.MathUtils.lerp(k, targetKnee, lerpRate);
      if (isL) anguloRodillaIzq = k; else anguloRodillaDer = k;

      deformarPierna(geoPierna, k);

      const half = esqueleto.legLen * 0.5;
      footP.position.set(0, -half - half * Math.cos(k), -half * Math.sin(k));
      footP.rotation.x = THREE.MathUtils.lerp(footP.rotation.x, k + targetFoot, lerpRate);
    }

    let tiempoAnterior = performance.now();
    let transcurrido = 0;
    let cicloCaminata = 0;

    function animarAvatar(now) {
      requestAnimationFrame(animarAvatar);

      const dt = Math.min(0.05, (now - tiempoAnterior) / 1000);
      tiempoAnterior = now;
      transcurrido += dt;

      if (mode === 'docked') {
        manoAcariciar.style.opacity = '0';
        grupoEstelas.visible = false;
        for (let i = 0; i < coposNube.length; i++) coposNube[i].mesh.visible = false;
        for (let i = 0; i < bancoPolvo.length; i++) {
          bancoPolvo[i].life = 0;
          bancoPolvo[i].mesh.visible = false;
        }

        if (temporizadorSaltoDock > 0) {
          temporizadorSaltoDock = Math.max(0, temporizadorSaltoDock - dt);
          const p = 1.0 - temporizadorSaltoDock / 0.35;
          const sc = p < 0.7 ? (0.4 + (p / 0.7) * 0.68) : (1.08 - ((p - 0.7) / 0.3) * 0.08);
          esqueleto.root.scale.setScalar(sc);
        } else {
          esqueleto.root.scale.set(1, 1, 1);
        }

        let nx = 0, ny = 0;
        if (hayRaton && retratoDock) {
          const r = retratoDock.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.5;
          const distancia = Math.hypot(ratonX - cx, ratonY - cy);
          if (distancia < 320) {
            nx = Math.max(-1, Math.min(1, (ratonX - cx) / 220));
            ny = Math.max(-1, Math.min(1, (ratonY - cy) / 220));
          }
        }

        esqueleto.root.visible = true;
        anguloMirada = interpolarAngulo(anguloMirada, nx * 0.35, Math.min(1, dt * 6));
        esqueleto.root.rotation.y = anguloMirada;
        esqueleto.headPivot.rotation.y = THREE.MathUtils.lerp(esqueleto.headPivot.rotation.y, nx * 0.36, dt * 7);
        esqueleto.headPivot.rotation.x = THREE.MathUtils.lerp(esqueleto.headPivot.rotation.x, ny * 0.20, dt * 7);

        const respiracion = Math.sin(transcurrido * 2.8) * 0.014;
        const reboteRetardo = Math.sin(transcurrido * 2.8 - 0.6) * 0.026;
        esqueleto.hips.position.y = 0.51;
        esqueleto.spine.position.y = 0.14 + respiracion;
        const scY = 1.0 + respiracion * 1.4;
        esqueleto.spine.scale.set(1.0 / Math.sqrt(scY), scY, 1.0 / Math.sqrt(scY));
        esqueleto.spine.rotation.set(0.015, 0, Math.sin(transcurrido * 1.4) * 0.02);
        actualizarPierna(esqueleto.legLPivot, esqueleto.legLGeo, esqueleto.footLPivot, 0, 0, 0, Math.min(1, dt * 10));
        actualizarPierna(esqueleto.legRPivot, esqueleto.legRGeo, esqueleto.footRPivot, 0, 0, 0, Math.min(1, dt * 10));

        objetivoManoIzq.set(0.35, 0.06 + reboteRetardo, 0.10 + Math.sin(transcurrido * 1.5) * 0.015);
        objetivoManoDer.set(-0.35, 0.06 + reboteRetardo, 0.10 - Math.sin(transcurrido * 1.5) * 0.015);
        esqueleto.handLPivot.position.lerp(objetivoManoIzq, Math.min(1, dt * 12));
        esqueleto.handRPivot.position.lerp(objetivoManoDer, Math.min(1, dt * 12));
        esqueleto.shadowMesh.scale.setScalar(1.0);

        const objetivoDock = new THREE.Vector3(0, 1.13, 0);
        const distCamaraDock = 1.72;
        giroCamara = THREE.MathUtils.lerp(giroCamara, nx * 0.45, Math.min(1, dt * 6));
        inclinacionCamara = THREE.MathUtils.lerp(inclinacionCamara, 0.06 - ny * 0.16, Math.min(1, dt * 6));
        camara.position.set(
          objetivoDock.x + Math.sin(giroCamara) * Math.cos(inclinacionCamara) * distCamaraDock,
          objetivoDock.y + Math.sin(inclinacionCamara) * distCamaraDock,
          objetivoDock.z + Math.cos(giroCamara) * Math.cos(inclinacionCamara) * distCamaraDock
        );
        camara.lookAt(objetivoDock);
        renderizador.render(escena, camara);
        return;
      }

      if (mode === 'summoning' || mode === 'returning') {
        temporizadorNube = Math.max(0, temporizadorNube - dt);
        const p = 1.0 - temporizadorNube / DURACION_NUBE;
        const esInvocacion = (mode === 'summoning');

        const rectW = wrap.offsetWidth || ANCHO_SPRITE;
        const rectH = wrap.offsetHeight || ALTO_SPRITE;
        wrap.style.transform = 'translate3d(' + (posX - rectW * 0.5).toFixed(1) + 'px,' + (posY - rectH * 0.5).toFixed(1) + 'px,0)';

        for (let i = 0; i < coposNube.length; i++) {
          const cp = coposNube[i];
          let sc = 0;
          let dispersion = 1.0;
          if (p < 0.35) {
            const t = p / 0.35;

            sc = Math.sin(t * Math.PI * 0.5) * 1.15;
            dispersion = 0.45 + 0.55 * t;
          } else if (p < 0.62) {
            const t = (p - 0.35) / 0.27;
            sc = 1.15 - t * 0.10 + Math.sin(p * 18 + cp.phase) * 0.06;
            dispersion = 1.0 + t * 0.18;
          } else {
            const t = (p - 0.62) / 0.38;
            sc = Math.max(0.001, (1.0 - t) * (1.0 - t) * 1.05);
            dispersion = 1.18 + t * 0.85;
          }
          cp.mesh.visible = sc > 0.015;
          cp.mesh.scale.setScalar(cp.baseScale * sc);
          cp.mesh.position.set(
            cp.bx * dispersion + Math.cos(transcurrido * 5 + cp.phase) * 0.03,
            cp.by + (dispersion - 1.0) * 0.28 + Math.sin(transcurrido * 5 + cp.phase) * 0.03,
            cp.bz * dispersion
          );
          cp.mesh.rotation.y += dt * 1.4;
          cp.mesh.rotation.z += dt * 0.9;
        }

        if (esInvocacion) {
          if (p >= 0.48) {
            esqueleto.root.visible = true;
            const tp = Math.min(1, (p - 0.48) / 0.32);
            const pop = tp < 0.72 ? (0.2 + (tp / 0.72) * 0.90) : (1.10 - ((tp - 0.72) / 0.28) * 0.10);
            esqueleto.root.scale.set(pop, pop, pop);
          } else {
            esqueleto.root.visible = false;
          }
        } else {
          if (p < 0.46) {
            esqueleto.root.visible = true;
            const tp = Math.max(0, (p - 0.18) / 0.28);
            const encogimiento = 1.0 - tp * 0.75;
            esqueleto.root.scale.set(encogimiento, encogimiento, encogimiento);
          } else {
            esqueleto.root.visible = false;
          }
        }

        esqueleto.hips.position.y = 0.51;
        esqueleto.spine.position.y = 0.14;
        esqueleto.spine.scale.set(1, 1, 1);
        esqueleto.spine.rotation.set(0, 0, 0);
        esqueleto.root.rotation.y = anguloMirada;
        actualizarPierna(esqueleto.legLPivot, esqueleto.legLGeo, esqueleto.footLPivot, 0, 0, 0, 0.25);
        actualizarPierna(esqueleto.legRPivot, esqueleto.legRGeo, esqueleto.footRPivot, 0, 0, 0, 0.25);
        grupoEstelas.visible = false;

        giroCamara = THREE.MathUtils.lerp(giroCamara, 0.0, Math.min(1, dt * 6));
        inclinacionCamara = THREE.MathUtils.lerp(inclinacionCamara, 0.11, Math.min(1, dt * 6));
        camara.position.set(
          objetivoCamara.x + Math.sin(giroCamara) * Math.cos(inclinacionCamara) * distanciaCamara,
          objetivoCamara.y + Math.sin(inclinacionCamara) * distanciaCamara,
          objetivoCamara.z + Math.cos(giroCamara) * Math.cos(inclinacionCamara) * distanciaCamara
        );
        camara.lookAt(objetivoCamara);
        renderizador.render(escena, camara);

        if (temporizadorNube <= 0) {
          for (let i = 0; i < coposNube.length; i++) coposNube[i].mesh.visible = false;
          if (esInvocacion) {
            mode = 'roaming';
            esqueleto.root.visible = true;
            esqueleto.root.scale.set(1, 1, 1);
            temporizadorPausa = 0.9;
            estaCaminando = false;
            if (botonInvocar) {
              botonInvocar.disabled = false;
              botonInvocar.setAttribute('aria-label', 'Devolver a Guillermo 3D al marco');
            }
          } else {
            mode = 'docked';
            temporizadorSaltoDock = 0.35;
            montarEnDock();
          }
        }
        return;
      }

      for (let i = 0; i < coposNube.length; i++) coposNube[i].mesh.visible = false;

      posX = Math.max(margen * 0.7, Math.min(window.innerWidth - margen * 0.7, posX));
      posY = Math.max(margen * 0.7, Math.min(window.innerHeight - margen * 0.7, posY));

      const dxM = ratonX - posX;
      const dyM = ratonY - posY;
      const distM = hayRaton ? Math.hypot(dxM, dyM) : 99999;
      const cercaRaton = distM < RADIO_PROXIMIDAD;
      const muyCerca = distM < RADIO_CERCANO;

      if (!estabaMuyCerca && muyCerca && temporizadorCaricia <= 0) {
        const rHover = Math.random();
        if (rHover < 0.36) {
          reaccionHover = 'wave';
        } else if (rHover < 0.70) {
          reaccionHover = 'none';
        } else {
          reaccionHover = 'jump';
          temporizadorSaltoHover = DURACION_SALTO_HOVER;
        }
      }

      if (estabaMuyCerca && !muyCerca && temporizadorCaricia <= 0) {
        reaccionHover = 'none';
        const roll = Math.random();
        if (roll < 0.34) {

          estaCaminando = false;
          estaCorriendo = false;
          temporizadorPausa = 2.2 + Math.random() * 2.8;
        } else if (roll < 0.68) {

          elegirSiguienteDestino(Math.random() < 0.55);
        } else {

          if (!estaCaminando) elegirSiguienteDestino();
        }
      }
      estabaMuyCerca = muyCerca;

      let velocidadMovimiento = 0;
      let inclinacionGiro = 0;
      if (temporizadorCaricia > 0) {
        temporizadorSaltoHover = 0;
        temporizadorCaricia = Math.max(0, temporizadorCaricia - dt);
      } else if (temporizadorSaltoHover > 0) {
        temporizadorSaltoHover = Math.max(0, temporizadorSaltoHover - dt);
        velocidadMovimiento = 0;
      } else if (muyCerca) {
        velocidadMovimiento = 0;
      } else {
        if (!estaCaminando) {
          temporizadorPausa -= dt;
          if (temporizadorPausa <= 0) {
            elegirSiguienteDestino();
          }
        } else {
          const dx = targetX - posX;
          const dy = targetY - posY;
          const distancia = Math.hypot(dx, dy);
          if (distancia < 14) {
            estaCaminando = false;
            estaCorriendo = false;
            temporizadorPausa = 2.0 + Math.random() * 2.5;
          } else {
            const velocidadObjetivo = estaCorriendo ? (cercaRaton ? 58 : 158) : (cercaRaton ? 30 : 68);
            velocidadMovimiento = velocidadObjetivo;
            posX += (dx / distancia) * velocidadMovimiento * dt;
            posY += (dy / distancia) * velocidadMovimiento * dt;

            const anguloCaminata = Math.atan2(dx, dy);
            const anguloPrevio = anguloMirada;
            anguloMirada = interpolarAngulo(anguloMirada, anguloCaminata, Math.min(1, dt * (estaCorriendo ? 10 : 8)));
            const deltaGiro = ((((anguloMirada - anguloPrevio + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
            inclinacionGiro = Math.max(-0.22, Math.min(0.22, deltaGiro * (estaCorriendo ? 13 : 10)));
          }
        }
      }

      velocidadSuave = THREE.MathUtils.lerp(velocidadSuave, velocidadMovimiento, Math.min(1, dt * 10));

      const rectW = wrap.offsetWidth || ANCHO_SPRITE;
      const rectH = wrap.offsetHeight || ALTO_SPRITE;
      wrap.style.transform = 'translate3d(' + (posX - rectW * 0.5).toFixed(1) + 'px,' + (posY - rectH * 0.5).toFixed(1) + 'px,0)';

      if (cercaRaton) {
        const fuerza = 1.0 - distM / RADIO_PROXIMIDAD;
        const nx = Math.max(-1, Math.min(1, dxM / (RADIO_PROXIMIDAD * 0.72)));
        const ny = Math.max(-1, Math.min(1, dyM / (RADIO_PROXIMIDAD * 0.72)));
        giroCamaraObj = nx * 1.05 * (0.45 + 0.55 * fuerza);
        inclinacionCamaraObj = 0.11 - ny * 0.42 * (0.45 + 0.55 * fuerza);
        esqueleto.headPivot.rotation.y = THREE.MathUtils.lerp(esqueleto.headPivot.rotation.y, nx * 0.42, dt * 8);
        esqueleto.headPivot.rotation.x = THREE.MathUtils.lerp(esqueleto.headPivot.rotation.x, ny * 0.24, dt * 8);
        if (muyCerca || !estaCaminando) {
          anguloMirada = interpolarAngulo(anguloMirada, nx * 0.35, dt * 6);
        }
      } else {
        giroCamaraObj = Math.sin(transcurrido * 0.35) * 0.14;
        inclinacionCamaraObj = 0.11;
        esqueleto.headPivot.rotation.y = THREE.MathUtils.lerp(esqueleto.headPivot.rotation.y, Math.sin(transcurrido * 1.2) * 0.10, dt * 4);
        esqueleto.headPivot.rotation.x = THREE.MathUtils.lerp(esqueleto.headPivot.rotation.x, 0.0, dt * 4);
        if (!estaCaminando) {
          anguloMirada = interpolarAngulo(anguloMirada, 0.0, dt * 3.5);
        }
      }

      giroCamara = THREE.MathUtils.lerp(giroCamara, giroCamaraObj, Math.min(1, dt * 7.5));
      inclinacionCamara = THREE.MathUtils.lerp(inclinacionCamara, inclinacionCamaraObj, Math.min(1, dt * 7.5));

      camara.position.set(
        objetivoCamara.x + Math.sin(giroCamara) * Math.cos(inclinacionCamara) * distanciaCamara,
        objetivoCamara.y + Math.sin(inclinacionCamara) * distanciaCamara,
        objetivoCamara.z + Math.cos(giroCamara) * Math.cos(inclinacionCamara) * distanciaCamara
      );
      camara.lookAt(objetivoCamara);

      esqueleto.root.rotation.y = anguloMirada;

      function posarPierna(hipP, geoPierna, footP, fase, amp, mezclaCarrera) {
        const s = Math.sin(fase);
        const elevacion = Math.max(0, Math.cos(fase));
        const zancadaCadera = 0.40 + mezclaCarrera * 0.30;
        const alzarCadera = 0.22 + mezclaCarrera * 0.20;
        const patadaRodilla = 0.80 + mezclaCarrera * 0.48;
        const flexionAtras = 0.16 + mezclaCarrera * 0.22;
        const rotacionCadera = (-s * zancadaCadera - elevacion * alzarCadera) * amp;
        const rotacionRodilla = (0.04 + elevacion * patadaRodilla + Math.max(0, -s) * flexionAtras) * amp;
        const rotacionPie = (-rotacionCadera - rotacionRodilla * (0.65 - mezclaCarrera * 0.12)) * 0.72;
        actualizarPierna(hipP, geoPierna, footP, rotacionCadera, rotacionRodilla, rotacionPie, Math.min(1, dt * (16 + mezclaCarrera * 8)));
      }

      if (temporizadorCaricia > 0) {

        const tiempoCaricia = DURACION_CARICIA - temporizadorCaricia;
        const p = tiempoCaricia / DURACION_CARICIA;
        const faseCaricia = (tiempoCaricia / 0.30) * Math.PI * 2;
        const aplastamiento = 0.5 - 0.5 * Math.cos(faseCaricia);
        const roce = Math.sin(faseCaricia);

        let alpha = 1.0;
        if (p < 0.08) alpha = p / 0.08;
        else if (p > 0.88) alpha = (1.0 - p) / 0.12;
        manoAcariciar.style.opacity = alpha.toFixed(3);

        const sx = 1.0 + aplastamiento * 0.24;
        const sy = 1.0 - aplastamiento * 0.28;
        esqueleto.root.scale.set(sx, sy, sx);
        esqueleto.hips.position.y = 0.51;
        esqueleto.spine.position.y = 0.14;
        esqueleto.spine.scale.set(1, 1, 1);
        esqueleto.spine.rotation.x = aplastamiento * 0.10;
        esqueleto.spine.rotation.z = roce * 0.04;
        esqueleto.headPivot.rotation.x = aplastamiento * 0.12;
        anguloMirada = interpolarAngulo(anguloMirada, 0.0, Math.min(1, dt * 10));

        const lr = Math.min(1, dt * 14);
        actualizarPierna(esqueleto.legLPivot, esqueleto.legLGeo, esqueleto.footLPivot, 0, 0, 0, lr);
        actualizarPierna(esqueleto.legRPivot, esqueleto.legRGeo, esqueleto.footRPivot, 0, 0, 0, lr);

        objetivoManoIzq.set(0.38 + aplastamiento * 0.05, 0.08 + aplastamiento * 0.06, 0.12);
        objetivoManoDer.set(-0.38 - aplastamiento * 0.05, 0.08 + aplastamiento * 0.06, 0.12);
        esqueleto.shadowMesh.scale.setScalar(1.0 + aplastamiento * 0.18);
      } else if (temporizadorSaltoHover > 0) {

        manoAcariciar.style.opacity = '0';
        esqueleto.root.scale.set(1, 1, 1);
        const p = 1.0 - temporizadorSaltoHover / DURACION_SALTO_HOVER;
        let saltoY = 0;
        let compresion = 1.0;
        const lr = Math.min(1, dt * 18);
        if (p < 0.16) {
          const t = p / 0.16;
          saltoY = -0.07 * Math.sin(t * Math.PI * 0.5);
          compresion = 1.0 - 0.09 * t;
          actualizarPierna(esqueleto.legLPivot, esqueleto.legLGeo, esqueleto.footLPivot, -0.28 * t, 0.58 * t, -0.28 * t, lr);
          actualizarPierna(esqueleto.legRPivot, esqueleto.legRGeo, esqueleto.footRPivot, -0.28 * t, 0.58 * t, -0.28 * t, lr);
          objetivoManoIzq.set(0.37, -0.02, -0.04);
          objetivoManoDer.set(-0.37, -0.02, -0.04);
        } else if (p < 0.84) {
          const t = (p - 0.16) / 0.68;
          const arco = Math.sin(t * Math.PI);
          saltoY = arco * 0.38;
          compresion = 1.0 + arco * 0.07;
          actualizarPierna(esqueleto.legLPivot, esqueleto.legLGeo, esqueleto.footLPivot, -0.18 * arco, 0.72 * arco, 0.18 * arco, lr);
          actualizarPierna(esqueleto.legRPivot, esqueleto.legRGeo, esqueleto.footRPivot, 0.14 * arco, 0.78 * arco, 0.18 * arco, lr);
          objetivoManoIzq.set(0.34, 0.30 * arco + 0.06, 0.18 * arco + 0.08);
          objetivoManoDer.set(-0.34, 0.36 * arco + 0.06, 0.18 * arco + 0.08);
        } else {
          const t = (p - 0.84) / 0.16;
          const aterrizaje = Math.sin(t * Math.PI);
          saltoY = -0.05 * aterrizaje;
          compresion = 1.0 - 0.08 * aterrizaje;
          actualizarPierna(esqueleto.legLPivot, esqueleto.legLGeo, esqueleto.footLPivot, -0.22 * aterrizaje, 0.44 * aterrizaje, -0.22 * aterrizaje, lr);
          actualizarPierna(esqueleto.legRPivot, esqueleto.legRGeo, esqueleto.footRPivot, -0.22 * aterrizaje, 0.44 * aterrizaje, -0.22 * aterrizaje, lr);
          objetivoManoIzq.set(0.36, 0.03, 0.10);
          objetivoManoDer.set(-0.36, 0.03, 0.10);
        }
        esqueleto.hips.position.y = 0.51 + saltoY;
        esqueleto.spine.position.y = 0.14;
        esqueleto.spine.scale.set(1.0 / Math.sqrt(compresion), compresion, 1.0 / Math.sqrt(compresion));
        esqueleto.spine.rotation.x = THREE.MathUtils.lerp(esqueleto.spine.rotation.x, 0.08, dt * 10);
        esqueleto.shadowMesh.scale.setScalar(Math.max(0.5, 1.0 - Math.max(0, saltoY) * 0.9));
      } else if (velocidadSuave > 4) {
        manoAcariciar.style.opacity = '0';
        esqueleto.root.scale.set(1, 1, 1);

        const mezclaCarrera = Math.max(0, Math.min(1, (velocidadSuave - 72) / 70));
        const cantidadMovimiento = Math.min(1.0, velocidadSuave / 65);
        const cadencia = 8.0 + cantidadMovimiento * 3.8 + mezclaCarrera * 9.0;
        cicloCaminata += dt * cadencia;

        const mitadPaso = Math.floor(cicloCaminata / Math.PI);
        if (mezclaCarrera > 0.25) {
          if (!estabaCorriendo) {
            lanzarPolvo(anguloMirada, -0.10, 1.25);
            lanzarPolvo(anguloMirada, 0.10, 1.15);
            lanzarPolvo(anguloMirada, 0.0, 0.95);
          }
          if (mitadPaso !== ultimaMitadPaso) {
            lanzarPolvo(anguloMirada, (mitadPaso % 2 === 0 ? 0.11 : -0.11), 0.95 + mezclaCarrera * 0.3);
          }
        }
        ultimaMitadPaso = mitadPaso;
        estabaCorriendo = mezclaCarrera > 0.25;

        grupoEstelas.visible = mezclaCarrera > 0.35;
        if (grupoEstelas.visible) {
          matEstela.opacity = Math.min(0.75, (mezclaCarrera - 0.35) * 1.15);
          for (let i = 0; i < estelas.length; i++) {
            const st = estelas[i];
            const fase = (transcurrido * 14 + i * 2.1) % 1.0;
            st.position.z = -0.24 - fase * 0.32;
            st.scale.set(1, 1, 0.65 + Math.sin(fase * Math.PI) * 0.7);
          }
        }

        const amplitudSalto = 0.020 + mezclaCarrera * 0.036;
        const saltito = Math.abs(Math.sin(cicloCaminata)) * amplitudSalto * cantidadMovimiento;
        const compresion = 1.0 + (Math.abs(Math.sin(cicloCaminata)) - 0.5) * (0.05 + mezclaCarrera * 0.07) * cantidadMovimiento;

        esqueleto.hips.position.y = 0.51 + saltito;
        esqueleto.spine.position.y = 0.14;
        esqueleto.spine.scale.set(1.0 / Math.sqrt(compresion), compresion, 1.0 / Math.sqrt(compresion));

        const inclinacionX = (0.11 + mezclaCarrera * 0.25) * cantidadMovimiento;
        esqueleto.spine.rotation.x = THREE.MathUtils.lerp(esqueleto.spine.rotation.x, inclinacionX, dt * 12);
        esqueleto.spine.rotation.y = THREE.MathUtils.lerp(esqueleto.spine.rotation.y, Math.sin(cicloCaminata) * (0.04 + mezclaCarrera * 0.14) * cantidadMovimiento, dt * 12);
        esqueleto.spine.rotation.z = THREE.MathUtils.lerp(esqueleto.spine.rotation.z, Math.cos(cicloCaminata) * (0.04 + mezclaCarrera * 0.04) * cantidadMovimiento + inclinacionGiro, dt * 10);
        if (!cercaRaton) {
          esqueleto.headPivot.rotation.x = THREE.MathUtils.lerp(esqueleto.headPivot.rotation.x, -mezclaCarrera * 0.18, dt * 10);
        }

        posarPierna(esqueleto.legLPivot, esqueleto.legLGeo, esqueleto.footLPivot, cicloCaminata, cantidadMovimiento, mezclaCarrera);
        posarPierna(esqueleto.legRPivot, esqueleto.legRGeo, esqueleto.footRPivot, cicloCaminata + Math.PI, cantidadMovimiento, mezclaCarrera);

        const sL = Math.sin(cicloCaminata + Math.PI);
        const cL = Math.cos(cicloCaminata + Math.PI);
        const sR = Math.sin(cicloCaminata);
        const cR = Math.cos(cicloCaminata);
        const baseManoX = 0.35 - mezclaCarrera * 0.03;
        const balanceoManoZ = 0.16 + mezclaCarrera * 0.14;
        const alzadoManoY = 0.08 + mezclaCarrera * 0.09;
        objetivoManoIzq.set(
          baseManoX - Math.max(0, sL) * (0.04 + mezclaCarrera * 0.04) * cantidadMovimiento,
          0.06 + (Math.max(0, sL) * alzadoManoY + cL * 0.03) * cantidadMovimiento,
          0.10 + sL * balanceoManoZ * cantidadMovimiento
        );
        objetivoManoDer.set(
          -baseManoX + Math.max(0, sR) * (0.04 + mezclaCarrera * 0.04) * cantidadMovimiento,
          0.06 + (Math.max(0, sR) * alzadoManoY + cR * 0.03) * cantidadMovimiento,
          0.10 + sR * balanceoManoZ * cantidadMovimiento
        );
        esqueleto.shadowMesh.scale.setScalar(1.0 - saltito * 0.9);
      } else {
        manoAcariciar.style.opacity = '0';
        esqueleto.root.scale.set(1, 1, 1);

        const respiracion = Math.sin(transcurrido * 2.8) * 0.014;
        const reboteRetardo = Math.sin(transcurrido * 2.8 - 0.6) * 0.026;
        esqueleto.hips.position.y = 0.51;
        esqueleto.spine.position.y = 0.14 + respiracion;
        const sc = 1.0 + respiracion * 1.4;
        esqueleto.spine.scale.set(1.0 / Math.sqrt(sc), sc, 1.0 / Math.sqrt(sc));
        esqueleto.spine.rotation.y = THREE.MathUtils.lerp(esqueleto.spine.rotation.y, 0, dt * 8);
        esqueleto.spine.rotation.z = THREE.MathUtils.lerp(esqueleto.spine.rotation.z, Math.sin(transcurrido * 1.4) * 0.02, dt * 6);
        esqueleto.spine.rotation.x = THREE.MathUtils.lerp(esqueleto.spine.rotation.x, 0.015, dt * 6);

        const lr = Math.min(1, dt * 10);
        actualizarPierna(esqueleto.legLPivot, esqueleto.legLGeo, esqueleto.footLPivot, 0, 0, 0, lr);
        actualizarPierna(esqueleto.legRPivot, esqueleto.legRGeo, esqueleto.footRPivot, 0, 0, 0, lr);

        if (muyCerca && reaccionHover === 'wave') {

          const saludo = Math.sin(transcurrido * 7.2);
          objetivoManoDer.set(-0.34 + saludo * 0.075, 0.34 + Math.cos(transcurrido * 7.2) * 0.03, 0.18);
          objetivoManoIzq.set(0.35, 0.05 + reboteRetardo, 0.10);
        } else {
          objetivoManoIzq.set(0.35, 0.06 + reboteRetardo, 0.10 + Math.sin(transcurrido * 1.5) * 0.015);
          objetivoManoDer.set(-0.35, 0.06 + reboteRetardo, 0.10 - Math.sin(transcurrido * 1.5) * 0.015);
        }
        esqueleto.shadowMesh.scale.setScalar(1.0);
      }

      if (velocidadSuave <= 4 || temporizadorCaricia > 0) {
        grupoEstelas.visible = false;
        if (estabaCorriendo && velocidadSuave <= 4) {

          lanzarPolvo(anguloMirada + Math.PI, 0.09, 1.05);
          lanzarPolvo(anguloMirada + Math.PI, -0.09, 0.95);
        }
        estabaCorriendo = false;
      }
      for (let i = 0; i < bancoPolvo.length; i++) {
        const dp = bancoPolvo[i];
        if (dp.life <= 0) continue;
        dp.life -= dt;
        if (dp.life <= 0) {
          dp.mesh.visible = false;
          continue;
        }
        const t = 1.0 - dp.life / dp.maxLife;
        dp.mesh.position.x += dp.vx * dt;
        dp.mesh.position.y += dp.vy * dt;
        dp.mesh.position.z += dp.vz * dt;
        dp.vy *= 0.94;

        const sc = dp.baseScale * (t < 0.22 ? (0.4 + (t / 0.22) * 0.85) : Math.max(0.01, (1.0 - (t - 0.22) / 0.78) * 1.25));
        dp.mesh.scale.setScalar(sc);
      }

      const seguimientoMano = Math.min(1, dt * 13);
      esqueleto.handLPivot.position.lerp(objetivoManoIzq, seguimientoMano);
      esqueleto.handRPivot.position.lerp(objetivoManoDer, seguimientoMano);

      renderizador.render(escena, camara);
    }

    requestAnimationFrame(animarAvatar);
  }

  function arrancarAvatar() {
    cargarThree().then(iniciarAvatar).catch(function (err) {
      console.warn('[JV Avatar] Could not initialize 3D avatar:', err);
    });
  }

  if (document.readyState === 'complete') {
    setTimeout(arrancarAvatar, 300);
  } else {
    window.addEventListener('load', function () {
      setTimeout(arrancarAvatar, 300);
    }, { once: true });
  }
})();
