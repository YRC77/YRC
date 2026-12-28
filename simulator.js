// --- Menüler & Tema ---
const sideMenu = document.getElementById('side-menu');
const guideDrawer = document.getElementById('guide-drawer');
const mobileControlsToggle = document.getElementById('mobile-controls-toggle');

if (mobileControlsToggle) {
    mobileControlsToggle.addEventListener('click', () => {
        const isOpen = document.body.classList.toggle('mobile-controls-open');
        mobileControlsToggle.setAttribute('aria-expanded', String(isOpen));
        mobileControlsToggle.textContent = isOpen ? 'Menüler ▼' : 'Menüler ▲';
    });
}

document.getElementById('menu-toggle').addEventListener('click', () => { guideDrawer.classList.remove('open'); sideMenu.classList.toggle('open'); });
document.getElementById('menu-close').addEventListener('click', () => sideMenu.classList.remove('open'));
document.getElementById('guide-toggle').addEventListener('click', () => { sideMenu.classList.remove('open'); guideDrawer.classList.toggle('open'); });
document.getElementById('guide-close').addEventListener('click', () => guideDrawer.classList.remove('open'));

function setBackgroundColor(hex) {
    const c = new THREE.Color(hex);
    const lighter = c.clone().offsetHSL(0, 0.04, 0.12).getStyle();
    const darker = c.clone().offsetHSL(0, 0.05, -0.09).getStyle();
    document.body.style.background = `radial-gradient(circle at center, ${lighter} 0%, ${hex} 65%, ${darker} 100%)`;
    document.getElementById('bg-picker').value = hex;
}
document.querySelectorAll('#site-theme-buttons .pill').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('#site-theme-buttons .pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.body.classList.remove('site-light', 'site-cyber');
        if (btn.dataset.siteTheme === 'light') { document.body.classList.add('site-light'); setBackgroundColor('#e2e8f0'); }
        else if (btn.dataset.siteTheme === 'cyber') { document.body.classList.add('site-cyber'); setBackgroundColor('#090d16'); }
        else setBackgroundColor('#0f172a');
    });
});
document.querySelectorAll('#bg-swatches .swatch').forEach(sw => sw.addEventListener('click', () => setBackgroundColor(sw.dataset.bg)));
document.getElementById('bg-picker').addEventListener('input', e => setBackgroundColor(e.target.value));

// --- Çözüm Rehberi Metinleri ---
const GUIDES = {
    megaminx: {
        title: 'Megaminx (Katman Katman)',
        steps: [
            '1. Adım: Üst merkez etrafında 5 kenar parçasıyla yıldız oluştur.',
            '2. Adım: İlk katman köşelerini ve yan kenarları hizala.',
            '3. Adım: Orta katman "teardrop" (köşe+kenar) çiftlerini yerleştir.',
            '4. Adım: U, R, L, F, D hamleleriyle son yüz yıldızını ve köşelerini tamamla.'
        ]
    },
    pyraminx: {
        title: 'Pyraminx (Köşe Ekseni)',
        steps: [
            '1. Adım: 4 uç/köşe (U, L, R, B) eksenini 120° çevirerek renkleri eşleştir.',
            '2. Adım: Her köşe hamlesi komşu yüzdeki katman bloklarını da birlikte taşır.',
            '3. Adım: Alt taban merkez ve kenarlarını tamamlayıp son katmanı eşitle.'
        ]
    },
    skewb: {
        title: 'Skewb (Çapraz Köşe Dönüşü)',
        steps: [
            '1. Adım: U, L, R, B köşe eksenleri etrafında 120° döndür.',
            '2. Adım: Her dönüş ilgili köşeye bağlı 3 yüz/parça grubunu beraber taşır.',
            '3. Adım: Karşıt yüz merkezlerini aynı renge toplayıp Geri Al ile son hamleleri test et.'
        ]
    },
    default: {
        title: 'Küp Çözüm İpuçları',
        steps: [
            'Katman çevirmek için küp yüzünü sürükle veya R, L, U, D, F, B tuşlarını kullan.',
            'Kamera açısını değiştirmek için boş alana sürükle.',
            'Karıştır sonrası Geri Al ile adım adım başa dönebilirsin.'
        ]
    }
};

function updateGuide(type) {
    const g = GUIDES[type] || GUIDES.default;
    document.getElementById('guide-title').textContent = g.title;
    document.getElementById('guide-steps').innerHTML = g.steps.map(s => `<li>${s}</li>`).join('');
}

// --- Sahne & Stüdyo Ortamı ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(6.0, 4.8, 7.0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

function createStudioEnvMap() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#ffffff'); g.addColorStop(0.35, '#93c5fd');
    g.addColorStop(0.5, '#fef3c7'); g.addColorStop(0.75, '#334155'); g.addColorStop(1.0, '#0f172a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 256);
    const tex = new THREE.CanvasTexture(c); tex.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const rt = pmrem.fromEquirectangular(tex);
    tex.dispose(); pmrem.dispose();
    return rt.texture;
}
scene.environment = createStudioEnvMap();

scene.add(new THREE.AmbientLight(0xffffff, 0.85));
const keyLight = new THREE.DirectionalLight(0xffffff, 1.15); keyLight.position.set(8, 12, 10); scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65); rimLight.position.set(-10, -6, -8); scene.add(rimLight);
const fillLight = new THREE.DirectionalLight(0xfff1d6, 0.6); fillLight.position.set(-6, 8, 12); scene.add(fillLight);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enablePan = true;
controls.enableZoom = true;
controls.rotateSpeed = 0.75;
controls.panSpeed = 0.7;
controls.zoomSpeed = 0.8;
controls.minDistance = 2.8;
controls.maxDistance = 30;
controls.minPolarAngle = 0;
controls.maxPolarAngle = Math.PI;
controls.target.set(0, 0, 0);
controls.update();

