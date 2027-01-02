// uses make.js and light.js from github.com/Yadavbalbir/3d-website-kit (MIT)
import { THREE, Thing, clamp, step, mix, sin, PI } from "./make.js";
import { studio } from "./light.js";

const story = document.getElementById("story");
const canvas = document.getElementById("view");
const word = document.getElementById("word");
const caps = [...story.querySelectorAll(".cap")];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

try { start(); } catch (error) { story.classList.add("no3d"); console.error(error); }

function start() {
  const light = studio(canvas, innerWidth < 768);
  const { scene, cam } = light;
  const paint = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness, metalness: .75 });
  const valve = new Thing({ pipe: paint("#1E7EA0", .25), trim: paint("#A9E4F7", .15), wheel: paint("#4DB6D6", .2) });

  valve.part("body").ball("pipe", .62, [0, 0, 0]).ring("trim", .62, .05, [0, 0, 0]);
  for (const side of [-1, 1]) {
    valve.part("pipe" + side, [side * .9, 0, 0]).rod("pipe", [side * .5, 0, 0], [side * 1.9, 0, 0], .34);
    const flange = valve.part("flange" + side, [side * 1.5, .5, .3], [side * 1.2, 0, 0]);
    flange.rod("trim", [side * 1.9, 0, 0], [side * 2.15, 0, 0], .55);
    for (let i = 0; i < 6; i++) {
      const y = sin(i * PI / 3) * .44, z = Math.cos(i * PI / 3) * .44;
      flange.rod("wheel", [side * 2.1, y, z], [side * 2.24, y, z], .06);
    }
  }
  valve.part("stem", [0, .6, 0]).rod("trim", [0, .5, 0], [0, 1.35, 0], .13).rod("pipe", [0, .55, 0], [0, .85, 0], .26);
  const wheel = valve.part("wheel", [0, 1.2, .4], [.9, 0, 0]);
  wheel.ring("wheel", .8, .11, [0, 1.4, 0], [PI / 2, 0, 0]).ball("trim", .18, [0, 1.4, 0]);
  for (let i = 0; i < 3; i++) {
    const x = Math.cos(i * PI / 3) * .8, z = sin(i * PI / 3) * .8;
    wheel.rod("wheel", [-x, 1.4, -z], [x, 1.4, z], .055);
  }
  valve.part("spout", [0, -.9, .3], [0, 0, .5]).rod("pipe", [0, -.5, 0], [0, -1.25, 0], .24).ring("trim", .25, .06, [0, -1.25, 0], [PI / 2, 0, 0]);
  valve.finish();

  const drop = new THREE.Mesh(new THREE.SphereGeometry(.11, 20, 20), valve.mats.trim);
  scene.add(valve, drop);
  light.focus(new THREE.Vector3(0, 0, 0), 4);

  let width, height, p = 0, last = 0, running = false;
  function resize() {
    width = story.clientWidth;
    height = canvas.parentElement.clientHeight;
    light.size(width, height, Math.min(devicePixelRatio, 1.75));
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.max(0, Math.min((now - last) / 1000, .05));
    last = now;
    const box = story.getBoundingClientRect();
    const target = clamp(-box.top / (box.height - height));
    p = calm ? target : p + (target - p) * (1 - Math.exp(-dt * 12)); // no overshoot

    const open = calm ? 0 : step(p, .18, .45) * (1 - step(p, .68, .9));
    const tall = width < height;
    valve.burst(open, 0, tall ? .25 : .8, 1);
    valve.rotation.set(.15, calm ? -.35 : mix(-.45, .45, p), 0);
    drop.visible = !calm && open < .02;
    drop.position.set(0, -1.4 - (now / 1000 % 1.2) * .7, 0);

    cam.position.set(0, 1.4, tall ? mix(19, 23, open) : mix(13, 16, open));
    cam.lookAt(0, .2, 0);
    // on wide screens the valve sits right of the words, on phones above them
    cam.setViewOffset(width, height, tall ? 0 : -width * .2, tall ? height * .1 : 0, width, height);

    const scene3 = p < .28 ? 0 : p < .72 ? 1 : 2;
    caps.forEach((cap, i) => cap.classList.toggle("on", i === scene3));
    word.textContent = ["FLOW", "PARTS", "FIXED"][scene3];
    light.draw();
    requestAnimationFrame(frame);
  }

  addEventListener("resize", resize);
  resize();
  new IntersectionObserver(([entry]) => {
    const visible = entry.isIntersecting;
    if (visible && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    if (!visible) running = false;
  }).observe(story);
}
