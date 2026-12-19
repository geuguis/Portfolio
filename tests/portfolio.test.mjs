import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';

const RAIZ = path.resolve(import.meta.dirname, '..');
const RUTA_HTML = path.join(RAIZ, 'index.html');
const RUTA_CSS = path.join(RAIZ, 'css', 'estilos.css');
const ARCHIVOS_JS = [
  'js/tema-inicial.js',
  'js/interfaz.js',
  'js/proyectos-fx.js',
  'js/jardin-hero.js',
  'js/qr-arbol.js',
  'js/avatar-roamer.js',
];

const html = fs.readFileSync(RUTA_HTML, 'utf8');
const css = fs.readFileSync(RUTA_CSS, 'utf8');
const modulosJs = Object.fromEntries(
  ARCHIVOS_JS.map((rel) => [rel, fs.readFileSync(path.join(RAIZ, rel), 'utf8')])
);
const todoElJs = Object.values(modulosJs).join('\n;\n');

test('1. Estructura modular y sintaxis', async (t) => {
  await t.test('index.html enlaza css/estilos.css y los 6 modulos JS sin CSS ni JS inline', () => {
    assert.match(html, /<link\s+rel="stylesheet"\s+href="css\/estilos\.css"\s*\/>/);
    assert.equal(/<style\b/i.test(html), false, 'index.html no debe contener bloques <style> inline');
    const scriptsInline = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
      .filter((m) => !/application\/ld\+json/i.test(m[1]) && m[2].trim().length > 0);
    assert.equal(scriptsInline.length, 0, 'index.html no debe contener scripts inline ejecutables');
    for (const rel of ARCHIVOS_JS) {
      assert.ok(html.includes(`src="${rel}"`), `falta enlazar ${rel} en index.html`);
    }
  });

  await t.test('todos los archivos JS tienen sintaxis valida', () => {
    for (const [rel, codigo] of Object.entries(modulosJs)) {
      assert.doesNotThrow(() => new vm.Script(codigo, { filename: rel }), `${rel} fallo al parsear`);
    }
  });

  await t.test('el bloque JSON-LD es JSON valido con campos Person', () => {
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(m, 'falta el bloque JSON-LD');
    const datos = JSON.parse(m[1]);
    assert.equal(datos['@type'], 'Person');
    assert.ok(datos.name && datos.jobTitle && datos.url);
    assert.ok(Array.isArray(datos.sameAs) && datos.sameAs.length >= 2);
    assert.ok(Array.isArray(datos.knowsAbout) && datos.knowsAbout.length >= 5);
  });

  await t.test('no quedan comentarios HTML en index.html ni comentarios de bloque en css/estilos.css', () => {
    assert.equal(/<!--[\s\S]*?-->/.test(html), false, 'se encontro comentario HTML en index.html');
    assert.equal(/\/\*[\s\S]*?\*\//.test(css), false, 'se encontro comentario CSS en css/estilos.css');
  });
});

test('2. Contratos DOM y accesibilidad', async (t) => {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
  const conjuntoIds = new Set(ids);

  await t.test('el documento declara lang="es", viewport, charset y title', () => {
    assert.match(html, /<html\s+lang="es">/);
    assert.match(html, /<meta\s+charset="UTF-8"\s*\/>/i);
    assert.match(html, /<meta\s+name="viewport"\s+content="width=device-width, initial-scale=1\.0"\s*\/>/);
    assert.match(html, /<title>[^<]+<\/title>/);
  });

  await t.test('no existen atributos id duplicados en index.html', () => {
    const conteo = new Map();
    for (const id of ids) conteo.set(id, (conteo.get(id) || 0) + 1);
    const duplicados = [...conteo.entries()].filter(([, n]) => n > 1).map(([k]) => k);
    assert.deepEqual(duplicados, [], `IDs duplicados: ${duplicados.join(', ')}`);
  });

  await t.test('todos los aria-controls, aria-labelledby y label[for] apuntan a IDs existentes', () => {
    for (const [nombre, re] of [
      ['aria-controls', /aria-controls=["']([^"']+)["']/g],
      ['aria-labelledby', /aria-labelledby=["']([^"']+)["']/g],
      ['label[for]', /<label[^>]+for=["']([^"']+)["']/g],
    ]) {
      const faltantes = [...html.matchAll(re)].map((m) => m[1]).filter((id) => !conjuntoIds.has(id));
      assert.deepEqual(faltantes, [], `faltan destinos para ${nombre}: ${faltantes.join(', ')}`);
    }
  });

  await t.test('todas las llamadas document.getElementById en JS resuelven a IDs del HTML', () => {
    const refs = [...todoElJs.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map((m) => m[1]);
    const faltantes = [...new Set(refs)].filter((id) => !conjuntoIds.has(id));
    assert.deepEqual(faltantes, [], `faltan IDs referenciados por JS: ${faltantes.join(', ')}`);
  });

  await t.test('existen los landmarks semanticos principales y un unico <h1>', () => {
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.match(html, /<main\b/);
    assert.match(html, /<header\b/);
    assert.match(html, /<nav\b/);
    assert.match(html, /<footer\b/);
  });

  await t.test('todas las etiquetas <img> tienen atributo alt', () => {
    const imagenes = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    assert.ok(imagenes.length > 0);
    const sinAlt = imagenes.filter((etiqueta) => !/\balt=/.test(etiqueta));
    assert.deepEqual(sinAlt, [], `imagenes sin alt: ${sinAlt.join('\n')}`);
  });

  await t.test('el modal QR tiene atributos ARIA de dialogo y boton de cierre', () => {
    assert.match(html, /id="qrTreeModal"[^>]*role="dialog"[^>]*aria-modal="true"/);
    assert.match(html, /id="qrModalClose"[^>]*aria-label="Cerrar"/);
  });

  await t.test('prefers-reduced-motion se respeta en CSS y JS', () => {
    assert.match(css, /prefers-reduced-motion:\s*reduce/);
    assert.match(modulosJs['js/interfaz.js'], /prefers-reduced-motion:\s*reduce/);
  });
});

test('3. Seguridad y enlaces externos', async (t) => {
  await t.test('todo <a target="_blank"> lleva rel="noopener noreferrer"', () => {
    const enlaces = [...html.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/g)].map((m) => m[0]);
    assert.ok(enlaces.length >= 15, `esperados >= 15 enlaces externos, encontrados ${enlaces.length}`);
    const inseguros = enlaces.filter((a) => !/rel=["'][^"']*noopener[^"']*noreferrer[^"']*["']/.test(a));
    assert.deepEqual(inseguros, [], `enlaces _blank inseguros: ${inseguros.join('\n')}`);
  });

  await t.test('no hay eval, new Function ni document.write en el JS', () => {
    assert.equal(/\beval\s*\(/.test(todoElJs), false);
    assert.equal(/\bnew\s+Function\s*\(/.test(todoElJs), false);
    assert.equal(/\bdocument\.write\s*\(/.test(todoElJs), false);
  });

  await t.test('todas las llamadas a localStorage estan protegidas con try/catch', () => {
    const coincidencias = [...todoElJs.matchAll(/localStorage\.(getItem|setItem)/g)];
    assert.ok(coincidencias.length >= 2);
    for (const m of coincidencias) {
      const contexto = todoElJs.slice(Math.max(0, m.index - 120), m.index + 260);
      assert.match(contexto, /try\s*\{[\s\S]*localStorage\.[\s\S]*\}\s*catch/, 'acceso a localStorage sin try/catch');
    }
  });

  await t.test('no existen URLs temporales expiradas de Figma MCP', () => {
    assert.equal(html.includes('figma.com/api/mcp/asset'), false);
    assert.equal(todoElJs.includes('figma.com/api/mcp/asset'), false);
  });
});

test('4. Assets locales y limpieza de huerfanos', async (t) => {
  await t.test('cada src/href local en index.html existe en disco y no esta vacio', () => {
    const refs = [...html.matchAll(/(?:src|href)=["']([^"':#?][^"']*)["']/g)].map((m) => m[1]);
    assert.ok(refs.length > 0);
    for (const ref of new Set(refs)) {
      const limpia = ref.split('?')[0].split('#')[0];
      if (/^(https?:|data:|mailto:)/.test(limpia)) continue;
      const ruta = path.join(RAIZ, limpia);
      assert.ok(fs.existsSync(ruta), `falta asset local: ${limpia}`);
      assert.ok(fs.statSync(ruta).size > 0, `asset local vacio: ${limpia}`);
    }
  });

  await t.test('los assets referenciados por CSS/JS existen y los huerfanos siguen eliminados', () => {
    for (const rel of [
      'assets/avatar_just_volleyball_70.glb',
      'img/payclear-logo-animado.svg',
      'img/pet-hand.gif',
      'Guillermo_Eugui_CV.pdf',
    ]) {
      const ruta = path.join(RAIZ, rel);
      assert.ok(fs.existsSync(ruta), `falta asset: ${rel}`);
      assert.ok(fs.statSync(ruta).size > 0, `asset vacio: ${rel}`);
    }
    assert.equal(fs.existsSync(path.join(RAIZ, 'img', 'Guillermo_Eugui_CV.pdf')), false);
    assert.equal(fs.existsSync(path.join(RAIZ, 'assets', 'just_volleyball_toon.gdshader')), false);
  });

  await t.test('todas las url() locales dentro de css/estilos.css resuelven desde css/', () => {
    const urls = [...css.matchAll(/url\((["']?)([^"')]+)\1\)/g)].map((m) => m[2].trim());
    for (const u of urls) {
      if (/^(data:|https?:|#|%23)/.test(u)) continue;
      const limpia = u.split('?')[0].split('#')[0];
      const ruta = path.resolve(path.dirname(RUTA_CSS), limpia);
      assert.ok(fs.existsSync(ruta), `url() rota en css/estilos.css: ${u} -> ${ruta}`);
    }
  });
});

test('5. Proyectos, jerarquia visual y regresiones', async (t) => {
  const proyectosEsperados = [
    'tarifa', 'payclear', 'freeki', 'rogue', 'catan',
    'balatro', 'nextjs', 'cyber', 'workshop', 'plantinar',
  ];

  await t.test('los 10 proyectos existen con sus atributos data-fx', () => {
    const encontrados = [...html.matchAll(/class="project-card showcase-row[^"]*"[^>]*data-fx="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(encontrados, proyectosEsperados);
  });

  await t.test('TEMAS_VISTA_PREVIA define vista previa para cada proyecto sin imagen', () => {
    const sinImagen = [...html.matchAll(/<article[^>]*data-fx="([^"]+)"(?![^>]*data-preview-img)[^>]*>/g)].map((m) => m[1]);
    for (const fx of sinImagen) {
      assert.match(modulosJs['js/proyectos-fx.js'], new RegExp(`\\b${fx}:\\s*\\{`), `falta tema en TEMAS_VISTA_PREVIA para ${fx}`);
    }
  });

  await t.test('se conservan las 5 etiquetas originales de disponibilidad', () => {
    const etiquetas = [...html.matchAll(/class="avail-badge-text">([^<]+)</g)].map((m) => m[1]);
    assert.deepEqual(etiquetas, [
      'Disponible para prácticas',
      'Presencial · Sevilla',
      'Híbrido',
      'Remoto',
      'Incorporación inmediata',
    ]);
  });

  await t.test('no reaparecen elementos eliminados (audio de proyectos, flechas, barras WIP)', () => {
    const combinado = html + '\n' + todoElJs;
    assert.equal(combinado.includes('fxAudioToggle'), false);
    assert.equal(combinado.includes('SOUND_PRESETS'), false);
    assert.equal(combinado.includes('playAmbienceTone'), false);
    assert.equal(combinado.includes('showcase-arrow'), false);
    assert.equal(combinado.includes('wip-bar'), false);
    assert.equal(combinado.includes('projects-eyebrow'), false);
    assert.equal(html.includes('Mis <em>proyectos</em>'), false);
  });

  await t.test('el vinilo de Gorillaz y los CTA principales siguen intactos', () => {
    assert.match(html, /id="musicPlayer"/);
    assert.match(html, /id="myAudio"[^>]*Gorillaz - El Mañana/);
    assert.match(html, /class="projects-trigger projects-trigger--primary"[^>]*id="openProjects"/);
    assert.match(html, /class="projects-trigger cv-link"[^>]*href="Guillermo_Eugui_CV\.pdf"/);
  });
});

test('6. Shaders WebGL1 y seguridad del compositor', async (t) => {
  const codigoFx = modulosJs['js/proyectos-fx.js'];

  await t.test('los 4 programas WebGL1 (principal, seda, ajedrez, catan) estan definidos en espanol', () => {
    for (const fn of ['iniciarShaderPrincipal', 'iniciarShaderSeda', 'iniciarShaderAjedrez', 'iniciarShaderCatan']) {
      assert.ok(codigoFx.includes(`function ${fn}()`), `falta ${fn}`);
    }
  });

  await t.test('los 4 shaders GLSL usan sintaxis WebGL1 ES 1.00 valida', () => {
    const plantillas = [...codigoFx.matchAll(/`([^`]*gl_FragColor[^`]*)`/g)].map((m) => m[1]);
    assert.equal(plantillas.length, 4, `esperados 4 fragment shaders, encontrados ${plantillas.length}`);
    for (const [indice, fragmento] of plantillas.entries()) {
      assert.match(fragmento, /precision\s+(highp|mediump)\s+float;/, `shader #${indice} sin precision float`);
      assert.match(fragmento, /void\s+main\s*\(\s*\)/, `shader #${indice} sin main()`);
      assert.equal(/\bround\s*\(/.test(fragmento), false, `shader #${indice} usa round() de WebGL2`);
      assert.equal(/\b(vec[234]f|f32|i32)\b/.test(fragmento), false, `shader #${indice} contiene tipo WGSL`);
      const abiertas = (fragmento.match(/\{/g) || []).length;
      const cerradas = (fragmento.match(/\}/g) || []).length;
      assert.equal(abiertas, cerradas, `shader #${indice} con llaves desbalanceadas`);
    }
  });

  await t.test('el fix oscuro-sobre-oscuro del compositor y la limpieza de observers siguen activos', () => {
    assert.match(css, /#projects-view\.fx-on\s*\{\s*background-color:\s*var\(--white\);/);
    assert.match(css, /#projects-view\[data-active-fx="cyber"\]\s+#project-fx-layer\s*\{\s*z-index:\s*0;/);
    assert.match(codigoFx, /document\.addEventListener\('visibilitychange'/);
    assert.match(codigoFx, /window\.addEventListener\('blur'/);
    assert.match(codigoFx, /window\.addEventListener\('pagehide'/);
    assert.match(codigoFx, /if\s*\(observadorAparicion\)\s*\{\s*observadorAparicion\.disconnect\(\)/);
    assert.match(codigoFx, /let\s+temporizadorVista\s*=\s*null;/);
    assert.ok((codigoFx.match(/clearTimeout\(temporizadorVista\)/g) || []).length >= 2);
  });
});

test('7. Resiliencia de carga y SRI', async (t) => {
  const codigoQr = modulosJs['js/qr-arbol.js'];
  const codigoAvatar = modulosJs['js/avatar-roamer.js'];

  await t.test('asegurarLibrerias evita redescargar Three.js y usa promesa compartida sin setInterval', () => {
    const m = codigoQr.match(/function asegurarLibrerias\(\)[\s\S]*?function aleatorioConSemilla/);
    assert.ok(m, 'no se encontro asegurarLibrerias');
    assert.match(m[0], /window\.THREE/);
    assert.match(m[0], /window\.qrcode/);
    assert.equal(m[0].includes('setInterval'), false);
  });

  await t.test('cargarScript y cargarThree limpian <script> fallidos y aplican SRI', () => {
    const mQr = codigoQr.match(/function cargarScript\([\s\S]*?\n\s{2}\}/);
    assert.ok(mQr && /s\.remove\(\)/.test(mQr[0]) && /s\.integrity/.test(mQr[0]));

    const mAvatar = codigoAvatar.match(/function cargarThree\(\)[\s\S]*?\n\s{2}\}/);
    assert.ok(mAvatar && /s\.remove\(\)/.test(mAvatar[0]) && /s\.integrity/.test(mAvatar[0]));
  });
});

test('8. Pruebas de comportamiento y servidor HTTP', async (t) => {
  const codigoQr = modulosJs['js/qr-arbol.js'];
  const codigoFx = modulosJs['js/proyectos-fx.js'];
  const codigoAvatar = modulosJs['js/avatar-roamer.js'];

  await t.test('aleatorioConSemilla es determinista y acotado en [0, 1)', () => {
    const m = codigoQr.match(/function aleatorioConSemilla\([^)]*\)\s*\{[\s\S]*?\n\s{2}\}/);
    assert.ok(m, 'no se encontro aleatorioConSemilla');
    const entorno = {};
    vm.runInNewContext(m[0] + '; this.aleatorioConSemilla = aleatorioConSemilla;', entorno);
    const fn = entorno.aleatorioConSemilla;
    assert.equal(fn(3, 7, 1), fn(3, 7, 1));
    assert.notEqual(fn(3, 7, 1), fn(4, 7, 1));
    for (let x = -10; x <= 10; x++) {
      for (let z = -10; z <= 10; z++) {
        const valor = fn(x, z, 2);
        assert.ok(valor >= 0 && valor < 1, `fuera de rango: ${valor}`);
      }
    }
  });

  await t.test('suavizadoCubico cumple extremos exactos y es monotono', () => {
    const m = codigoFx.match(/function suavizadoCubico\([^)]*\)\s*\{[\s\S]*?\}/);
    assert.ok(m, 'no se encontro suavizadoCubico');
    const entorno = {};
    vm.runInNewContext(m[0] + '; this.suavizadoCubico = suavizadoCubico;', entorno);
    const fn = entorno.suavizadoCubico;
    assert.equal(fn(0), 0);
    assert.equal(fn(0.5), 0.5);
    assert.equal(fn(1), 1);
    let previo = -1;
    for (let i = 0; i <= 100; i++) {
      const actual = fn(i / 100);
      assert.ok(actual >= previo, `no monotono en ${i / 100}`);
      previo = actual;
    }
  });

  await t.test('asegurarLibrerias reutiliza window.THREE, deduplica llamadas, aplica SRI y reintenta tras fallo', async () => {
    const srcCargar = codigoQr.match(/function cargarScript\([\s\S]*?\n\s{2}\}/)?.[0];
    const srcAsegurar = codigoQr.match(/function asegurarLibrerias\(\)[\s\S]*?\n\s{2}\}/)?.[0];
    assert.ok(srcCargar && srcAsegurar);

    const insertados = [];
    const eliminados = [];
    const entorno = {
      _fallarUnaVez: true,
      libreriasCargadas: false,
      promesaLibrerias: null,
      window: { THREE: { Version: 'existente' } },
      document: {
        head: {
          appendChild(el) {
            insertados.push(el);
            queueMicrotask(() => {
              if (el.src.includes('qrcode') && !entorno.window.qrcode) {
                if (entorno._fallarUnaVez) {
                  entorno._fallarUnaVez = false;
                  el.onerror(new Error('fallo de red'));
                  return;
                }
                entorno.window.qrcode = () => {};
              }
              el.onload();
            });
          },
        },
        createElement() {
          const el = {
            src: '',
            async: false,
            remove() {
              eliminados.push(el);
            },
          };
          return el;
        },
      },
      Promise,
    };
    vm.runInNewContext(`${srcCargar}\n${srcAsegurar}\nthis.asegurarLibrerias = asegurarLibrerias;`, entorno);

    await assert.rejects(() => entorno.asegurarLibrerias(), /fallo de red/);
    assert.equal(eliminados.length, 1);
    assert.equal(entorno.promesaLibrerias, null);

    const [p1, p2] = [entorno.asegurarLibrerias(), entorno.asegurarLibrerias()];
    assert.equal(p1, p2);
    await Promise.all([p1, p2]);

    assert.equal(insertados.some((el) => el.src.includes('three.min.js')), false);
    assert.equal(insertados.filter((el) => el.src.includes('qrcode.min.js')).length, 2);
    assert.match(insertados[0].integrity || '', /^sha512-/);
    assert.equal(insertados[0].crossOrigin, 'anonymous');
  });

  await t.test('cargarThree elimina <script> fallido, aplica SRI y reintenta correctamente', async () => {
    const srcThree = codigoAvatar.match(/function cargarThree\(\)[\s\S]*?\n\s{2}\}/)?.[0];
    const mSri = codigoAvatar.match(/const SRI_THREE = '([^']+)'/);
    assert.ok(srcThree && mSri && mSri[1].startsWith('sha512-'));

    let scriptsDom = [];
    let fallarPrimero = true;
    const entorno = {
      URL_THREE: 'https://ejemplo.test/three.min.js',
      SRI_THREE: mSri[1],
      window: {},
      document: {
        querySelector(sel) {
          if (sel === 'script[data-jv-three="1"]') {
            return scriptsDom.find((s) => s.dataset.jvThree === '1') || null;
          }
          return null;
        },
        createElement() {
          const el = {
            src: '',
            async: false,
            dataset: {},
            remove() {
              scriptsDom = scriptsDom.filter((x) => x !== el);
            },
          };
          return el;
        },
        head: {
          appendChild(el) {
            scriptsDom.push(el);
            queueMicrotask(() => {
              if (fallarPrimero) {
                fallarPrimero = false;
                el.onerror(new Error('cdn caido'));
              } else {
                entorno.window.THREE = { WebGLRenderer: function () {} };
                el.onload();
              }
            });
          },
        },
      },
      Promise,
    };
    vm.runInNewContext(`${srcThree}\nthis.cargarThree = cargarThree;`, entorno);

    await assert.rejects(() => entorno.cargarThree(), /cdn caido/);
    assert.equal(scriptsDom.length, 0);

    const three = await entorno.cargarThree();
    assert.ok(three && typeof three.WebGLRenderer === 'function');
    assert.equal(scriptsDom[0].integrity, mSri[1]);
    assert.equal(scriptsDom[0].crossOrigin, 'anonymous');
  });

  await t.test('servidor HTTP efimero sirve index.html, css/estilos.css y todos los JS con 200 OK', async () => {
    const servidor = http.createServer((req, res) => {
      const destino = req.url === '/' ? 'index.html' : req.url.replace(/^\/+/, '');
      const ruta = path.join(RAIZ, destino);
      if (fs.existsSync(ruta) && fs.statSync(ruta).isFile()) {
        res.writeHead(200);
        fs.createReadStream(ruta).pipe(res);
      } else {
        res.writeHead(404);
        res.end();
      }
    });
    await new Promise((resolve) => servidor.listen(0, '127.0.0.1', resolve));
    const { port } = servidor.address();
    try {
      for (const rutaUrl of ['/', '/css/estilos.css', ...ARCHIVOS_JS.map((f) => '/' + f)]) {
        const resp = await fetch(`http://127.0.0.1:${port}${rutaUrl}`);
        assert.equal(resp.status, 200, `fallo HTTP al servir ${rutaUrl}`);
      }
    } finally {
      await new Promise((resolve) => servidor.close(resolve));
    }
  });
});