// --- Kaplamalar ---
const THEMES = {
    classic: { R: '#e11d48', L: '#f97316', U: '#f8fafc', D: '#facc15', F: '#16a34a', B: '#2563eb', CORE: '#111827', roughness: 0.24, metalness: 0.05, opacity: 1.0, mode: 'standard' },
    macaron: { R: '#fb7185', L: '#fb923c', U: '#fffbeb', D: '#fde047', F: '#4ade80', B: '#60a5fa', CORE: '#e2e8f0', roughness: 0.72, metalness: 0.0, opacity: 1.0, mode: 'matte' },
    carbon:  { R: '#ef4444', L: '#f97316', U: '#e2e8f0', D: '#facc15', F: '#22c55e', B: '#3b82f6', CORE: '#09090b', roughness: 0.35, metalness: 0.35, opacity: 1.0, mode: 'carbon' },
    gold:    { R: '#f59e0b', L: '#ea580c', U: '#fef08a', D: '#eab308', F: '#d97706', B: '#ca8a04', CORE: '#78350f', roughness: 0.2, metalness: 0.85, opacity: 1.0, mode: 'mirror' },
    silver:  { R: '#f43f5e', L: '#fb923c', U: '#f8fafc', D: '#facc15', F: '#22c55e', B: '#3b82f6', CORE: '#475569', roughness: 0.18, metalness: 0.82, opacity: 1.0, mode: 'mirror' },
    jelly:   { R: '#f43f5e', L: '#fb923c', U: '#f1f5f9', D: '#fde047', F: '#4ade80', B: '#60a5fa', CORE: '#334155', roughness: 0.14, metalness: 0.05, opacity: 0.74, mode: 'jelly' },
    neon:    { R: '#ff0055', L: '#ff7300', U: '#ffffff', D: '#eeff00', F: '#00ff66', B: '#00b7ff', CORE: '#050509', roughness: 0.25, metalness: 0.1, opacity: 1.0, mode: 'neon' },
    wood:    { R: '#9a3412', L: '#b45309', U: '#fde68a', D: '#d97706', F: '#78350f', B: '#451a03', CORE: '#2c1810', roughness: 0.75, metalness: 0.02, opacity: 1.0, mode: 'wood' },
    mono:    { R: '#e5e7eb', L: '#9ca3af', U: '#ffffff', D: '#374151', F: '#6b7280', B: '#111827', CORE: '#030712', roughness: 0.3, metalness: 0.1, opacity: 1.0, mode: 'standard' }
};

let currentPuzzle = '3x3';
let currentThemeName = 'classic';
let currentMaterials = {};

function createFaceTexture(hexColor, theme) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = theme.CORE; ctx.fillRect(0, 0, 256, 256);
    const pad = 14, size = 256 - pad * 2, r = 28;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pad + r, pad); ctx.lineTo(pad + size - r, pad); ctx.quadraticCurveTo(pad + size, pad, pad + size, pad + r);
    ctx.lineTo(pad + size, pad + size - r); ctx.quadraticCurveTo(pad + size, pad + size, pad + size - r, pad + size);
    ctx.lineTo(pad + r, pad + size); ctx.quadraticCurveTo(pad, pad + size, pad, pad + size - r);
    ctx.lineTo(pad, pad + r); ctx.quadraticCurveTo(pad, pad, pad + r, pad); ctx.closePath(); ctx.clip();

    if (theme.mode === 'carbon') {
        ctx.fillStyle = hexColor; ctx.fillRect(pad, pad, size, size);
        const cp = 26, cs = 256 - cp * 2;
        ctx.fillStyle = '#18181b'; ctx.fillRect(cp, cp, cs, cs);
        for (let y = cp; y < cp + cs; y += 14) {
            for (let x = cp; x < cp + cs; x += 14) {
                const even = ((x + y) / 14) % 2 === 0;
                ctx.fillStyle = even ? '#27272a' : '#09090b'; ctx.fillRect(x, y, 7, 7);
                ctx.fillStyle = even ? '#111114' : '#3f3f46'; ctx.fillRect(x + 7, y + 7, 7, 7);
            }
        }
    } else if (theme.mode === 'wood') {
        ctx.fillStyle = hexColor; ctx.fillRect(pad, pad, size, size);
        ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3;
        for (let i = pad; i < pad + size; i += 14) {
            ctx.beginPath(); ctx.moveTo(pad, i); ctx.bezierCurveTo(90, i + 8, 170, i - 8, pad + size, i); ctx.stroke();
        }
    } else {
        ctx.fillStyle = hexColor; ctx.fillRect(pad, pad, size, size);
        const g = ctx.createLinearGradient(0, 0, 256, 256);
        if (theme.mode === 'mirror') { g.addColorStop(0, 'rgba(255,255,255,0.42)'); g.addColorStop(0.5, 'rgba(255,255,255,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.24)'); }
        else { g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); }
        ctx.fillStyle = g; ctx.fillRect(pad, pad, size, size);
    }
    ctx.restore();
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; return tex;
}

function generateMaterials(themeName) {
    const theme = THEMES[themeName];
    const isTrans = theme.opacity < 1;
    const mats = {
        CORE: new THREE.MeshStandardMaterial({
            color: theme.CORE, roughness: theme.mode === 'mirror' ? 0.25 : 0.45,
            metalness: theme.mode === 'mirror' ? 0.75 : 0.08, envMapIntensity: theme.mode === 'mirror' ? 1.1 : 0.5,
            transparent: isTrans, opacity: theme.opacity
        })
    };
    ['R', 'L', 'U', 'D', 'F', 'B'].forEach(f => {
        const p = {
            map: createFaceTexture(theme[f], theme),
            color: theme.mode === 'mirror' ? new THREE.Color(theme[f]).lerp(new THREE.Color('#ffffff'), 0.25) : 0xffffff,
            roughness: theme.roughness, metalness: theme.metalness,
            envMapIntensity: theme.mode === 'mirror' ? 1.35 : 0.65,
            transparent: isTrans, opacity: theme.opacity
        };
        if (theme.mode === 'neon') { p.emissive = new THREE.Color(theme[f]); p.emissiveIntensity = 0.28; }
        mats[f] = new THREE.MeshStandardMaterial(p);
    });
    return mats;
}

// --- Bulmaca Durumu ---
const cubeGroup = new THREE.Group();
scene.add(cubeGroup);

let pieces = [];
let gridSize = 3;
let moveHistory = [];
let hasScrambledOrMoved = false;
let solutionMoveCount = 0;
let isAnimating = false;
let isExplodedAnimating = false;
let puzzleAnimationGeneration = 0;
let moveAnimationGeneration = 0;
const moveQueue = [];

function updateMoveCounter() {
    document.getElementById('move-counter').textContent = `Çözüm hareketleri: ${solutionMoveCount}`;
}

function resetSolutionMoves() {
    solutionMoveCount = 0;
    updateMoveCounter();
}

