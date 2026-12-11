(function () {
  'use strict';

  const THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  const SPRITE_W = 260;
  const SPRITE_H = 310;
  const PROXIMITY_RADIUS = 330; // px around avatar where camera turns toward mouse
  const CLOSE_RADIUS = 115;     // px where avatar pauses & waves

  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    return new Promise(function (resolve, reject) {
      const existing = document.querySelector('script[data-jv-three="1"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.THREE));
        existing.addEventListener('error', reject);
        return;
      }
      const s = document.createElement('script');
      s.src = THREE_CDN;
      s.async = true;
      s.dataset.jvThree = '1';
      s.onload = () => resolve(window.THREE);
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  // ---------------------------------------------------------------------------
  // 2D Canvas Textures: Guillermo's real face + outfit in Just Volleyball style
  // ---------------------------------------------------------------------------
  function makeFaceTexture(THREE) {
    const W = 1024, H = 512;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    // Natural Mediterranean light skin + subtle cel jaw shadow
    ctx.fillStyle = '#ebbfa2';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d3a283';
    ctx.fillRect(0, H * 0.80, W, H * 0.20);

    const cx = W * 0.5;
    const eyeY = H * 0.56;
    const eyeDx = 68;

    // Guillermo's calm, slightly hooded dark-brown eyes (bold & readable like Just Volleyball)
    for (const side of [-1, 1]) {
      const ex = cx + side * eyeDx;
      const ey = eyeY;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 33, ey + 2);
      ctx.quadraticCurveTo(ex, ey - 18, ex + 33, ey + 1);
      ctx.quadraticCurveTo(ex, ey + 17, ex - 33, ey + 2);
      ctx.closePath();
      ctx.fillStyle = '#fafafa';
      ctx.fill();
      ctx.clip();

      // Dark brown iris tucked slightly under straight-curved upper lid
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

      // Bold clean upper eyelid
      ctx.strokeStyle = '#140f0c';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 35, ey + 2);
      ctx.quadraticCurveTo(ex, ey - 20, ex + 35, ey + 1);
      ctx.stroke();

      // Subtle lower lash line
      ctx.strokeStyle = 'rgba(20, 15, 12, 0.42)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - 20, ey + 11);
      ctx.quadraticCurveTo(ex, ey + 16, ex + 20, ey + 11);
      ctx.stroke();
    }

    // Thick, expressive straight-to-slightly-angled dark brown eyebrows (key feature from photos!)
    ctx.fillStyle = '#231811';
    // Viewer's left brow
    ctx.beginPath();
    ctx.moveTo(cx - eyeDx - 38, eyeY - 24);
    ctx.quadraticCurveTo(cx - eyeDx - 2, eyeY - 36, cx - eyeDx + 34, eyeY - 26);
    ctx.lineTo(cx - eyeDx + 32, eyeY - 14);
    ctx.quadraticCurveTo(cx - eyeDx - 2, eyeY - 23, cx - eyeDx - 36, eyeY - 15);
    ctx.closePath();
    ctx.fill();

    // Viewer's right brow
    ctx.beginPath();
    ctx.moveTo(cx + eyeDx + 38, eyeY - 24);
    ctx.quadraticCurveTo(cx + eyeDx + 2, eyeY - 36, cx + eyeDx - 34, eyeY - 26);
    ctx.lineTo(cx + eyeDx - 32, eyeY - 14);
    ctx.quadraticCurveTo(cx + eyeDx + 2, eyeY - 23, cx + eyeDx + 36, eyeY - 15);
    ctx.closePath();
    ctx.fill();

    // Clean rounded nose tip (subtle cel shadow + crisp outline)
    const ny = eyeY + 34;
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

    // Natural calm closed-mouth slight smile (matching photos 3, 4, 6)
    const my = eyeY + 72;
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

  function makeFleeceTexture(THREE) {
    // Dark olive-green zip fleece with black center zipper + dark brown chest pocket & boar patch (photos 2, 3, 5)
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

    // Dark brown chest pocket on wearer's right chest (viewer's left of center zipper)
    const px = cx - 156;
    const py = H * 0.32;
    const pw = 116;
    const ph = 195;
    ctx.fillStyle = '#4a3d31';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#1d1813';
    ctx.lineWidth = 7;
    ctx.strokeRect(px, py, pw, ph);

    // Vertical black pocket zipper
    ctx.fillStyle = '#141517';
    ctx.fillRect(px + pw - 22, py + 12, 10, ph - 24);
    ctx.fillStyle = '#2c2f34';
    ctx.fillRect(px + pw - 26, py + 20, 18, 22);

    // Embroidered golden-brown boar/emblem patch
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

    // Full-length black center zipper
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

    // Zipper pull tab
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

  function makeJeansTexture(THREE) {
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

  function makeVansTexture(THREE) {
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
    for (const side of [W * 0.25, W * 0.75]) {
      ctx.beginPath();
      ctx.moveTo(side - 55, H * 0.56);
      ctx.quadraticCurveTo(side, H * 0.34, side + 55, H * 0.54);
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

  // ---------------------------------------------------------------------------
  // Unified Low-Poly Just Volleyball Hair Shell (matches game tiles #420 & #437!)
  // Single cohesive mesh -> clean black outline ONLY around outer silhouette!
  // ---------------------------------------------------------------------------
  function buildJustVolleyballHairGeo(THREE, rx, ry, rz) {
    const segsU = 36;
    const segsV = 10;

    // Hairline polar angle phi(theta) from top (+Y = 0, equator = PI/2, bottom = PI)
    // theta = 0 is FRONT (+Z), +PI/2 is LEFT (+X), -PI/2 is RIGHT (-X), ±PI is BACK (-Z)
    function hairlinePhi(theta) {
      const a = Math.abs(theta);
      if (a < 0.92) {
        // FRONT BANGS: matches Just Volleyball short messy-parted fringe (tiles 420 & 437)
        // Base forehead line sits cleanly above eyebrows (~0.40 * PI), with 3 angular V-locks
        let base = 0.37 * Math.PI;
        // Central-left sweeping bang lock
        const lock1 = Math.max(0, 1.0 - Math.abs(theta - 0.14) / 0.24) * 0.12 * Math.PI;
        // Left-side forehead lock
        const lock2 = Math.max(0, 1.0 - Math.abs(theta - 0.55) / 0.22) * 0.10 * Math.PI;
        // Right-side sweeping bang lock
        const lock3 = Math.max(0, 1.0 - Math.abs(theta + 0.36) / 0.28) * 0.11 * Math.PI;
        // Natural off-center part notch near theta = -0.08
        const notch = Math.max(0, 1.0 - Math.abs(theta + 0.08) / 0.11) * 0.055 * Math.PI;
        return base + Math.max(lock1, lock2, lock3) - notch;
      } else if (a < 1.38) {
        // TEMPLES / SHORT SIDEBURNS in front of ears
        const t = (a - 0.92) / (1.38 - 0.92);
        const sideburn = Math.sin(t * Math.PI) * 0.14 * Math.PI;
        return 0.44 * Math.PI + sideburn;
      } else if (a < 1.82) {
        // CLEAN ARCH OVER EARS (short sides!)
        const t = (a - 1.38) / (1.82 - 1.38);
        return 0.44 * Math.PI + t * 0.18 * Math.PI;
      } else {
        // CLEAN SHORT TAPERED BACK NECKLINE (no long hair, no curls)
        const t = Math.min(1, (a - 1.82) / (Math.PI - 1.82));
        return 0.62 * Math.PI + Math.sin(t * Math.PI * 0.5) * 0.12 * Math.PI;
      }
    }

    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    // Outer shell vertices: rows 0..segsV, cols 0..segsU
    for (let iv = 0; iv <= segsV; iv++) {
      const v = iv / segsV;
      for (let iu = 0; iu <= segsU; iu++) {
        const u = iu / segsU;
        const theta = (u - 0.5) * Math.PI * 2.0; // u=0.5 -> theta=0 (+Z front)
        const maxPhi = hairlinePhi(theta);
        const phi = v * maxPhi;

        const sp = Math.sin(phi);
        const cp = Math.cos(phi);
        const st = Math.sin(theta);
        const ct = Math.cos(theta);

        // Subtle low-poly stylized hair thickness & crown facet volume (thicker on top/bangs, sleek on sides)
        const frontBoost = Math.max(0, ct) * 0.055;
        const crownBoost = (1.0 - v) * 0.04;
        const facetRipple = 0.018 * Math.sin(theta * 6.0 + v * 2.5) * Math.sin(v * Math.PI);
        // Taper the very bottom edge of bangs slightly outward like real Just Volleyball hair shells
        const rimFlare = v > 0.85 ? (v - 0.85) * 0.14 * Math.max(0.2, ct) : 0.0;
        const scale = 1.07 + frontBoost + crownBoost + facetRipple + rimFlare;

        const px = sp * st * rx * scale;
        const py = cp * ry * (scale + 0.02) + 0.015;
        const pz = sp * ct * rz * scale;

        positions.push(px, py, pz);
        const nLen = Math.hypot(sp * st, cp, sp * ct) || 1;
        normals.push((sp * st) / nLen, cp / nLen, (sp * ct) / nLen);
        uvs.push(u, 1.0 - v);
      }
    }

    const stride = segsU + 1;
    for (let iv = 0; iv < segsV; iv++) {
      for (let iu = 0; iu < segsU; iu++) {
        const a = iv * stride + iu;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        if (iv > 0) indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    // Add an inner rim lip tucked back onto the skull so bangs have real 3D thickness from below!
    const rimStart = positions.length / 3;
    const outerRimRow = segsV * stride;
    for (let iu = 0; iu <= segsU; iu++) {
      const idx = outerRimRow + iu;
      const ox = positions[idx * 3];
      const oy = positions[idx * 3 + 1];
      const oz = positions[idx * 3 + 2];
      // Tuck inward toward head surface
      positions.push(ox * 0.90, oy * 0.96, oz * 0.90);
      normals.push(0, -1, 0);
      uvs.push(iu / segsU, 0);
    }
    for (let iu = 0; iu < segsU; iu++) {
      const o0 = outerRimRow + iu;
      const o1 = o0 + 1;
      const i0 = rimStart + iu;
      const i1 = i0 + 1;
      indices.push(o0, i0, o1);
      indices.push(o1, i0, i1);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // ---------------------------------------------------------------------------
  // Authentic Just Volleyball Chunky Flat-Bottom Sneaker Geometry
  // ---------------------------------------------------------------------------
  function buildJustVolleyballShoeGeo(THREE) {
    // Chunky, taller, rounded-toe low-poly sneaker with flat sole (matches cache/tiles/0070f2de...)
    const geo = new THREE.SphereGeometry(1, 16, 12);
    // Rotate UVs FIRST so u=0.5 (laces) faces +Z, THEN elongate toe forward along +Z!
    geo.rotateY(-Math.PI * 0.5);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Narrow enough along X so L/R shoes have a clean gap, taller profile, rounded toe forward (+Z)
      x *= 0.076;
      if (y < 0) {
        // Flat grounded sole (slightly beveled bottom edge)
        y = Math.max(-0.42, y * 0.52) * 0.115;
      } else {
        // Rounded chunky upper & toe box
        y *= 0.078;
      }
      // Elongate forward (+Z) for toe box, shorter rounded heel (-Z)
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

  // ---------------------------------------------------------------------------
  // Seamless 1-Piece Deformable Leg (ZERO horizontal knee seam + real knee bend!)
  // ---------------------------------------------------------------------------
  function buildSeamlessLegGeo(THREE, rTop, rBot, length, radialSegs, heightSegs) {
    const geo = new THREE.CylinderGeometry(rTop, rBot, length, radialSegs, heightSegs, false);
    // Shift so hip is at y = 0 and ankle is at y = -length
    geo.translate(0, -length * 0.5, 0);
    geo.rotateY(Math.PI);
    // Store rest positions for smooth per-frame knee bend
    const restPos = new Float32Array(geo.attributes.position.array);
    geo.userData.restPos = restPos;
    geo.userData.length = length;
    return geo;
  }

  function deformSeamlessLeg(geo, kneeAngle) {
    const pos = geo.attributes.position;
    const rest = geo.userData.restPos;
    const kneeY = -geo.userData.length * 0.5;
    const cosK = Math.cos(kneeAngle);
    const sinK = Math.sin(kneeAngle);

    for (let i = 0; i < pos.count; i++) {
      const rx = rest[i * 3];
      const ry = rest[i * 3 + 1];
      const rz = rest[i * 3 + 2];

      if (ry >= kneeY + 0.05) {
        pos.setXYZ(i, rx, ry, rz);
      } else {
        // Smooth blend across knee band (kneeY + 0.05 down to kneeY - 0.05)
        const w = Math.min(1.0, (kneeY + 0.05 - ry) / 0.10);
        const a = kneeAngle * w;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const dy = ry - kneeY;
        const ny = kneeY + dy * ca - rz * sa;
        const nz = dy * sa + rz * ca;
        pos.setXYZ(i, rx, ny, nz);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  // ---------------------------------------------------------------------------
  // Authentic "just volleyball" Shaders:
  // 1) Hard 2-tone Cel-Shading ShaderMaterial
  // 2) Inverted-Hull Black Outline ShaderMaterial (BackSide normal extrusion)
  // ---------------------------------------------------------------------------
  function createToonMaterial(THREE, opts) {
    const hasMap = !!opts.map;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(opts.color || 0xffffff) },
        uMap: { value: opts.map || null },
        uHasMap: { value: hasMap ? 1.0 : 0.0 },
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

  function createOutlineMaterial(THREE, thickness) {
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

  function addOutlinedMesh(THREE, parent, geo, mat, outlineThickness) {
    const group = new THREE.Group();
    const base = new THREE.Mesh(geo, mat);
    const out = new THREE.Mesh(geo, createOutlineMaterial(THREE, outlineThickness));
    group.add(base);
    group.add(out);
    parent.add(group);
    return group;
  }

  // ---------------------------------------------------------------------------
  // Build Guillermo's Authentic Just Volleyball 3D Character Hierarchy
  // ---------------------------------------------------------------------------
  function buildCharacter(THREE) {
    const root = new THREE.Group();
    const hips = new THREE.Group();
    hips.position.set(0, 0.51, 0);
    root.add(hips);

    const spine = new THREE.Group();
    spine.position.set(0, 0.14, 0);
    hips.add(spine);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.43, 0);
    spine.add(headPivot);

    const handLPivot = new THREE.Group();
    handLPivot.position.set(0.35, 0.06, 0.10);
    spine.add(handLPivot);

    const handRPivot = new THREE.Group();
    handRPivot.position.set(-0.35, 0.06, 0.10);
    spine.add(handRPivot);

    const legLPivot = new THREE.Group();
    legLPivot.position.set(0.118, -0.05, 0);
    hips.add(legLPivot);

    const legRPivot = new THREE.Group();
    legRPivot.position.set(-0.118, -0.05, 0);
    hips.add(legRPivot);

    // Materials with Just Volleyball 2-tone cel shader
    const matFace = createToonMaterial(THREE, { map: makeFaceTexture(THREE) });
    const matSkin = createToonMaterial(THREE, { color: 0xebbfa2 });
    const matHair = createToonMaterial(THREE, { color: 0x312318 });
    const matFleece = createToonMaterial(THREE, { map: makeFleeceTexture(THREE) });
    const matCollar = createToonMaterial(THREE, { color: 0x2b3225 });
    const matJeans = createToonMaterial(THREE, { map: makeJeansTexture(THREE) });
    const matShoes = createToonMaterial(THREE, { map: makeVansTexture(THREE) });

    // 1. Larger Just Volleyball Chibi Head + Ears
    const hrx = 0.275, hry = 0.258, hrz = 0.258;
    const headGeo = new THREE.SphereGeometry(1, 24, 18);
    headGeo.scale(hrx, hry, hrz);
    headGeo.rotateY(-Math.PI * 0.5);
    const headMesh = addOutlinedMesh(THREE, headPivot, headGeo, matFace, 0.017);
    headMesh.position.set(0, 0.12, 0);

    const earGeo = new THREE.SphereGeometry(0.056, 10, 8);
    earGeo.scale(0.85, 1.08, 0.72);
    const earL = addOutlinedMesh(THREE, headPivot, earGeo, matSkin, 0.013);
    earL.position.set(hrx * 0.96, 0.09, -0.01);
    const earR = addOutlinedMesh(THREE, headPivot, earGeo, matSkin, 0.013);
    earR.position.set(-hrx * 0.96, 0.09, -0.01);

    // 2. Single Unified Low-Poly Hair Shell (Just Volleyball style, ZERO internal black lines!)
    const hairGeo = buildJustVolleyballHairGeo(THREE, hrx, hry, hrz);
    const hairMesh = addOutlinedMesh(THREE, headPivot, hairGeo, matHair, 0.017);
    hairMesh.position.set(0, 0.12, 0);

    // 3. Torso: Rounded Mii/Just Volleyball Olive Zip Fleece + Stand-Up Collar
    // Hem sits cleanly outside the jeans waistband (no Z-fighting between fleece and jeans!)
    const torsoGeo = new THREE.CylinderGeometry(0.178, 0.236, 0.41, 22, 1, false);
    torsoGeo.scale(1.0, 1.0, 0.84);
    torsoGeo.rotateY(Math.PI);
    const torsoMesh = addOutlinedMesh(THREE, spine, torsoGeo, matFleece, 0.016);
    torsoMesh.position.set(0, 0.115, 0);

    const collarGeo = new THREE.CylinderGeometry(0.132, 0.155, 0.095, 18, 1, false);
    collarGeo.scale(1.0, 1.0, 0.90);
    const collarMesh = addOutlinedMesh(THREE, spine, collarGeo, matCollar, 0.013);
    collarMesh.position.set(0, 0.33, 0);

    // 4. Chunky Floating Hands (Mii / Just Volleyball style - NO arms!)
    const handGeo = new THREE.SphereGeometry(0.102, 16, 12);
    addOutlinedMesh(THREE, handLPivot, handGeo, matSkin, 0.016);
    addOutlinedMesh(THREE, handRPivot, handGeo, matSkin, 0.016);

    // 5. Pelvis / Waistband of Jeans (clean Just Volleyball shorts/hip block with crisp crotch arch)
    const pelvisGeo = new THREE.CylinderGeometry(0.195, 0.198, 0.125, 20);
    pelvisGeo.scale(1.0, 1.0, 0.72);
    pelvisGeo.rotateY(Math.PI);
    const pelvisMesh = addOutlinedMesh(THREE, hips, pelvisGeo, matJeans, 0.014);
    pelvisMesh.position.set(0, -0.01, 0);

    // 6. Seamless 1-Piece Just Volleyball Legs (clean gap between legs, ZERO knee seam!) + Chunky Sneakers
    function buildLeg(pivot, toeOutSign) {
      const legLen = 0.40;
      const legGeo = buildSeamlessLegGeo(THREE, 0.076, 0.082, legLen, 16, 10);
      addOutlinedMesh(THREE, pivot, legGeo, matJeans, 0.014);

      // Ankle/Foot pivot positioned dynamically by kneeAngle so shoe follows seamless shin cleanly
      const footPivot = new THREE.Group();
      footPivot.position.set(0, -legLen, 0);
      footPivot.rotation.y = toeOutSign * 0.09; // subtle natural Just Volleyball outward toe stance
      pivot.add(footPivot);

      const shoeGeo = buildJustVolleyballShoeGeo(THREE);
      const shoe = addOutlinedMesh(THREE, footPivot, shoeGeo, matShoes, 0.014);
      shoe.position.set(0, -0.012, 0.032);

      return { legGeo, footPivot, legLen };
    }
    const legLParts = buildLeg(legLPivot, 1);
    const legRParts = buildLeg(legRPivot, -1);

    // Crisp grounded contact shadow disc directly beneath the soles
    const shadowGeo = new THREE.CircleGeometry(0.28, 22);
    shadowGeo.rotateX(-Math.PI * 0.5);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0b1410,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0, 0.002, 0.025);
    root.add(shadowMesh);

    return {
      root,
      hips,
      spine,
      headPivot,
      handLPivot,
      handRPivot,
      legLPivot,
      legRPivot,
      legLGeo: legLParts.legGeo,
      legRGeo: legRParts.legGeo,
      footLPivot: legLParts.footPivot,
      footRPivot: legRParts.footPivot,
      legLen: legLParts.legLen,
      shadowMesh,
    };
  }

  // ---------------------------------------------------------------------------
  // Inject Styles & DOM for the 3D Roaming Sprite + Toggle Pill
  // ---------------------------------------------------------------------------
  function injectUI() {
    const style = document.createElement('style');
    style.textContent = [
      '#jv-avatar-sprite {',
      '  position: fixed;',
      '  left: 0;',
      '  top: 0;',
      '  width: ' + SPRITE_W + 'px;',
      '  height: ' + SPRITE_H + 'px;',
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

    const petHand = document.createElement('img');
    petHand.id = 'jv-pet-hand';
    petHand.src = 'img/pet-hand.gif';
    petHand.alt = '';
    petHand.draggable = false;
    wrap.appendChild(petHand);

    const hit = document.createElement('button');
    hit.id = 'jv-avatar-hit';
    hit.type = 'button';
    hit.setAttribute('aria-label', 'Avatar 3D de Guillermo');
    wrap.appendChild(hit);

    document.body.appendChild(wrap);
    return { wrap, hit, petHand };
  }

  // ---------------------------------------------------------------------------
  // Main Docked + Green Cel-Cloud Summon/Return + Roaming Controller
  // ---------------------------------------------------------------------------
  function initRoamer(THREE) {
    const { wrap, hit, petHand } = injectUI();

    const dockPortrait = document.getElementById('jvDockPortrait');
    const summonBtn = document.getElementById('jvSummonBtn');

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, SPRITE_W / SPRITE_H, 0.1, 20);
    const camTarget = new THREE.Vector3(0, 1.00, 0);

    const rig = buildCharacter(THREE);
    scene.add(rig.root);

    // -----------------------------------------------------------------------
    // 3D Cel-Shaded Green Summon / Return Clouds (exact portfolio green + toon outline!)
    // -----------------------------------------------------------------------
    const cloudGroup = new THREE.Group();
    scene.add(cloudGroup);

    const cloudMatLight = createToonMaterial(THREE, { color: 0x52b788 });
    const cloudMatDeep = createToonMaterial(THREE, { color: 0x2d6a4f });
    const cloudOutMat = createOutlineMaterial(THREE, 0.022);
    const cloudGeo = new THREE.IcosahedronGeometry(0.24, 1);

    // 14 chunky layered cel-shaded green cloud puffs arranged around the character
    const cloudSpecs = [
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
    const cloudPuffs = cloudSpecs.map((sp, idx) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(cloudGeo, sp[4] ? cloudMatLight : cloudMatDeep));
      g.add(new THREE.Mesh(cloudGeo, cloudOutMat));
      g.position.set(sp[0], sp[1], sp[2]);
      g.rotation.set(idx * 0.7, idx * 1.1, idx * 0.5);
      g.visible = false;
      cloudGroup.add(g);
      return {
        mesh: g,
        bx: sp[0],
        by: sp[1],
        bz: sp[2],
        baseScale: sp[3],
        phase: idx * 0.65,
      };
    });

    // Mode state machine: 'docked' | 'summoning' | 'roaming' | 'returning'
    let mode = dockPortrait ? 'docked' : 'roaming';
    let cloudTimer = 0;
    const CLOUD_DURATION = 1.15;
    let dockPopTimer = 0;

    function mountToDock() {
      if (!dockPortrait) return;
      const w = Math.max(120, Math.round(dockPortrait.clientWidth || 204));
      const h = Math.max(140, Math.round(dockPortrait.clientHeight || 222));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dockPortrait.insertBefore(renderer.domElement, dockPortrait.firstChild);
      dockPortrait.classList.remove('is-away');
      wrap.classList.add('jv-hidden');
      wrap.setAttribute('aria-hidden', 'true');
      rig.root.visible = true;
      rig.root.scale.set(1, 1, 1);
      if (summonBtn) {
        summonBtn.disabled = false;
        summonBtn.setAttribute('aria-label', 'Hacer aparecer a Guillermo 3D');
      }
    }

    function mountToStage() {
      renderer.setSize(SPRITE_W, SPRITE_H, false);
      camera.aspect = SPRITE_W / SPRITE_H;
      camera.updateProjectionMatrix();
      wrap.insertBefore(renderer.domElement, petHand);
      wrap.classList.remove('jv-hidden');
      wrap.setAttribute('aria-hidden', 'false');
      if (dockPortrait) dockPortrait.classList.add('is-away');
    }

    if (mode === 'docked') {
      mountToDock();
    } else {
      mountToStage();
    }

    window.addEventListener('resize', function () {
      if (mode === 'docked' && dockPortrait) {
        const w = Math.max(120, Math.round(dockPortrait.clientWidth || 204));
        const h = Math.max(140, Math.round(dockPortrait.clientHeight || 222));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
    });

    if (summonBtn) {
      summonBtn.addEventListener('click', function () {
        if (mode === 'docked') {
          // Start summon animation in the center of the viewport!
          mode = 'summoning';
          cloudTimer = CLOUD_DURATION;
          posX = window.innerWidth * 0.5;
          posY = window.innerHeight * 0.52;
          targetX = posX;
          targetY = posY;
          isWalking = false;
          isRunning = false;
          petTimer = 0;
          facingYaw = 0.0;
          rig.root.visible = false;
          mountToStage();
          summonBtn.disabled = true;
          summonBtn.setAttribute('aria-label', 'Apareciendo Guillermo 3D');
        } else if (mode === 'roaming') {
          // Start return animation at Guillermo's current position!
          mode = 'returning';
          cloudTimer = CLOUD_DURATION;
          isWalking = false;
          isRunning = false;
          petTimer = 0;
          hoverJumpTimer = 0;
          petHand.style.opacity = '0';
          summonBtn.disabled = true;
          summonBtn.setAttribute('aria-label', 'Devolviendo a Guillermo 3D al marco');
        }
      });
    }

    // -----------------------------------------------------------------------
    // Just Volleyball Movement VFX: Cel-Shaded Dust Puffs + Sprint Speed Streaks
    // -----------------------------------------------------------------------
    const vfxGroup = new THREE.Group();
    scene.add(vfxGroup);

    const dustGeo = new THREE.IcosahedronGeometry(0.085, 1);
    const dustMat = new THREE.MeshBasicMaterial({ color: 0xf7f7f4 });
    const dustOutMat = createOutlineMaterial(THREE, 0.011);
    const dustPool = [];
    for (let i = 0; i < 10; i++) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(dustGeo, dustMat));
      g.add(new THREE.Mesh(dustGeo, dustOutMat));
      g.visible = false;
      vfxGroup.add(g);
      dustPool.push({ mesh: g, life: 0, maxLife: 0.42, vx: 0, vy: 0, vz: 0, baseScale: 1 });
    }
    let dustCursor = 0;

    function spawnDust(backYaw, sideOffset, scaleMult) {
      const p = dustPool[dustCursor];
      dustCursor = (dustCursor + 1) % dustPool.length;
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

    // Crisp white anime dash speed-streaks trailing behind character while sprinting
    const streakGeo = new THREE.CylinderGeometry(0.006, 0.014, 0.42, 6);
    streakGeo.rotateX(Math.PI * 0.5);
    const streakMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
    const streakGroup = new THREE.Group();
    const streakSpecs = [
      [-0.22, 0.72, -0.34],
      [0.24, 0.56, -0.38],
      [-0.14, 0.34, -0.32],
    ];
    const streaks = streakSpecs.map((sp) => {
      const m = new THREE.Mesh(streakGeo, streakMat);
      m.position.set(sp[0], sp[1], sp[2]);
      streakGroup.add(m);
      return m;
    });
    streakGroup.visible = false;
    rig.root.add(streakGroup);

    let lastStepHalf = 0;
    let wasRunning = false;

    const margin = 110;
    let posX = Math.max(margin, window.innerWidth - 155);
    let posY = Math.max(margin, window.innerHeight - 235);
    let targetX = posX;
    let targetY = posY;
    let facingYaw = -0.25;
    let pauseTimer = 1.6;
    let isWalking = false;
    let isRunning = false;
    let wasVeryClose = false;
    let hoverReaction = 'none'; // 'wave' | 'none' | 'jump'
    let hoverJumpTimer = 0;
    const HOVER_JUMP_DURATION = 0.72;

    const camDist = 3.95;
    let camYaw = 0.0;
    let camPitch = 0.11;
    let targetCamYaw = 0.0;
    let targetCamPitch = 0.11;

    let mouseX = -9999;
    let mouseY = -9999;
    let hasMouse = false;

    window.addEventListener('pointermove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      hasMouse = true;
    }, { passive: true });

    window.addEventListener('pointerleave', function () {
      hasMouse = false;
    });

    let petTimer = 0;
    const PET_DURATION = 1.0;
    hit.addEventListener('click', function (e) {
      e.stopPropagation();
      if (mode !== 'roaming') return;
      // Restart animated GIF from frame 0 on every click
      petHand.src = 'img/pet-hand.gif?t=' + Date.now();
      petTimer = PET_DURATION;
    });

    function pickNextWaypoint(forceRun) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const zones = [
        [margin, Math.min(w * 0.22, 240), margin + 40, h - 130],
        [Math.max(w * 0.78, w - 240), w - margin, margin + 40, h - 150],
        [margin + 60, w - margin - 60, h - 190, h - 115],
        [margin + 60, w - margin - 60, margin + 20, Math.min(h * 0.24, 190)],
      ];
      const z = zones[Math.floor(Math.random() * zones.length)];
      targetX = z[0] + Math.random() * Math.max(10, z[1] - z[0]);
      targetY = z[2] + Math.random() * Math.max(10, z[3] - z[2]);
      const dist = Math.hypot(targetX - posX, targetY - posY);
      isWalking = true;
      // Sprint ~40% of the time on longer routes (or when forced)
      isRunning = typeof forceRun === 'boolean' ? forceRun : (dist > 220 && Math.random() < 0.42);
    }

    function lerpAngle(a, b, t) {
      const twoPi = Math.PI * 2;
      const diff = ((((b - a + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
      return a + diff * t;
    }

    // Spring-damped target positions for authentic Just Volleyball floating hands
    const handLTarget = new THREE.Vector3(0.35, 0.06, 0.10);
    const handRTarget = new THREE.Vector3(-0.35, 0.06, 0.10);
    let smoothSpeed = 0;
    let kneeLAngle = 0;
    let kneeRAngle = 0;

    function updateLegRig(hipP, legGeo, footP, targetHip, targetKnee, targetFoot, lerpRate) {
      hipP.rotation.x = THREE.MathUtils.lerp(hipP.rotation.x, targetHip, lerpRate);
      const isL = (hipP === rig.legLPivot);
      let k = isL ? kneeLAngle : kneeRAngle;
      k = THREE.MathUtils.lerp(k, targetKnee, lerpRate);
      if (isL) kneeLAngle = k; else kneeRAngle = k;

      deformSeamlessLeg(legGeo, k);
      // Position footPivot at exact deformed ankle coordinates
      const half = rig.legLen * 0.5;
      footP.position.set(0, -half - half * Math.cos(k), -half * Math.sin(k));
      footP.rotation.x = THREE.MathUtils.lerp(footP.rotation.x, k + targetFoot, lerpRate);
    }

    let lastTime = performance.now();
    let elapsed = 0;
    let walkCycle = 0;

    function animate(now) {
      requestAnimationFrame(animate);

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // ---------------------------------------------------------------------
      // MODE 1: DOCKED INSIDE THE "GUILLERMO" CARD BESIDE HIS NAME
      // ---------------------------------------------------------------------
      if (mode === 'docked') {
        petHand.style.opacity = '0';
        streakGroup.visible = false;
        for (let i = 0; i < cloudPuffs.length; i++) cloudPuffs[i].mesh.visible = false;
        for (let i = 0; i < dustPool.length; i++) {
          dustPool[i].life = 0;
          dustPool[i].mesh.visible = false;
        }

        // Elastic pop-in when returning to the frame
        if (dockPopTimer > 0) {
          dockPopTimer = Math.max(0, dockPopTimer - dt);
          const p = 1.0 - dockPopTimer / 0.35;
          const sc = p < 0.7 ? (0.4 + (p / 0.7) * 0.68) : (1.08 - ((p - 0.7) / 0.3) * 0.08);
          rig.root.scale.setScalar(sc);
        } else {
          rig.root.scale.set(1, 1, 1);
        }

        // Subtle mouse look-at relative to the docked card (no waving inside the frame!)
        let nx = 0, ny = 0;
        if (hasMouse && dockPortrait) {
          const r = dockPortrait.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.5;
          const dist = Math.hypot(mouseX - cx, mouseY - cy);
          if (dist < 320) {
            nx = Math.max(-1, Math.min(1, (mouseX - cx) / 220));
            ny = Math.max(-1, Math.min(1, (mouseY - cy) / 220));
          }
        }

        rig.root.visible = true;
        facingYaw = lerpAngle(facingYaw, nx * 0.35, Math.min(1, dt * 6));
        rig.root.rotation.y = facingYaw;
        rig.headPivot.rotation.y = THREE.MathUtils.lerp(rig.headPivot.rotation.y, nx * 0.36, dt * 7);
        rig.headPivot.rotation.x = THREE.MathUtils.lerp(rig.headPivot.rotation.x, ny * 0.20, dt * 7);

        // Calm grounded breathing inside the frame (never waves while docked!)
        const breathe = Math.sin(elapsed * 2.8) * 0.014;
        const lagBob = Math.sin(elapsed * 2.8 - 0.6) * 0.026;
        rig.hips.position.y = 0.51;
        rig.spine.position.y = 0.14 + breathe;
        const scY = 1.0 + breathe * 1.4;
        rig.spine.scale.set(1.0 / Math.sqrt(scY), scY, 1.0 / Math.sqrt(scY));
        rig.spine.rotation.set(0.015, 0, Math.sin(elapsed * 1.4) * 0.02);
        updateLegRig(rig.legLPivot, rig.legLGeo, rig.footLPivot, 0, 0, 0, Math.min(1, dt * 10));
        updateLegRig(rig.legRPivot, rig.legRGeo, rig.footRPivot, 0, 0, 0, Math.min(1, dt * 10));

        handLTarget.set(0.35, 0.06 + lagBob, 0.10 + Math.sin(elapsed * 1.5) * 0.015);
        handRTarget.set(-0.35, 0.06 + lagBob, 0.10 - Math.sin(elapsed * 1.5) * 0.015);
        rig.handLPivot.position.lerp(handLTarget, Math.min(1, dt * 12));
        rig.handRPivot.position.lerp(handRTarget, Math.min(1, dt * 12));
        rig.shadowMesh.scale.setScalar(1.0);

        // Close-up bust camera inside the blob (torso & up, big and crisp!)
        const dockTarget = new THREE.Vector3(0, 1.13, 0);
        const dockCamDist = 1.72;
        camYaw = THREE.MathUtils.lerp(camYaw, nx * 0.45, Math.min(1, dt * 6));
        camPitch = THREE.MathUtils.lerp(camPitch, 0.06 - ny * 0.16, Math.min(1, dt * 6));
        camera.position.set(
          dockTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * dockCamDist,
          dockTarget.y + Math.sin(camPitch) * dockCamDist,
          dockTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * dockCamDist
        );
        camera.lookAt(dockTarget);
        renderer.render(scene, camera);
        return;
      }

      // ---------------------------------------------------------------------
      // MODE 2: CEL-SHADED GREEN CLOUD SUMMONING / RETURNING TRANSITION (~1.15s)
      // ---------------------------------------------------------------------
      if (mode === 'summoning' || mode === 'returning') {
        cloudTimer = Math.max(0, cloudTimer - dt);
        const p = 1.0 - cloudTimer / CLOUD_DURATION; // 0 -> 1
        const isSummon = (mode === 'summoning');

        // Keep sprite centered on summon / at current pos on return
        const rectW = wrap.offsetWidth || SPRITE_W;
        const rectH = wrap.offsetHeight || SPRITE_H;
        wrap.style.transform = 'translate3d(' + (posX - rectW * 0.5).toFixed(1) + 'px,' + (posY - rectH * 0.5).toFixed(1) + 'px,0)';

        // Animate the 14 chunky green cel-shaded cloud puffs:
        // 0..0.38: burst & swell in; 0.38..0.68: peak swirl; 0.68..1.0: expand outward & shrink away!
        for (let i = 0; i < cloudPuffs.length; i++) {
          const cp = cloudPuffs[i];
          let sc = 0;
          let spread = 1.0;
          if (p < 0.35) {
            const t = p / 0.35;
            // Elastic pop-in
            sc = Math.sin(t * Math.PI * 0.5) * 1.15;
            spread = 0.45 + 0.55 * t;
          } else if (p < 0.62) {
            const t = (p - 0.35) / 0.27;
            sc = 1.15 - t * 0.10 + Math.sin(p * 18 + cp.phase) * 0.06;
            spread = 1.0 + t * 0.18;
          } else {
            const t = (p - 0.62) / 0.38;
            sc = Math.max(0.001, (1.0 - t) * (1.0 - t) * 1.05);
            spread = 1.18 + t * 0.85;
          }
          cp.mesh.visible = sc > 0.015;
          cp.mesh.scale.setScalar(cp.baseScale * sc);
          cp.mesh.position.set(
            cp.bx * spread + Math.cos(elapsed * 5 + cp.phase) * 0.03,
            cp.by + (spread - 1.0) * 0.28 + Math.sin(elapsed * 5 + cp.phase) * 0.03,
            cp.bz * spread
          );
          cp.mesh.rotation.y += dt * 1.4;
          cp.mesh.rotation.z += dt * 0.9;
        }

        // Character visibility & elastic pop inside the green cloud!
        if (isSummon) {
          if (p >= 0.48) {
            rig.root.visible = true;
            const tp = Math.min(1, (p - 0.48) / 0.32);
            const pop = tp < 0.72 ? (0.2 + (tp / 0.72) * 0.90) : (1.10 - ((tp - 0.72) / 0.28) * 0.10);
            rig.root.scale.set(pop, pop, pop);
          } else {
            rig.root.visible = false;
          }
        } else {
          if (p < 0.46) {
            rig.root.visible = true;
            const tp = Math.max(0, (p - 0.18) / 0.28);
            const shrink = 1.0 - tp * 0.75;
            rig.root.scale.set(shrink, shrink, shrink);
          } else {
            rig.root.visible = false;
          }
        }

        rig.hips.position.y = 0.51;
        rig.spine.position.y = 0.14;
        rig.spine.scale.set(1, 1, 1);
        rig.spine.rotation.set(0, 0, 0);
        rig.root.rotation.y = facingYaw;
        updateLegRig(rig.legLPivot, rig.legLGeo, rig.footLPivot, 0, 0, 0, 0.25);
        updateLegRig(rig.legRPivot, rig.legRGeo, rig.footRPivot, 0, 0, 0, 0.25);
        streakGroup.visible = false;

        camYaw = THREE.MathUtils.lerp(camYaw, 0.0, Math.min(1, dt * 6));
        camPitch = THREE.MathUtils.lerp(camPitch, 0.11, Math.min(1, dt * 6));
        camera.position.set(
          camTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
          camTarget.y + Math.sin(camPitch) * camDist,
          camTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
        );
        camera.lookAt(camTarget);
        renderer.render(scene, camera);

        if (cloudTimer <= 0) {
          for (let i = 0; i < cloudPuffs.length; i++) cloudPuffs[i].mesh.visible = false;
          if (isSummon) {
            mode = 'roaming';
            rig.root.visible = true;
            rig.root.scale.set(1, 1, 1);
            pauseTimer = 0.9;
            isWalking = false;
            if (summonBtn) {
              summonBtn.disabled = false;
              summonBtn.setAttribute('aria-label', 'Devolver a Guillermo 3D al marco');
            }
          } else {
            mode = 'docked';
            dockPopTimer = 0.35;
            mountToDock();
          }
        }
        return;
      }

      // ---------------------------------------------------------------------
      // MODE 3: ROAMING FREELY AROUND THE PORTFOLIO
      // ---------------------------------------------------------------------
      for (let i = 0; i < cloudPuffs.length; i++) cloudPuffs[i].mesh.visible = false;

      posX = Math.max(margin * 0.7, Math.min(window.innerWidth - margin * 0.7, posX));
      posY = Math.max(margin * 0.7, Math.min(window.innerHeight - margin * 0.7, posY));

      const dxM = mouseX - posX;
      const dyM = mouseY - posY;
      const distM = hasMouse ? Math.hypot(dxM, dyM) : 99999;
      const nearMouse = distM < PROXIMITY_RADIUS;
      const veryClose = distM < CLOSE_RADIUS;

      // When mouse ENTERS close hover, randomly choose reaction: wave, stay calm (no wave), or happy hop!
      if (!wasVeryClose && veryClose && petTimer <= 0) {
        const rHover = Math.random();
        if (rHover < 0.36) {
          hoverReaction = 'wave';
        } else if (rHover < 0.70) {
          hoverReaction = 'none';
        } else {
          hoverReaction = 'jump';
          hoverJumpTimer = HOVER_JUMP_DURATION;
        }
      }

      // When the mouse leaves the avatar after hovering close, randomly decide:
      // 1) keep going on current route, 2) stay idle for a bit, or 3) pick a brand new route!
      if (wasVeryClose && !veryClose && petTimer <= 0) {
        hoverReaction = 'none';
        const roll = Math.random();
        if (roll < 0.34) {
          // Stay still for a while
          isWalking = false;
          isRunning = false;
          pauseTimer = 2.2 + Math.random() * 2.8;
        } else if (roll < 0.68) {
          // Change route completely (good chance to break into a Just Volleyball sprint!)
          pickNextWaypoint(Math.random() < 0.55);
        } else {
          // Continue current route (if already walking, keep targetX/targetY; else start walking)
          if (!isWalking) pickNextWaypoint();
        }
      }
      wasVeryClose = veryClose;

      let moveSpeed = 0;
      let turnBank = 0;
      if (petTimer > 0) {
        hoverJumpTimer = 0;
        petTimer = Math.max(0, petTimer - dt);
      } else if (hoverJumpTimer > 0) {
        hoverJumpTimer = Math.max(0, hoverJumpTimer - dt);
        moveSpeed = 0;
      } else if (veryClose) {
        moveSpeed = 0;
      } else {
        if (!isWalking) {
          pauseTimer -= dt;
          if (pauseTimer <= 0) {
            pickNextWaypoint();
          }
        } else {
          const dx = targetX - posX;
          const dy = targetY - posY;
          const dist = Math.hypot(dx, dy);
          if (dist < 14) {
            isWalking = false;
            isRunning = false;
            pauseTimer = 2.0 + Math.random() * 2.5;
          } else {
            const targetSpeed = isRunning ? (nearMouse ? 58 : 158) : (nearMouse ? 30 : 68);
            moveSpeed = targetSpeed;
            posX += (dx / dist) * moveSpeed * dt;
            posY += (dy / dist) * moveSpeed * dt;
            // Full 360° directional facing: down (+Y) -> front (0), up (-Y) -> back (PI), left/right -> ±PI/2
            const walkYaw = Math.atan2(dx, dy);
            const prevYaw = facingYaw;
            facingYaw = lerpAngle(facingYaw, walkYaw, Math.min(1, dt * (isRunning ? 10 : 8)));
            const yawDelta = ((((facingYaw - prevYaw + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
            turnBank = Math.max(-0.22, Math.min(0.22, yawDelta * (isRunning ? 13 : 10)));
          }
        }
      }

      smoothSpeed = THREE.MathUtils.lerp(smoothSpeed, moveSpeed, Math.min(1, dt * 10));

      const rectW = wrap.offsetWidth || SPRITE_W;
      const rectH = wrap.offsetHeight || SPRITE_H;
      wrap.style.transform = 'translate3d(' + (posX - rectW * 0.5).toFixed(1) + 'px,' + (posY - rectH * 0.5).toFixed(1) + 'px,0)';

      // Camera rotation toward mouse when mouse is close!
      if (nearMouse) {
        const strength = 1.0 - distM / PROXIMITY_RADIUS;
        const nx = Math.max(-1, Math.min(1, dxM / (PROXIMITY_RADIUS * 0.72)));
        const ny = Math.max(-1, Math.min(1, dyM / (PROXIMITY_RADIUS * 0.72)));
        targetCamYaw = nx * 1.05 * (0.45 + 0.55 * strength);
        targetCamPitch = 0.11 - ny * 0.42 * (0.45 + 0.55 * strength);
        rig.headPivot.rotation.y = THREE.MathUtils.lerp(rig.headPivot.rotation.y, nx * 0.42, dt * 8);
        rig.headPivot.rotation.x = THREE.MathUtils.lerp(rig.headPivot.rotation.x, ny * 0.24, dt * 8);
        if (veryClose || !isWalking) {
          facingYaw = lerpAngle(facingYaw, nx * 0.35, dt * 6);
        }
      } else {
        targetCamYaw = Math.sin(elapsed * 0.35) * 0.14;
        targetCamPitch = 0.11;
        rig.headPivot.rotation.y = THREE.MathUtils.lerp(rig.headPivot.rotation.y, Math.sin(elapsed * 1.2) * 0.10, dt * 4);
        rig.headPivot.rotation.x = THREE.MathUtils.lerp(rig.headPivot.rotation.x, 0.0, dt * 4);
        if (!isWalking) {
          facingYaw = lerpAngle(facingYaw, 0.0, dt * 3.5);
        }
      }

      camYaw = THREE.MathUtils.lerp(camYaw, targetCamYaw, Math.min(1, dt * 7.5));
      camPitch = THREE.MathUtils.lerp(camPitch, targetCamPitch, Math.min(1, dt * 7.5));

      camera.position.set(
        camTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
        camTarget.y + Math.sin(camPitch) * camDist,
        camTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
      );
      camera.lookAt(camTarget);

      rig.root.rotation.y = facingYaw;

      // Helper to apply natural seamless Just Volleyball leg step (blends cleanly between walk & sprint!)
      function poseLeg(hipP, legGeo, footP, phase, amp, sprintBlend) {
        const s = Math.sin(phase);
        const lift = Math.max(0, Math.cos(phase));
        const hipStride = 0.40 + sprintBlend * 0.30;   // wider athletic stride when sprinting
        const liftHip = 0.22 + sprintBlend * 0.20;
        const kneeKick = 0.80 + sprintBlend * 0.48;    // snappy high heel-kick on sprint!
        const backBend = 0.16 + sprintBlend * 0.22;
        const hipRot = (-s * hipStride - lift * liftHip) * amp;
        const kneeRot = (0.04 + lift * kneeKick + Math.max(0, -s) * backBend) * amp;
        const footRot = (-hipRot - kneeRot * (0.65 - sprintBlend * 0.12)) * 0.72;
        updateLegRig(hipP, legGeo, footP, hipRot, kneeRot, footRot, Math.min(1, dt * (16 + sprintBlend * 8)));
      }

      if (petTimer > 0) {
        // 1-second animated GIF "petpet" micro-animation (GIF loop = 5 frames * 60ms = 300ms)
        const elapsedPet = PET_DURATION - petTimer;
        const p = elapsedPet / PET_DURATION; // 0..1
        const patPhase = (elapsedPet / 0.30) * Math.PI * 2; // locked 1:1 to 300ms GIF cycle!
        const squish = 0.5 - 0.5 * Math.cos(patPhase); // 0..1..0
        const rub = Math.sin(patPhase);

        // Smooth fade in/out for the animated GIF hand overlay
        let alpha = 1.0;
        if (p < 0.08) alpha = p / 0.08;
        else if (p > 0.88) alpha = (1.0 - p) / 0.12;
        petHand.style.opacity = alpha.toFixed(3);

        // Squash the 3D character cleanly down toward the ground in lockstep with the GIF hand!
        const sx = 1.0 + squish * 0.24;
        const sy = 1.0 - squish * 0.28;
        rig.root.scale.set(sx, sy, sx);
        rig.hips.position.y = 0.51;
        rig.spine.position.y = 0.14;
        rig.spine.scale.set(1, 1, 1);
        rig.spine.rotation.x = squish * 0.10;
        rig.spine.rotation.z = rub * 0.04;
        rig.headPivot.rotation.x = squish * 0.12;
        facingYaw = lerpAngle(facingYaw, 0.0, Math.min(1, dt * 10));

        const lr = Math.min(1, dt * 14);
        updateLegRig(rig.legLPivot, rig.legLGeo, rig.footLPivot, 0, 0, 0, lr);
        updateLegRig(rig.legRPivot, rig.legRGeo, rig.footRPivot, 0, 0, 0, lr);

        // Happy wiggling floating hands while being petted
        handLTarget.set(0.38 + squish * 0.05, 0.08 + squish * 0.06, 0.12);
        handRTarget.set(-0.38 - squish * 0.05, 0.08 + squish * 0.06, 0.12);
        rig.shadowMesh.scale.setScalar(1.0 + squish * 0.18);
      } else if (hoverJumpTimer > 0) {
        // Spontaneous happy little hop when hovered!
        petHand.style.opacity = '0';
        rig.root.scale.set(1, 1, 1);
        const p = 1.0 - hoverJumpTimer / HOVER_JUMP_DURATION;
        let jumpY = 0;
        let squash = 1.0;
        const lr = Math.min(1, dt * 18);
        if (p < 0.16) {
          const t = p / 0.16;
          jumpY = -0.07 * Math.sin(t * Math.PI * 0.5);
          squash = 1.0 - 0.09 * t;
          updateLegRig(rig.legLPivot, rig.legLGeo, rig.footLPivot, -0.28 * t, 0.58 * t, -0.28 * t, lr);
          updateLegRig(rig.legRPivot, rig.legRGeo, rig.footRPivot, -0.28 * t, 0.58 * t, -0.28 * t, lr);
          handLTarget.set(0.37, -0.02, -0.04);
          handRTarget.set(-0.37, -0.02, -0.04);
        } else if (p < 0.84) {
          const t = (p - 0.16) / 0.68;
          const arc = Math.sin(t * Math.PI);
          jumpY = arc * 0.38;
          squash = 1.0 + arc * 0.07;
          updateLegRig(rig.legLPivot, rig.legLGeo, rig.footLPivot, -0.18 * arc, 0.72 * arc, 0.18 * arc, lr);
          updateLegRig(rig.legRPivot, rig.legRGeo, rig.footRPivot, 0.14 * arc, 0.78 * arc, 0.18 * arc, lr);
          handLTarget.set(0.34, 0.30 * arc + 0.06, 0.18 * arc + 0.08);
          handRTarget.set(-0.34, 0.36 * arc + 0.06, 0.18 * arc + 0.08);
        } else {
          const t = (p - 0.84) / 0.16;
          const land = Math.sin(t * Math.PI);
          jumpY = -0.05 * land;
          squash = 1.0 - 0.08 * land;
          updateLegRig(rig.legLPivot, rig.legLGeo, rig.footLPivot, -0.22 * land, 0.44 * land, -0.22 * land, lr);
          updateLegRig(rig.legRPivot, rig.legRGeo, rig.footRPivot, -0.22 * land, 0.44 * land, -0.22 * land, lr);
          handLTarget.set(0.36, 0.03, 0.10);
          handRTarget.set(-0.36, 0.03, 0.10);
        }
        rig.hips.position.y = 0.51 + jumpY;
        rig.spine.position.y = 0.14;
        rig.spine.scale.set(1.0 / Math.sqrt(squash), squash, 1.0 / Math.sqrt(squash));
        rig.spine.rotation.x = THREE.MathUtils.lerp(rig.spine.rotation.x, 0.08, dt * 10);
        rig.shadowMesh.scale.setScalar(Math.max(0.5, 1.0 - Math.max(0, jumpY) * 0.9));
      } else if (smoothSpeed > 4) {
        petHand.style.opacity = '0';
        rig.root.scale.set(1, 1, 1);
        // Blend cleanly between casual walk (0) and authentic Just Volleyball court sprint (1)!
        const sprintBlend = Math.max(0, Math.min(1, (smoothSpeed - 72) / 70));
        const moveAmt = Math.min(1.0, smoothSpeed / 65);
        const cadence = 8.0 + moveAmt * 3.8 + sprintBlend * 9.0; // snappy Just Volleyball sprint patter!
        walkCycle += dt * cadence;

        // Spawn cel-shaded dust puffs on sprint footsteps & dash burst start!
        const stepHalf = Math.floor(walkCycle / Math.PI);
        if (sprintBlend > 0.25) {
          if (!wasRunning) {
            spawnDust(facingYaw, -0.10, 1.25);
            spawnDust(facingYaw, 0.10, 1.15);
            spawnDust(facingYaw, 0.0, 0.95);
          }
          if (stepHalf !== lastStepHalf) {
            spawnDust(facingYaw, (stepHalf % 2 === 0 ? 0.11 : -0.11), 0.95 + sprintBlend * 0.3);
          }
        }
        lastStepHalf = stepHalf;
        wasRunning = sprintBlend > 0.25;

        // Dash speed-streaks visible while sprinting!
        streakGroup.visible = sprintBlend > 0.35;
        if (streakGroup.visible) {
          streakMat.opacity = Math.min(0.75, (sprintBlend - 0.35) * 1.15);
          for (let i = 0; i < streaks.length; i++) {
            const st = streaks[i];
            const phase = (elapsed * 14 + i * 2.1) % 1.0;
            st.position.z = -0.24 - phase * 0.32;
            st.scale.set(1, 1, 0.65 + Math.sin(phase * Math.PI) * 0.7);
          }
        }

        const hopAmp = 0.020 + sprintBlend * 0.036;
        const hop = Math.abs(Math.sin(walkCycle)) * hopAmp * moveAmt;
        const squash = 1.0 + (Math.abs(Math.sin(walkCycle)) - 0.5) * (0.05 + sprintBlend * 0.07) * moveAmt;

        rig.hips.position.y = 0.51 + hop;
        rig.spine.position.y = 0.14;
        rig.spine.scale.set(1.0 / Math.sqrt(squash), squash, 1.0 / Math.sqrt(squash));
        // Authentic Just Volleyball sprint: deep forward hustle lean + torso counter-twist + head looking up ahead!
        const leanX = (0.11 + sprintBlend * 0.25) * moveAmt;
        rig.spine.rotation.x = THREE.MathUtils.lerp(rig.spine.rotation.x, leanX, dt * 12);
        rig.spine.rotation.y = THREE.MathUtils.lerp(rig.spine.rotation.y, Math.sin(walkCycle) * (0.04 + sprintBlend * 0.14) * moveAmt, dt * 12);
        rig.spine.rotation.z = THREE.MathUtils.lerp(rig.spine.rotation.z, Math.cos(walkCycle) * (0.04 + sprintBlend * 0.04) * moveAmt + turnBank, dt * 10);
        if (!nearMouse) {
          rig.headPivot.rotation.x = THREE.MathUtils.lerp(rig.headPivot.rotation.x, -sprintBlend * 0.18, dt * 10);
        }

        poseLeg(rig.legLPivot, rig.legLGeo, rig.footLPivot, walkCycle, moveAmt, sprintBlend);
        poseLeg(rig.legRPivot, rig.legRGeo, rig.footRPivot, walkCycle + Math.PI, moveAmt, sprintBlend);

        // Floating hands: energetic tight athletic pumping arcs during sprint!
        const sL = Math.sin(walkCycle + Math.PI);
        const cL = Math.cos(walkCycle + Math.PI);
        const sR = Math.sin(walkCycle);
        const cR = Math.cos(walkCycle);
        const handXBase = 0.35 - sprintBlend * 0.03;
        const handZSwing = 0.16 + sprintBlend * 0.14;
        const handYLift = 0.08 + sprintBlend * 0.09;
        handLTarget.set(
          handXBase - Math.max(0, sL) * (0.04 + sprintBlend * 0.04) * moveAmt,
          0.06 + (Math.max(0, sL) * handYLift + cL * 0.03) * moveAmt,
          0.10 + sL * handZSwing * moveAmt
        );
        handRTarget.set(
          -handXBase + Math.max(0, sR) * (0.04 + sprintBlend * 0.04) * moveAmt,
          0.06 + (Math.max(0, sR) * handYLift + cR * 0.03) * moveAmt,
          0.10 + sR * handZSwing * moveAmt
        );
        rig.shadowMesh.scale.setScalar(1.0 - hop * 0.9);
      } else {
        petHand.style.opacity = '0';
        rig.root.scale.set(1, 1, 1);
        // Grounded athletic idle: feet stay 100% planted on the ground shadow; only torso breathes!
        const breathe = Math.sin(elapsed * 2.8) * 0.014;
        const lagBob = Math.sin(elapsed * 2.8 - 0.6) * 0.026;
        rig.hips.position.y = 0.51;
        rig.spine.position.y = 0.14 + breathe;
        const sc = 1.0 + breathe * 1.4;
        rig.spine.scale.set(1.0 / Math.sqrt(sc), sc, 1.0 / Math.sqrt(sc));
        rig.spine.rotation.y = THREE.MathUtils.lerp(rig.spine.rotation.y, 0, dt * 8);
        rig.spine.rotation.z = THREE.MathUtils.lerp(rig.spine.rotation.z, Math.sin(elapsed * 1.4) * 0.02, dt * 6);
        rig.spine.rotation.x = THREE.MathUtils.lerp(rig.spine.rotation.x, 0.015, dt * 6);

        const lr = Math.min(1, dt * 10);
        updateLegRig(rig.legLPivot, rig.legLGeo, rig.footLPivot, 0, 0, 0, lr);
        updateLegRig(rig.legRPivot, rig.legRGeo, rig.footRPivot, 0, 0, 0, lr);

        if (veryClose && hoverReaction === 'wave') {
          // Smooth friendly wave arc (only when hoverReaction rolled 'wave')
          const wave = Math.sin(elapsed * 7.2);
          handRTarget.set(-0.34 + wave * 0.075, 0.34 + Math.cos(elapsed * 7.2) * 0.03, 0.18);
          handLTarget.set(0.35, 0.05 + lagBob, 0.10);
        } else {
          handLTarget.set(0.35, 0.06 + lagBob, 0.10 + Math.sin(elapsed * 1.5) * 0.015);
          handRTarget.set(-0.35, 0.06 + lagBob, 0.10 - Math.sin(elapsed * 1.5) * 0.015);
        }
        rig.shadowMesh.scale.setScalar(1.0);
      }

      // Update cel-shaded dust puff VFX particles
      if (smoothSpeed <= 4 || petTimer > 0) {
        streakGroup.visible = false;
        if (wasRunning && smoothSpeed <= 4) {
          // Little braking puff when stopping from a sprint!
          spawnDust(facingYaw + Math.PI, 0.09, 1.05);
          spawnDust(facingYaw + Math.PI, -0.09, 0.95);
        }
        wasRunning = false;
      }
      for (let i = 0; i < dustPool.length; i++) {
        const dp = dustPool[i];
        if (dp.life <= 0) continue;
        dp.life -= dt;
        if (dp.life <= 0) {
          dp.mesh.visible = false;
          continue;
        }
        const t = 1.0 - dp.life / dp.maxLife; // 0 -> 1
        dp.mesh.position.x += dp.vx * dt;
        dp.mesh.position.y += dp.vy * dt;
        dp.mesh.position.z += dp.vz * dt;
        dp.vy *= 0.94;
        // Pop in fast then shrink smoothly to 0
        const sc = dp.baseScale * (t < 0.22 ? (0.4 + (t / 0.22) * 0.85) : Math.max(0.01, (1.0 - (t - 0.22) / 0.78) * 1.25));
        dp.mesh.scale.setScalar(sc);
      }

      // Apply spring-damped motion to floating hands so they trail & settle organically!
      const handFollow = Math.min(1, dt * 13);
      rig.handLPivot.position.lerp(handLTarget, handFollow);
      rig.handRPivot.position.lerp(handRTarget, handFollow);

      renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
  }

  function boot() {
    loadThree().then(initRoamer).catch(function (err) {
      console.warn('[JV Avatar] Could not initialize 3D avatar:', err);
    });
  }

  if (document.readyState === 'complete') {
    setTimeout(boot, 300);
  } else {
    window.addEventListener('load', function () {
      setTimeout(boot, 300);
    }, { once: true });
  }
})();
