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
    if (!assembled) return piece.position.clone();
    const distance = Math.max(assembled.length(), 0.1);
    const direction = assembled.clone().normalize();
    return assembled.clone().add(direction.multiplyScalar(distance * 0.72));
}

function animateCubePieces(targetPositions, duration, stagger = 18) {
    if (isExplodedAnimating) return Promise.resolve();
    isExplodedAnimating = true;
    const starts = pieces.map(piece => piece.position.clone());
    const start = performance.now();
    const maxStagger = Math.max(0, pieces.length - 1) * stagger;

    return new Promise(resolve => {
        function step(now) {
            const elapsed = now - start;
            let allDone = true;
            pieces.forEach((piece, index) => {
                const localElapsed = elapsed - index * stagger;
                const localDuration = duration;
                const t = THREE.MathUtils.clamp(localElapsed / localDuration, 0, 1);
                if (t < 1) allDone = false;
                const eased = t * t * (3 - 2 * t);
                piece.position.lerpVectors(starts[index], targetPositions[index], eased);
            });
            if (elapsed < duration + maxStagger) requestAnimationFrame(step);
            else {
                pieces.forEach((piece, index) => piece.position.copy(targetPositions[index]));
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
    await animateCubePieces(targets, duration, 24);
}

async function playExplodedAssembly() {
    if (isExplodedAnimating || pieces.length === 0) return;
    const assembled = pieces.map(piece => piece.userData.initialPosition ? piece.userData.initialPosition.clone() : piece.position.clone());
    const exploded = pieces.map(piece => explodedPosition(piece));
    pieces.forEach((piece, index) => piece.position.copy(exploded[index]));
    await animateCubePieces(assembled, 1700, 28);
}

async function explodeAndReassemble() {
    if (isExplodedAnimating || pieces.length === 0) return;
    const assembled = pieces.map(piece => piece.userData.initialPosition ? piece.userData.initialPosition.clone() : piece.position.clone());
    const exploded = pieces.map(piece => explodedPosition(piece));
    await animateCubePieces(exploded, 900, 24);
    await new Promise(resolve => window.setTimeout(resolve, 650));
    await animateCubePieces(assembled, 1100, 24);
}

function clearGroup() {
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
const PYRA_CORNERS = [
    new THREE.Vector3(1, 1, 1).normalize(),
    new THREE.Vector3(-1, -1, 1).normalize(),
    new THREE.Vector3(-1, 1, -1).normalize(),
    new THREE.Vector3(1, -1, -1).normalize()
];

function buildPyraminx() {
    clearGroup();
    const theme = THEMES[currentThemeName];
    const palette = [theme.F, theme.R, theme.B, theme.D];
    const vertices = PYRA_CORNERS.map(v => v.clone().multiplyScalar(1.48));
    const faces = [
        [1, 2, 3],
        [0, 2, 3],
        [0, 1, 3],
        [0, 1, 2]
    ];

    const core = new THREE.Mesh(
    new THREE.TetrahedronGeometry(1.02, 0),
        new THREE.MeshStandardMaterial({
            color: theme.CORE,
            roughness: theme.roughness,
            metalness: theme.metalness
        })
    );
    cubeGroup.add(core);

    PYRA_CORNERS.forEach((dir, idx) => {
        const tipGeo = new THREE.TetrahedronGeometry(0.13, 0);
        const tip = new THREE.Mesh(tipGeo, new THREE.MeshStandardMaterial({
            color: palette[idx],
            roughness: theme.roughness,
            metalness: theme.metalness
        }));
        tip.position.copy(dir).multiplyScalar(1.49);
        tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        tip.userData = { kind: 'pyra-tip', pyraCornerIndex: idx, anchor: dir.clone() };
        tip.userData.initialPosition = tip.position.clone();
        tip.userData.initialQuaternion = tip.quaternion.clone();
        tip.add(new THREE.LineSegments(
            new THREE.EdgesGeometry(tipGeo),
            new THREE.LineBasicMaterial({ color: theme.CORE, transparent: true, opacity: 0.72 })
        ));
        cubeGroup.add(tip);
        pieces.push(tip);
    });

    const barycentricPoint = (a, b, c, i, j, n) =>
        a.clone().multiplyScalar(1 - (i + j) / n)
            .add(b.clone().multiplyScalar(i / n))
            .add(c.clone().multiplyScalar(j / n));

    const makeSticker = (tri, faceNormal, faceIndex, faceCornerIndices) => {
        const center = tri[0].clone().add(tri[1]).add(tri[2]).divideScalar(3);
        const insetCenter = tri[0].clone().add(tri[1]).add(tri[2]).divideScalar(3);
        const touchesCorner = tri.some(p => faceCornerIndices.some(cornerIndex => p.distanceTo(vertices[cornerIndex]) < 0.02));
        const insetFactor = touchesCorner ? 0.72 : 0.88;
        const inset = tri.map(p => insetCenter.clone().lerp(p, insetFactor).add(faceNormal.clone().multiplyScalar(0.018)));
        const positions = [];
        inset.forEach(p => positions.push(p.x, p.y, p.z));
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({
            color: palette[faceIndex],
            roughness: theme.roughness,
            metalness: theme.metalness,
            envMapIntensity: theme.mode === 'mirror' ? 1.3 : 0.65,
            transparent: theme.opacity < 1,
            opacity: theme.opacity,
            side: THREE.DoubleSide
        });
        const sticker = new THREE.Mesh(geo, mat);
        sticker.add(new THREE.LineSegments(
            new THREE.EdgesGeometry(geo),
            new THREE.LineBasicMaterial({ color: theme.CORE, transparent: true, opacity: 0.62 })
        ));
        let nearestCornerIndex = faceCornerIndices[0];
        let nearestCornerDistance = Infinity;
        faceCornerIndices.forEach(cornerIndex => {
            const distance = center.distanceTo(vertices[cornerIndex]);
            if (distance < nearestCornerDistance) {
                nearestCornerDistance = distance;
                nearestCornerIndex = cornerIndex;
            }
        });
        const edgeLength = vertices[faceCornerIndices[0]].distanceTo(vertices[faceCornerIndices[1]]);
        const ring = nearestCornerDistance < edgeLength * 0.18
            ? 0
            : nearestCornerDistance < edgeLength * 0.48
                ? 1
                : 2;
        if (ring === 0) return;
        sticker.userData = {
            kind: 'pyra',
            anchor: center.clone().normalize(),
            faceIndex,
            pyraCornerIndex: nearestCornerIndex,
            pyraRing: ring
        };
        sticker.userData.initialPosition = sticker.position.clone();
        sticker.userData.initialQuaternion = sticker.quaternion.clone();
        cubeGroup.add(sticker);
        pieces.push(sticker);
    };

    const gridSize = 3;
    faces.forEach((face, faceIndex) => {
        const a = vertices[face[0]];
        const b = vertices[face[1]];
        const c = vertices[face[2]];
        let normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
        const faceCenter = a.clone().add(b).add(c).divideScalar(3);
        if (normal.dot(faceCenter) < 0) normal.negate();

        for (let i = 0; i < gridSize; i++) {
            for (let j = 0; j < gridSize - i; j++) {
                const p00 = barycentricPoint(a, b, c, i, j, gridSize);
                const p10 = barycentricPoint(a, b, c, i + 1, j, gridSize);
                const p01 = barycentricPoint(a, b, c, i, j + 1, gridSize);
                makeSticker([p00, p10, p01], normal, faceIndex, face);
                if (i + j < gridSize - 1) {
                    const p11 = barycentricPoint(a, b, c, i + 1, j + 1, gridSize);
                    makeSticker([p10, p11, p01], normal, faceIndex, face);
                }
            }
        }
    });
}

// --- Skewb (8 Köşe Katmanı - Çapraz 120° Hareket) ---
const SKEWB_CORNERS = [
    new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(-1, 1, 1).normalize(),
    new THREE.Vector3(1, -1, 1).normalize(), new THREE.Vector3(1, 1, -1).normalize(),
    new THREE.Vector3(-1, -1, 1).normalize(), new THREE.Vector3(-1, 1, -1).normalize(),
    new THREE.Vector3(1, -1, -1).normalize(), new THREE.Vector3(-1, -1, -1).normalize()
];

function buildSkewb() {
    clearGroup();
    const theme = THEMES[currentThemeName];
    currentMaterials = generateMaterials(currentThemeName);
    const faceOrder = ['R', 'L', 'U', 'D', 'F', 'B'];

    SKEWB_CORNERS.forEach(dir => {
        const cornerGeo = new THREE.BoxGeometry(0.82, 0.82, 0.82);
        const cornerMaterials = [
            dir.x >= 0 ? currentMaterials.R : currentMaterials.CORE,
            dir.x < 0 ? currentMaterials.L : currentMaterials.CORE,
            dir.y >= 0 ? currentMaterials.U : currentMaterials.CORE,
            dir.y < 0 ? currentMaterials.D : currentMaterials.CORE,
            dir.z >= 0 ? currentMaterials.F : currentMaterials.CORE,
            dir.z < 0 ? currentMaterials.B : currentMaterials.CORE
        ];
        const corner = new THREE.Mesh(cornerGeo, cornerMaterials);
        corner.position.copy(dir).multiplyScalar(0.74);
        corner.add(new THREE.LineSegments(
            new THREE.EdgesGeometry(cornerGeo),
            new THREE.LineBasicMaterial({ color: theme.CORE, transparent: true, opacity: 0.72 })
        ));
        corner.userData = { kind: 'skewb', anchor: dir.clone() };
        corner.userData.initialPosition = corner.position.clone();
        corner.userData.initialQuaternion = corner.quaternion.clone();
        cubeGroup.add(corner);
        pieces.push(corner);
    });

    [
        new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0),
        new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0),
        new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)
    ].forEach((dir, i) => {
        const geo = new THREE.BoxGeometry(1.12, 0.16, 1.12);
        const center = new THREE.Mesh(geo, currentMaterials[faceOrder[i]]);
        center.position.copy(dir).multiplyScalar(0.93);
        center.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        center.add(new THREE.LineSegments(
            new THREE.EdgesGeometry(geo),
            new THREE.LineBasicMaterial({ color: theme.CORE, transparent: true, opacity: 0.58 })
        ));
        center.userData = { kind: 'skewb-center', anchor: dir.clone() };
        center.userData.initialPosition = center.position.clone();
        center.userData.initialQuaternion = center.quaternion.clone();
        cubeGroup.add(center);
        pieces.push(center);
    });
}

// --- Megaminx (12 Yüzlü + 12 Katman Diski - SpeedCube Layer-by-Layer) ---
const MEGA_AXES = [
    new THREE.Vector3(0, 1, 0.618034).normalize(),
    new THREE.Vector3(0, -1, 0.618034).normalize(),
    new THREE.Vector3(0, 1, -0.618034).normalize(),
    new THREE.Vector3(0, -1, -0.618034).normalize(),
    new THREE.Vector3(0.618034, 0, 1).normalize(),
    new THREE.Vector3(-0.618034, 0, 1).normalize(),
    new THREE.Vector3(0.618034, 0, -1).normalize(),
    new THREE.Vector3(-0.618034, 0, -1).normalize(),
    new THREE.Vector3(1, 0.618034, 0).normalize(),
    new THREE.Vector3(-1, 0.618034, 0).normalize(),
    new THREE.Vector3(1, -0.618034, 0).normalize(),
    new THREE.Vector3(-1, -0.618034, 0).normalize()
];

function buildMegaminx() {
    clearGroup();
    const theme = THEMES[currentThemeName];
    const palette = [theme.U, theme.D, theme.R, theme.L, theme.F, theme.B, '#a855f7', '#ec4899', '#14b8a6', '#84cc16', '#f43f5e', '#6366f1'];

    const core = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.52, 0),
        new THREE.MeshStandardMaterial({ color: theme.CORE, roughness: 0.4, metalness: 0.2 })
    );
    cubeGroup.add(core);

    MEGA_AXES.forEach((axis, idx) => {
        const geo = new THREE.CylinderGeometry(0.92, 1.05, 0.44, 5);
        const mat = new THREE.MeshStandardMaterial({
            color: palette[idx % palette.length], roughness: theme.roughness, metalness: theme.metalness,
            envMapIntensity: theme.mode === 'mirror' ? 1.3 : 0.65,
            transparent: theme.opacity < 1, opacity: theme.opacity
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(axis).multiplyScalar(1.58);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: theme.CORE })));
        mesh.userData = { kind: 'mega', anchor: axis.clone() };
        mesh.userData.initialPosition = mesh.position.clone();
        mesh.userData.initialQuaternion = mesh.quaternion.clone();
        cubeGroup.add(mesh);
        pieces.push(mesh);
    });
}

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

