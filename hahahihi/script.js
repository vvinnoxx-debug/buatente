/**
 * ==========================================
 * 1. CONFIG DATA & PENGATURAN DUPLIKAT FOTO
 * ==========================================
 */
const CONFIG = {
    // Foto dasar yang kamu miliki di folder asset
    basePhotos: [
        "asset/image/foto1.jpeg",
        "asset/image/foto2.jpeg",
        "asset/image/foto3.jpeg",
        "asset/image/foto4.jpeg",
        "asset/image/foto5.jpeg",
        "asset/image/foto6.jpeg",
        "asset/image/foto7.jpeg",
        "asset/image/foto8.jpeg"
    ],
    // Jumlah total panel foto setelah diduplikat agar ramai seperti di contoh gambar
    totalDuplicatedPhotos: 64, 
    
    // Daftar quotes lucu & gemas saat foto diklik
    jokes: [
        "hahahihi ikan hiu makan tomat.lanjutin sendiiri gw lupa 🥰",
        "kamu kambing ya? soalnya kamu bikin my heart terombang ambing 💖",
        "lu tuh kayak ini tau apasih namanya adalah pokoknya",
        "lu tuh lucu,imut,cute tapi sayang.",
        "shelly jmk 48. 🌸",
        "pukimak 😊",
        "cape bikin ginian ternyata sial.",
        "hhhhhhhhhhhhhh apalu ✨"
    ],
    totalRingParticles: 95000 // Lautan partikel padat pembentuk planet Saturnus
};

// FITUR LAGU SUDAH DIHAPUS TOTAL SESUAI PERMINTAAN

/**
 * ==========================================
 * 2. LOADING ENGINE
 * ==========================================
 */
let progress = 0;
const fill = document.getElementById('progress-fill');
const percent = document.getElementById('progress-percent');
const btnEnter = document.getElementById('btn-enter');

const timer = setInterval(() => {
    progress += Math.random() * 5 + 3;
    if (progress >= 100) {
        progress = 100;
        clearInterval(timer);
        if(btnEnter) {
            btnEnter.classList.remove('disabled');
            btnEnter.removeAttribute('disabled');
        }
    }
    if(fill) fill.style.width = `${progress}%`;
    if(percent) percent.innerText = `${Math.floor(progress)}%`;
}, 30);

/**
 * ==========================================
 * 3. THREE.JS SCENE SETUP
 * ==========================================
 */
const canvas = document.querySelector('#webgl');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#010003', 0.012);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 40, 80); // Sudut pandang cinematic melayang dari atas cincin

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// ORBIT CONTROLS (FITUR ZOOM IN, ZOOM OUT, ROTASI KIRI-KANAN-ATAS-BAWAH)
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05; // Membuat pergeseran terasa halus dan premium
controls.maxDistance = 180;    // Batas zoom out terjauh agar planet tidak hilang
controls.minDistance = 15;     // Batas zoom in terdekat agar tidak menembus objek
controls.enabled = false;      // Aktif setelah surat ditutup

/**
 * ==========================================
 * 4. STRUKTUR PLANET SATURNUS KOSMIS
 * ==========================================
 */

// A. KABUT NEBULA UNGU DI TENGAH (Pusat Planet)
const coreGeo = new THREE.SphereGeometry(7, 32, 32);
const coreMat = new THREE.MeshBasicMaterial({
    color: 0x6a0dad, 
    wireframe: true,
    transparent: true,
    opacity: 0.35
});
const planetCore = new THREE.Mesh(coreGeo, coreMat);
scene.add(planetCore);

// B. LAUTAN PARTIKEL CINCIN SATURNUS
const ringGeo = new THREE.BufferGeometry();
const ringPos = new Float32Array(CONFIG.totalRingParticles * 3);
const ringColors = new Float32Array(CONFIG.totalRingParticles * 3);

const c1 = new THREE.Color('#ff69b4'); 
const c2 = new THREE.Color('#9400d3'); 
const c3 = new THREE.Color('#ffffff'); 

for (let i = 0; i < CONFIG.totalRingParticles; i++) {
    const innerR = 25; 
    const outerR = 70; 
    const radius = innerR + Math.random() * (outerR - innerR);
    const angle = Math.random() * Math.PI * 2;

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = (Math.random() - 0.5) * 2.0; 

    ringPos[i * 3] = x;
    ringPos[i * 3 + 1] = y;
    ringPos[i * 3 + 2] = z;

    let targetColor = c2.clone();
    if(i % 3 === 0) targetColor.lerp(c1, Math.random());
    else if(i % 3 === 1) targetColor.lerp(c3, Math.random());

    ringColors[i * 3] = targetColor.r;
    ringColors[i * 3 + 1] = targetColor.g;
    ringColors[i * 3 + 2] = targetColor.b;
}

ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPos, 3));
ringGeo.setAttribute('color', new THREE.BufferAttribute(ringColors, 3));

const ringMat = new THREE.PointsMaterial({
    size: 0.09,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending
});

const saturnRing = new THREE.Points(ringGeo, ringMat);
scene.add(saturnRing);

/**
 * ==========================================
 * 5. PROSES DUPLIKASI FOTO OTOMATIS (MENJADI BANYAK)
 * ==========================================
 */
const photoGroup = new THREE.Group();
scene.add(photoGroup);

const textureLoader = new THREE.TextureLoader();
const photoPanels = [];

