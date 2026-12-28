(() => {
if (window.self !== window.top) return;
const COLORS = ['#ff5a1f', '#e11d48', '#f8fafc', '#facc15', '#16a34a', '#2563eb'];
const CUBE_DETAILS = {
    '2x2': { name: '2x2', puzzle: '2x2', metin: '2x2 yalnız 8 köşe parçasından oluşur. Önce bir katın köşelerini çözüp rengi hizalayın, sonra üst köşeleri algoritmalarla yerleştirin ve çevirin.', cozum: 'Önce bir yüzün köşelerini çözüp katları hizalayın; üst yüzün köşelerini yerleştirin ve yönlerini düzeltiyene kadar R U R\' U\' benzeri algoritmaları tekrarlayın.' },
    '3x3': { name: '3x3', puzzle: '3x3', metin: 'Beyaz artı, beyaz köşeler, orta katman, sarı artı ve son köşe yerleşimi adımlarıyla katman katman çözülür.', cozum: '1) Beyaz artı ve yan merkezleri eşleştirin. 2) Beyaz köşeleri oturtun. 3) Orta kenarları yerleştirin. 4) Sarı artı, kenarlar, köşeler ve son köşe yönleriyle tamamlayın.' },
    '4x4': { name: '4x4', puzzle: '4x4', metin: 'Merkezler ve kenar çiftleri önce oluşturulur, ardından dış katmanlar 3x3 mantığıyla tamamlanır.', cozum: 'Aynı renkli merkez bloklarını ve kenar çiftlerini oluşturun. Sonra dış katmanları 3x3 algoritmalarıyla çözün; parite durumlarında 4x4 parite algoritmaları kullanın.' },
    pyraminx: { name: 'Pyraminx', puzzle: 'pyraminx', metin: 'Dört ucun tipleri, iki katmanlı köşe dönüşleri ve alt/orta kenar parçalarıyla çözülür. Büyük harfler iki katmanı, küçük harfler ucu döndürür.', cozum: 'Önce dört ucu merkeze hizalayın. Alt/orta köşe parçalarını çözüp kenarları yerleştirin; kalan üç kenarı algoritma ve gerektiğinde çevirme ile tamamlayın.' },
    skewb: { name: 'Skewb', puzzle: 'skewb', metin: 'Küpün yarısını köşe ekseni etrafında döndüren U, L, R ve B hamleleriyle çözülür.', cozum: 'U, L, R ve B köşe eksenleri etrafında yarım küpü döndürün. Alt yüzün köşelerini kurup üst köşeleri düzeltin ve sonunda merkezleri eşleştirin.' },
    megaminx: { name: 'Megaminx', puzzle: 'megaminx', metin: 'On iki beşgen yüzlü yapıda beyaz yıldız ve ilk katmandan başlayıp yüzleri katman katman tamamlayın.', cozum: 'Üst yüz için yıldız/köşe katmanını kurun, ardından orta halkaları yüzler halinde ekleyin. Son yüzü katman katman tamamlayın.' },
    ghost: { name: 'Ghost Cube', puzzle: 'ghost', metin: '3x3 mekanizmasını izler; parçalar renk yerine şekil ve yüzey uyumuna göre çözülür.', cozum: 'Parçaların gerçek şeklini ve oturuşlarını merkeze alın. Renk yerine geometrik şekil uyumunu kullanarak 3x3 katman mantığını uygulayın.' }
};
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const safe = url => /^(https:\/\/|mailto:)/.test(url || '');
const rot = (axis, deg) => new DOMMatrix().rotateAxisAngle(+(axis === 0), +(axis === 1), +(axis === 2), deg);

// 27 parçalı CSS küpü
function makeCube() {
    const root = el('div', { className: 'c3' }), cubies = [];
    const faces = [[1,0,0,'rotateY(90deg)'], [-1,0,0,'rotateY(-90deg)'], [0,-1,0,'rotateX(90deg)'], [0,1,0,'rotateX(-90deg)'], [0,0,1,''], [0,0,-1,'rotateY(180deg)']];
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
        const node = el('div', { className: 'cubie' });
        faces.forEach(([a, b, c, turn], i) => {
            const face = el('i');
            face.style.transform = `translate3d(${a*22}px,${b*22}px,${c*22}px) ${turn}`;
            face.style.background = (a && a === x) || (b && b === y) || (c && c === z) ? COLORS[i] : '#0b1020';
            node.append(face);
        });
        const c = { node, m: new DOMMatrix().translate(x*44, y*44, z*44) };
        node.style.transform = c.m.toString();
        cubies.push(c); root.append(node);
    }
    return { root, cubies };
}

function turn(cube, [axis, layer, dir], ms) {
    const set = cube.cubies.filter(c => Math.round([c.m.m41, c.m.m42, c.m.m43][axis] / 44) === layer);
    return new Promise(done => {
        const t0 = performance.now();
        const step = now => {
            const t = ms ? Math.min((now - t0) / ms, 1) : 1;
            set.forEach(c => c.node.style.transform = rot(axis, 90 * dir * t).multiply(c.m).toString());
            if (t < 1) return requestAnimationFrame(step);
            set.forEach(c => c.m = rot(axis, 90 * dir).multiply(c.m));
            done();
        };
        step(t0);
    });
}

const button = el('button', { id: 'cube-btn', type: 'button', ariaLabel: 'Menü' }, makeCube().root);
const nav = el('nav', { id: 'nav' }), page = el('main', { id: 'page', hidden: true });
document.body.append(button, nav, page);
button.onclick = () => nav.classList.toggle('open');

function configurePageMode() {
    const route = location.hash.slice(1).split('?')[0];
    const simulatorMode = route === 'simulator';
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const standalone = params.has('standalone') || params.has('cube');
    document.querySelectorAll('.simulator-only').forEach(el => el.style.display = simulatorMode ? '' : 'none');
    if (route.startsWith('cube-')) {
        document.querySelectorAll('.simulator-only').forEach(el => el.style.display = 'none');
        button.hidden = true;
        page.hidden = false;
        return;
    }
    if (standalone) {
        ['menu-toggle', 'guide-toggle', 'side-menu', 'guide-drawer', 'mobile-controls-toggle'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
    }
    button.hidden = simulatorMode || route.startsWith('cube-');
    page.hidden = simulatorMode;
}

let data, busy = false;

// Küp ortaya gelir, çözülür, sayfanın yönüne doğru kaybolur
async function transition(side, swap, label = '') {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
    busy = true;
    const cube = makeCube(), stage = el('div', { id: 'stage' }, cube.root);
    if (label) stage.append(el('div', { id: 'stage-label', textContent: label }));
    const moves = [[0,1,1], [1,-1,1], [2,1,-1], [0,-1,1], [1,1,-1]];
    for (const m of moves) await turn(cube, m, 0);
    document.body.append(stage);
    const spin = cube.root.animate([
        { transform: 'scale(.2) translate(-150vw,-150vh) rotateX(0deg) rotateY(0deg)' },
        { transform: 'scale(1.4) rotateX(-28deg) rotateY(-38deg)' }
    ], { duration: 450, easing: 'ease-out', fill: 'forwards' });
    await spin.finished;
    for (const [a, l, d] of moves.reverse()) await turn(cube, [a, l, -d], 150);
    swap();
    stage.style.opacity = 0;
    stage.style.transform = `translateX(${side * 45}vw) scale(2)`;
    setTimeout(() => { stage.remove(); busy = false; }, 700);
}

function article(i, title, ...body) {
    const a = el('article', {}, el('h2', { textContent: title }), el('div', {}, ...body));
    a.style.setProperty('--c', COLORS[i % 6]);
    return a;
}

function render() {
    const rawHash = location.hash.slice(1);
    const route = rawHash.split('?')[0];
    configurePageMode();
    if (route.startsWith('cube-')) {
        const id = route.slice(5);
        const cube = CUBE_DETAILS[id];
        if (cube) {
            page.hidden = false;
            const back = el('a', { href: '#ana', className: 'cube-back', textContent: '← Ana Menü' });
            back.onclick = () => {
                nav.classList.remove('open');
                requestAnimationFrame(() => {
                    location.hash = 'ana';
                });
            };
            const iframe = el('iframe', {
                src: `./index.html#simulator?cube=${encodeURIComponent(cube.puzzle)}&standalone=1`,
                title: `${cube.name} simülatörü`,
                loading: 'lazy'
            });
            iframe.className = 'cube-simulator cube-detail-simulator';
            page.replaceChildren(el('div', { className: 'wrap cube-detail-wrap' },
                back,
                el('h1', { textContent: cube.name }),
                el('p', { textContent: cube.metin }),
                el('h2', { textContent: 'Nasıl çözülür?' }),
                el('p', { textContent: cube.cozum }),
                el('h2', { textContent: `${cube.name} Simülatörü` }),
                iframe));
            page.scrollTop = 0;
            return;
        }
    }
    if (route === 'simulator') return;
    page.hidden = false;
    const sections = [];
    Object.entries(data.sayfalar).filter(([k]) => k !== 'cozumler').forEach(([key, s]) => {
        const section = el('section', { id: 'section-' + key, className: 'single-page-section' },
            el('h1', { textContent: s.baslik }),
            el('p', { textContent: s.giris }));
        const list = el('div', { className: 'list' });
        (s.bolumler || []).forEach((b, i) => {
            if (key === 'kupler') {
                const cubeEntry = Object.entries(CUBE_DETAILS).find(([, cube]) => cube.name === b.baslik);
                if (cubeEntry) {
                    const [cubeId, cube] = cubeEntry;
                    const link = el('a', { href: `#cube-${cubeId}`, className: 'cube-inline-link', ariaLabel: `${cube.name} özel sayfasını aç` });
                    link.append(el('span', { className: `site-puzzle-preview compact puzzle-preview-${cube.puzzle}`, ariaHidden: 'true' }));
                    const item = article(i, b.baslik, el('p', { textContent: b.metin }));
                    item.classList.add('cube-description-item');
                    item.prepend(link);
                    list.append(item);
                    return;
                }
            }
            list.append(article(i, b.baslik, el('p', { textContent: b.metin })));
        });
        if (key === 'kupler') {
            const allSimulator = el('a', {
                href: '#simulator',
                className: 'all-simulator-button',
                textContent: 'Tüm Küp Türlerinin Simülatörü'
            });
            list.append(allSimulator);
        }
        if (key === 'haberler') data.haberler.forEach((h, i) => list.append(article(i, h.baslik, el('p', { textContent: [h.tarih, h.metin].filter(Boolean).join('\n') }))));
        if (key === 'iletisim') data.sosyal.forEach((c, i) => list.append(article(i, c.ad,
            safe(c.link) ? el('a', { href: c.link, textContent: c.link.replace(/^(https:\/\/|mailto:)/, ''), target: '_blank', rel: 'noopener' }) : el('p', { textContent: 'Yakında' }))));
        section.append(list);
        sections.push(section);
    });
    page.replaceChildren(...sections);
    const target = document.getElementById('section-' + (route || 'ana'));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
}

fetch('content.json', { cache: 'no-store' }).then(r => r.json()).then(d => {
    data = d;
    const links = [...Object.entries(d.sayfalar).filter(([k]) => k !== 'cozumler').map(([k, s]) => [k, s.menu]), ['simulator', 'Simülatör']];
    links.forEach(([k, label], i) => {
        const a = el('a', { href: '#' + k, textContent: label });
        a.style.setProperty('--c', COLORS[i % 6]);
        a.onclick = event => {
            nav.classList.remove('open');
            if (k !== 'simulator') {
                event.preventDefault();
                document.getElementById('section-' + k)?.scrollIntoView({ behavior: 'smooth' });
            }
        };
        nav.append(a);
    });
    const theme = el('button', { type: 'button', textContent: 'Tema ayarları' });
    theme.onclick = () => { nav.classList.remove('open'); document.getElementById('menu-toggle').click(); };
    nav.append(theme);
    const initialRoute = location.hash.slice(1).split('?')[0];
    const initialParams = new URLSearchParams(location.hash.split('?')[1] || '');
    if (initialRoute === 'simulator' && initialParams.get('cube')) localStorage.setItem('selectedPuzzle', initialParams.get('cube'));
    render();
    addEventListener('hashchange', () => {
        const route = location.hash.slice(1).split('?')[0];
        const params = new URLSearchParams(location.hash.split('?')[1] || '');
        if (route === 'simulator' && params.get('cube')) localStorage.setItem('selectedPuzzle', params.get('cube'));
        const side = Math.random() < .5 ? -1 : 1;
        const label = route.startsWith('cube-') ? (CUBE_DETAILS[route.slice(5)]?.name || 'Küp') : (route === 'simulator' ? 'Simülatör' : data.sayfalar[route]?.menu);
        busy ? render() : transition(side, render, label);
    });
}).catch(() => { page.hidden = false; page.textContent = 'İçerik yüklenemedi. Siteyi bir web sunucusu üzerinden açın.'; });
})();