function explodedPosition(piece) {
    const assembled = piece.userData.initialPosition;
    if (piece.userData.kind === 'poly') {
        return piece.userData.center.clone().applyQuaternion(piece.quaternion).multiplyScalar(0.6);
    }
    if (!assembled) return piece.position.clone();
    const distance = Math.max(assembled.length(), 0.1);
    const direction = assembled.clone().normalize();
    return assembled.clone().add(direction.multiplyScalar(distance * 0.72));
}

function animateCubePieces(targetPositions, duration, stagger = 18, targetQuaternions = null) {
    if (isExplodedAnimating) return Promise.resolve();
    isExplodedAnimating = true;
    const generation = puzzleAnimationGeneration;
    const starts = pieces.map(piece => piece.position.clone());
    const startQuaternions = targetQuaternions ? pieces.map(piece => piece.quaternion.clone()) : null;
    const start = performance.now();
    stagger = Math.min(stagger, 900 / pieces.length);
    const maxStagger = Math.max(0, pieces.length - 1) * stagger;

    return new Promise(resolve => {
        function step(now) {
            if (generation !== puzzleAnimationGeneration) {
                isExplodedAnimating = false;
                resolve();
                return;
            }
            const elapsed = now - start;
            let allDone = true;
            pieces.forEach((piece, index) => {
                const localElapsed = elapsed - index * stagger;
                const localDuration = duration;
                const t = THREE.MathUtils.clamp(localElapsed / localDuration, 0, 1);
                if (t < 1) allDone = false;
                const eased = t * t * (3 - 2 * t);
                piece.position.lerpVectors(starts[index], targetPositions[index], eased);
                if (targetQuaternions) piece.quaternion.slerpQuaternions(startQuaternions[index], targetQuaternions[index], eased);
            });
            if (elapsed < duration + maxStagger) requestAnimationFrame(step);
            else {
                pieces.forEach((piece, index) => {
                    piece.position.copy(targetPositions[index]);
                    if (targetQuaternions) piece.quaternion.copy(targetQuaternions[index]);
                });
                isExplodedAnimating = false;
                resolve();
            }
        }
        requestAnimationFrame(step);
    });
}

async function assembleFromExploded(duration = 1500) {
    if (isExplodedAnimating || pieces.length === 0) return;
    const targets = pieces.map(piece => piece.userData.initialPosition ? piece.userData.initialPosition.clone() : piece.position.clone());
    const rotations = pieces.map(piece => piece.userData.initialQuaternion ? piece.userData.initialQuaternion.clone() : piece.quaternion.clone());
    await animateCubePieces(targets, duration, 24, rotations);
}

async function playExplodedAssembly() {
    if (isExplodedAnimating || pieces.length === 0) return;
    const assembled = pieces.map(piece => piece.userData.initialPosition ? piece.userData.initialPosition.clone() : piece.position.clone());
    const rotations = pieces.map(piece => piece.userData.initialQuaternion ? piece.userData.initialQuaternion.clone() : piece.quaternion.clone());
    const exploded = pieces.map(piece => explodedPosition(piece));
    pieces.forEach((piece, index) => piece.position.copy(exploded[index]));
    await animateCubePieces(assembled, 1700, 28, rotations);
}

async function explodeAndReassemble() {
    if (isExplodedAnimating || pieces.length === 0) return;
    const assembled = pieces.map(piece => piece.position.clone());
    const rotations = pieces.map(piece => piece.quaternion.clone());
    const exploded = pieces.map(piece => explodedPosition(piece));
    await animateCubePieces(exploded, 900, 24, rotations);
    await new Promise(resolve => window.setTimeout(resolve, 650));
    await animateCubePieces(assembled, 1100, 24, rotations);
}

function clearGroup() {
    puzzleAnimationGeneration++;
    moveAnimationGeneration++;
    isExplodedAnimating = false;
    isAnimating = false;
    while (cubeGroup.children.length > 0) cubeGroup.remove(cubeGroup.children[0]);
    cubeGroup.rotation.set(0, 0, 0);
    pieces = []; moveHistory = []; moveQueue.length = 0;
    hasScrambledOrMoved = false;
    resetSolutionMoves();
    document.getElementById('status-msg').classList.remove('show');
}

// --- NxN & Ghost Cube ---
function buildNxNCube(n, isGhost = false) {
    clearGroup();
    gridSize = n;
    currentMaterials = generateMaterials(currentThemeName);
    const spacing = n === 4 ? 0.82 : (n === 2 ? 1.15 : 0.98);
    const baseSize = spacing * 0.96;
    const offset = (n - 1) / 2;

    const ghostMat = new THREE.MeshStandardMaterial({
        color: THEMES[currentThemeName].CORE === '#e2e8f0' ? '#cbd5e1' : '#1e293b',
        roughness: THEMES[currentThemeName].roughness,
        metalness: Math.max(0.25, THEMES[currentThemeName].metalness),
        envMapIntensity: 1.25
    });

    for (let x = 0; x < n; x++) {
        for (let y = 0; y < n; y++) {
            for (let z = 0; z < n; z++) {
                if (x > 0 && x < n - 1 && y > 0 && y < n - 1 && z > 0 && z < n - 1) continue;
                let geo, mats;
                if (isGhost) {
                    const sx = baseSize * (x === 0 ? 0.72 : x === n - 1 ? 1.24 : 1.0);
                    const sy = baseSize * (y === 0 ? 1.22 : y === n - 1 ? 0.76 : 1.0);
                    const sz = baseSize * (z === 0 ? 0.82 : z === n - 1 ? 1.18 : 1.0);
                    geo = new THREE.BoxGeometry(sx, sy, sz);
                    mats = ghostMat;
                } else {
                    geo = new THREE.BoxGeometry(baseSize, baseSize, baseSize);
                    const faceIds = [
                        x === n - 1 ? 'R' : 'CORE', x === 0 ? 'L' : 'CORE',
                        y === n - 1 ? 'U' : 'CORE', y === 0 ? 'D' : 'CORE',
                        z === n - 1 ? 'F' : 'CORE', z === 0 ? 'B' : 'CORE'
                    ];
                    mats = faceIds.map(id => currentMaterials[id]);
                }
                const mesh = new THREE.Mesh(geo, mats);
                if (isGhost) {
                    mesh.rotation.set((x - offset) * 0.08, (y - offset) * -0.09, (z - offset) * 0.07);
                    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })));
                }
                mesh.position.set(
                    (x - offset) * spacing + (isGhost ? (x - offset) * 0.14 : 0),
                    (y - offset) * spacing + (isGhost ? (offset - y) * 0.12 : 0),
                    (z - offset) * spacing + (isGhost ? (z - offset) * 0.11 : 0)
                );
                mesh.userData = { spacing, isGhost };
                mesh.userData.initialPosition = mesh.position.clone();
                mesh.userData.initialQuaternion = mesh.quaternion.clone();
                cubeGroup.add(mesh);
                pieces.push(mesh);
            }
        }
    }
}

