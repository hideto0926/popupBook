// とびだすどうぶつ絵本：トップの 3D。表紙がひらいて、どうぶつたちが紙から立ち上がる
import * as THREE from "three";

const host = document.getElementById("hero3d");
const base = host.dataset.base || "assets/";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
const look = new THREE.Vector3(0, 0.75, 0);

scene.add(new THREE.HemisphereLight(0xfff6e8, 0xc9a77f, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-3, 6, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
sun.shadow.radius = 6;
scene.add(sun);

// 机の上の影だけを受ける床
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.18 }));
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.06;
floor.receiveShadow = true;
scene.add(floor);

// 紙のページ（空・丘・水玉を Canvas で描く）
function pageTexture(left) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 1024;
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, 0, 1024);
  sky.addColorStop(0, "#BFE0F5"); sky.addColorStop(0.55, "#EAF4F2"); sky.addColorStop(1, "#FFF6E4");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "rgba(255,255,255,0.9)";
  for (const [x, y, r] of left ? [[230, 230, 70], [330, 250, 90]] : [[700, 180, 80], [800, 200, 60]]) {
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  if (!left) { // 虹
    ["#F28B82", "#F7C46C", "#F5E27A", "#9ED4A6", "#8EC5EA", "#B5A3E0"].forEach((col, i) => {
      g.strokeStyle = col; g.lineWidth = 26;
      g.beginPath(); g.arc(560, 640, 380 - i * 26, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
    });
  }
  g.fillStyle = "#9FD08A";
  g.beginPath(); g.moveTo(0, 700);
  g.bezierCurveTo(300, left ? 600 : 680, 700, left ? 740 : 600, 1024, 660);
  g.lineTo(1024, 1024); g.lineTo(0, 1024); g.fill();
  g.fillStyle = "#7DBE6E";
  g.beginPath(); g.moveTo(0, 820); g.bezierCurveTo(400, 760, 600, 880, 1024, 800);
  g.lineTo(1024, 1024); g.lineTo(0, 1024); g.fill();
  const shade = g.createLinearGradient(left ? 1024 : 0, 0, left ? 880 : 144, 0);
  shade.addColorStop(0, "rgba(90,60,30,0.28)"); shade.addColorStop(1, "rgba(90,60,30,0)");
  g.fillStyle = shade; g.fillRect(0, 0, 1024, 1024);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const W = 1.8, D = 2.4;            // 1ページの幅・奥行き
const book = new THREE.Group();
scene.add(book);
const board = new THREE.MeshStandardMaterial({ color: 0xd9534f, roughness: 0.7 });
const boards = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + 0.16, 0.05, D + 0.16), board);
boards.position.y = -0.025; boards.receiveShadow = true; boards.castShadow = true;
book.add(boards);
const block = new THREE.Mesh(new THREE.BoxGeometry(W * 2, 0.09, D), new THREE.MeshStandardMaterial({ color: 0xfff8ec, roughness: 0.95 }));
block.position.y = 0.045; block.receiveShadow = true;
book.add(block);
for (const left of [true, false]) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: pageTexture(left), roughness: 0.9 }));
  p.rotation.x = -Math.PI / 2;
  p.position.set(left ? -W / 2 : W / 2, 0.092, 0);
  p.receiveShadow = true;
  book.add(p);
}

// 表紙：のど（x=0）を軸に、右から左へめくれる
const coverPivot = new THREE.Group();
coverPivot.position.y = 0.1;
book.add(coverPivot);
const coverCanvas = document.createElement("canvas");
coverCanvas.width = 1024; coverCanvas.height = 1365;
const cover = new THREE.Mesh(
  new THREE.BoxGeometry(W + 0.08, 0.04, D + 0.16),
  [board, board, new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(coverCanvas), roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: 0.95 }), board, board]
);
cover.position.x = (W + 0.08) / 2;
cover.castShadow = true;
coverPivot.add(cover);
{
  const g = coverCanvas.getContext("2d");
  g.fillStyle = "#D9534F"; g.fillRect(0, 0, 1024, 1365);
  g.fillStyle = "rgba(255,255,255,0.16)";
  for (let y = 60; y < 1365; y += 120) for (let x = (y / 120) % 2 ? 60 : 120; x < 1024; x += 120) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); }
  g.fillStyle = "#FFF8EC"; g.textAlign = "center";
  const en = document.documentElement.lang === "en";
  g.font = `bold ${en ? 110 : 130}px 'Zen Maru Gothic', 'Hiragino Maru Gothic ProN', sans-serif`;
  g.fillText(en ? "Pop-up" : "とびだす", 512, 560);
  g.fillText(en ? "Animal Books" : "どうぶつ絵本", 512, 720);
  cover.material[2].map.colorSpace = THREE.SRGBColorSpace;
  cover.material[2].map.needsUpdate = true;
}

