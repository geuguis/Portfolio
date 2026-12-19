(function () {
        const botonMusica           = document.getElementById('musicBtn');
        const etiquetaMusica         = document.getElementById('musicLabel');
        const reproductorAudio         = document.getElementById('myAudio');
        const pantallaEntrada       = document.getElementById('entry-overlay');
        const botonAbrirProyectos  = document.getElementById('openProjects');
        const botonVolver       = document.getElementById('backBtn');
        const vistaPortfolio = document.getElementById('portfolio-view');
        const vistaProyectos  = document.getElementById('projects-view');
        const botonContacto    = document.getElementById('contactBtn');
        const botonVerMas    = document.getElementById('seeMoreBtn');
        const avisoFlotante         = document.getElementById('toast');

        reproductorAudio.volume = 0.15;

        if (vistaPortfolio && 'inert' in HTMLElement.prototype) {
          vistaPortfolio.inert = true;
        }
        if (vistaProyectos && 'inert' in HTMLElement.prototype) {
          vistaProyectos.inert = true;
        }

        let temporizadorAviso = null;
        function mostrarAviso(msg, ms) {
          if (!avisoFlotante) return;
          avisoFlotante.textContent = msg;
          avisoFlotante.classList.add('visible');
          clearTimeout(temporizadorAviso);
          temporizadorAviso = setTimeout(function () {
            avisoFlotante.classList.remove('visible');
          }, ms || 3200);
        }
        window.showToast = mostrarAviso;

        function armarCorreo() {
          var u = ['guillermo', 'eugui', 'sanchez'].join('');
          var at = String.fromCharCode(0x40);
          var d = ['gmail', 'com'].join(String.fromCharCode(0x2E));
          return u + at + d;
        }

        if (botonContacto) {
          botonContacto.addEventListener('click', function () {
            var correo = armarCorreo();
            var asunto = encodeURIComponent('Contacto desde tu portfolio');
            var cuerpoCorreo    = encodeURIComponent(
              'Hola Guillermo,\n\nMe pongo en contacto contigo desde tu portfolio.\n\n'
            );
            if (navigator.clipboard && window.isSecureContext) {
              navigator.clipboard.writeText(correo).then(function () {
                mostrarAviso('Email copiado · abriendo cliente de correo…');
              }).catch(function () {
                mostrarAviso('Abriendo cliente de correo…');
              });
            } else {
              mostrarAviso('Abriendo cliente de correo…');
            }
            window.location.href = 'mailto:' + correo + '?subject=' + asunto + '&body=' + cuerpoCorreo;
          });
        }

        function actualizarEstadoMusica(isPlaying) {
          if (isPlaying) {
            etiquetaMusica.textContent = 'pause';
            botonMusica.classList.add('playing');
            botonMusica.title = 'Pausar música';
            botonMusica.setAttribute('aria-label', 'Pausar música');
          } else {
            etiquetaMusica.textContent = 'gorillaz · el mañana';
            botonMusica.classList.remove('playing');
            botonMusica.title = 'Reproducir El Mañana (Instrumental)';
            botonMusica.setAttribute('aria-label', 'Reproducir música: Gorillaz - El Mañana (Instrumental)');
          }
        }

        reproductorAudio.addEventListener('play',  function () { actualizarEstadoMusica(true);  });
        reproductorAudio.addEventListener('pause', function () { actualizarEstadoMusica(false); });
        reproductorAudio.addEventListener('ended', function () { actualizarEstadoMusica(false); });
        reproductorAudio.addEventListener('error', function () {
          actualizarEstadoMusica(false);
          mostrarAviso('La música no está disponible ahora mismo');
        });

        function intentarReproducir() {
          const promesaAudio = reproductorAudio.play();
          if (promesaAudio && typeof promesaAudio.then === 'function') {
            promesaAudio.catch(function () {
              actualizarEstadoMusica(false);
            });
          }
        }

        let cortinaAnimando = false;
        const rutaCortina = document.getElementById('entry-curtain-path');
        const pajaroEntrada   = document.getElementById('entry-bird');

        function prepararCortinaInicial() {
          if (!rutaCortina) return;
          const w = window.innerWidth;
          const h = window.innerHeight;
          rutaCortina.setAttribute('d', `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z`);
        }

        prepararCortinaInicial();
        window.addEventListener('resize', function () {
          if (!cortinaAnimando && !pantallaEntrada.classList.contains('hidden')) {
            prepararCortinaInicial();
          }
        });

        function mostrarPortfolio(instant) {
          if (pantallaEntrada.classList.contains('hidden') || cortinaAnimando) return;

          if (instant === true || prefiereMovimientoReducido || !rutaCortina || !pajaroEntrada) {
            pantallaEntrada.classList.add('hidden');
            if (vistaPortfolio && 'inert' in HTMLElement.prototype) {
              vistaPortfolio.inert = false;
            }
            if (window.startFlowers) window.startFlowers();
            if (window.bloomHeroGarden) window.bloomHeroGarden(0);
            return;
          }

          cortinaAnimando = true;
          pantallaEntrada.classList.add('pulling');
          pajaroEntrada.classList.add('flying');

          if (vistaPortfolio && 'inert' in HTMLElement.prototype) {
            vistaPortfolio.inert = false;
          }
          if (window.startFlowers) window.startFlowers();

          const duracion = 1050;
          const inicioTiempo = performance.now();

          const DESFASE_GANCHO = 1.6;

          function suavizadoCubico(t) {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          }

          function fotogramaCortina(now) {
            const w = window.innerWidth;
            const h = window.innerHeight;
            const progresoBruto = Math.min(1, (now - inicioTiempo) / duracion);
            const p = suavizadoCubico(progresoBruto);

            const ganchoX = -100 + p * (w + 120);

            const curvatura   = Math.sin(progresoBruto * Math.PI) * Math.min(220, w * 0.22);
            const bordeX  = Math.max(0, ganchoX - curvatura);
            const controlX  = 2 * ganchoX - bordeX;

            const d = `M ${bordeX} 0 L ${w} 0 L ${w} ${h} L ${bordeX} ${h} Q ${controlX} ${h * 0.5} ${bordeX} 0 Z`;
            rutaCortina.setAttribute('d', d);

            const vaivenY = Math.sin(progresoBruto * Math.PI * 5) * 14;
            const inclinacion = Math.cos(progresoBruto * Math.PI * 5) * 6 - 4;
            const pajaroX = ganchoX - DESFASE_GANCHO;
            pajaroEntrada.style.transform = `translate3d(${pajaroX}px, calc(-50% + ${vaivenY}px), 0) rotate(${inclinacion}deg)`;

            if (progresoBruto < 1) {
              requestAnimationFrame(fotogramaCortina);
            } else {
              pantallaEntrada.classList.add('hidden');
              pajaroEntrada.classList.remove('flying');
              cortinaAnimando = false;
              if (window.bloomHeroGarden) window.bloomHeroGarden(2000);
            }
          }

          requestAnimationFrame(fotogramaCortina);
        }

        setTimeout(function () {
          if (location.hash !== '#proyectos') mostrarPortfolio(false);
        }, prefiereMovimientoReducido ? 200 : 2100);
        pantallaEntrada.addEventListener('click', function () { mostrarPortfolio(false); });
        document.addEventListener('keydown', function () { mostrarPortfolio(false); }, { once: true });

        let temporizadorVista = null;

        function abrirProyectos(pushState) {
          if (vistaProyectos.classList.contains('visible')) return;
          clearTimeout(temporizadorVista);
          vistaPortfolio.classList.add('fading-out');
          botonAbrirProyectos.setAttribute('aria-expanded', 'true');
          if (pushState) {
            history.pushState({ view: 'projects' }, '', '#proyectos');
          }
          temporizadorVista = setTimeout(function () {
            vistaPortfolio.style.display = 'none';
            if ('inert' in HTMLElement.prototype) vistaProyectos.inert = false;
            vistaProyectos.classList.add('visible');
            vistaProyectos.setAttribute('aria-hidden', 'false');
            if (window.triggerProjectsReveal) window.triggerProjectsReveal();
            botonVolver.focus();
          }, 600);
        }

        function cerrarProyectos(pushState) {
          if (!vistaProyectos.classList.contains('visible')) return;
          clearTimeout(temporizadorVista);
          if (window.stopBalatroAmbience) window.stopBalatroAmbience();
          if (window.hideFloatingPreviewImmediate) window.hideFloatingPreviewImmediate();
          vistaProyectos.classList.remove('visible');
          vistaProyectos.setAttribute('aria-hidden', 'true');
          if ('inert' in HTMLElement.prototype) vistaProyectos.inert = true;
          botonAbrirProyectos.setAttribute('aria-expanded', 'false');
          if (pushState && location.hash === '#proyectos') {
            history.pushState({ view: 'home' }, '', window.location.pathname);
          }
          temporizadorVista = setTimeout(function () {
            vistaPortfolio.style.display = '';
            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                vistaPortfolio.classList.remove('fading-out');
              });
            });
            botonAbrirProyectos.focus();
          }, 650);
        }

        const botonCertificaciones = document.getElementById('certToggle');
        const panelCertificaciones = document.getElementById('certPanel');
        const textoCertificaciones = document.getElementById('certToggleHint');
        let temporizadorCert = null;

        if (botonCertificaciones && panelCertificaciones) {
          botonCertificaciones.addEventListener('click', function () {
            const estaAbierto = botonCertificaciones.getAttribute('aria-expanded') === 'true';
            clearTimeout(temporizadorCert);
            if (!estaAbierto) {
              botonCertificaciones.setAttribute('aria-expanded', 'true');
              if (textoCertificaciones) textoCertificaciones.textContent = 'Ocultar';
              panelCertificaciones.classList.add('is-visible');
              requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                  panelCertificaciones.classList.add('is-open');
                });
              });
            } else {
              botonCertificaciones.setAttribute('aria-expanded', 'false');
              if (textoCertificaciones) textoCertificaciones.textContent = 'Desplegar';
              panelCertificaciones.classList.remove('is-open');
              temporizadorCert = setTimeout(function () {
                if (botonCertificaciones.getAttribute('aria-expanded') === 'false') {
                  panelCertificaciones.classList.remove('is-visible');
                }
              }, 320);
            }
          });
        }

        botonAbrirProyectos.addEventListener('click', function () {
          abrirProyectos(true);
        });

        botonVolver.addEventListener('click', function () {
          cerrarProyectos(true);
        });

        window.addEventListener('popstate', function () {
          if (location.hash === '#proyectos') {
            abrirProyectos(false);
          } else {
            cerrarProyectos(false);
          }
        });

        if (location.hash === '#proyectos') {
          mostrarPortfolio(true);
          abrirProyectos(false);
        }

        if (botonVerMas) {
          botonVerMas.addEventListener('click', function () {
            document.getElementById('all-projects-anchor').scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }

        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && vistaProyectos.classList.contains('visible')) {
            botonVolver.click();
          }
        });

        botonMusica.addEventListener('click', function () {
          if (reproductorAudio.paused) {
            intentarReproducir();
          } else {
            reproductorAudio.pause();
          }
        });
      })();

      (function () {
        function iniciarOnda(container) {
          var path = container.querySelector('.wave-svg path');
          var zonaImpacto = container.querySelector('.wave-hit');
          if (!path || !zonaImpacto) return;

          var progresoOnda = 0;
          var x = 0.5;
          var tiempoOnda = Math.PI / 2;
          var idOnda = null;
          var width = 220;
          var izqZonaImpacto = 0;
          var anchoZonaImpacto = 220;

          function medirLimites() {
            var rectContenedor = container.getBoundingClientRect();
            width = rectContenedor.width || 220;
            var rectPadre = path.getBoundingClientRect();
            izqZonaImpacto = rectPadre.left;
            anchoZonaImpacto = rectPadre.width || width;
          }

          if ('ResizeObserver' in window) {
            var observadorTamano = new ResizeObserver(function () {
              medirLimites();
              dibujarOnda(progresoOnda);
            });
            observadorTamano.observe(container);
          } else {
            window.addEventListener('resize', function () {
              medirLimites();
              dibujarOnda(progresoOnda);
            });
          }
          medirLimites();

          function dibujarOnda(prog) {
            var w = width;
            path.setAttributeNS(
              null,
              'd',
              'M0 100 Q' + w * x + ' ' + (100 + prog * 0.6) + ', ' + w + ' 100'
            );
          }

          function interpolar(a, b, t) {
            return a * (1 - t) + b * t;
          }

          function reiniciarOnda() {
            tiempoOnda = Math.PI / 2;
            progresoOnda = 0;
            dibujarOnda(0);
          }

          function amortiguarOnda() {
            var nuevoProgreso = progresoOnda * Math.sin(tiempoOnda);
            progresoOnda = interpolar(progresoOnda, 0, 0.025);
            tiempoOnda += 0.2;
            dibujarOnda(nuevoProgreso);
            if (Math.abs(progresoOnda) > 0.75) {
              idOnda = requestAnimationFrame(amortiguarOnda);
            } else {
              reiniciarOnda();
            }
          }

          zonaImpacto.addEventListener('mouseenter', function () {
            if (idOnda) {
              cancelAnimationFrame(idOnda);
              idOnda = null;
              reiniciarOnda();
            }
          });

          zonaImpacto.addEventListener('mousemove', function (e) {
            x = anchoZonaImpacto ? (e.clientX - izqZonaImpacto) / anchoZonaImpacto : 0.5;
            progresoOnda += e.movementY;
            dibujarOnda(progresoOnda);
          });

          zonaImpacto.addEventListener('mouseleave', amortiguarOnda);

          dibujarOnda(0);
        }

        document.querySelectorAll('.divider, .entry-divider').forEach(iniciarOnda);
      })();

      (function () {
        var barraTecnologias = document.querySelector('.dock');
        if (!barraTecnologias) return;
        var elementosDock = Array.prototype.slice.call(barraTecnologias.querySelectorAll('.dock-item'));
        if (!elementosDock.length) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

        var TAMANO_BASE = 44;
        var TAMANO_MAX = 64;
        var RANGO_EFECTO = 110;

        var centrosDock = [];
        function calcularCentrosDock() {
          centrosDock = elementosDock.map(function (it) {
            var r = it.getBoundingClientRect();
            return r.left + r.width / 2;
          });
        }

        if ('ResizeObserver' in window) {
          var observadorTamano = new ResizeObserver(function () {
            calcularCentrosDock();
          });
          observadorTamano.observe(barraTecnologias);
        } else {
          window.addEventListener('resize', calcularCentrosDock);
        }
        calcularCentrosDock();

        function update(mouseX) {
          elementosDock.forEach(function (it, i) {
            var t = Math.max(0, 1 - Math.abs(mouseX - centrosDock[i]) / RANGO_EFECTO);
            var size = TAMANO_BASE + (TAMANO_MAX - TAMANO_BASE) * t;
            it.style.width = size + 'px';
            it.style.height = size + 'px';
          });
        }

        function reset() {
          elementosDock.forEach(function (it) {
            it.style.width = TAMANO_BASE + 'px';
            it.style.height = TAMANO_BASE + 'px';
          });
        }

        barraTecnologias.addEventListener('mousemove', function (e) { update(e.clientX); });
        barraTecnologias.addEventListener('mouseleave', reset);
      })();

      (function () {
        var contenedorStack = document.querySelector('.dock-stack');
        var iconosStack = Array.prototype.slice.call(document.querySelectorAll('.s-icon'));
        if (!contenedorStack || !iconosStack.length) return;

        var iconoActivo = null;
        var inicioToqueY = 0;

        function activarIcono(icon) {
          if (iconoActivo === icon) return;
          if (iconoActivo) {
            iconoActivo.classList.remove('is-active');
          }
          iconoActivo = icon;
          if (iconoActivo) {
            iconoActivo.classList.add('is-active');
          }
        }

        function limpiarIconoActivo() {
          if (iconoActivo) {
            iconoActivo.classList.remove('is-active');
            if (document.activeElement === iconoActivo) {
              iconoActivo.blur();
            }
            iconoActivo = null;
          }
        }

        contenedorStack.addEventListener('touchstart', function (e) {
          var t = e.touches[0];
          if (!t) return;
          inicioToqueY = t.clientY;
          var icon = e.target.closest('.s-icon');
          if (icon) {
            activarIcono(icon);
          } else {
            limpiarIconoActivo();
          }
        }, { passive: true });

        contenedorStack.addEventListener('touchmove', function (e) {
          var t = e.touches[0];
          if (!t) return;
          if (Math.abs(t.clientY - inicioToqueY) > 12) {
            limpiarIconoActivo();
            return;
          }
          var el = document.elementFromPoint(t.clientX, t.clientY);
          var icon = el ? el.closest('.s-icon') : null;
          if (icon) {
            activarIcono(icon);
          } else {
            limpiarIconoActivo();
          }
        }, { passive: true });

        document.addEventListener('touchstart', function (e) {
          if (!e.target.closest('.s-icon')) {
            limpiarIconoActivo();
          }
        }, { passive: true });

        window.addEventListener('scroll', limpiarIconoActivo, { passive: true });
      })();

      (function () {
        const vistaProyectos = document.getElementById('projects-view');
        const lienzoShader = document.getElementById('balatro-bg-canvas');
        const tarjetasProyecto = document.querySelectorAll('.project-card[data-fx]');
        if (!vistaProyectos || !lienzoShader || !tarjetasProyecto.length) return;

        const gl = lienzoShader.getContext('webgl', { powerPreference: 'low-power', antialias: false });
        let shaderPrincipalListo = false;
        let programaPrincipal = null;
        let bufferPrincipal = null;
        let ubicacionPosPrincipal = -1;
        let uniformResolucion = null;
        let uniformTiempo = null;
        let uniformModo = null;

        let shaderSedaListo = false;
        let programaSeda = null;
        let bufferSeda = null;
        let ubicacionPosSeda = -1;
        let uniformsSeda = null;

        let shaderAjedrezListo = false;
        let programaAjedrez = null;
        let bufferAjedrez = null;
        let ubicacionPosAjedrez = -1;
        let uniformsAjedrez = null;

        let shaderCatanListo = false;
        let programaCatan = null;
        let bufferCatan = null;
        let ubicacionPosCatan = -1;
        let uniformsCatan = null;

        let punteroObjetivoX = 0.0;
        let punteroObjetivoY = 0.0;
        let punteroSuaveX = 0.0;
        let punteroSuaveY = 0.0;
        let presenciaPunteroObj = 0.0;
        let presenciaPunteroSuave = 0.0;

        let modoShaderActual = 0;
        let idBucleShader = null;
        let temporizadorParada = null;
        let tarjetaActiva = null;
        const inicioShader = Date.now();

        const COLORES_SEDA_TARIFA = new Float32Array([
          0.024, 0.075, 0.102,
          0.055, 0.231, 0.290,
          0.184, 0.494, 0.518,
          0.784, 0.690, 0.533,
          0.0, 0.0, 0.0,
          0.0, 0.0, 0.0,
          0.0, 0.0, 0.0,
          0.0, 0.0, 0.0
        ]);

        function compilarShader(type, source) {
          const s = gl.createShader(type);
          gl.shaderSource(s, source);
          gl.compileShader(s);
          return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
        }

        function iniciarShaderPrincipal() {
          if (shaderPrincipalListo || !gl || prefiereMovimientoReducido) return;

          const codigoVertice = `
            attribute vec2 position;
            void main() { gl_Position = vec4(position, 0.0, 1.0); }
          `;

          const codigoFragmento = `
            precision highp float;
            uniform vec2 iResolution;
            uniform float iTime;
            uniform int uMode;

            vec4 balatroEffect(vec2 screenSize, vec2 screen_coords) {
              float pixel_size = length(screenSize.xy) / 900.0;
              vec2 uv = (floor(screen_coords.xy * (1.0 / pixel_size)) * pixel_size - 0.5 * screenSize.xy) / length(screenSize.xy);
              float uv_len = length(uv);
              float speed = 301.8;
              float new_pixel_angle = atan(uv.y, uv.x) + speed - 20.0 * (0.25 * uv_len + 0.75);
              vec2 mid = (screenSize.xy / length(screenSize.xy)) / 2.0;
              uv = vec2(uv_len * cos(new_pixel_angle) + mid.x, uv_len * sin(new_pixel_angle) + mid.y) - mid;
              uv *= 30.0;
              float loop_speed = iTime * 7.0;
              vec2 uv2 = vec2(uv.x + uv.y, uv.x + uv.y);
              for(int i = 0; i < 5; i++) {
                uv2 += sin(max(uv.x, uv.y)) + uv;
                uv  += 0.5 * vec2(cos(5.1123314 + 0.353 * uv2.y + loop_speed * 0.131121), sin(uv2.x - 0.113 * loop_speed));
                uv  -= cos(uv.x + uv.y) - sin(uv.x * 0.711 - uv.y);
              }
              float contrast_mod = 2.325;
              float paint_res = min(2.0, max(0.0, length(uv) * 0.035 * contrast_mod));
              float c1p = max(0.0, 1.0 - contrast_mod * abs(1.0 - paint_res));
              float c2p = max(0.0, 1.0 - contrast_mod * abs(paint_res));
              float c3p = 1.0 - min(1.0, c1p + c2p);
              vec4 col1 = vec4(0.75, 0.1, 0.08, 1.0);
              vec4 col2 = vec4(0.05, 0.12, 0.22, 1.0);
              vec4 col3 = vec4(0.06, 0.04, 0.03, 1.0);
              float light = 0.15 * max(c1p * 5.0 - 4.0, 0.0) + 0.35 * max(c2p * 5.0 - 4.0, 0.0);
              return 0.075 * col1 + 0.925 * (col1 * c1p + col2 * c2p + vec4(c3p * col3.rgb, c3p)) + light;
            }

            float noise(vec2 p){
              return smoothstep(-0.5, 80.9, sin((p.x - p.y) * 55.0) * sin(p.y * 204.0)) - 0.4;
            }
            float fabric(vec2 p){
              mat2 m = mat2(50.6, 0.2, 70.2, -0.6);
              float f = 0.2 * noise(p);
              f += -90.3 * noise(p = m * p);
              f += -0.1 * noise(p = m * p);
              return f + 0.1 * noise(m * p);
            }
            float silk(vec2 uv, float t){
              float s = sin(5.0 * (uv.x + uv.y + cos(2.0 * uv.x + 5.0 * uv.y)) + sin(19.0 * (uv.x + uv.y)) - t);
              s = 0.7 + 1.2 * (s * s * 0.05 + s);
              s *= 400.8 - 19.1 * fabric(uv * min(iResolution.x, iResolution.y) * 0.0006);
              return s * 0.8 + 0.5;
            }
            float silkd(vec2 uv, float t){
              float xy = uv.x + uv.y;
              float d = (-1.0 * (1.0 - 2.0 * sin(20.0 * uv.x + -5.0 * uv.y)) + 14.0 * cos(12.0 * xy)) *
                        cos(5.0 * (cos(-84.0 * uv.x + 54.0 * uv.y) + xy) + sin(-1.0 * xy) - t);
              return 0.1 * d * (sign(d) * -2.0);
            }
            vec4 cyberEffect(vec2 res, vec2 coord) {
              float mr = min(res.x, res.y);
              vec2 uv = coord / mr;
              float t = iTime;
              uv.y += 0.0008 * sin(1.0 * uv.x - t);
              float rawSilk = silk(uv, t);
              if (rawSilk <= 0.0) {
                return vec4(0.0, 0.0, 0.0, 1.0);
              }
              float s = sqrt(rawSilk);
              float d = silkd(uv, t);
              vec3 c = vec3(s);
              c += 0.7 * vec3(1.0, -0.83, -4.6) * d;
              c *= 1.0 - max(0.0, 1.8 * d);
              if (c.r < 0.0 || c.g < 0.0 || c.b < 0.0) {
                return vec4(0.0, 0.0, 0.0, 1.0);
              }
              c = pow(c, vec3(0.52, 0.5, 0.4));
              c.r = c.r * 0.6 + c.b * 0.4;
              c.g = c.g * 0.9 + c.r * 0.2;
              c.b = c.b * 1.2;
              return vec4(clamp(c, 0.0, 1.0), 1.0);
            }

            void main() {
              if (uMode == 2) {
                gl_FragColor = cyberEffect(iResolution, gl_FragCoord.xy);
              } else {
                gl_FragColor = balatroEffect(iResolution, gl_FragCoord.xy);
              }
            }
          `;

          const vs = compilarShader(gl.VERTEX_SHADER, codigoVertice);
          const fs = compilarShader(gl.FRAGMENT_SHADER, codigoFragmento);
          if (!vs || !fs) return;

          const program = gl.createProgram();
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

          programaPrincipal = program;
          bufferPrincipal = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, bufferPrincipal);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

          ubicacionPosPrincipal = gl.getAttribLocation(program, 'position');
          uniformResolucion   = gl.getUniformLocation(program, 'iResolution');
          uniformTiempo  = gl.getUniformLocation(program, 'iTime');
          uniformModo  = gl.getUniformLocation(program, 'uMode');
          shaderPrincipalListo = true;
          ajustarLienzoShader();
        }

        function iniciarShaderSeda() {
          if (shaderSedaListo || !gl || prefiereMovimientoReducido) return;

          const verticeSeda = `
            attribute vec2 position;
            void main() { gl_Position = vec4(position, 0.0, 1.0); }
          `;

          const fragmentoSeda = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec3 u_colors[8];
uniform vec4 u_scene;
uniform vec4 u_shape;
uniform vec4 u_surface;
uniform vec4 u_finish;
uniform vec4 u_transform;
uniform vec4 u_space;
uniform vec4 u_cursor;

#define u_resolution u_scene.xy
#define u_time u_scene.z
#define u_colorCount u_scene.w
#define u_scale u_shape.x
#define u_intensity u_shape.y
#define u_paramA u_shape.z
#define u_warp u_shape.w
#define u_detail u_surface.x
#define u_contrast u_surface.y
#define u_brightness u_surface.z
#define u_saturation u_surface.w
#define u_hue u_finish.x
#define u_vignette u_finish.y
#define u_blur u_finish.z
#define u_grain u_finish.w
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define u_seed u_transform.x
#else
#define u_seed mod(u_transform.x, 31.0)
#endif
#define u_rotate u_transform.y
#define u_drift u_transform.z
#define u_oklab u_transform.w
#define u_offset u_space.xy
#define u_mouse u_space.zw
#define u_cursorPresence u_cursor.x
#define u_cursorEffect u_cursor.y
#define u_cursorStrength u_cursor.z
#define u_cursorRadius u_cursor.w

float hash21(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  float n = sin(dot(p, vec2(41.0, 289.0)));
  return fract(vec2(15731.743, 7892.321) * n);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.0, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)),
    step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055,
    step(0.0031308, c));
}
vec3 linToOklab(vec3 c) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  l = pow(max(l, 0.0), 1.0 / 3.0);
  m = pow(max(m, 0.0), 1.0 / 3.0);
  s = pow(max(s, 0.0), 1.0 / 3.0);
  return vec3(
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
}
vec3 oklabToLin(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
}
vec3 mixColour(vec3 a, vec3 b, float t) {
  if (u_oklab > 0.5) {
    vec3 la = linToOklab(srgbToLinear(a));
    vec3 lb = linToOklab(srgbToLinear(b));
    return clamp(linearToSrgb(oklabToLin(mix(la, lb, t))), 0.0, 1.0);
  }
  return mix(a, b, t);
}