// --- Pyraminx (4 Köşe + 6 Kenar Dilimi) ---
const V = (x, y, z) => new THREE.Vector3(x, y, z).normalize();

// --- Ortak geometri: çok yüzlünün yüzlerini kesim düzlemleriyle parçalara ayırır ---
function splitPolygon(poly, n, d) {
    const above = [], below = [];
    poly.forEach((p, i) => {
        const q = poly[(i + 1) % poly.length];
        const a = p.dot(n) - d, b = q.dot(n) - d;
        if (a >= -1e-6) above.push(p);
        if (a <= 1e-6) below.push(p);
        if ((a > 1e-6 && b < -1e-6) || (a < -1e-6 && b > 1e-6)) {
            const x = p.clone().lerp(q, a / (a - b));
            above.push(x); below.push(x);
        }
    });
    return [above, below].filter(part => part.length > 2);
}

function insetPolygon(poly, gap) {
    return poly.map((p, i) => {
        const u = poly[(i + poly.length - 1) % poly.length].clone().sub(p).normalize();
        const v = poly[(i + 1) % poly.length].clone().sub(p).normalize();
        const half = Math.acos(THREE.MathUtils.clamp(u.dot(v), -1, 1)) / 2;
        return p.clone().add(u.add(v).normalize().multiplyScalar(gap / Math.sin(half)));
    });
}

function fanGeometry(triangles) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(triangles.flatMap(p => [p.x, p.y, p.z]), 3));
    geo.computeVertexNormals();
    return geo;
}

// faces: [{ normal, points, color }], cuts: [{ axis, d }]
function buildCutPuzzle(faces, cuts) {
    clearGroup();
    const theme = THEMES[currentThemeName];
    const look = color => new THREE.MeshStandardMaterial({
        color, roughness: theme.roughness, metalness: theme.metalness,
        envMapIntensity: theme.mode === 'mirror' ? 1.3 : 0.65,
        transparent: theme.opacity < 1, opacity: theme.opacity,
        emissive: theme.mode === 'neon' ? color : 0x000000, emissiveIntensity: 0.28,
        side: THREE.DoubleSide
    });
    const core = new THREE.MeshStandardMaterial({ color: theme.CORE, roughness: 0.5, metalness: 0.15, side: THREE.DoubleSide });

    faces.forEach((face, faceIndex) => {
        let polys = [face.points];
        cuts.forEach(c => { polys = polys.flatMap(p => splitPolygon(p, c.axis, c.d)); });
        polys.forEach(poly => {
            const center = poly.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(poly.length);
            const inner = poly.map(p => p.clone().multiplyScalar(0.55));
            const body = [];
            for (let i = 1; i < poly.length - 1; i++) body.push(poly[0], poly[i], poly[i + 1], inner[0], inner[i + 1], inner[i]);
            poly.forEach((p, i) => {
                const j = (i + 1) % poly.length;
                body.push(p, inner[i], inner[j], p, inner[j], poly[j]);
            });
            const piece = new THREE.Mesh(fanGeometry(body), core);
            const top = insetPolygon(poly, 0.035).map(p => p.addScaledVector(face.normal, 0.006));
            const tris = [];
            for (let i = 1; i < top.length - 1; i++) tris.push(top[0], top[i], top[i + 1]);
            const sticker = new THREE.Mesh(fanGeometry(tris), look(face.color));
            piece.add(sticker);
            piece.userData = {
                kind: 'poly', center, faceIndex, normal: face.normal.clone(),
                initialPosition: new THREE.Vector3(), initialQuaternion: new THREE.Quaternion()
            };
            cubeGroup.add(piece);
            pieces.push(piece);
        });
    });
}

// Parçanın, dönüşlerden sonraki güncel konumuna göre katmanda olup olmadığı
const inLayer = (axis, d) => p => p.userData.center.clone().applyQuaternion(p.quaternion).dot(axis) > d;

// --- Pyraminx: köşeler U (üst), L (sol ön), R (sağ ön), B (arka) ---
const PYRA_RADIUS = 2.3;
const PYRA_R = Math.sqrt(8) / 3;
const PYRA_CORNERS = [
    V(0, 1, 0),
    V(-PYRA_R * Math.sqrt(3) / 2, -1 / 3, PYRA_R / 2),
    V(PYRA_R * Math.sqrt(3) / 2, -1 / 3, PYRA_R / 2),
    V(0, -1 / 3, -PYRA_R)
];
const PYRA_TIP_CUT = PYRA_RADIUS * 5 / 9;
const PYRA_LAYER_CUT = PYRA_RADIUS / 9;

function buildPyraminx() {
    const t = THEMES[currentThemeName];
    const colors = [t.F, t.R, t.B, t.D];
    const faces = [3, 1, 2, 0].map((opposite, i) => ({
        normal: PYRA_CORNERS[opposite].clone().negate(),
        points: PYRA_CORNERS.filter((_, k) => k !== opposite).map(v => v.clone().multiplyScalar(PYRA_RADIUS)),
        color: colors[i]
    }));
    buildCutPuzzle(faces, PYRA_CORNERS.flatMap(axis => [{ axis, d: PYRA_TIP_CUT }, { axis, d: PYRA_LAYER_CUT }]));
}

// --- Skewb: WCA köşeleri U (üst-arka-sol), L (alt-ön-sol), R (alt-arka-sağ), B (alt-arka-sol) ---
const SKEWB_CORNERS = [V(-1, 1, -1), V(-1, -1, 1), V(1, -1, -1), V(-1, -1, -1)];

function buildSkewb() {
    const t = THEMES[currentThemeName];
    const h = 1.15;
    const faces = [['R', 0, 1], ['L', 0, -1], ['U', 1, 1], ['D', 1, -1], ['F', 2, 1], ['B', 2, -1]].map(([name, k, sign]) => {
        const points = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => {
            const c = [0, 0, 0];
            c[k] = sign * h; c[(k + 1) % 3] = a * h; c[(k + 2) % 3] = b * h;
            return new THREE.Vector3(...c);
        });
        const normal = new THREE.Vector3().setComponent(k, sign);
        return { normal, points, color: t[name] };
    });
    buildCutPuzzle(faces, SKEWB_CORNERS.map(axis => ({ axis, d: 0 })));
}

