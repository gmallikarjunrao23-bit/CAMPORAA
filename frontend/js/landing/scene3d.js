const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const vertex =
  "varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const sky = `varying vec2 v;uniform float time,dark;
float hash(vec2 p){return fract(sin(dot(p,vec2(71.,233.)))*4123.45);}
void main(){
 float w=sin(v.x*5.+time*.12)+.025*hash(floor(v*90.));
 float a=1.-smoothstep(0.,.5,length(v-.5));
 gl_FragColor=vec4(mix(vec3(.18,.58,1.),vec3(.32,.28,1.),smoothstep(.2,.85,v.y+w*.09)),a*(.24+dark*.17));
}`;
const tile = `varying vec2 v;uniform float time,dark,quality;uniform sampler2D stamp;
void main(){
 vec2 p=abs(v-.5)-.255;float d=length(max(p,0.))+min(max(p.x,p.y),0.)-.215;
 if(d>0.)discard;
 vec3 col=mix(vec3(.93,.97,1.),vec3(.12,.22,.42),dark);
 col+=vec3(.04,.04,.07)*(v.y+.45*sin(time*.7+v.x*2.))*quality;
 col=mix(col,vec3(.58,.76,1.),.8*(1.-smoothstep(-.065,-.02,d))*(1.-v.y));
 col=mix(col,vec3(1.),smoothstep(-.037,-.015,d)*.85);
 float icon=texture2D(stamp,v).a;
 gl_FragColor=vec4(mix(col,mix(vec3(.1,.32,.94),vec3(.47,.82,1.),dark),icon),(.91+.09*icon)*(1.-smoothstep(-.012,0.,d)));
}`;
function stamp(T, svg) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext("2d");
  ctx.translate(46, 46);
  ctx.scale(100 / 24, 100 / 24);
  ctx.lineWidth = 1.75;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.stroke(new Path2D(svg.querySelector("path").getAttribute("d")));
  return new T.CanvasTexture(canvas);
}
async function start(root, signal) {
  const canvas = root.querySelector("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: matchMedia("(pointer:coarse)").matches,
  });
  if (!gl) return;
  const [T, { campus }, { RoomEnvironment }] = await Promise.all([
    import("../../vendor/three@0.174.0/three.module.min.js"),
    import("./campus.js"),
    import("../../vendor/three@0.174.0/RoomEnvironment.js"),
  ]);
  if (signal.aborted) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.1, 40);
  const time = { value: 0 },
    dark = { value: 0 },
    quality = { value: 1 };
  const plane = new T.PlaneGeometry(1, 1);
  const skyScene = new T.Scene(),
    skyCam = new T.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.01, 2);
  skyCam.position.z = 1;
  const target = new T.WebGLRenderTarget(128, 128);
  const aurora = new T.ShaderMaterial({
    uniforms: { time, dark },
    vertexShader: vertex,
    fragmentShader: sky,
  });
  skyScene.add(new T.Mesh(plane, aurora));
  const backdrop = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      map: target.texture,
      transparent: true,
      depthWrite: false,
    }),
  );
  backdrop.position.z = -3;
  backdrop.scale.setScalar(8.4);
  backdrop.renderOrder = -4;
  scene.add(backdrop);
  const core = campus(T);
  core.scale.setScalar(0.87);
  const room = new RoomEnvironment(),
    generator = new T.PMREMGenerator(renderer);
  const environment = generator.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.33;
  room.dispose();
  generator.dispose();
  scene.add(core);
  const glass = new T.MeshPhysicalMaterial({
    color: 0x4b95ff,
    ior: 1.48,
    transmission: 0.71,
    roughness: 0.19,
    metalness: 0.18,
    clearcoat: 1,
    thickness: 0.22,
  });
  const cheap = new T.ShaderMaterial({
    vertexShader:
      "varying vec3 n; void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec3 n;void main(){float f=pow(1.-abs(normalize(n).z),2.);gl_FragColor=vec4(mix(vec3(.12,.34,.97),vec3(.7,.94,1.),f),1.);}",
  });
  const body = new T.Mesh(new T.CylinderGeometry(1.97, 1.74, 0.19, 96), glass);
  body.position.y = -1.42;
  core.add(body);
  const glow = document.createElement("canvas");
  glow.width = glow.height = 128;
  const ctx = glow.getContext("2d"),
    fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "#88eaff");
  fade.addColorStop(1, "#2576ff00");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const aura = new T.CanvasTexture(glow);
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: aura,
      transparent: true,
      depthWrite: false,
      opacity: 0.68,
    }),
  );
  halo.position.set(0, -1.27, 0);
  halo.scale.set(5, 1.6, 1);
  scene.add(halo);
  const key = new T.DirectionalLight(0xffebda, 3.1),
    rim = new T.DirectionalLight(0x9687ff, 5),
    ambient = new T.HemisphereLight(0xd6eeff, 0x6a62dc, 1.38);
  key.position.set(-4, 5, 4);
  rim.position.set(4, 1, -2);
  scene.add(key, rim, ambient);
  const tiles = [...root.querySelectorAll(".sat")].map((el, i) => {
    const texture = stamp(T, el.querySelector("svg"));
    const mesh = new T.Mesh(
      plane,
      new T.ShaderMaterial({
        uniforms: { time, dark, quality, stamp: { value: texture } },
        vertexShader: vertex,
        fragmentShader: tile,
        transparent: true,
        depthWrite: false,
      }),
    );
    mesh.userData = {
      x: (+el.dataset.x - 50) * 0.06,
      y: (50 - el.dataset.y) * 0.06,
      phase: i,
      el,
      texture,
    };
    mesh.rotation.z = i % 2 ? -0.17 : 0.16;
    mesh.scale.setScalar(0.67);
    scene.add(mesh);
    return mesh;
  });
  const points = new T.BufferGeometry(),
    pos = new Float32Array(3600);
  for (let n = 0; n < pos.length; n++)
    pos[n] = (Math.random() - 0.5) * (n % 3 === 2 ? 3 : 6);
  points.setAttribute("position", new T.BufferAttribute(pos, 3));
  const stars = new T.Points(
    points,
    new T.ShaderMaterial({
      uniforms: { time, dark },
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float time;varying float a;void main(){a=.5+.5*sin(time+position.x*24.);gl_PointSize=1.+a*1.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float dark;varying float a;void main(){gl_FragColor=vec4(mix(vec3(.12,.43,1.),vec3(.84,.95,1.),dark),a*(.28+dark*.43));}`,
    }),
  );
  scene.add(stars);
  const pointer = new T.Vector2(9, 9),
    ray = new T.Raycaster(),
    look = new T.Vector2();
  let visible = false,
    frame = 0,
    last = 0,
    total = 0,
    count = 0,
    level = 2,
    stable = 0,
    rendered = 0,
    hover = null,
    velocity = 0,
    scroll = 0;
  const theme = new MutationObserver(light);
  function light() {
    dark.value = Number(document.documentElement.dataset.theme === "dark");
    ambient.intensity = dark.value ? 0.9 : 1.65;
    rim.intensity = dark.value ? 6 : 3;
  }
  light();
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  function resize() {
    const px = Math.min(devicePixelRatio, [1, 1.5, 2][level]);
    renderer.setPixelRatio(px);
    renderer.setSize(root.clientWidth, root.clientWidth, false);
    body.material = level === 2 ? glass : cheap;
    points.setDrawRange(0, [480, 800, 1200][level]);
    quality.value = level / 2;
    root.dataset.level = level;
  }
  const sizes = new ResizeObserver(resize);
  sizes.observe(root);
  resize();
  function tick(now) {
    const dt = last ? now - last : 16;
    last = now;
    total += dt;
    count++;
    if (total >= 2000) {
      const avg = total / count;
      if (avg > 20 && level > 0) {
        level--;
        resize();
      }
      stable = avg < 18 ? stable + 1 : 0;
      if (stable >= 4 && level < 2) {
        level++;
        stable = 0;
        resize();
      }
      total = count = 0;
    }
    time.value += Math.min(50, dt) / 1000;
    const t = time.value;
    velocity *= Math.exp(-dt / 180);
    core.position.y = 0.055 * Math.sin(t * 0.85);
    core.rotation.set(
      0.34 + 0.018 * Math.cos(t * 0.48),
      -0.39 + 0.19 * Math.sin(t * 0.42) + velocity + scroll * 0.32,
      0,
    );
    stars.rotation.y = t * 0.014;
    const drift = pointer.x === 9;
    look.x +=
      ((drift ? 0.025 * Math.sin(t * 0.3) : pointer.x * 0.1) - look.x) * 0.055;
    look.y +=
      ((drift ? 0.025 * Math.cos(t * 0.3) : pointer.y * 0.1) - look.y) * 0.055;
    const z = 8.24 + scroll * 2;
    camera.position.set(look.x * z, look.y * z, z);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    for (const m of tiles) {
      const u = m.userData;
      if (m !== hover)
        u.phase += Math.min(dt, 50) * (0.00025 + 0.000025 * Math.abs(u.x));
      const spread = 1 + scroll * 0.48;
      m.position.set(
        (u.x + 0.105 * Math.cos(u.phase)) * spread,
        (u.y + 0.075 * Math.sin(u.phase)) * spread,
        0.22 * Math.sin(u.phase),
      );
      m.scale.setScalar(
        m.scale.x + ((m === hover ? 0.724 : 0.67) - m.scale.x) * 0.15,
      );
    }
    ray.setFromCamera(pointer, camera);
    const hit = drift ? null : ray.intersectObjects(tiles, false)[0]?.object;
    if (hit !== hover) {
      hover?.userData.el.classList.remove("hit");
      hover = hit;
      root.classList.toggle("targeted", !!hit);
      hover?.userData.el.classList.add("hit");
    }
    if (rendered % 4 === 0) {
      renderer.setRenderTarget(target);
      renderer.render(skyScene, skyCam);
      renderer.setRenderTarget(null);
    }
    renderer.render(scene, camera);
    if (!rendered) root.classList.add("live");
    if (rendered++ % 30 === 0) {
      const { geometries, textures } = renderer.info.memory;
      root.dataset.resources = [
        geometries,
        textures,
        renderer.info.programs.length,
      ].join("/");
      root.dataset.frames = rendered;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = total = count = 0;
    const run =
      visible &&
      !document.hidden &&
      !signal.aborted &&
      !document.querySelector("#preview[open]");
    root.dataset.running = run;
    if (run) frame = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  });
  observer.observe(root);
  const preview = document.querySelector("#preview");
  if (preview) {
    // Let the browser paint the restored page before GPU setup or resumption.
    let resume;
    const watch = new MutationObserver(() => {
      clearTimeout(resume);
      if (preview.open) sync();
      else resume = setTimeout(sync, 280);
    });
    watch.observe(preview, { attributes: true, attributeFilter: ["open"] });
    signal.addEventListener(
      "abort",
      () => {
        watch.disconnect();
        clearTimeout(resume);
      },
      { once: true },
    );
  }
  document.addEventListener("visibilitychange", sync, { signal });
  window.addEventListener(
    "scroll",
    () => {
      const next = Math.min(1, scrollY / innerHeight);
      velocity += (next - scroll) * 0.55;
      scroll = next;
    },
    { signal, passive: true },
  );
  root.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      const r = root.getBoundingClientRect();
      pointer.set(
        ((e.clientX - r.left) * 2) / r.width - 1,
        1 - ((e.clientY - r.top) * 2) / r.height,
      );
    },
    { signal },
  );
  root.addEventListener(
    "click",
    () => {
      if (!hover) return;
      const card = document.querySelectorAll(".feature-grid article")[
        tiles.indexOf(hover)
      ];
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.querySelector("a").focus({ preventScroll: true });
    },
    { signal },
  );
  root.addEventListener("pointerleave", () => pointer.set(9, 9), { signal });
  if (matchMedia("(pointer:coarse)").matches)
    window.addEventListener(
      "deviceorientation",
      (e) => {
        if (e.gamma != null)
          pointer.set(Math.sin(e.gamma * 0.02), Math.sin(e.beta * 0.02));
      },
      { signal },
    );
  signal.addEventListener(
    "abort",
    () => {
      sync();
      observer.disconnect();
      sizes.disconnect();
      theme.disconnect();
      root.classList.remove("live", "targeted");
      hover?.userData.el.classList.remove("hit");
      for (const m of tiles) m.userData.texture.dispose();
      const assets = new Set([environment, aura, glass, cheap, aurora, target]);
      scene.traverse((o) => {
        if (o.isInstancedMesh) assets.add(o);
        if (o.geometry) assets.add(o.geometry);
        if (o.material) assets.add(o.material);
      });
      assets.forEach((a) => a.dispose());
      renderer.dispose();
    },
    { once: true },
  );
}
/** Defer WebGL until the word reveal has begun. Leave the still artwork in place on failure. */
export function scene(root, signal) {
  let controller;
  function reset() {
    controller?.abort();
    if (
      reduce.matches ||
      signal.aborted ||
      (navigator.hardwareConcurrency <= 4 && navigator.deviceMemory <= 4)
    )
      return;
    controller = new AbortController();
    const local = controller.signal;
    function schedule() {
      const timer = setTimeout(() => {
        const launch = () => {
          if (local.aborted) return;
          const previous = root.querySelector("canvas");
          const canvas = previous.cloneNode(false);
          previous.replaceWith(canvas);
          const resources = new AbortController();
          local.addEventListener("abort", () => resources.abort(), {
            once: true,
          });
          // Dispose while the old context is lost. No GL handles may cross contexts.
          canvas.addEventListener(
            "webglcontextlost",
            (e) => {
              e.preventDefault();
              resources.abort();
              root.classList.remove("live");
            },
            { once: true, signal: local },
          );
          canvas.addEventListener("webglcontextrestored", reset, {
            once: true,
            signal: local,
          });
          start(root, resources.signal).catch(() => {
            resources.abort();
            root.classList.remove("live");
          });
        };
        if (window.requestIdleCallback)
          window.requestIdleCallback(launch, { timeout: 1500 });
        else launch();
      }, 850);
      local.addEventListener("abort", () => clearTimeout(timer));
    }
    // On phones the illustration may be mostly below the fold.
    const required = matchMedia("(max-width:600px)").matches ? 0.95 : 0.6;
    const gate = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= required) {
          gate.disconnect();
          schedule();
        }
      },
      { threshold: [0, required] },
    );
    gate.observe(root);
    local.addEventListener("abort", () => gate.disconnect());
  }
  reduce.addEventListener("change", reset, { signal });
  signal.addEventListener("abort", reset);
  reset();
}