loadPuzzle('3x3');

// --- Dönme Motoru ---
function rotateGroupByPredicate(predicate, axisVec, angle, duration = 180, record = true, meta = null) {
    return new Promise((resolve) => {
        isAnimating = true;
        const pivot = new THREE.Group();
        cubeGroup.add(pivot);
        const active = pieces.filter(predicate);
        active.forEach(p => pivot.attach(p));

        const normAxis = axisVec.clone().normalize();
        const start = performance.now();
        function step(now) {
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
    const aligned = pieces.every(p => {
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
    } else if (currentPuzzle === 'pyraminx') {
        const base = code.replace("'", "").toUpperCase();
        const idx = { U: 0, L: 1, R: 2, B: 3 }[base];
        if (idx === undefined) return;
        const dir = PYRA_CORNERS[idx];
        const angle = (code.endsWith("'") ? -1 : 1) * (Math.PI * 2 / 3);
        const lower = /^[ulrb]/.test(code);
        const moveIdx = idx;
        queueMove({
            predicate: lower
                ? p => p.userData.kind === 'pyra-tip' && p.userData.pyraCornerIndex === moveIdx
                : p => p.userData.kind === 'pyra' && p.userData.pyraCornerIndex === moveIdx && p.userData.pyraRing <= 1,
            axisVec: dir,
            angle,
            duration,
            record,
            meta: { type: 'pyra', idx: moveIdx, angle, tip: lower, countMove }
        });
    } else if (currentPuzzle === 'skewb') {
        const letter = code.replace("'", "");
        const idx = { U: 0, L: 1, R: 2, B: 3 }[letter];
        if (idx === undefined) return;
        const dir = SKEWB_CORNERS[idx];
        const angle = (code.endsWith("'") ? -1 : 1) * (Math.PI * 2 / 3);
        queueMove({ predicate: p => p.userData.anchor && p.userData.anchor.dot(dir) > 0.45, axisVec: dir, angle, duration, record, meta: { type: 'skewb', idx, angle, countMove } });
    } else if (currentPuzzle === 'megaminx') {
        const idx = {
            U: 0, D: 1, F: 2, B: 3, R: 4, L: 5,
            DR: 6, DL: 7, DBR: 8, DBL: 9, BR: 10, BL: 11
        }[code.replace("'", "")];
        if (idx === undefined) return;
        const axis = MEGA_AXES[idx];
        const angle = (code.endsWith("'") ? -1 : 1) * (Math.PI * 2 / 5);
        queueMove({ predicate: p => p.userData.anchor && p.userData.anchor.dot(axis) > 0.45, axisVec: axis, angle, duration, record, meta: { type: 'mega', idx, angle, countMove } });
    }
}

// --- Sürükleme (NxN & Ghost) ---
const raycaster = new THREE.Raycaster(), mouse = new THREE.Vector2();
let isDraggingLayer = false, intersectCubie = null, intersectNormal = null, startPoint = new THREE.Vector2();
let pyraminxCornerIndex = null;
let pyraminxRing = null;

renderer.domElement.addEventListener('pointerdown', e => {
    if (isAnimating) return;
    mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(pieces, false);
    if (hits.length > 0) {
        e.stopPropagation(); controls.enabled = false; isDraggingLayer = true;
        intersectCubie = hits[0].object;
        if (currentPuzzle === 'pyraminx' && intersectCubie.userData.kind === 'pyra') {
            pyraminxCornerIndex = intersectCubie.userData.pyraCornerIndex;
            pyraminxRing = intersectCubie.userData.pyraRing <= 1 ? 'body' : intersectCubie.userData.pyraRing;
        }
        if (currentPuzzle === 'pyraminx' && intersectCubie.userData.kind === 'pyra-tip') {
            pyraminxCornerIndex = intersectCubie.userData.pyraCornerIndex;
            pyraminxRing = 'tip';
        }
        if (!['2x2', '3x3', '4x4', 'ghost'].includes(currentPuzzle) && currentPuzzle !== 'pyraminx') {
            isDraggingLayer = false;
            controls.enabled = true;
            return;
        }
        intersectNormal = hits[0].face.normal.clone().transformDirection(intersectCubie.matrixWorld).round();
        startPoint.set(e.clientX, e.clientY);
    }
}, true);

window.addEventListener('pointermove', e => {
    if (!isDraggingLayer || isAnimating) return;
    const dx = e.clientX - startPoint.x, dy = e.clientY - startPoint.y;
    if (Math.hypot(dx, dy) > 14) {
        isDraggingLayer = false; controls.enabled = true;
        if (currentPuzzle === 'pyraminx' && pyraminxCornerIndex !== null) {
            const dir = PYRA_CORNERS[pyraminxCornerIndex];
            const angle = (dx - dy >= 0 ? 1 : -1) * (Math.PI * 2 / 3);
            const cornerCode = ['U', 'L', 'R', 'B'][pyraminxCornerIndex];
            const code = (pyraminxRing === 'tip' ? cornerCode.toLowerCase() : cornerCode) + (angle < 0 ? "'" : '');
            highlightMoveCode(code);
            queueMove({
                predicate: pyraminxRing === 'tip'
                    ? p => p.userData.kind === 'pyra-tip' && p.userData.pyraCornerIndex === pyraminxCornerIndex
                    : pyraminxRing === 'body'
                        ? p => p.userData.kind === 'pyra' && p.userData.pyraCornerIndex === pyraminxCornerIndex && p.userData.pyraRing <= 1
                        : p => p.userData.kind === 'pyra' && p.userData.pyraCornerIndex === pyraminxCornerIndex && p.userData.pyraRing === pyraminxRing,
                axisVec: dir,
                angle,
                duration: 180,
                record: true,
                meta: { type: 'pyra', idx: pyraminxCornerIndex, angle, tip: pyraminxRing === 'tip', countMove: true }
            });
            pyraminxCornerIndex = null;
            pyraminxRing = null;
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
window.addEventListener('pointerup', () => { isDraggingLayer = false; controls.enabled = true; pyraminxCornerIndex = null; pyraminxRing = null; });

// --- Seçiciler & Eylemler ---
document.querySelectorAll('#puzzle-buttons .pill').forEach(btn => {
    btn.addEventListener('click', () => {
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
    } else if (last.type === 'pyra') {
        const dir = PYRA_CORNERS[last.idx];
        queueMove({
            predicate: last.tip
                ? p => p.userData.kind === 'pyra-tip' && p.userData.pyraCornerIndex === last.idx
                : p => p.userData.kind === 'pyra' && p.userData.pyraCornerIndex === last.idx && p.userData.pyraRing <= 1,
            axisVec: dir,
            angle: -last.angle,
            duration: 160,
            record: false
        });
    } else if (last.type === 'skewb') {
        const dir = SKEWB_CORNERS[last.idx];
        queueMove({ predicate: p => p.userData.anchor && p.userData.anchor.dot(dir) > 0.45, axisVec: dir, angle: -last.angle, duration: 160, record: false });
    } else if (last.type === 'mega') {
        const axis = MEGA_AXES[last.idx];
        queueMove({ predicate: p => p.userData.anchor && p.userData.anchor.dot(axis) > 0.05, axisVec: axis, angle: -last.angle, duration: 160, record: false });
    }
});

document.getElementById('btn-reset').addEventListener('click', () => loadPuzzle(currentPuzzle));
document.getElementById('btn-explode').addEventListener('click', () => {
    if (currentPuzzle === '3x3') explodeAndReassemble();
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
function animate() { requestAnimationFrame(animate); controls.update(); renderer.render(scene, camera); }
animate();