// --- Megaminx: 12 beşgen yüz, her yüzde 1 merkez + 5 kenar + 5 köşe ---
const PHI = (1 + Math.sqrt(5)) / 2;
const MEGA_AXES = (() => {
    const all = [];
    [1, -1].forEach(a => [1, -1].forEach(b => all.push(V(0, a, b * PHI), V(a, b * PHI, 0), V(b * PHI, 0, a))));
    const tilt = new THREE.Quaternion().setFromUnitVectors(V(0, 1, PHI), new THREE.Vector3(0, 1, 0));
    all.forEach(v => v.applyQuaternion(tilt));
    const U = all.reduce((a, b) => (b.y > a.y ? b : a));
    const ring = all.filter(v => Math.abs(v.dot(U) - 1 / Math.sqrt(5)) < 0.01);
    const F = ring.reduce((a, b) => (b.z > a.z ? b : a));
    const azimuth = v => (Math.atan2(v.x, v.z) - Math.atan2(F.x, F.z) + Math.PI * 4 + 0.01) % (Math.PI * 2);
    const [, R, BR, BL, L] = ring.sort((a, b) => azimuth(a) - azimuth(b));
    const neg = v => v.clone().negate();
    // Sıra: U, D, F, B, R, L, DR, DL, DBR, DBL, BR, BL
    return [U, neg(U), F, neg(F), R, L, neg(BL), neg(BR), neg(L), neg(R), BR, BL];
})();
const MEGA_INRADIUS = 1.65;
const MEGA_CUT = MEGA_INRADIUS * 0.72;

function buildMegaminx() {
    const t = THEMES[currentThemeName];
    const colors = [t.U, '#9ca3af', t.F, t.B, t.R, t.L, '#14b8a6', '#f472b6', '#84cc16', '#a16207', '#a855f7', '#fde68a'];
    const corners = new THREE.DodecahedronGeometry(1, 0).attributes.position;
    // Köşeler: 12 eksenden birbirine komşu üçlülerin kesişimi
    const verts = [];
    const near = (a, b) => Math.abs(a.dot(b) - 1 / Math.sqrt(5)) < 0.01;
    MEGA_AXES.forEach((a, i) => MEGA_AXES.forEach((b, j) => MEGA_AXES.forEach((c, k) => {
        if (i < j && j < k && near(a, b) && near(b, c) && near(a, c)) {
            const sum = a.clone().add(b).add(c);
            verts.push(sum.multiplyScalar(MEGA_INRADIUS / sum.dot(a)));
        }
    })));
    const faces = MEGA_AXES.map((n, idx) => {
        const points = verts.filter(v => Math.abs(v.dot(n) - MEGA_INRADIUS) < 0.01);
        const mid = n.clone().multiplyScalar(MEGA_INRADIUS);
        const x = points[0].clone().sub(mid).normalize(), y = n.clone().cross(x);
        const angle = p => Math.atan2(p.clone().sub(mid).dot(y), p.clone().sub(mid).dot(x));
        points.sort((a, b) => angle(a) - angle(b));
        return { normal: n, points, color: colors[idx] };
    });
    buildCutPuzzle(faces, MEGA_AXES.map(axis => ({ axis, d: MEGA_CUT })));
}

// Köşe/yüz dönüş bulmacaları için tek hamle tanımı (kesme işareti yoksa saat yönü)
function twistSpec(type, idx, tip) {
    if (type === 'pyraminx') return { axis: PYRA_CORNERS[idx], d: tip ? PYRA_TIP_CUT : PYRA_LAYER_CUT, step: Math.PI * 2 / 3 };
    if (type === 'skewb') return { axis: SKEWB_CORNERS[idx], d: 0, step: Math.PI * 2 / 3 };
    return { axis: MEGA_AXES[idx], d: MEGA_CUT, step: Math.PI * 2 / 5 };
}

function queueTwist(type, idx, tip, sign, duration = 180, record = true, countMove = true) {
    const { axis, d, step } = twistSpec(type, idx, tip);
    const angle = -sign * step;
    queueMove({ predicate: inLayer(axis, d), axisVec: axis, angle, duration, record, meta: { type: 'twist', puzzle: type, idx, tip, angle, countMove } });
}

const TWIST_NAMES = {
    pyraminx: ['U', 'L', 'R', 'B'],
    skewb: ['U', 'L', 'R', 'B'],
    megaminx: ['U', 'D', 'F', 'B', 'R', 'L', 'DR', 'DL', 'DBR', 'DBL', 'BR', 'BL']
};

// --- Kontroller ---
const MOVE_BUTTONS = {
    nxn: ["R", "R'", "L", "L'", "U", "U'", "D", "D'", "F", "F'", "B", "B'"],
    pyraminx: ["U", "U'", "L", "L'", "R", "R'", "B", "B'", "u", "u'", "l", "l'", "r", "r'", "b", "b'"],
    skewb: ["U", "U'", "L", "L'", "R", "R'", "B", "B'"],
    megaminx: ["U", "U'", "D", "D'", "F", "F'", "B", "B'", "R", "R'", "L", "L'", "DR", "DR'", "DL", "DL'", "DBR", "DBR'", "DBL", "DBL'", "BR", "BR'", "BL", "BL'"]
};

function renderMoveControls(type) {
    const row = document.getElementById('move-controls');
    row.innerHTML = '';
    const list = MOVE_BUTTONS[type] || MOVE_BUTTONS.nxn;
    list.forEach(code => {
        const btn = document.createElement('button');
        btn.className = 'move-btn';
        btn.textContent = code;
        btn.addEventListener('click', () => triggerMoveByCode(code));
        row.appendChild(btn);
    });
}

function highlightMoveCode(code) {
    if (!code) return;
    document.querySelectorAll('#move-controls .move-btn').forEach(btn => {
        if (btn.textContent === code) {
            btn.classList.remove('move-active');
            void btn.offsetWidth;
            btn.classList.add('move-active');
            window.setTimeout(() => btn.classList.remove('move-active'), 650);
        }
    });
}