for (let i = 0; i < CONFIG.totalDuplicatedPhotos; i++) {
    // Mengambil foto dasar secara bergantian/berputar (Looping array)
    const photoUrl = CONFIG.basePhotos[i % CONFIG.basePhotos.length];
    
    const geo = new THREE.PlaneGeometry(3.8, 4.8);
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0 });

    textureLoader.load(photoUrl, (tex) => {
        mat.map = tex;
        mat.needsUpdate = true;
    });

    const mesh = new THREE.Mesh(geo, mat);
    
    // Distribusi penyebaran foto secara melingkar luas berlapis di dalam piringan cincin
    const radius = 15 + (Math.random() * 40); 
    const angle = Math.random() * Math.PI * 2;

    // Posisi acak berhamburan di awal sebelum di-klik
    mesh.position.set((Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150);

    mesh.userData = {
        radius: radius,
        angle: angle,
        speed: 0.0015 + (Math.random() * 0.001), // Variasi kecepatan putar yang super tenang
        jokeIndex: i % CONFIG.jokes.length
    };

    photoPanels.push(mesh);
    photoGroup.add(mesh);
}

/**
 * ==========================================
 * 6. LOGIKA INTERAKSI & KLIK FOTO (RAYCASTER)
 * ==========================================
 */
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (e) => {
    if(!controls.enabled) return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(photoPanels);

    if (intersects.length > 0) {
        const clickedMesh = intersects[0].object;
        const index = clickedMesh.userData.jokeIndex;
        
        document.getElementById('modal-text').innerText = CONFIG.jokes[index];
        document.getElementById('photo-modal').classList.remove('hidden');
    }
});

document.getElementById('modal-close').addEventListener('click', () => {
    document.getElementById('photo-modal').classList.add('hidden');
});

/**
 * ==========================================
 * 7. LOGIKA INTERAKSI TOMBOL INTERFACE
 * ==========================================
 */

// A. TOMBOL ENTER
if(btnEnter) {
    btnEnter.addEventListener('click', () => {
        gsap.to('#countdown-overlay', { opacity: 0, duration: 0.5, onComplete: () => {
            document.getElementById('countdown-overlay').classList.add('hidden');
            document.getElementById('ui-container').classList.remove('hidden');
        }});

        // Efek foto tersedot masuk menyatu ke orbit sabuk tata surya secara rapi
        photoPanels.forEach((panel) => {
            const r = panel.userData.radius;
            const a = panel.userData.angle;
            gsap.to(panel.position, {
                x: Math.cos(a) * r,
                y: (Math.random() - 0.5) * 3, // Mengambang naik turun tipis estetik
                z: Math.sin(a) * r,
                duration: 3.5,
                ease: "power2.out"
            });
            gsap.to(panel.material, { opacity: 0.95, duration: 2 });
        });
    });
}

// B. TOMBOL MENGHINDAR ("Tidak")
const btnNo = document.getElementById('btn-no');
if(btnNo) {
    btnNo.addEventListener('mouseover', () => {
        const x = (Math.random() - 0.5) * 220;
        const y = (Math.random() - 0.5) * 120;
        gsap.to(btnNo, { x: x, y: y, duration: 0.2 });
    });
}

// C. TOMBOL MAU
document.getElementById('btn-yes').addEventListener('click', () => {
    document.getElementById('ui-container').classList.add('hidden');
    document.getElementById('surprise-overlay').classList.remove('hidden');
});

// D. TOMBOL TUTUP SURAT (Buka Kendala Zoom & Teks Atas)
let isUserInteracting = false; // Penanda jika user mulai mengontrol manual

document.getElementById('btn-close-surprise').addEventListener('click', () => {
    gsap.to('#surprise-overlay', { opacity: 0, duration: 0.5, onComplete: () => {
        document.getElementById('surprise-overlay').classList.add('hidden');
        document.getElementById('floating-title').classList.remove('hidden');
        
        controls.enabled = true; // AKTIFKAN KONTROL MOUSE SEPENUHNYA
    }});
});

// Deteksi jika user mulai berinteraksi manual (Klik/geser/zoom) untuk mematikan auto-orbit
canvas.addEventListener('mousedown', () => { isUserInteracting = true; });
canvas.addEventListener('wheel', () => { isUserInteracting = true; });
canvas.addEventListener('touchstart', () => { isUserInteracting = true; });

/**
 * ==========================================
 * 8. RENDERING LOOP ENGINE & SINKRONISASI KAMERA
 * ==========================================
 */
const clock = new THREE.Clock();
const animate = () => {
    const time = clock.getElapsedTime();

    // Rotasi piringan bintang
    if(saturnRing) saturnRing.rotation.y = time * 0.006;
    if(planetCore) planetCore.rotation.y = time * 0.02;

    // Pergerakan melingkar lambat seluruh duplikat foto
    photoPanels.forEach((panel) => {
        panel.userData.angle += panel.userData.speed;
        const r = panel.userData.radius;
        const a = panel.userData.angle;

        panel.position.x = Math.cos(a) * r;
        panel.position.z = Math.sin(a) * r;
        
        // Memaksa foto selalu lurus menghadap posisi kamera secara dinamis
        panel.lookAt(camera.position);
    });

    // SISTEM GERAKAN KAMERA SMART
    if (controls && controls.enabled) {
        if (!isUserInteracting) {
            // Jika user belum menyentuh layar, kamera otomatis berputar mengorbit pelan (kiri-kanan)
            camera.position.x = Math.cos(time * 0.03) * 90;
            camera.position.z = Math.sin(time * 0.03) * 90;
            camera.position.y = 40 + Math.sin(time * 0.05) * 10; // Variasi naik-turun sedikit
        }
        controls.update(); // Menjaga kelancaran fungsi geser & zoom in/out manual
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
};
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});