// 立ち上がるどうぶつたち（下の辺を軸に、寝た状態から起きる）
const animals = [
  ["wcu_elephant_happy", -1.15, 0.35, 1.25],
  ["wcb_rabbit_cheer", -0.45, 0.55, 0.85],
  ["wcl_wolf_laugh", 0.45, 0.25, 1.2],
  ["wcp_fox_laugh", 1.25, 0.5, 1.0],
  ["wcr_drop_happy2", -0.75, -0.55, 0.62],
  ["wcs_star_cover", 0.95, -0.6, 0.62],
];
const loader = new THREE.TextureLoader();
const pops = animals.map(([name, x, z, h], i) => {
  const pivot = new THREE.Group();
  pivot.position.set(x, 0.095, z);
  book.add(pivot);
  const tex = loader.load(`${base}chars/${name}.png`, (t) => {
    const a = t.image.width / t.image.height;
    mesh.scale.set(h * a, h, 1);
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85 }));
  mesh.geometry.translate(0, 0.5, 0);
  mesh.castShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.4 });
  pivot.add(mesh);
  pivot.rotation.x = -Math.PI / 2;
  return { pivot, mesh, delay: 0.15 * i, hop: -10, phase: i * 1.3 };
});

// ひらく動き（時刻 t 秒で決まる）
let start = performance.now() / 1000 - (reduce ? 10 : 0);
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
const spring = (x) => (x <= 0 ? 0 : x >= 1.6 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x));
function replay() { start = performance.now() / 1000; }
document.getElementById("replay")?.addEventListener("click", replay);

// ポインタ：視点を少し動かす、どうぶつをタップすると跳ねる
const pointer = new THREE.Vector2(), aim = new THREE.Vector2();
addEventListener("pointermove", (e) => {
  aim.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
});
const ray = new THREE.Raycaster();
renderer.domElement.addEventListener("pointerdown", (e) => {
  const r = renderer.domElement.getBoundingClientRect();
  pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(pointer, camera);
  const hit = ray.intersectObjects(pops.map((p) => p.mesh))[0];
  const now = performance.now() / 1000;
  if (hit) pops.find((p) => p.mesh === hit.object).hop = now;
  else if (now - start > 4) replay();
});

function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // 縦長の画面では引いて、本の幅が収まるようにする
  const dist = Math.max(4.8, 2.45 / (Math.tan((17 * Math.PI) / 180) * camera.aspect));   // 本の幅（約5.2）が横に収まる距離
  camera.userData.dist = dist;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();

let visible = true;
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(host);

renderer.setAnimationLoop(() => {
  if (!visible) return;
  const now = performance.now() / 1000, t = now - start;
  pointer.lerp(aim, 0.05);
  const d = camera.userData.dist;
  camera.position.set(pointer.x * 0.8, d * 0.62 - pointer.y * 0.4, d * 0.78);
  camera.lookAt(look);

  coverPivot.rotation.z = Math.PI * ease((t - 0.4) / 1.3);
  coverPivot.position.y = 0.1 + Math.sin(Math.PI * ease((t - 0.4) / 1.3)) * 0.02;
  for (const p of pops) {
    const k = spring((t - 1.5 - p.delay) / 0.9);
    const sway = reduce ? 0 : Math.sin(now * 1.6 + p.phase) * 0.04 * k;
    const h = now - p.hop;
    const jump = h < 0.6 ? Math.sin((h / 0.6) * Math.PI) * 0.35 : 0;
    p.pivot.rotation.x = -Math.PI / 2 * (1 - k) + sway;
    p.mesh.position.y = jump;
    p.mesh.rotation.y = h < 0.6 ? (h / 0.6) * Math.PI * 2 : 0;
  }
  renderer.render(scene, camera);
});