function loadPuzzle(type) {
    currentPuzzle = type;
    renderMoveControls(type);
    updateGuide(type);
    document.getElementById('hint-text').textContent =
        ['2x2', '3x3', '4x4', 'ghost'].includes(type)
            ? 'Katman çevirmek için parçaya sürükleyin veya R/L/U/D/F/B tuşlarını kullanın. Kamerayı döndürmek için boşluğa sürükleyin.'
            : 'Sağ üstteki Çözüm Rehberi ile katman/köşe hamlelerini deneyebilir, Karıştır/Geri Al ile çözebilirsiniz.';

    if (type === '2x2') buildNxNCube(2, false);
    else if (type === '3x3') {
        buildNxNCube(3, false);
        playExplodedAssembly();
    }
    else if (type === '4x4') buildNxNCube(4, false);
    else if (type === 'ghost') buildNxNCube(3, true);
    else if (type === 'pyraminx') buildPyraminx();
    else if (type === 'skewb') buildSkewb();
    else if (type === 'megaminx') buildMegaminx();

    window.setTimeout(() => playExplodedAssembly(), 120);
}

function applyTheme(themeName) {
    currentThemeName = themeName;
    if (['2x2', '3x3', '4x4'].includes(currentPuzzle)) {
        currentMaterials = generateMaterials(themeName);
        const n = gridSize;
        let idx = 0;
        for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
            if (x > 0 && x < n - 1 && y > 0 && y < n - 1 && z > 0 && z < n - 1) continue;
            const faceIds = [
                x === n - 1 ? 'R' : 'CORE', x === 0 ? 'L' : 'CORE',
                y === n - 1 ? 'U' : 'CORE', y === 0 ? 'D' : 'CORE',
                z === n - 1 ? 'F' : 'CORE', z === 0 ? 'B' : 'CORE'
            ];
            if (pieces[idx]) pieces[idx].material = faceIds.map(id => currentMaterials[id]);
            idx++;
        }
    } else {
        loadPuzzle(currentPuzzle);
    }
}

const initialSimulatorHash = window.location.hash || '';
const initialSimulatorParts = initialSimulatorHash.slice(1).split('?');
const initialSimulatorParams = new URLSearchParams(initialSimulatorParts[1] || '');
const initialPuzzle = initialSimulatorParams.get('cube') || localStorage.getItem('selectedPuzzle') || '3x3';
const validInitialPuzzle = ['2x2', '3x3', '4x4', 'pyraminx', 'skewb', 'megaminx', 'ghost'].includes(initialPuzzle) ? initialPuzzle : '3x3';
const standaloneMode = initialSimulatorParams.has('standalone') || initialSimulatorParams.has('cube');
const allTypesMode = !standaloneMode;
document.querySelectorAll('#puzzle-buttons .pill').forEach(button => {
    button.style.display = standaloneMode && button.dataset.puzzle !== validInitialPuzzle ? 'none' : '';
    button.classList.toggle('active', button.dataset.puzzle === validInitialPuzzle);
});
if (standaloneMode || allTypesMode) {
    if (!standaloneMode) {
        const puzzleRow = document.getElementById('puzzle-buttons');
        puzzleRow?.classList.add('all-types-panel');
        const label = puzzleRow?.querySelector('.label-mini');
        if (label) label.textContent = 'Türler';
    } else {
        document.getElementById('puzzle-buttons')?.querySelector('.label-mini')?.remove();
    }
    document.querySelectorAll('#puzzle-buttons .pill').forEach(button => {
        if (!button.querySelector('.puzzle-mini')) button.innerHTML = `<span class="puzzle-mini puzzle-mini-${button.dataset.puzzle}" aria-hidden="true"></span>${button.textContent}`;
    });
    document.querySelectorAll('#theme-buttons .pill').forEach(button => {
        if (!button.querySelector('.theme-mini')) button.innerHTML = `<span class="theme-mini theme-mini-${button.dataset.theme}" aria-hidden="true"></span>${button.textContent}`;
    });
}
if (!standaloneMode) {
    const exit = document.createElement('button');
    exit.id = 'sim-exit';
    exit.type = 'button';
    exit.textContent = 'Ana Menü';
    exit.onclick = () => {
        location.hash = 'ana';
    };
    document.body.append(exit);
}
if (standaloneMode) {
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) menuToggle.style.display = 'none';
    const guideToggle = document.getElementById('guide-toggle');
    if (guideToggle) guideToggle.style.display = 'none';
    const sideMenu = document.getElementById('side-menu');
    if (sideMenu) sideMenu.style.display = 'none';
    const guideDrawer = document.getElementById('guide-drawer');
    if (guideDrawer) guideDrawer.style.display = 'none';
    const fullscreen = document.createElement('button');
    fullscreen.id = 'sim-fullscreen';
    fullscreen.type = 'button';
    fullscreen.textContent = 'Tam Ekran';
    fullscreen.onclick = async () => {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen?.();
    };
    document.addEventListener('fullscreenchange', () => {
        fullscreen.textContent = document.fullscreenElement ? 'Tam Ekrandan Çık' : 'Tam Ekran';
    });
    document.body.append(fullscreen);
    if (!document.getElementById('sim-exit')) {
        const exit = document.createElement('button');
        exit.id = 'sim-exit';
        exit.type = 'button';
        exit.textContent = 'Ana Menü';
        exit.onclick = () => { location.hash = 'ana'; };
        document.body.append(exit);
    }
}
loadPuzzle(validInitialPuzzle);

// --- Dönme Motoru ---
function rotateGroupByPredicate(predicate, axisVec, angle, duration = 180, record = true, meta = null) {
    return new Promise((resolve) => {
        const generation = moveAnimationGeneration;
        isAnimating = true;
        const pivot = new THREE.Group();
        cubeGroup.add(pivot);
        const active = pieces.filter(predicate);
        active.forEach(p => pivot.attach(p));

        const normAxis = axisVec.clone().normalize();
        const start = performance.now();
        function step(now) {
            if (generation !== moveAnimationGeneration) {
                isAnimating = false;
                resolve();
                return;
            }
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            pivot.quaternion.setFromAxisAngle(normAxis, angle * eased);

            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                pivot.quaternion.setFromAxisAngle(normAxis, angle);
                pivot.updateMatrixWorld();
                active.forEach(p => {
                    cubeGroup.attach(p);
                    if (p.userData.spacing) {
                        const sp = p.userData.spacing;
                        p.position.set(
                            Math.round((p.position.x / sp) * 2) / 2 * sp,
                            Math.round((p.position.y / sp) * 2) / 2 * sp,
                            Math.round((p.position.z / sp) * 2) / 2 * sp
                        );
                    }
                });
                cubeGroup.remove(pivot);
                if (record && meta) { moveHistory.push(meta); hasScrambledOrMoved = true; }
                if (record && meta && meta.countMove) {
                    solutionMoveCount++;
                    updateMoveCounter();
                }
                isAnimating = false;
                if (moveQueue.length === 0) checkSolved();
                else processQueue();
                resolve();
            }
        }
        requestAnimationFrame(step);
    });
}