vec3 palette(float x) {
  float n = max(u_colorCount - 1.0, 1.0);
  float f = clamp(x, 0.0, 1.0) * n;
  vec3 col = u_colors[0];
  for (int i = 0; i < 7; i++) {
    if (float(i) < n)
      col = mixColour(col, u_colors[i + 1],
        smoothstep(0.0, 1.0, clamp(f - float(i), 0.0, 1.0)));
  }
  return col;
}

vec3 hueRotate(vec3 col, float a) {
  const mat3 toYIQ = mat3(0.299, 0.596, 0.211,
                          0.587, -0.274, -0.523,
                          0.114, -0.322, 0.312);
  const mat3 toRGB = mat3(1.0, 1.0, 1.0,
                          0.956, -0.272, -1.106,
                          0.621, -0.647, 1.703);
  vec3 yiq = toYIQ * col;
  float ca = cos(a), sa = sin(a);
  yiq = vec3(yiq.x, yiq.y * ca - yiq.z * sa, yiq.y * sa + yiq.z * ca);
  return toRGB * yiq;
}

vec3 shade(vec2 uv, vec2 p, float t) {
  vec2 q = p * 1.6;
  float amp = 0.25 + u_intensity * 0.85;
  for (float i = 1.0; i < 5.0; i += 1.0) {
    q.x += amp / i * cos(i * 2.4 * q.y + t * 0.8 + u_seed);
    q.y += amp / i * cos(i * 1.7 * q.x + t * 0.6);
  }
  return palette(0.5 + 0.5 * sin(q.x + q.y));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 screenUv = uv;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy)
    / min(u_resolution.x, u_resolution.y);
  float cursorMask = 0.0;

  if (u_cursorPresence > 0.001) {
    vec2 cursor = (0.5 * u_mouse * u_resolution.xy)
      / min(u_resolution.x, u_resolution.y);
    vec2 cursorDelta = p - cursor;
    if (u_cursorEffect < 0.5) {
      p += cursor * u_cursorPresence * u_cursorStrength * 0.55;
    } else {
      float cursorDistance = length(cursorDelta);
      vec2 cursorDirection = cursorDelta / max(cursorDistance, 0.0001);
      cursorMask = u_cursorPresence
        * (1.0 - smoothstep(0.0, u_cursorRadius, cursorDistance));
      if (u_cursorEffect < 1.5) {
        p -= cursorDirection * cursorMask * u_cursorStrength * 0.24;
      } else if (u_cursorEffect < 2.5) {
        float cursorAngle = cursorMask * u_cursorStrength * 2.2;
        float cc = cos(cursorAngle), cs = sin(cursorAngle);
        p = cursor + mat2(cc, -cs, cs, cc) * cursorDelta;
      } else if (u_cursorEffect < 3.5) {
        float ripple = sin(
          cursorDistance / max(u_cursorRadius, 0.001) * 18.0 - u_time * 5.0);
        p -= cursorDirection * ripple * cursorMask * u_cursorStrength * 0.07;
      }
    }
  }

  uv = p * min(u_resolution.x, u_resolution.y) / u_resolution.xy + 0.5;
  p *= u_scale;
  if (abs(u_rotate) > 0.0001) {
    float cr = cos(u_rotate), sr = sin(u_rotate);
    p = mat2(cr, -sr, sr, cr) * p;
  }
  p += u_offset;
  if (u_drift > 0.0001)
    p += u_drift * vec2(sin(u_time * 0.31), cos(u_time * 0.23));
  if (u_warp > 0.0) {
    p += u_warp * (vec2(
      fbm(p * u_detail + u_seed),
      fbm(p * u_detail + vec2(5.2, 1.3))) - 0.5);
  }
  vec3 col;
  if (u_blur > 0.0) {
    float e = u_blur;
    float pe = e * u_scale;
    vec2 uvE = vec2(e) * min(u_resolution.x, u_resolution.y) / u_resolution.xy;
    col  = shade(uv, p, u_time) * 0.36;
    col += shade(uv + vec2(uvE.x, 0.0), p + vec2(pe, 0.0), u_time) * 0.16;
    col += shade(uv - vec2(uvE.x, 0.0), p - vec2(pe, 0.0), u_time) * 0.16;
    col += shade(uv + vec2(0.0, uvE.y), p + vec2(0.0, pe), u_time) * 0.16;
    col += shade(uv - vec2(0.0, uvE.y), p - vec2(0.0, pe), u_time) * 0.16;
  } else {
    col = shade(uv, p, u_time);
  }
  if (abs(u_contrast - 1.0) > 0.0001)
    col = (col - 0.5) * u_contrast + 0.5;
  if (abs(u_saturation - 1.0) > 0.0001) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(luma), col, u_saturation);
  }
  if (abs(u_hue) > 0.0001)
    col = hueRotate(col, u_hue);
  if (abs(u_brightness) > 0.0001)
    col += u_brightness;
  if (u_vignette > 0.0001) {
    float vd = length(screenUv - 0.5) * 1.41421356;
    col *= 1.0 - u_vignette * smoothstep(0.35, 1.0, vd);
  }
  if (u_cursorPresence > 0.001 && u_cursorEffect > 3.5)
    col += (vec3(0.18) + col * 0.12) * cursorMask * u_cursorStrength;
  if (u_grain > 0.0001)
    col += (grainHash(
      gl_FragCoord.xy + vec2(u_seed * 17.0, u_seed * 31.0)) - 0.5) * u_grain;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
          `;

          const vs = compilarShader(gl.VERTEX_SHADER, verticeSeda);
          const fs = compilarShader(gl.FRAGMENT_SHADER, fragmentoSeda);
          if (!vs || !fs) return;

          const program = gl.createProgram();
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

          programaSeda = program;
          bufferSeda = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, bufferSeda);

          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

          ubicacionPosSeda = gl.getAttribLocation(program, 'position');
          uniformsSeda = {
            colors: gl.getUniformLocation(program, 'u_colors'),
            scene: gl.getUniformLocation(program, 'u_scene'),
            shape: gl.getUniformLocation(program, 'u_shape'),
            surface: gl.getUniformLocation(program, 'u_surface'),
            finish: gl.getUniformLocation(program, 'u_finish'),
            transform: gl.getUniformLocation(program, 'u_transform'),
            space: gl.getUniformLocation(program, 'u_space'),
            cursor: gl.getUniformLocation(program, 'u_cursor')
          };
          shaderSedaListo = true;
          ajustarLienzoShader();
        }

        function iniciarShaderAjedrez() {
          if (shaderAjedrezListo || !gl || prefiereMovimientoReducido) return;

          const verticeAjedrez = `
            attribute vec2 position;
            void main() { gl_Position = vec4(position, 0.0, 1.0); }
          `;

          const fragmentoAjedrez = `
            precision highp float;
            uniform vec2 iResolution;
            uniform float iTime;

            float bitAt(float rowVal, int x) {
              if (x < 0 || x > 11) return 0.0;
              return mod(floor(rowVal / exp2(float(11 - x))), 2.0);
            }

            float pieceRow(int kind, int y) {
              if (y < 0 || y > 11) return 0.0;
              if (kind == 0) {
                if (y == 0) return 876.0;
                if (y == 1 || y == 2) return 1020.0;
                if (y >= 3 && y <= 7) return 504.0;
                if (y == 8 || y == 9) return 1020.0;
                return 2046.0;
              } else if (kind == 1) {
                if (y == 0) return 192.0;
                if (y == 1) return 480.0;
                if (y == 2) return 1008.0;
                if (y == 3) return 1976.0;
                if (y == 4) return 2040.0;
                if (y == 5) return 888.0;
                if (y == 6) return 248.0;
                if (y == 7) return 504.0;
                if (y == 8) return 1016.0;
                if (y == 9) return 1020.0;
                return 2046.0;
              } else if (kind == 2) {
                if (y == 0) return 96.0;
                if (y == 1) return 240.0;
                if (y == 2) return 504.0;
                if (y == 3) return 472.0;
                if (y == 4) return 440.0;
                if (y == 5) return 504.0;
                if (y == 6) return 240.0;
                if (y == 7 || y == 8) return 504.0;
                if (y == 9) return 1020.0;
                return 2046.0;
              } else if (kind == 3) {
                if (y == 0) return 612.0;
                if (y == 1) return 1386.0;
                if (y == 2) return 2046.0;
                if (y == 3) return 1020.0;
                if (y >= 4 && y <= 6) return 504.0;
                if (y >= 7 && y <= 9) return 1020.0;
                return 2046.0;
              } else if (kind == 4) {
                if (y == 0 || y == 2) return 96.0;
                if (y == 1) return 504.0;
                if (y == 3 || y == 4) return 1020.0;
                if (y == 5 || y == 6) return 504.0;
                if (y >= 7 && y <= 9) return 1020.0;
                return 2046.0;
              } else {
                if (y <= 1) return 0.0;
                if (y == 2 || y == 5 || y == 7) return 240.0;
                if (y == 3 || y == 4 || y == 6 || y == 8) return 504.0;
                if (y == 9) return 1020.0;
                return 2046.0;
              }
            }

            float samplePiece(int kind, int x, int y) {
              return bitAt(pieceRow(kind, y), x);
            }

            vec2 applyFigmaWave(vec2 p, float t) {
              float cycle = 18.0;
              float phase = mod(t, cycle) / cycle * 6.283185;
              float angle = 325.0 * 3.14159265 / 180.0;
              vec2 dir = vec2(cos(angle), sin(angle));
              float d = dot(p, dir);
              float w1 = sin(d * 6.283185 / 760.0 + phase);
              float w2 = sin(d * 6.283185 / (760.0 * 0.47) + phase * 1.73) * 0.35;
              vec2 perp = vec2(-dir.y, dir.x);
              return p + perp * (w1 + w2) * 2.5;
            }

            void main() {
              vec2 fc = vec2(gl_FragCoord.x, iResolution.y - gl_FragCoord.y);
              vec2 p = applyFigmaWave(fc, iTime);

              float tile = max(iResolution.y / 8.0, 64.0);
              float boardLeft = iResolution.x * 0.5 - tile * 4.0;
              vec2 boardP = vec2(p.x - boardLeft, p.y);
              vec2 cell = floor(boardP / tile);
              vec2 local = mod(boardP, tile) - tile * 0.5;

              float parity = mod(cell.x + cell.y, 2.0);
              vec3 darkSq = vec3(0.047, 0.027, 0.067);
              vec3 plumSq = vec3(0.125, 0.051, 0.125);
              vec3 col = mix(darkSq, plumSq, parity);

              vec3 cMid    = vec3(0.467, 0.188, 0.298);
              vec3 cLight  = vec3(0.792, 0.443, 0.416);
              vec3 cDeep   = vec3(0.298, 0.110, 0.224);
              vec3 cShadow = vec3(0.192, 0.075, 0.129);

              int cx = int(cell.x);
              int cy = int(cell.y);
              bool inBoardX = (cx >= 0 && cx <= 7);
              bool isBackRank = (cy == 0 || cy == 7);
              bool isPawnRank = (cy == 1 || cy == 6);

              if (inBoardX && (isBackRank || isPawnRank)) {

                int kind = 5;
                if (isBackRank) {
                  if (cx == 0 || cx == 7) kind = 0;
                  else if (cx == 1 || cx == 6) kind = 1;
                  else if (cx == 2 || cx == 5) kind = 2;
                  else if (cx == 3) kind = 3;
                  else kind = 4;
                }

                float floatAmp = isBackRank ? 8.2 : 7.4;
                float floatPhase = float(cx) * 0.55 + float(cy) * 0.35 + iTime * (6.283185 / 6.0);
                vec2 q = local - vec2(0.0, sin(floatPhase) * floatAmp);

                float tilt = mod(float(cx + cy), 2.0) < 0.5 ? -0.055 : 0.055;
                float ca = cos(tilt), sa = sin(tilt);
                vec2 rp = mat2(ca, -sa, sa, ca) * q;

                float pxSize = tile * (isPawnRank ? 0.044 : 0.052);
                vec2 g = floor(rp / pxSize) + vec2(6.0);
                int ix = int(g.x);
                int iy = int(g.y);

                float body = samplePiece(kind, ix, iy);
                if (body > 0.5) {
                  float tl = samplePiece(kind, ix - 1, iy - 1);
                  float br = samplePiece(kind, ix + 1, iy + 1);
                  vec3 pieceCol = cMid;
                  if (tl < 0.5) {
                    pieceCol = mix(cMid, cLight, 0.52);
                  } else if (br < 0.5) {
                    pieceCol = cShadow;
                  }
                  col = mix(col, pieceCol, 0.88);
                }
              } else if (!inBoardX && parity < 0.5) {

                bool isLarge = mod(floor((cell.x + cell.y) * 0.5), 2.0) < 0.5;
                float unit = (isLarge ? 6.0 : 4.0) * (tile / 112.5);
                vec2 ap = abs(local);
                bool inCross = (ap.x < unit * 0.5 && ap.y < unit * 2.0) ||
                               (ap.y < unit * 0.5 && ap.x < unit * 1.5) ||
                               (ap.x < unit && ap.y < unit);
                bool inCore = (ap.x < unit * 0.5 && ap.y < unit * 0.5);
                if (inCross) {
                  float pulse = 0.82 + 0.18 * sin(dot(cell, vec2(0.9, 1.3)) + iTime * 1.5);
                  vec3 starCol = inCore ? cLight : (isLarge ? cMid : cDeep);
                  col = mix(col, starCol, 0.66 * pulse);
                }
              }

              vec2 uv = fc / iResolution;
              float dist = length((uv - vec2(0.5, 0.5)) * vec2(1.15, 1.25));
              float shadow = mix(0.86, 0.0, smoothstep(0.12, 0.72, dist));
              col = mix(col, darkSq, shadow);

              gl_FragColor = vec4(col, 1.0);
            }
          `;

          const vs = compilarShader(gl.VERTEX_SHADER, verticeAjedrez);
          const fs = compilarShader(gl.FRAGMENT_SHADER, fragmentoAjedrez);
          if (!vs || !fs) return;

          const program = gl.createProgram();
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

          programaAjedrez = program;
          bufferAjedrez = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, bufferAjedrez);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

          ubicacionPosAjedrez = gl.getAttribLocation(program, 'position');
          uniformsAjedrez = {
            res: gl.getUniformLocation(program, 'iResolution'),
            time: gl.getUniformLocation(program, 'iTime')
          };
          shaderAjedrezListo = true;
          ajustarLienzoShader();
        }

        function iniciarShaderCatan() {
          if (shaderCatanListo || !gl || prefiereMovimientoReducido) return;

          const verticeCatan = `
            attribute vec2 position;
            void main() { gl_Position = vec4(position, 0.0, 1.0); }
          `;

          const fragmentoCatan = `
            precision highp float;
            uniform vec2 iResolution;
            uniform float iTime;

            float hash21(vec2 p) {
              vec3 p3 = fract(vec3(p.x, p.y, p.x) * 0.1031);
              p3 = p3 + dot(p3, vec3(p3.y + 33.33, p3.z + 33.33, p3.x + 33.33));
              return fract((p3.x + p3.y) * p3.z);
            }

            float noise2(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              vec2 uu = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(hash21(i), hash21(i + vec2(1.0, 0.0)), uu.x),
                mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), uu.x),
                uu.y
              );
            }

            float fbm4(vec2 pin) {
              float v = 0.0;
              float a = 0.5;
              vec2 pp = pin;
              for (int i = 0; i < 4; i++) {
                v += a * noise2(pp);
                pp *= 2.0;
                a *= 0.5;
              }
              return v;
            }

            vec2 hexRound(float qin, float rin) {
              float s = -qin - rin;
              float rq = floor(qin + 0.5);
              float rr = floor(rin + 0.5);
              float rs = floor(s + 0.5);
              float dq = abs(rq - qin);
              float dr = abs(rr - rin);
              float ds = abs(rs - s);
              if (dq > dr && dq > ds) {
                rq = -rr - rs;
              } else if (dr > ds) {
                rr = -rq - rs;
              }
              return vec2(rq, rr);
            }

            vec2 pixToHex(vec2 p, float sz) {
              float q = (2.0 / 3.0 * p.x) / sz;
              float r = (-1.0 / 3.0 * p.x + 0.57735027 * p.y) / sz;
              return hexRound(q, r);
            }

            vec2 hexToPixCenter(vec2 h, float sz) {
              float x = sz * 1.5 * h.x;
              float y = sz * 1.7320508 * (h.y + 0.5 * h.x);
              return vec2(x, y);
            }

            float hexCubeDist(vec2 h) {
              return max(max(abs(h.x), abs(h.y)), abs(-h.x - h.y));
            }

            float flatHexSDF(vec2 p, float sz) {
              vec2 q = abs(p);
              float apothem = sz * 0.866025;
              return max(dot(q, vec2(0.866025, 0.5)), q.y) - apothem;
            }

            void main() {

              float time = iTime * 1000.0;
              vec2 dims = max(iResolution, vec2(1.0));
              vec2 uv = vec2(gl_FragCoord.x / dims.x, 1.0 - gl_FragCoord.y / dims.y);
              float tamano = 1.0;
              vec2 ctr = vec2(0.5, 0.5);
              float relieve = 0.5;
              float separacion = 0.03;

              float shortSide = min(dims.x, dims.y);
              float bobAmp = shortSide * 0.01;
              float bobOffset = sin(time * 0.0004 * 3.14159 * 2.0 / 5.0) * bobAmp;
              vec2 p = (uv - ctr) * dims + vec2(0.0, bobOffset);

              float baseHexSize = shortSide * 0.095 * tamano;
              float gapPx = separacion * baseHexSize;
              float hexSz = baseHexSize - gapPx * 0.5;
              vec2 h = pixToHex(p, baseHexSize);
              vec2 hc = hexToPixCenter(h, baseHexSize);
              vec2 lp = p - hc;
              float hDist = hexCubeDist(h);
              float islandRadius = 2.0;

              bool isDesert = (abs(h.x - 1.0) < 0.5 && abs(h.y + 1.0) < 0.5);
              float terrainF = hash21(h * 7.13 + vec2(3.7, 1.3));
              int terrain = int(clamp(floor(terrainF * 5.0), 0.0, 4.0));
              if (isDesert) { terrain = 5; }

              vec3 terrainCol = vec3(0.0);
              if (terrain == 0) {
                float n = fbm4(lp * 0.12 + h * 3.0);
                terrainCol = mix(vec3(0.1, 0.35, 0.12), vec3(0.18, 0.52, 0.2), n);
              } else if (terrain == 1) {
                float furrow = sin(lp.y * 0.8 + lp.x * 0.3) * 0.5 + 0.5;
                terrainCol = mix(vec3(0.75, 0.6, 0.2), vec3(0.92, 0.78, 0.32), furrow);
              } else if (terrain == 2) {
                float n = noise2(lp * 0.18 + h * 5.0);
                terrainCol = mix(vec3(0.4, 0.72, 0.22), vec3(0.55, 0.82, 0.35), n);
              } else if (terrain == 3) {
                float terrace = step(0.5, fract(lp.y * 0.12));
                terrainCol = mix(vec3(0.72, 0.36, 0.16), vec3(0.82, 0.48, 0.22), terrace);
              } else if (terrain == 4) {
                float n = fbm4(lp * 0.1 + h * 2.0);
                terrainCol = mix(vec3(0.42, 0.44, 0.48), vec3(0.58, 0.6, 0.65), n);
              } else {
                float dune = fbm4(lp * 0.08 + vec2(2.5, 1.7));
                terrainCol = mix(vec3(0.88, 0.78, 0.55), vec3(0.95, 0.88, 0.65), dune);
              }

              float edgeDist = -flatHexSDF(lp, hexSz);
              float bevelW = hexSz * 0.18 * max(relieve, 0.01);
              float bevelT = clamp(edgeDist / bevelW, 0.0, 1.0);
              vec2 lightDir = normalize(vec2(1.0, -1.0));
              vec2 edgeNorm = normalize(lp + vec2(0.001, 0.001));
              float litFactor = 1.0 + (1.0 - bevelT) * relieve * 0.45 * dot(edgeNorm, lightDir);
              float sweepAngle = time * 0.0003;
              vec2 sweepDir = normalize(vec2(cos(sweepAngle), sin(sweepAngle)));
              float sweepDot = dot(edgeNorm, sweepDir) * 0.5 + 0.5;
              float sweepLight = 1.0 + sweepDot * 0.12;
              vec3 shadedTerrain = terrainCol * clamp(litFactor * sweepLight, 0.65, 1.45);
              float hexMask = smoothstep(-1.5, 0.5, edgeDist);
              float shadowSide = dot(edgeNorm, vec2(-1.0, 1.0));
              float contactShadow = smoothstep(bevelW * 2.0, 0.0, edgeDist) * max(shadowSide, 0.0) * relieve * 0.25;
              vec3 litTerrain = shadedTerrain * (1.0 - contactShadow);

              float st = time * 0.0004;
              vec2 su = p * 0.004;
              float w1 = fbm4(su * 6.0 + vec2(st, st * 0.5));
              vec3 deepCol = vec3(0.04, 0.1, 0.16);
              vec3 midCol = vec3(0.07, 0.18, 0.28);
              vec3 waterCol = mix(deepCol, midCol, w1);

              float coastDist = max(0.0, hDist - islandRadius);
              float shallowT = exp(-coastDist * 0.7);
              vec3 shallowCol = vec3(0.12, 0.48, 0.52);
              waterCol = mix(waterCol, shallowCol, shallowT * 0.5);

              float foamBand = smoothstep(1.2, 0.0, abs(coastDist - 0.3));
              float foamWave = 0.5 + 0.5 * sin(st * 8.0 + hDist * 3.0);
              waterCol = mix(waterCol, vec3(0.8, 0.88, 0.9), foamBand * foamWave * 0.3);

              vec3 finalCol = waterCol;
              if (hDist <= islandRadius) {
                finalCol = mix(waterCol, litTerrain, hexMask);
              }

              float pierLen = baseHexSize * 0.8;
              float pierW = baseHexSize * 0.2;
              float emblemR = baseHexSize * 0.22;
              for (int pi = 0; pi < 9; pi++) {
                float hq = 0.0;
                float hr = 0.0;
                if (pi == 0) { hq = 2.0; hr = -2.0; }
                else if (pi == 1) { hq = 2.0; hr = 0.0; }
                else if (pi == 2) { hq = 0.0; hr = 2.0; }
                else if (pi == 3) { hq = -2.0; hr = 2.0; }
                else if (pi == 4) { hq = -2.0; hr = 0.0; }
                else if (pi == 5) { hq = 0.0; hr = -2.0; }
                else if (pi == 6) { hq = 1.0; hr = -2.0; }
                else if (pi == 7) { hq = -1.0; hr = 2.0; }
                else { hq = 2.0; hr = -1.0; }

                vec2 pc = hexToPixCenter(vec2(hq, hr), baseHexSize);
                vec2 dd = normalize(pc + vec2(0.001, 0.001));
                vec2 pierStart = pc + dd * baseHexSize * 0.5;
                vec2 pierMid = pierStart + dd * pierLen * 0.5;
                vec2 toP = p - pierMid;
                float al = dot(toP, dd);
                float pe = abs(dot(toP, vec2(-dd.y, dd.x)));
                if (abs(al) < pierLen * 0.5 && pe < pierW * 0.5) {
                  finalCol = vec3(0.5, 0.36, 0.2);
                }
                vec2 ePos = pierStart + dd * pierLen * 0.65;
                float eDist = length(p - ePos);
                if (eDist < emblemR) {
                  vec3 ec = vec3(0.55, 0.42, 0.28);
                  if (pi == 0) { ec = vec3(0.15, 0.48, 0.18); }
                  else if (pi == 1) { ec = vec3(0.88, 0.72, 0.22); }
                  else if (pi == 2) { ec = vec3(0.5, 0.78, 0.3); }
                  else if (pi == 3) { ec = vec3(0.78, 0.4, 0.18); }
                  else if (pi == 4) { ec = vec3(0.52, 0.54, 0.58); }
                  finalCol = ec;
                  if (eDist > emblemR * 0.75) {
                    finalCol = vec3(0.35, 0.25, 0.15);
                  }
                }
              }

              finalCol *= 0.78;
              gl_FragColor = vec4(finalCol, 1.0);
            }
          `;

          const vs = compilarShader(gl.VERTEX_SHADER, verticeCatan);
          const fs = compilarShader(gl.FRAGMENT_SHADER, fragmentoCatan);
          if (!vs || !fs) return;

          const program = gl.createProgram();
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

          programaCatan = program;
          bufferCatan = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, bufferCatan);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

          ubicacionPosCatan = gl.getAttribLocation(program, 'position');
          uniformsCatan = {
            res: gl.getUniformLocation(program, 'iResolution'),
            time: gl.getUniformLocation(program, 'iTime')
          };
          shaderCatanListo = true;
          ajustarLienzoShader();
        }

        function ajustarLienzoShader() {
          if (!gl) return;
          const dpr = 1;
          lienzoShader.width = Math.max(1, Math.floor(window.innerWidth * dpr));
          lienzoShader.height = Math.max(1, Math.floor(window.innerHeight * dpr));
          gl.viewport(0, 0, lienzoShader.width, lienzoShader.height);
        }

        window.addEventListener('resize', function () {
          if (shaderPrincipalListo || shaderSedaListo || shaderAjedrezListo || shaderCatanListo) ajustarLienzoShader();
        });

        vistaProyectos.addEventListener('pointermove', function (e) {
          if (e.pointerType === 'touch') return;
          punteroObjetivoX = (e.clientX / Math.max(window.innerWidth, 1)) * 2.0 - 1.0;
          punteroObjetivoY = 1.0 - (e.clientY / Math.max(window.innerHeight, 1)) * 2.0;
          presenciaPunteroObj = 1.0;
        }, { passive: true });

        vistaProyectos.addEventListener('pointerleave', function (e) {
          if (e.pointerType === 'touch') return;
          presenciaPunteroObj = 0.0;
        });

        function bucleRenderShader() {
          if (!modoShaderActual || document.hidden) {
            idBucleShader = null;
            return;
          }
          const transcurrido = (Date.now() - inicioShader) / 1000.0;

          if (modoShaderActual === 3) {
            if (!shaderSedaListo || !programaSeda) {
              idBucleShader = null;
              return;
            }
            punteroSuaveX += (punteroObjetivoX - punteroSuaveX) * 0.1;
            punteroSuaveY += (punteroObjetivoY - punteroSuaveY) * 0.1;
            presenciaPunteroSuave += (presenciaPunteroObj - presenciaPunteroSuave) * 0.08;

            gl.useProgram(programaSeda);
            gl.bindBuffer(gl.ARRAY_BUFFER, bufferSeda);
            gl.enableVertexAttribArray(ubicacionPosSeda);
            gl.vertexAttribPointer(ubicacionPosSeda, 2, gl.FLOAT, false, 0, 0);

            gl.uniform3fv(uniformsSeda.colors, COLORES_SEDA_TARIFA);
            gl.uniform4f(uniformsSeda.scene, lienzoShader.width, lienzoShader.height, transcurrido * 0.29, 4.0);
            gl.uniform4f(uniformsSeda.shape, 1.26, 0.35, 0.28, 0.00);
            gl.uniform4f(uniformsSeda.surface, 1.82, 1.16, -0.05, 1.00);
            gl.uniform4f(uniformsSeda.finish, 0.00, 0.18, 0.00, 0.04);
            gl.uniform4f(uniformsSeda.transform, 4012.0, 0.00, 0.15, 0.0);
            gl.uniform4f(uniformsSeda.space, 0.11, -0.19, punteroSuaveX, punteroSuaveY);
            gl.uniform4f(uniformsSeda.cursor, presenciaPunteroSuave, 2.0, 0.09, 0.24);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          } else if (modoShaderActual === 4) {
            if (!shaderAjedrezListo || !programaAjedrez) {
              idBucleShader = null;
              return;
            }
            gl.useProgram(programaAjedrez);
            gl.bindBuffer(gl.ARRAY_BUFFER, bufferAjedrez);
            gl.enableVertexAttribArray(ubicacionPosAjedrez);
            gl.vertexAttribPointer(ubicacionPosAjedrez, 2, gl.FLOAT, false, 0, 0);

            gl.uniform2f(uniformsAjedrez.res, lienzoShader.width, lienzoShader.height);
            gl.uniform1f(uniformsAjedrez.time, transcurrido);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          } else if (modoShaderActual === 5) {
            if (!shaderCatanListo || !programaCatan) {
              idBucleShader = null;
              return;
            }
            gl.useProgram(programaCatan);
            gl.bindBuffer(gl.ARRAY_BUFFER, bufferCatan);
            gl.enableVertexAttribArray(ubicacionPosCatan);
            gl.vertexAttribPointer(ubicacionPosCatan, 2, gl.FLOAT, false, 0, 0);

            gl.uniform2f(uniformsCatan.res, lienzoShader.width, lienzoShader.height);
            gl.uniform1f(uniformsCatan.time, transcurrido);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          } else {
            if (!shaderPrincipalListo || !programaPrincipal) {
              idBucleShader = null;
              return;
            }
            gl.useProgram(programaPrincipal);
            gl.bindBuffer(gl.ARRAY_BUFFER, bufferPrincipal);
            gl.enableVertexAttribArray(ubicacionPosPrincipal);
            gl.vertexAttribPointer(ubicacionPosPrincipal, 2, gl.FLOAT, false, 0, 0);

            gl.uniform2f(uniformResolucion, lienzoShader.width, lienzoShader.height);
            gl.uniform1f(uniformTiempo, transcurrido);
            gl.uniform1i(uniformModo, modoShaderActual);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          }

          idBucleShader = requestAnimationFrame(bucleRenderShader);
        }

        const MS_DESVANECIMIENTO = 650;
        let temporizadorApagadoShader = null;

        function detenerShader() {
          modoShaderActual = 0;
          if (idBucleShader) {
            cancelAnimationFrame(idBucleShader);
            idBucleShader = null;
          }
        }

        function activarFondoTarjeta(card) {
          if (!card) return;
          const fx = card.getAttribute('data-fx');
          if (!fx) return;

          if (tarjetaActiva === card && vistaProyectos.classList.contains('fx-on')) return;
          tarjetaActiva = card;

          clearTimeout(temporizadorParada);
          tarjetasProyecto.forEach(function (c) { c.classList.toggle('fx-focused', c === card); });
          vistaProyectos.setAttribute('data-active-fx', fx);
          vistaProyectos.classList.add('fx-on');

          if (fx === 'tarifa') {
            clearTimeout(temporizadorApagadoShader);
            vistaProyectos.classList.remove('rogue-gl-on', 'catan-gl-on');
            iniciarShaderSeda();
            if (shaderSedaListo) {
              modoShaderActual = 3;
              vistaProyectos.classList.add('tarifa-gl-on');
              if (!idBucleShader) bucleRenderShader();
            } else {
              vistaProyectos.classList.remove('tarifa-gl-on');
            }
          } else if (fx === 'rogue') {
            clearTimeout(temporizadorApagadoShader);
            vistaProyectos.classList.remove('tarifa-gl-on', 'catan-gl-on');
            iniciarShaderAjedrez();
            if (shaderAjedrezListo) {
              modoShaderActual = 4;
              vistaProyectos.classList.add('rogue-gl-on');
              if (!idBucleShader) bucleRenderShader();
            } else {
              vistaProyectos.classList.remove('rogue-gl-on');
            }
          } else if (fx === 'catan') {
            clearTimeout(temporizadorApagadoShader);
            vistaProyectos.classList.remove('tarifa-gl-on', 'rogue-gl-on');
            iniciarShaderCatan();
            if (shaderCatanListo) {
              modoShaderActual = 5;
              vistaProyectos.classList.add('catan-gl-on');
              if (!idBucleShader) bucleRenderShader();
            } else {
              vistaProyectos.classList.remove('catan-gl-on');
            }
          } else if (fx === 'balatro' || fx === 'cyber') {
            clearTimeout(temporizadorApagadoShader);
            vistaProyectos.classList.remove('tarifa-gl-on', 'rogue-gl-on', 'catan-gl-on');
            iniciarShaderPrincipal();
            if (shaderPrincipalListo) {
              modoShaderActual = fx === 'cyber' ? 2 : 1;
              if (!idBucleShader) bucleRenderShader();
            }
          } else {
            vistaProyectos.classList.remove('tarifa-gl-on', 'rogue-gl-on', 'catan-gl-on');
            if (modoShaderActual) {
              clearTimeout(temporizadorApagadoShader);
              temporizadorApagadoShader = setTimeout(function () {
                const active = vistaProyectos.getAttribute('data-active-fx');
                if (active !== 'balatro' && active !== 'cyber' && active !== 'tarifa' && active !== 'rogue' && active !== 'catan') detenerShader();
              }, MS_DESVANECIMIENTO);
            }
          }
        }

        function desactivarFondoTarjeta() {
          tarjetaActiva = null;
          vistaProyectos.classList.remove('fx-on');
          tarjetasProyecto.forEach(function (c) { c.classList.remove('fx-focused'); });

          clearTimeout(temporizadorParada);
          temporizadorParada = setTimeout(function () {
            if (!vistaProyectos.classList.contains('fx-on')) {
              vistaProyectos.removeAttribute('data-active-fx');
              vistaProyectos.classList.remove('tarifa-gl-on', 'rogue-gl-on', 'catan-gl-on');
              clearTimeout(temporizadorApagadoShader);
              detenerShader();
            }
          }, MS_DESVANECIMIENTO);
        }

        function limpiarFondoInmediato() {
          clearTimeout(temporizadorParada);
          clearTimeout(temporizadorApagadoShader);
          tarjetaActiva = null;
          presenciaPunteroObj = 0.0;
          presenciaPunteroSuave = 0.0;
          detenerShader();
          vistaProyectos.classList.add('fx-instant');
          vistaProyectos.classList.remove('fx-on', 'tarifa-gl-on', 'rogue-gl-on', 'catan-gl-on');
          vistaProyectos.removeAttribute('data-active-fx');
          tarjetasProyecto.forEach(function (c) { c.classList.remove('fx-focused'); });
          if (window.hideFloatingPreviewImmediate) window.hideFloatingPreviewImmediate();

          void vistaProyectos.offsetWidth;
          requestAnimationFrame(function () {
            vistaProyectos.classList.remove('fx-instant');
          });
        }

        window.stopBalatroAmbience = limpiarFondoInmediato;

        document.addEventListener('visibilitychange', function () {
          if (document.hidden) {
            limpiarFondoInmediato();
          } else if (vistaProyectos.classList.contains('fx-on') && !vistaProyectos.querySelector('.project-card.showcase-row:hover')) {
            limpiarFondoInmediato();
          }
        });
        window.addEventListener('blur', function () {
          limpiarFondoInmediato();
        });
        window.addEventListener('pagehide', function () {
          limpiarFondoInmediato();
        });
        window.addEventListener('focus', function () {
          if (vistaProyectos.classList.contains('fx-on') && !vistaProyectos.querySelector('.project-card.showcase-row:hover')) {
            limpiarFondoInmediato();
          }
        });
        vistaProyectos.addEventListener('pointercancel', limpiarFondoInmediato);

        const listasProyectos = vistaProyectos.querySelectorAll('.showcase-list');
        tarjetasProyecto.forEach(function (card) {
          card.addEventListener('pointerenter', function (e) {
            if (e.pointerType === 'touch') return;
            activarFondoTarjeta(card);
          });
          card.addEventListener('touchstart', function () {
            activarFondoTarjeta(card);
          }, { passive: true });
          card.addEventListener('focusin', function () { activarFondoTarjeta(card); });
          card.addEventListener('focusout', function (e) {
            if (!card.contains(e.relatedTarget)) {
              desactivarFondoTarjeta();
            }
          });
        });
        listasProyectos.forEach(function (list) {
          list.addEventListener('pointerleave', function (e) {
            if (e.pointerType === 'touch') return;
            desactivarFondoTarjeta();
          });
        });

        vistaProyectos.addEventListener('touchmove', function (e) {
          const t = e.touches[0];
          if (!t) return;
          const el = document.elementFromPoint(t.clientX, t.clientY);
          const card = el ? el.closest('.project-card[data-fx]') : null;
          if (card) {
            activarFondoTarjeta(card);
          }
        }, { passive: true });

        vistaProyectos.addEventListener('touchstart', function (e) {
          if (!e.target.closest('.project-card[data-fx]')) {
            desactivarFondoTarjeta();
          }
        }, { passive: true });
      })();

      (function () {
        const vistaProyectos = document.getElementById('projects-view');
        const vistaPreviaFlotante = document.getElementById('floating-preview');
        if (!vistaProyectos || !vistaPreviaFlotante) return;

        const tarjetasProyecto = Array.prototype.slice.call(vistaProyectos.querySelectorAll('.project-card.showcase-row'));
        const listasProyectos = Array.prototype.slice.call(vistaProyectos.querySelectorAll('.showcase-list'));
        const esPunteroPreciso = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        const TEMAS_VISTA_PREVIA = {
          tarifa: {
            context: 'tarifahouse.com',
            kicker: 'Alquiler vacacional · 8 páginas',
            title: 'Tarifa House',
            metric: '100/100 Lighthouse',
            tech: '-50% peso'
          },
          payclear: {
            context: 'github.com · TFG DAM',
            kicker: 'Gastos grupales · Sin registro',
            title: 'PayClear',
            metric: 'Local-First',
            tech: 'Java · Flutter'
          },
          freeki: {
            context: 'github.io · Prácticas',
            kicker: 'Catálogo 3D + Carrito SQL',
            title: 'Freekiland 3D',
            metric: '98/100 Lighthouse',
            tech: 'JS · SQL'
          },
          rogue: {
            context: 'github.io · Juego Web',
            kicker: 'Tablero táctico 5×5 · IA',
            title: 'RogueGambit',
            metric: '0 dependencias',
            tech: 'Canvas · Web Audio'
          },
          catan: {
            context: 'github.io · Juego de Mesa',
            kicker: '19 hexágonos · 54 nodos',
            title: 'Catán Web',
            metric: 'Grafo axial (q, r)',
            tech: 'SVG · DFS'
          },
          balatro: {
            context: 'github.io · Encargo',
            kicker: 'Shader WebGL + Física 3D',
            title: 'Balatro UI',
            metric: 'WebGL propio',
            tech: 'GLSL · JS'
          },
          nextjs: {
            context: 'github.io · Demo 3D',
            kicker: 'App Router · Shadcn/UI',
            title: 'Next.js 15 + 3D',
            metric: 'Renderizado 3D',
            tech: 'Three.js'
          },
          cyber: {
            context: 'github.io · WebGL',
            kicker: 'Ondas líquidas en GPU',
            title: 'Landing Cyberpunk',
            metric: 'Fragment Shader',
            tech: 'GLSL · Vanilla JS'
          },
          plantinar: {
            context: 'github.io · Web Deportiva',
            kicker: 'Maquetación sin frameworks',
            title: 'C.A. El Plantinar',
            metric: 'HTML5 + CSS3',
            tech: 'Responsive'
          }
        };

        let objetivoX = window.innerWidth * 0.5;
        let objetivoY = window.innerHeight * 0.5;
        let suaveX = objetivoX;
        let suaveY = objetivoY;
        let vistaPreviaVisible = false;
        let escalaActual = 0.86;
        let escalaObjetivo = 0.86;
        let idBucleFlotante = null;
        let tiempoUltimoCuadro = 0;
        const ranurasPreview = [];

        tarjetasProyecto.forEach(function (card, idx) {
          const slot = document.createElement('div');
          slot.className = 'floating-preview-slot';
          const fx = card.getAttribute('data-fx') || 'tarifa';
          const rutaImagen = card.getAttribute('data-preview-img');

          if (rutaImagen) {
            const img = document.createElement('img');
            img.className = 'floating-preview-img';
            img.src = rutaImagen;
            img.alt = '';
            img.decoding = 'async';
            slot.appendChild(img);
          } else {
            const theme = TEMAS_VISTA_PREVIA[fx] || TEMAS_VISTA_PREVIA.tarifa;
            const box = document.createElement('div');
            box.className = 'fp-card';
            box.innerHTML =
              '<div class="fp-bar"><span>' + theme.context + '</span></div>' +
              '<div class="fp-center"><div class="fp-kicker">' + theme.kicker + '</div><div class="fp-heading">' + theme.title + '</div></div>' +
              '<div class="fp-bottom"><span>' + theme.metric + '</span><span class="fp-tech">' + theme.tech + '</span></div>';
            slot.appendChild(box);
          }

          vistaPreviaFlotante.insertBefore(slot, vistaPreviaFlotante.firstChild);
          ranurasPreview.push(slot);
        });

        function animarVistaPrevia(now) {
          const dt = tiempoUltimoCuadro ? Math.min(0.05, (now - tiempoUltimoCuadro) / 1000) : 0.016;
          tiempoUltimoCuadro = now;

          const factorPosicion = 1 - Math.exp(-18 * dt);
          const factorEscala = 1 - Math.exp(-16 * dt);

          const anteriorX = suaveX;
          suaveX += (objetivoX - suaveX) * factorPosicion;
          suaveY += (objetivoY - suaveY) * factorPosicion;
          escalaActual += (escalaObjetivo - escalaActual) * factorEscala;

          const vx = suaveX - anteriorX;
          const inclinacion = Math.max(-5, Math.min(5, vx * 0.22));

          const limiteX = window.innerWidth - 296;
          const limiteY = window.innerHeight - 192;
          const acotadoX = Math.max(16, Math.min(limiteX, suaveX + 26));
          const acotadoY = Math.max(16, Math.min(limiteY, suaveY - 88));

          vistaPreviaFlotante.style.transform =
            'translate3d(' + acotadoX.toFixed(2) + 'px,' + acotadoY.toFixed(2) + 'px,0) scale(' + escalaActual.toFixed(3) + ') rotate(' + inclinacion.toFixed(2) + 'deg)';

          const dist = Math.hypot(objetivoX - suaveX, objetivoY - suaveY);
          if (vistaPreviaVisible || dist > 0.25 || Math.abs(escalaActual - escalaObjetivo) > 0.003) {
            idBucleFlotante = requestAnimationFrame(animarVistaPrevia);
          } else {
            idBucleFlotante = null;
            tiempoUltimoCuadro = 0;
          }
        }

        function arrancarBucleFlotante() {
          if (!idBucleFlotante && esPunteroPreciso && !prefiereMovimientoReducido) {
            tiempoUltimoCuadro = performance.now();
            idBucleFlotante = requestAnimationFrame(animarVistaPrevia);
          }
        }

        if (esPunteroPreciso) {
          vistaProyectos.addEventListener('pointermove', function (e) {
            objetivoX = e.clientX;
            objetivoY = e.clientY;
            if (!vistaPreviaVisible) {
              suaveX = objetivoX;
              suaveY = objetivoY;
            }
            arrancarBucleFlotante();
          }, { passive: true });

          tarjetasProyecto.forEach(function (card, idx) {
            card.addEventListener('pointerenter', function (e) {
              if (e.pointerType === 'touch') return;
              for (let i = 0; i < ranurasPreview.length; i++) {
                ranurasPreview[i].classList.toggle('is-active', i === idx);
              }
              if (!vistaPreviaVisible) {
                suaveX = e.clientX;
                suaveY = e.clientY;
                objetivoX = e.clientX;
                objetivoY = e.clientY;
              }
              vistaPreviaVisible = true;
              escalaObjetivo = 1;
              vistaPreviaFlotante.classList.add('is-visible');
              arrancarBucleFlotante();
            });
          });

          listasProyectos.forEach(function (list) {
            list.addEventListener('pointerleave', function (e) {
              if (e.pointerType === 'touch') return;
              vistaPreviaVisible = false;
              escalaObjetivo = 0.86;
              vistaPreviaFlotante.classList.remove('is-visible');
              for (let i = 0; i < ranurasPreview.length; i++) {
                ranurasPreview[i].classList.remove('is-active');
              }
              arrancarBucleFlotante();
            });
          });
        }

        window.hideFloatingPreviewImmediate = function () {
          vistaPreviaVisible = false;
          escalaObjetivo = 0.86;
          escalaActual = 0.86;
          vistaPreviaFlotante.classList.remove('is-visible');
          if (idBucleFlotante) {
            cancelAnimationFrame(idBucleFlotante);
            idBucleFlotante = null;
            tiempoUltimoCuadro = 0;
          }
          for (let i = 0; i < ranurasPreview.length; i++) {
            ranurasPreview[i].classList.remove('is-active');
          }
        };

        let observadorAparicion = null;

        window.triggerProjectsReveal = function () {
          if (observadorAparicion) {
            observadorAparicion.disconnect();
            observadorAparicion = null;
          }
          if (prefiereMovimientoReducido || !('IntersectionObserver' in window)) {
            tarjetasProyecto.forEach(function (c) {
              c.classList.remove('pre-reveal');
              c.style.animation = '';
            });
            return;
          }
          observadorAparicion = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                const card = entry.target;
                card.classList.remove('pre-reveal');
                card.style.animation = 'cardIn 0.55s var(--ease-out) forwards';
                observer.unobserve(card);
              }
            });
          }, { root: vistaProyectos, rootMargin: '60px', threshold: 0.1 });
          tarjetasProyecto.forEach(function (c) {
            c.style.animation = '';
            c.classList.add('pre-reveal');
            observadorAparicion.observe(c);
          });
        };
      })();

      (function () {
        var svgRespaldo = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"%3E%3Crect width="256" height="256" rx="60" fill="%23242938"/%3E%3C/svg%3E';
        document.querySelectorAll('.s-icon img').forEach(function (img) {
          img.addEventListener('error', function () {
            if (img.src !== svgRespaldo) {
              img.src = svgRespaldo;
            }
          }, { once: true });
        });
      })();
