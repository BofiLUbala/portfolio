// three.js product shots: each project view plays on the screen of a 3D device.
// The hero is a 3D inspection drone. Story text lives in STORIES below.
(function () {
  const STEP = 3; // seconds per story step

  // title: [step 1, step 2, step 3]. Imagined situations that explain each project.
  window.STORIES = {
    "RISAC platform": ["A care centre wants to be part of a network.", "Its team records the centre on the platform.", "Partners can find it and offer help."],
    "Vehicle tracking": ["A driver starts the waste collection round.", "The dashboard follows the truck across town.", "The household sees its bin collected."],
    "Panoptes-X": ["A customer walks up to a Mobile Money agent.", "The agent records the transaction.", "The balances stay in order."],
    "Espoir Enfants": ["A child's need is published.", "A supporter reads it on the app.", "Support goes towards that need."],
    "Municipal rental management": ["A tenant comes to the municipal office.", "The officer prepares the rental contract.", "The tenant leaves with the keys."],
    "Shimekah missionary centre": ["Someone looks for the centre online.", "The website shows where to go.", "People meet there."],
    "AI surveillance drone": ["A drone takes off to watch an area.", "The camera finds a face.", "The drone follows the person."],
    "RAG assistant": ["An employee asks a question.", "The assistant searches the documents.", "It answers and shows its source."],
    "PySimVerse drone missions": ["The simulated drone takes off.", "It flies from waypoint to waypoint.", "It finds the target and follows it."],
    "ROS robotics integration": ["The camera node sees the scene.", "Messages travel between ROS nodes.", "The control node moves the drone."],
    "Data engineering pipelines": ["Raw data arrives from several sources.", "The pipeline cleans and organises it.", "Fresh data feeds a dashboard and a model."],
    "Electronic attendance system": ["An employee arrives at work.", "The phone checks the face and location.", "Attendance is confirmed."],
    "Computer vision studies": ["A driver is on a long road.", "The camera notices tired eyes.", "An alert wakes the driver."],
    "Computer vision with OpenCV": ["A player stands in front of the camera.", "A hand moves up and down.", "The game paddle follows the hand."],
    "YOLO detection and segmentation": ["A worker walks onto a building site.", "The camera looks for the safety helmet.", "The system confirms the equipment."],
    "Text and number plate recognition": ["A car arrives at a gate.", "The camera reads the number plate.", "The barrier opens."],
    "Pose estimation": ["Someone starts a training session.", "The camera follows each movement.", "Every repetition is counted."],
    "Deep learning with PyTorch": ["A person shows pictures to a model.", "The model outlines what it sees.", "Each picture gets a label."],
    "Deep learning with TensorFlow": ["An analyst looks at past values.", "The model learns the pattern.", "A forecast appears."],
    "Machine learning and data analysis": ["A family asks what a house is worth.", "The analyst compares the data.", "An estimated price appears."],
    "Drone programming": ["A pilot sends the drone up.", "The drone turns to find the pilot.", "It follows each step."],
    "Android applications": ["Two friends open a quiz app.", "They answer in turns.", "The winner celebrates."],
    "Web applications": ["A writer opens the blog.", "A new post is typed.", "A reader sees it."],
    "Video chat": ["Two people are far apart.", "One of them starts a video call.", "They talk face to face."],
    "Python applications": ["A student sits down to study.", "The timer keeps the focus.", "Break time arrives."],
    "Automation and alerts": ["Someone is asleep at night.", "A script watches for changes.", "An alert arrives on the phone."],
    "Python games": ["Two children start a game.", "The ball goes back and forth.", "One of them scores."],
    "Web3 applications": ["One person sends a token.", "The transfer joins a chain of blocks.", "The other person receives it."],
  };

  // Device and accent colour per project. A new project gets one automatically.
  const LOOK = {
    "RISAC platform": ["monitor", 0x2bb673],
    "Vehicle tracking": ["panel", 0x3aa0ff],
    "Panoptes-X": ["tablet", 0xf5a524],
    "Espoir Enfants": ["tablet", 0xff6b5a],
    "Municipal rental management": ["monitor", 0xd9a066],
    "Shimekah missionary centre": ["laptop", 0xe07b4f],
    "RAG assistant": ["laptop", 0x5b8cff],
    "PySimVerse drone missions": ["panel", 0x35d0ff],
    "ROS robotics integration": ["panel", 0xf5a524],
    "Data engineering pipelines": ["monitor", 0x18b39a],
    "AI surveillance drone": ["panel", 0xff4d3d],
    "Electronic attendance system": ["tablet", 0x38d996],
    "Computer vision studies": ["panel", 0xffc83d],
    "Computer vision with OpenCV": ["monitor", 0x52e39b],
    "YOLO detection and segmentation": ["panel", 0xff8a1f],
    "Text and number plate recognition": ["panel", 0x3dff8f],
    "Pose estimation": ["monitor", 0x52f0a8],
    "Deep learning with PyTorch": ["monitor", 0xff5a36],
    "Deep learning with TensorFlow": ["laptop", 0xff9800],
    "Machine learning and data analysis": ["monitor", 0x3d6a9e],
    "Drone programming": ["tablet", 0x35a7ff],
    "Android applications": ["tablet", 0x3ddc84],
    "Web applications": ["laptop", 0x6b7fd7],
    "Video chat": ["laptop", 0x2ecc71],
    "Python applications": ["laptop", 0xe0533a],
    "Automation and alerts": ["monitor", 0xffd23f],
    "Python games": ["monitor", 0x9bbc0f],
    "Web3 applications": ["monitor", 0x8d86e0],
  };
  const KINDS = ["monitor", "laptop", "tablet", "panel"];
  const ACCENTS = [0xf5a524, 0x3aa0ff, 0x2bb673, 0xff6b5a];

  window.startScenes = function () {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const toggle = document.getElementById("motion");
    let paused = still.matches;
    const views = [];
    let frame = 0, last = 0;

    function draw(view, dt) {
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      const w = Math.round(view.canvas.clientWidth * dpr), h = Math.round(view.canvas.clientHeight * dpr);
      if (!w || !h) return;
      view.time += dt;
      view.paint(w, h);
      view.dirty = false;
    }
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      views.forEach((v) => { if (v.visible && (!paused || v.dirty)) draw(v, paused ? 0 : dt); });
      frame = paused ? 0 : requestAnimationFrame(loop);
    }
    function wake() { if (!frame) frame = requestAnimationFrame(loop); }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => { const v = views.find((x) => x.canvas === e.target); v.visible = e.isIntersecting; v.dirty = true; });
      wake();
    }, { rootMargin: "80px" });
    const sizes = new ResizeObserver(() => { views.forEach((v) => { v.dirty = true; }); wake(); });
    function register(v) { views.push(v); observer.observe(v.canvas); sizes.observe(v.canvas); }

    function setPaused(value) { paused = value; toggle.textContent = paused ? "Play animation" : "Pause animation"; wake(); }
    toggle.hidden = false;
    toggle.addEventListener("click", () => setPaused(!paused));
    still.addEventListener("change", () => setPaused(still.matches));
    setPaused(paused);

    window.checkStories = () => views.flatMap((v) => [0, 1, 2].map((i) => {
      try { v.time = i * STEP + 2.4; draw(v, 0); return null; } catch (e) { return (v.canvas.dataset.title || "hero") + " step " + (i + 1) + ": " + e.message; }
    })).filter(Boolean);

    Promise.all([
      import("three"),
      import("three/addons/geometries/RoundedBoxGeometry.js"),
      import("three/addons/environments/RoomEnvironment.js"),
    ]).then(([T, { RoundedBoxGeometry }, { RoomEnvironment }]) => {
      const makeRenderer = (canvas) => {
        const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
        r.setPixelRatio(1); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = T.SRGBColorSpace;
        return r;
      };
      const studio = (r) => new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
      const metal = (color, roughness = 0.35, metalness = 0.85) => new T.MeshStandardMaterial({ color, roughness, metalness });
      const glow = (color, intensity = 1.2) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });
      const rbox = (w, h, d, r, mat) => new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);
      const put = (parent, obj, x = 0, y = 0, z = 0) => { obj.position.set(x, y, z); parent.add(obj); return obj; };

      // Soft contact shadow under each object.
      const shadow = (() => {
        const c = document.createElement("canvas"); c.width = c.height = 128;
        const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, "rgba(0,0,0,.65)"); gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
        return new T.CanvasTexture(c);
      })();
      function floor(scene, y, accent) {
        const grid = new T.GridHelper(16, 32, 0x2c333d, 0x1c2128);
        grid.material.transparent = true; grid.material.opacity = 0.55; put(scene, grid, 0, y, 0);
        const s = put(scene, new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })), 0, y + 0.01, 0);
        s.rotation.x = -Math.PI / 2; s.scale.set(7.5, 3.2, 1);
        const ring = put(scene, new T.Mesh(new T.RingGeometry(2.9, 2.95, 96), new T.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.6 })), 0, y + 0.02, 0);
        ring.rotation.x = -Math.PI / 2;
        return ring;
      }
      function lights(scene, accent) {
        const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 6);
        const rim = new T.PointLight(accent, 40, 20); rim.position.set(-4, 2.5, -3);
        scene.add(key, rim, new T.AmbientLight(0xffffff, 0.15));
      }

      // Devices. Each has a 4:3 screen showing the project's view.
      function device(kind, screen, accent) {
        const g = new T.Group();
        const dark = metal(0x1b1f25, 0.45, 0.6), steel = metal(0x9aa1ab, 0.28, 0.92), led = glow(accent);
        const display = (parent, w, z, y = 0) => put(parent, new T.Mesh(new T.PlaneGeometry(w, w * 0.75), screen), 0, y, z);
        if (kind === "laptop") {
          put(g, rbox(4.4, 0.14, 3, 0.06, steel), 0, -1.55, 0.7);
          const deck = put(g, new T.Mesh(new T.PlaneGeometry(3.8, 1.25), metal(0x2a2f37, 0.7, 0.3)), 0, -1.475, 0.4); deck.rotation.x = -Math.PI / 2;
          const lid = put(g, new T.Group(), 0, -1.48, -0.78); lid.rotation.x = -0.2;
          put(lid, rbox(4.4, 3.2, 0.1, 0.06, steel), 0, 1.6, 0);
          put(lid, rbox(4.2, 3.05, 0.02, 0.04, dark), 0, 1.6, 0.05);
          display(lid, 4.0, 0.065, 1.62);
          put(g, new T.Mesh(new T.BoxGeometry(0.8, 0.02, 0.02), led), 0, -1.46, 2.2);
        } else if (kind === "monitor") {
          put(g, rbox(4.5, 3.45, 0.18, 0.06, dark), 0, 0.3, 0);
          display(g, 4.24, 0.095, 0.32);
          put(g, rbox(0.34, 1.4, 0.18, 0.05, steel), 0, -1.75, -0.2);
          put(g, rbox(2, 0.09, 1.2, 0.04, steel), 0, -2.45, -0.05);
          put(g, new T.Mesh(new T.BoxGeometry(0.5, 0.025, 0.02), led), 0, -1.38, 0.1);
        } else if (kind === "tablet") {
          const t = put(g, new T.Group(), 0, 0.05, 0); t.rotation.x = -0.12;
          put(t, rbox(4.5, 3.5, 0.16, 0.3, dark), 0, 0, 0);
          put(t, rbox(4.54, 3.54, 0.12, 0.31, steel), 0, 0, -0.03);
          display(t, 4.16, 0.085);
          put(t, new T.Mesh(new T.SphereGeometry(0.04, 12, 8), metal(0x050608, 0.1, 0.4)), 0, 1.62, 0.09);
          put(g, rbox(1.6, 0.12, 1.2, 0.05, steel), 0, -2.05, 0.3);
          put(g, rbox(0.12, 0.6, 0.12, 0.05, steel), 0, -1.75, 0.1);
        } else {
          // Rugged industrial panel with bolts, handles and status lights.
          put(g, rbox(4.9, 3.9, 0.5, 0.16, metal(0x2b3038, 0.62, 0.55)), 0, 0.2, 0);
          put(g, rbox(4.45, 3.4, 0.1, 0.05, metal(0x0c0e11, 0.4, 0.3)), 0, 0.22, 0.22);
          display(g, 4.2, 0.28, 0.22);
          [[-2.25, 1.95], [2.25, 1.95], [-2.25, -1.55], [2.25, -1.55]].forEach(([x, y]) => {
            const b = put(g, new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.06, 6), steel), x, y + 0.02, 0.27); b.rotation.x = Math.PI / 2;
          });
          [-1.7, 1.7].forEach((x) => put(g, new T.Mesh(new T.TorusGeometry(0.35, 0.06, 10, 24, Math.PI), steel), x, 2.15, 0));
          [0, 1, 2].forEach((i) => put(g, new T.Mesh(new T.SphereGeometry(0.05, 12, 8), i ? glow(0x2bb673, 1.5) : led), 1.6 + i * 0.22, -1.55, 0.26));
          put(g, rbox(3.4, 0.4, 0.8, 0.08, steel), 0, -2.1, -0.1);
        }
        return g;
      }

      // Project views on a shared renderer, copied into each card's canvas.
      const cardRenderer = makeRenderer();
      const cardEnv = studio(cardRenderer);
      const size = new T.Vector2();
      document.querySelectorAll("canvas[data-title]").forEach((canvas, index) => {
        const title = canvas.dataset.title, art = window.ART.views[title];
        const [kind, accent] = LOOK[title] || [KINDS[index % 4], ACCENTS[index % 4]];
        const off = document.createElement("canvas"); off.width = 800; off.height = 600;
        const octx = off.getContext("2d"), pen = window.ART.pen(octx);
        const texture = new T.CanvasTexture(off); texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = 4;
        const screen = new T.MeshBasicMaterial({ map: texture, toneMapped: false });
        const scene = new T.Scene(); scene.environment = cardEnv;
        lights(scene, accent);
        const ring = floor(scene, -2.5, accent);
        const rig = put(scene, new T.Group()); rig.add(device(kind, screen, accent));
        const camera = new T.PerspectiveCamera(30, 4 / 3, 0.1, 60);
        camera.position.set(0, 0.6, 11.2); camera.lookAt(0, -0.15, 0);
        const ctx = canvas.getContext("2d");
        const card = canvas.closest(".card");
        const steps = [...card.querySelectorAll(".story li")];
        let px = 0, py = 0, hover = 0;
        card.addEventListener("pointermove", (e) => { const r = card.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5; hover = 1; });
        card.addEventListener("pointerleave", () => { px = py = 0; hover = 0; });
        const view = { canvas, visible: false, dirty: true, time: paused ? STEP * 0.8 : index * 0.4, step: -1 };
        view.paint = (w, h) => {
          const t = view.time, step = Math.floor(t / STEP) % 3;
          if (art) {
            octx.setTransform(2, 0, 0, 2, 0, 0); octx.clearRect(0, 0, 400, 300);
            octx.save(); art(pen, t, step, (t % STEP) / STEP); octx.restore();
            texture.needsUpdate = true;
          }
          if (step !== view.step) { view.step = step; steps.forEach((li, i) => li.classList.toggle("now", i === step)); }
          rig.rotation.y += (Math.sin(t * 0.35) * 0.32 + px * 0.6 - rig.rotation.y) * 0.08;
          rig.rotation.x += (py * 0.18 - rig.rotation.x) * 0.08;
          rig.position.y = Math.sin(t * 0.9) * 0.05 + hover * 0.08;
          ring.scale.setScalar(1 + ((t * 0.35) % 1) * 0.12);
          ring.material.opacity = 0.6 * (1 - ((t * 0.35) % 1));
          if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
          cardRenderer.getSize(size);
          if (size.x !== w || size.y !== h) cardRenderer.setSize(w, h, false);
          camera.aspect = w / h; camera.zoom = Math.min(1, camera.aspect / 1.3); camera.updateProjectionMatrix();
          cardRenderer.render(scene, camera);
          ctx.clearRect(0, 0, w, h); ctx.drawImage(cardRenderer.domElement, 0, 0);
        };
        steps.forEach((li, i) => li.querySelector("button").addEventListener("click", () => { view.time = i * STEP + (paused ? STEP * 0.8 : 0); view.dirty = true; wake(); }));
        register(view);
      });

      // Hero: an inspection drone scanning the ground.
      const heroCanvas = document.getElementById("hero-canvas");
      const heroRenderer = makeRenderer(heroCanvas);
      const hero = new T.Scene(); hero.environment = studio(heroRenderer);
      const amber = 0xf5a524;
      lights(hero, amber);
      const ring = floor(hero, -2.2, amber);
      const drone = put(hero, new T.Group(), 0, 0.8, 0);
      const shell = metal(0x2a2f37, 0.4, 0.75), steel = metal(0xb4bac3, 0.25, 0.95), black = metal(0x0d0f12, 0.5, 0.4);
      put(drone, rbox(1.7, 0.42, 1.1, 0.16, shell));
      put(drone, rbox(1.2, 0.16, 0.8, 0.08, steel), 0, 0.27, 0);
      const props = [];
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => {
        const arm = put(drone, rbox(1.5, 0.12, 0.16, 0.05, shell), sx * 0.95, 0.05, sz * 0.62); arm.rotation.y = -Math.atan2(sz * 0.62, sx * 0.95);
        put(drone, new T.Mesh(new T.CylinderGeometry(0.16, 0.19, 0.3, 24), steel), sx * 1.55, 0.12, sz * 1.0);
        put(drone, new T.Mesh(new T.SphereGeometry(0.045, 12, 8), glow(sz > 0 ? 0xffffff : 0xff3b30, 2)), sx * 1.55, -0.07, sz * 1.0);
        const p = put(drone, new T.Group(), sx * 1.55, 0.3, sz * 1.0);
        put(p, new T.Mesh(new T.BoxGeometry(1.4, 0.015, 0.11), black)); put(p, new T.Mesh(new T.BoxGeometry(0.11, 0.015, 1.4), black));
        const disc = put(p, new T.Mesh(new T.CircleGeometry(0.72, 40), new T.MeshBasicMaterial({ color: 0x9aa1ab, transparent: true, opacity: 0.12, side: T.DoubleSide })));
        disc.rotation.x = -Math.PI / 2; props.push(p);
      });
      const gimbal = put(drone, new T.Group(), 0, -0.38, 0.35);
      put(gimbal, new T.Mesh(new T.SphereGeometry(0.26, 32, 20), steel));
      put(gimbal, new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.1, 24), black), 0, 0, 0.24).rotation.x = Math.PI / 2;
      put(gimbal, new T.Mesh(new T.TorusGeometry(0.13, 0.02, 8, 32), glow(amber, 1.6)), 0, 0, 0.29);
      [-1, 1].forEach((s) => { const leg = put(drone, rbox(0.06, 0.5, 0.06, 0.02, steel), s * 0.5, -0.45, 0); leg.rotation.z = s * 0.25; put(drone, rbox(0.06, 0.06, 1.1, 0.02, steel), s * 0.6, -0.68, 0); });
      const cone = put(hero, new T.Mesh(new T.ConeGeometry(1.1, 2.6, 48, 1, true), new T.MeshBasicMaterial({ color: amber, transparent: true, opacity: 0.08, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })));
      const target = put(hero, new T.Mesh(new T.RingGeometry(0.8, 0.86, 64), new T.MeshBasicMaterial({ color: amber, transparent: true, opacity: 0.9 })), 0, -2.18, 0);
      target.rotation.x = -Math.PI / 2;
      const heroCam = new T.PerspectiveCamera(34, 1, 0.1, 60);
      heroCam.position.set(0, 1.8, 11); heroCam.lookAt(0, -0.2, 0);
      let hx = 0;
      heroCanvas.parentElement.addEventListener("pointermove", (e) => { const r = heroCanvas.getBoundingClientRect(); hx = (e.clientX - r.left) / r.width - 0.5; });
      heroCanvas.parentElement.addEventListener("pointerleave", () => { hx = 0; });
      const heroView = { canvas: heroCanvas, visible: false, dirty: true, time: 1 };
      heroView.paint = (w, h) => {
        const t = heroView.time;
        heroRenderer.setSize(w, h, false);
        heroCam.aspect = w / h; heroCam.zoom = Math.min(1, heroCam.aspect / 0.95); heroCam.updateProjectionMatrix();
        const x = Math.sin(t * 0.45) * 0.5, z = Math.cos(t * 0.3) * 0.4;
        drone.position.set(x, 0.8 + Math.sin(t * 1.6) * 0.08, z);
        drone.rotation.set(Math.cos(t * 0.3) * 0.06, Math.sin(t * 0.25) * 0.5 + hx * 0.8, -Math.cos(t * 0.45) * 0.08);
        props.forEach((p, i) => { p.rotation.y = t * 40 * (i % 3 ? 1 : -1); });
        gimbal.rotation.x = 0.5 + Math.sin(t * 0.7) * 0.1;
        cone.position.set(x, -0.75, z);
        target.position.x = x; target.position.z = z; target.scale.setScalar(1 + Math.sin(t * 3) * 0.06);
        ring.scale.setScalar(1 + ((t * 0.3) % 1) * 0.15); ring.material.opacity = 0.6 * (1 - ((t * 0.3) % 1));
        heroRenderer.render(hero, heroCam);
      };
      register(heroView);
      wake();
    }).catch((error) => console.warn("3D scenes unavailable:", error.message));
  };
})();