function queueMove(item) { moveQueue.push(item); if (!isAnimating) processQueue(); }
function processQueue() {
    if (isAnimating || moveQueue.length === 0) return;
    const m = moveQueue.shift();
    rotateGroupByPredicate(m.predicate, m.axisVec, m.angle, m.duration, m.record, m.meta);
}

function checkSolved() {
    if (!hasScrambledOrMoved || pieces.length === 0) return;
    const seen = [];
    const aligned = pieces.every(p => {
        if (p.userData.kind === 'poly') {
            const n = p.userData.normal.clone().applyQuaternion(p.quaternion);
            const match = seen.find(f => f.n.dot(n) > 0.99);
            if (match) return match.face === p.userData.faceIndex;
            seen.push({ n, face: p.userData.faceIndex });
            return true;
        }
        const initialPosition = p.userData.initialPosition;
        const initialQuaternion = p.userData.initialQuaternion;
        if (!initialPosition || !initialQuaternion) return false;
        const positionOk = p.position.distanceTo(initialPosition) < 0.08;
        const quaternionOk = Math.abs(p.quaternion.dot(initialQuaternion)) > 0.97;
        return positionOk && quaternionOk;
    });
    const status = document.getElementById('status-msg');
    if (aligned) {
        status.textContent = `${solutionMoveCount} harekette çözdünüz! 🎉`;
        status.classList.remove('solved-celebrate');
        void status.offsetWidth;
        status.classList.add('show', 'solved-celebrate');
        explodeAndReassemble();
    } else {
        status.classList.remove('show', 'solved-celebrate');
    }
}

function getOuterCoord(side) { return side * ((gridSize - 1) / 2) * pieces[0].userData.spacing; }

const NXN_MAP = {
    "R": ['x', 1, -Math.PI / 2], "R'": ['x', 1, Math.PI / 2],
    "L": ['x', -1, Math.PI / 2], "L'": ['x', -1, -Math.PI / 2],
    "U": ['y', 1, -Math.PI / 2], "U'": ['y', 1, Math.PI / 2],
    "D": ['y', -1, Math.PI / 2], "D'": ['y', -1, -Math.PI / 2],
    "F": ['z', 1, -Math.PI / 2], "F'": ['z', 1, Math.PI / 2],
    "B": ['z', -1, Math.PI / 2], "B'": ['z', -1, -Math.PI / 2]
};

function triggerMoveByCode(code, record = true, duration = 180, countMove = true) {
    if (['2x2', '3x3', '4x4', 'ghost'].includes(currentPuzzle)) {
        const m = NXN_MAP[code]; if (!m) return;
        const coord = getOuterCoord(m[1]);
        const axisVec = m[0] === 'x' ? new THREE.Vector3(1,0,0) : m[0] === 'y' ? new THREE.Vector3(0,1,0) : new THREE.Vector3(0,0,1);
        queueMove({ predicate: p => Math.abs(p.position[m[0]] - coord) < 0.28, axisVec, angle: m[2], duration, record, meta: { type: 'nxn', axis: m[0], coord, angle: m[2], countMove } });
    } else {
        const base = code.replace("'", '');
        const tip = currentPuzzle === 'pyraminx' && /^[ulrb]/.test(base);
        const idx = TWIST_NAMES[currentPuzzle].indexOf(tip ? base.toUpperCase() : base);
        if (idx >= 0) queueTwist(currentPuzzle, idx, tip, code.endsWith("'") ? -1 : 1, duration, record, countMove);
    }
}

// --- Sürükleme (NxN & Ghost) ---
const raycaster = new THREE.Raycaster(), mouse = new THREE.Vector2();
let isDraggingLayer = false, intersectCubie = null, intersectNormal = null, startPoint = new THREE.Vector2();
let dragHit = null;

renderer.domElement.addEventListener('pointerdown', e => {
    if (isAnimating) return;
    mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(pieces, true);
    if (hits.length > 0) {
        e.stopPropagation(); controls.enabled = false; isDraggingLayer = true;
        intersectCubie = hits[0].object;
        while (intersectCubie.parent !== cubeGroup) intersectCubie = intersectCubie.parent;
        startPoint.set(e.clientX, e.clientY);
        dragHit = hits[0].point.clone();
        if (TWIST_NAMES[currentPuzzle]) return;
        intersectNormal = hits[0].face.normal.clone().transformDirection(intersectCubie.matrixWorld).round();
        startPoint.set(e.clientX, e.clientY);
    }
}, true);

