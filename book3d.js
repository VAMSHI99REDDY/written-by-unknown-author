(function() {
    const canvas = document.getElementById('book-canvas');
    if (!canvas) return;

    // --- THREE.JS SETUP ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d0906, 0.02);

    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 18);

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight(0xfff5e6, 0.3);
    scene.add(ambientLight);

    const mainLight = new THREE.SpotLight(0xffe8c4, 2.5);
    mainLight.position.set(4, 8, 12);
    mainLight.angle = Math.PI / 4;
    mainLight.penumbra = 0.8;
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.bias = -0.0001;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0x8899aa, 0.8);
    fillLight.position.set(-6, -2, 4);
    scene.add(fillLight);

    // --- TEXTURES & MATERIALS ---
    const coverMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a120c,
        roughness: 0.7,
        metalness: 0.1,
    });

    const paperMaterial = new THREE.MeshStandardMaterial({
        color: 0xfdfbf5,
        roughness: 0.9,
        metalness: 0.0,
        side: THREE.DoubleSide
    });

    // --- BOOK CONSTRUCTION ---
    const bookGroup = new THREE.Group();
    scene.add(bookGroup);

    const bW = 4.0; // width
    const bH = 6.0; // height
    const bD = 0.5; // depth (thickness)

    const spineRoot = new THREE.Group();
    bookGroup.add(spineRoot);

    // Back cover
    const backCoverGeo = new THREE.BoxGeometry(bW, bH, 0.05);
    backCoverGeo.translate(bW/2, 0, -bD/2);
    const backCover = new THREE.Mesh(backCoverGeo, coverMaterial);
    backCover.castShadow = true;
    backCover.receiveShadow = true;
    spineRoot.add(backCover);

    // Front cover (can rotate)
    const frontCoverRoot = new THREE.Group();
    frontCoverRoot.position.set(0, 0, bD/2);
    spineRoot.add(frontCoverRoot);
    
    const frontCoverGeo = new THREE.BoxGeometry(bW, bH, 0.05);
    frontCoverGeo.translate(bW/2, 0, 0);
    const frontCover = new THREE.Mesh(frontCoverGeo, coverMaterial);
    frontCover.castShadow = true;
    frontCover.receiveShadow = true;
    frontCoverRoot.add(frontCover);

    // Gold Foil Title on Front Cover
    const generateTitleTexture = () => {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 1024;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#1a120c';
        ctx.fillRect(0,0,c.width,c.height);
        ctx.fillStyle = '#d4af6a';
        ctx.font = 'italic 500 48px "Playfair Display", serif';
        ctx.textAlign = 'center';
        ctx.fillText('Written by', 256, 400);
        ctx.font = '700 56px "Playfair Display", serif';
        ctx.fillText('Unknown', 256, 480);
        ctx.fillText('Author', 256, 560);
        return new THREE.CanvasTexture(c);
    };
    const titleTex = generateTitleTexture();
    const frontCoverMatWithTitle = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: titleTex,
        roughness: 0.5,
        metalness: 0.5
    });
    const titlePlaneGeo = new THREE.PlaneGeometry(bW-0.2, bH-0.2);
    titlePlaneGeo.translate(bW/2, 0, 0.03);
    const titlePlane = new THREE.Mesh(titlePlaneGeo, frontCoverMatWithTitle);
    frontCoverRoot.add(titlePlane);

    // Static Pages Block
    const pageBlockGeo = new THREE.BoxGeometry(bW-0.1, bH-0.2, bD-0.1);
    pageBlockGeo.translate(bW/2 - 0.05, 0, 0);
    const pageBlock = new THREE.Mesh(pageBlockGeo, paperMaterial);
    pageBlock.receiveShadow = true;
    spineRoot.add(pageBlock);

    // Spread Textures
    const createPageTex = (text1, text2) => {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 1024;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fdfbf5';
        ctx.fillRect(0,0,c.width,c.height);
        ctx.fillStyle = '#0d0906';
        ctx.font = '400 40px "Playfair Display", serif';
        ctx.textAlign = 'center';
        ctx.fillText(text1, 256, 480);
        ctx.font = '700 40px "Playfair Display", serif';
        ctx.fillText(text2, 256, 540);
        return new THREE.CanvasTexture(c);
    };

    const spread1L = createPageTex('Welcome to', '');
    const spread1R = createPageTex('Written by', 'Unknown Author');
    const spread2L = createPageTex('You can also', '');
    const spread2R = createPageTex('Be the part of this', '');
    const spread3L = createPageTex('You can also', '');
    const spread3R = createPageTex('Share your story', '');

    // Turning Pages Geometry (Rigged from spine)
    const createTurningPage = (texFront, zOffset) => {
        const root = new THREE.Group();
        root.position.set(0, 0, zOffset);
        const geo = new THREE.PlaneGeometry(bW-0.1, bH-0.2, 16, 16);
        geo.translate((bW-0.1)/2, 0, 0);
        const p1 = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: texFront, roughness:0.9, side: THREE.DoubleSide}));
        p1.castShadow = true; p1.receiveShadow = true;
        root.add(p1);
        return { root, p1 };
    };

    const turn1 = createTurningPage(spread1R, (bD-0.1)/2 + 0.04);
    const turn2 = createTurningPage(spread2R, (bD-0.1)/2 + 0.03);
    spineRoot.add(turn1.root);
    spineRoot.add(turn2.root);

    // --- PARTICLES ---
    const partGeo = new THREE.BufferGeometry();
    const partCount = 300;
    const posArray = new Float32Array(partCount * 3);
    for(let i=0; i<partCount*3; i++){
        posArray[i] = (Math.random() - 0.5) * 30;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const partMat = new THREE.PointsMaterial({
        size: 0.05,
        color: 0xffddaa,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // --- ANIMATION / SCROLL LOGIC ---
    bookGroup.position.set(0, -1, 0);
    bookGroup.rotation.x = Math.PI / 12;
    bookGroup.rotation.y = -Math.PI / 6;

    gsap.registerPlugin(ScrollTrigger);

    let tl;

    let time = 0;
    const render = () => {
        time += 0.01;
        if(!tl || tl.progress() === 0 || tl.progress() === 1){
            bookGroup.position.y = -1 + Math.sin(time) * 0.2;
            particles.rotation.y = time * 0.05;
        }
        renderer.render(scene, camera);
        requestAnimationFrame(render);
    };
    render();

    tl = gsap.timeline({
            trigger: "#hero-wrapper",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.5,
        }
    });

    // 1. Center and face camera
    tl.to(bookGroup.rotation, { x: 0, y: 0, z: 0, duration: 1 }, 0);
    tl.to(bookGroup.position, { x: -bW/2, y: 0, z: 2, duration: 1 }, 0);
    tl.to("#hero-inner", { opacity: 0, duration: 0.5 }, 0);
    tl.to("#hero-scroll-indicator", { opacity: 0, duration: 0.5 }, 0);

    // 2. Open Cover
    tl.to(frontCoverRoot.rotation, { y: -Math.PI + 0.1, duration: 1, ease: "power2.inOut" }, 1);
    tl.to(camera.position, { z: 12, duration: 1 }, 1);
    
    // Pause on spread 1
    tl.to({}, { duration: 0.5 }); 
    
    // 3. Turn Page 1
    tl.to(turn1.root.rotation, { y: -Math.PI + 0.1, duration: 1, ease: "power2.inOut" }, 2.5);
    // change texture mid-turn trick: we map DoubleSide, but it's mirrored. A custom shader would be needed for perfect double-sided textures, but for now we accept the mirrored back.
    
    // 4. Turn Page 2
    tl.to(turn2.root.rotation, { y: -Math.PI + 0.1, duration: 1, ease: "power2.inOut" }, 4);

    // 5. Close book
    tl.to(turn1.root.rotation, { y: 0, duration: 0.8, ease: "power2.inOut" }, 5.5);
    tl.to(turn2.root.rotation, { y: 0, duration: 0.8, ease: "power2.inOut" }, 5.5);
    tl.to(frontCoverRoot.rotation, { y: 0, duration: 1, ease: "power2.inOut" }, 5.5);
    
    // 6. Return to float
    tl.to(bookGroup.rotation, { x: Math.PI/12, y: -Math.PI/6, duration: 1 }, 6.5);
    tl.to(bookGroup.position, { x: 0, y: -1, z: 0, duration: 1 }, 6.5);
    tl.to("#hero-inner", { opacity: 1, duration: 0.5 }, 6.5);

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
})();
