import * as THREE from 'three';
import {
  animationTracks,
  DURATION_SECONDS,
  FRAME_RATE,
  sampleKeyframes,
  TimelineClock,
} from './timeline.js';
import './styles.css';

const viewport = document.querySelector('#viewport');
const rendererHost = document.querySelector('#renderer-host');
const slider = document.querySelector('#timeline-slider');
const timeReadout = document.querySelector('#time-readout');
const frameReadout = document.querySelector('#frame-readout');
const playButton = document.querySelector('#play-button');
const pauseButton = document.querySelector('#pause-button');
const resetButton = document.querySelector('#reset-button');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a0e17');
scene.fog = new THREE.Fog('#0a0e17', 13, 30);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 5.2, 11.5);
camera.lookAt(0, 0.8, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
rendererHost.append(renderer.domElement);

scene.add(new THREE.HemisphereLight('#d9e8ff', '#202434', 2.2));
const keyLight = new THREE.DirectionalLight('#fff1dc', 3.2);
keyLight.position.set(-4, 8, 5);
scene.add(keyLight);
const rimLight = new THREE.PointLight('#62d8ef', 36, 16);
rimLight.position.set(2, 3, -4);
scene.add(rimLight);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: '#111725', roughness: 0.9, metalness: 0.1 }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.02;
scene.add(floor);

const grid = new THREE.GridHelper(16, 32, '#344057', '#202a3b');
grid.position.y = 0.005;
scene.add(grid);

const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(0.62, 48, 32),
  new THREE.MeshStandardMaterial({ color: '#ffb36b', roughness: 0.27, metalness: 0.16 }),
);
const box = new THREE.Mesh(
  new THREE.BoxGeometry(1.05, 1.05, 1.05),
  new THREE.MeshStandardMaterial({ color: '#62d8ef', roughness: 0.3, metalness: 0.22 }),
);
scene.add(sphere, box);

const objects = { sphere, box };
const clock = new TimelineClock(DURATION_SECONDS);
slider.max = String(DURATION_SECONDS);

function resizeRenderer() {
  const { width, height } = rendererHost.getBoundingClientRect();
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function formatTime(seconds) {
  const wholeSeconds = Math.floor(seconds);
  const centiseconds = Math.floor((seconds - wholeSeconds) * 100);
  return `00:${String(wholeSeconds).padStart(2, '0')}.${String(centiseconds).padStart(2, '0')}`;
}

function renderTimeline(timeSeconds, updateSlider = true) {
  for (const [name, track] of Object.entries(animationTracks)) {
    const pose = sampleKeyframes(track.keyframes, timeSeconds, track.interpolation);
    const object = objects[name];
    object.position.set(...pose.position);
    object.rotation.set(...pose.rotation);
    object.scale.set(...pose.scale);
  }

  if (updateSlider) slider.value = String(timeSeconds);
  slider.setAttribute('aria-valuetext', `${timeSeconds.toFixed(2)} seconds`);
  timeReadout.textContent = formatTime(timeSeconds);
  const frame = Math.min(Math.round(timeSeconds * FRAME_RATE), DURATION_SECONDS * FRAME_RATE);
  frameReadout.textContent = String(frame).padStart(3, '0');
  renderer.render(scene, camera);
}

playButton.addEventListener('click', () => clock.play(performance.now()));
pauseButton.addEventListener('click', () => clock.pause());
resetButton.addEventListener('click', () => {
  clock.reset();
  renderTimeline(0);
});
slider.addEventListener('input', (event) => {
  clock.pause();
  clock.seek(Number(event.currentTarget.value));
  renderTimeline(clock.timeSeconds, false);
});

const resizeObserver = new ResizeObserver(resizeRenderer);
resizeObserver.observe(viewport);
resizeRenderer();

function animate(timestamp) {
  requestAnimationFrame(animate);
  renderTimeline(clock.update(timestamp));
}

renderTimeline(0);
requestAnimationFrame(animate);