window.addEventListener('pointermove', e => {
    if (!isDraggingLayer || isAnimating) return;
    const dx = e.clientX - startPoint.x, dy = e.clientY - startPoint.y;
    if (Math.hypot(dx, dy) > 14) {
        isDraggingLayer = false; controls.enabled = true;
        if (TWIST_NAMES[currentPuzzle]) {
            // Tutulan parçayı taşıyan eksenlerden dokunma noktasına en yakın olanı
            let best = null;
            TWIST_NAMES[currentPuzzle].forEach((name, idx) => {
                const tip = currentPuzzle === 'pyraminx' && inLayer(PYRA_CORNERS[idx], PYRA_TIP_CUT)(intersectCubie);
                const spec = twistSpec(currentPuzzle, idx, tip);
                const score = dragHit.dot(spec.axis);
                if (inLayer(spec.axis, spec.d)(intersectCubie) && (!best || score > best.score)) best = { idx, tip, score, name };
            });
            if (!best) return;
            const sign = dx - dy >= 0 ? -1 : 1;
            highlightMoveCode((best.tip ? best.name.toLowerCase() : best.name) + (sign < 0 ? "'" : ''));
            queueTwist(currentPuzzle, best.idx, best.tip, sign);
            return;
        }
        const moveVec = new THREE.Vector3(dx, -dy, 0).normalize();
        const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
        const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
        const cross = new THREE.Vector3().crossVectors(intersectNormal, camRight.multiplyScalar(moveVec.x).add(camUp.multiplyScalar(moveVec.y)));
        const ax = Math.abs(cross.x), ay = Math.abs(cross.y), az = Math.abs(cross.z);
        let axis = 'x', sign = 1;
        if (ax >= ay && ax >= az) { axis = 'x'; sign = Math.sign(cross.x); }
        else if (ay >= ax && ay >= az) { axis = 'y'; sign = Math.sign(cross.y); }
        else { axis = 'z'; sign = Math.sign(cross.z); }
        const coord = intersectCubie.position[axis];
        const axisVec = axis === 'x' ? new THREE.Vector3(1,0,0) : axis === 'y' ? new THREE.Vector3(0,1,0) : new THREE.Vector3(0,0,1);
        const side = coord >= 0 ? 1 : -1;
        const dragCode = Object.keys(NXN_MAP).find(code => {
            const m = NXN_MAP[code];
            return m[0] === axis && m[1] === side && Math.abs(m[2] - sign * (Math.PI / 2)) < 0.01;
        });
        highlightMoveCode(dragCode);
        queueMove({ predicate: p => Math.abs(p.position[axis] - coord) < 0.28, axisVec, angle: sign * (Math.PI / 2), duration: 180, record: true, meta: { type: 'nxn', axis, coord, angle: sign * (Math.PI / 2), countMove: true } });
    }
});
window.addEventListener('pointerup', () => { isDraggingLayer = false; controls.enabled = true; });

// --- Seçiciler & Eylemler ---
document.querySelectorAll('#puzzle-buttons .pill').forEach(btn => {
    btn.addEventListener('click', () => {
        localStorage.setItem('selectedPuzzle', btn.dataset.puzzle);
        document.querySelectorAll('#puzzle-buttons .pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active'); loadPuzzle(btn.dataset.puzzle);
    });
});
document.querySelectorAll('#theme-buttons .pill').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('#theme-buttons .pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active'); applyTheme(btn.dataset.theme);
    });
});

document.getElementById('btn-scramble').addEventListener('click', () => {
    document.getElementById('status-msg').classList.remove('show');
    resetSolutionMoves();
    const pool = MOVE_BUTTONS[currentPuzzle] || MOVE_BUTTONS.nxn;
    for (let i = 0; i < 14; i++) triggerMoveByCode(pool[Math.floor(Math.random() * pool.length)], true, 95, false);
});

document.getElementById('btn-undo').addEventListener('click', () => {
    if (isAnimating || moveHistory.length === 0) return;
    const last = moveHistory.pop();
    if (last.type === 'nxn') {
        const axisVec = last.axis === 'x' ? new THREE.Vector3(1,0,0) : last.axis === 'y' ? new THREE.Vector3(0,1,0) : new THREE.Vector3(0,0,1);
        queueMove({ predicate: p => Math.abs(p.position[last.axis] - last.coord) < 0.28, axisVec, angle: -last.angle, duration: 150, record: false });
    } else {
        const { axis, d } = twistSpec(last.puzzle, last.idx, last.tip);
        queueMove({ predicate: inLayer(axis, d), axisVec: axis, angle: -last.angle, duration: 160, record: false });
    }
});

document.getElementById('btn-reset').addEventListener('click', () => loadPuzzle(currentPuzzle));
document.getElementById('btn-explode').addEventListener('click', () => {
    explodeAndReassemble();
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
window.addEventListener('hashchange', () => {
    const route = window.location.hash.slice(1).split('?')[0];
    if (route !== 'simulator') document.getElementById('sim-exit')?.remove();
    if (route !== 'simulator') return;
    const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
    const puzzle = params.get('cube');
    if (!params.has('standalone') && !puzzle) {
        if (!document.getElementById('sim-exit')) {
            const exit = document.createElement('button');
            exit.id = 'sim-exit';
            exit.type = 'button';
            exit.textContent = 'Ana Menü';
            exit.onclick = () => { location.hash = 'ana'; };
            document.body.append(exit);
        }
    }
    if (params.has('standalone') || puzzle) {
        document.querySelectorAll('#puzzle-buttons .pill').forEach(button => {
            button.style.display = puzzle && button.dataset.puzzle !== puzzle ? 'none' : '';
        });
        document.getElementById('puzzle-buttons')?.querySelector('.label-mini')?.remove();
        document.querySelectorAll('#puzzle-buttons .pill').forEach(button => {
            if (!button.querySelector('.puzzle-mini')) {
                button.innerHTML = `<span class="puzzle-mini puzzle-mini-${button.dataset.puzzle}" aria-hidden="true"></span>${button.textContent}`;
            }
        });
        document.querySelectorAll('#theme-buttons .pill').forEach(button => {
            if (!button.querySelector('.theme-mini')) {
                button.innerHTML = `<span class="theme-mini theme-mini-${button.dataset.theme}" aria-hidden="true"></span>${button.textContent}`;
            }
        });
        ['menu-toggle', 'guide-toggle', 'side-menu', 'guide-drawer', 'mobile-controls-toggle'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
        if (!document.getElementById('sim-fullscreen')) {
            const fullscreen = document.createElement('button');
            fullscreen.id = 'sim-fullscreen';
            fullscreen.type = 'button';
            fullscreen.textContent = 'Tam Ekran';
            fullscreen.onclick = async () => {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await document.documentElement.requestFullscreen?.();
            };
            document.addEventListener('fullscreenchange', () => {
                fullscreen.textContent = document.fullscreenElement ? 'Tam Ekrandan Çık' : 'Tam Ekran';
            });
            document.body.append(fullscreen);
        }
        if (!document.getElementById('sim-exit')) {
            const exit = document.createElement('button');
            exit.id = 'sim-exit';
            exit.type = 'button';
            exit.textContent = 'Ana Menü';
            exit.onclick = () => { location.hash = 'ana'; };
            document.body.append(exit);
        }
    }
    if (puzzle && ['2x2', '3x3', '4x4', 'pyraminx', 'skewb', 'megaminx', 'ghost'].includes(puzzle)) {
        localStorage.setItem('selectedPuzzle', puzzle);
        document.querySelectorAll('#puzzle-buttons .pill').forEach(button => {
            button.classList.toggle('active', button.dataset.puzzle === puzzle);
        });
        loadPuzzle(puzzle);
    }
});
function animate() { requestAnimationFrame(animate); controls.update(); renderer.render(scene, camera); }
animate();
