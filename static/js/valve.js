const holder = document.getElementById('valve');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
camera.position.z = 8;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
holder.appendChild(renderer.domElement);

// studio settings
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const colour = hex => new THREE.Color(hex).convertSRGBToLinear();

// HDR environment: a dark room with very bright light panels
const studio = new THREE.Scene();
studio.background = colour(0x104E6F);

function panel(hex, strength, x, y, z, w, h) {
  const material = new THREE.MeshBasicMaterial({ color: colour(hex).multiplyScalar(strength), side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  mesh.position.set(x, y, z);
  mesh.lookAt(0, 0, 0);
  studio.add(mesh);
}
panel(0xE6F8FF, 6, 0, 6, 2, 6, 3);     // top softbox
panel(0xA9E4F7, 4, -6, 1, 3, 2, 6);    // left strip
panel(0x4DB6D6, 3, 6, 0, -2, 3, 6);    // right rim
panel(0x1E7EA0, 1.5, 0, -6, 1, 8, 4);  // floor bounce

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(studio, .04).texture;
pmrem.dispose();

const glossy = hex => new THREE.MeshStandardMaterial({ color: colour(hex), metalness: .85, roughness: .18 });
const pipe = glossy(0x1E7EA0), trim = glossy(0xA9E4F7), wheelColor = glossy(0x4DB6D6);
const model = new THREE.Group();
scene.add(model);

function add(geometry, material, x, y, z, parent = model) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
const tube = (r, length) => new THREE.CylinderGeometry(r, r, length, 40);

// pipe, joints and spout
add(tube(.5, 4), pipe, 0, 0, 0).rotation.z = Math.PI / 2;
[-2, -.75, .75, 2].forEach(x => add(tube(.68, .22), trim, x, 0, 0).rotation.z = Math.PI / 2);
add(new THREE.SphereGeometry(.75, 40, 40), pipe, 0, 0, 0);
add(tube(.35, 1), pipe, 0, -1, 0);
add(tube(.45, .2), trim, 0, -1.5, 0);

// stem and turning wheel
add(tube(.16, 1.2), trim, 0, 1.1, 0);
const wheel = new THREE.Group();
wheel.position.y = 1.75;
model.add(wheel);
add(new THREE.TorusGeometry(1, .16, 20, 60), wheelColor, 0, 0, 0, wheel).rotation.x = Math.PI / 2;
for (let i = 0; i < 3; i++) {
  const spoke = add(tube(.08, 2), wheelColor, 0, 0, 0, wheel);
  spoke.rotation.set(0, i * Math.PI / 3, Math.PI / 2, 'YXZ');
}
add(new THREE.SphereGeometry(.25, 30, 30), trim, 0, 0, 0, wheel);

const drop = add(new THREE.SphereGeometry(.18, 30, 30), trim, 0, -1.8, 0);
drop.scale.y = 1.4;

function resize() {
  const w = holder.clientWidth, h = holder.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.position.z = w < h ? 9.5 : 8;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

let mouseX = 0, mouseY = 0;
window.addEventListener('pointermove', e => {
  mouseX = e.clientX / window.innerWidth - .5;
  mouseY = e.clientY / window.innerHeight - .5;
});

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animate(time) {
  const t = still ? 0 : time / 1000;
  const scrolled = still ? 0 : Math.min(window.scrollY / 600, 1);
  wheel.rotation.y = t * .8 + scrolled * Math.PI * 4;
  model.rotation.y = mouseX * .8;
  drop.position.y = -1.8 - (t % 1.4) * .8;
  model.rotation.y = Math.sin(t * .5) * .35 + mouseX * .8;
  model.rotation.x = .25 + mouseY * .4;
  if (window.scrollY < window.innerHeight) renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);