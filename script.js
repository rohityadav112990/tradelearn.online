// Global variables
let scene, camera, renderer, particles, animationId;
let isLoading = true;
let scrollY = 0;
let currentSection = 0;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initLoader();
    initThreeJS();
    initNavigation();
    initScrollAnimations();
    initSkillVisuals();
    initInteractions();
});

// Loading Screen
function initLoader() {
    const progressBar = document.getElementById('progressBar');
    const percentage = document.getElementById('loaderPercentage');
    const loadingScreen = document.getElementById('loadingScreen');

    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 3;
        if (progress > 100) progress = 100;

        progressBar.style.width = progress + '%';
        percentage.textContent = Math.floor(progress) + '%';

        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                isLoading = false;
                startAnimations();
            }, 500);
        }
    }, 50);
}

// Three.js Background Animation
function initThreeJS() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;

    // Scene setup
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create particle system
    createParticleSystem();

    // Create floating geometric shapes
    createFloatingShapes();

    // Position camera
    camera.position.z = 5;

    // Handle resize
    window.addEventListener('resize', onWindowResize);
}

function createParticleSystem() {
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1000;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 10;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.005,
        color: 0x6366f1,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);
}

function createFloatingShapes() {
    const shapes = [];
    const geometries = [
        new THREE.BoxGeometry(0.2, 0.2, 0.2),
        new THREE.SphereGeometry(0.1, 8, 6),
        new THREE.ConeGeometry(0.1, 0.2, 6),
        new THREE.OctahedronGeometry(0.1)
    ];

    const materials = [
        new THREE.MeshBasicMaterial({ color: 0x6366f1, wireframe: true, transparent: true, opacity: 0.6 }),
        new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.6 }),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.6 }),
        new THREE.MeshBasicMaterial({ color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.6 })
    ];

    for (let i = 0; i < 20; i++) {
        const geometry = geometries[Math.floor(Math.random() * geometries.length)];
        const material = materials[Math.floor(Math.random() * materials.length)];
        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 5
        );

        mesh.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );

        mesh.userData = {
            originalPosition: mesh.position.clone(),
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02,
                z: (Math.random() - 0.5) * 0.02
            }
        };

        shapes.push(mesh);
        scene.add(mesh);
    }

    window.floatingShapes = shapes;
}

function animate() {
    if (isLoading) return;

    animationId = requestAnimationFrame(animate);

    const time = Date.now() * 0.0005;

    // Animate particles
    if (particles) {
        particles.rotation.x += 0.0005;
        particles.rotation.y += 0.001;

        const positions = particles.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            positions[i + 1] += Math.sin(time + positions[i]) * 0.001;
        }
        particles.geometry.attributes.position.needsUpdate = true;
    }

    // Animate floating shapes
    if (window.floatingShapes) {
        window.floatingShapes.forEach((shape, index) => {
            shape.rotation.x += shape.userData.rotationSpeed.x;
            shape.rotation.y += shape.userData.rotationSpeed.y;
            shape.rotation.z += shape.userData.rotationSpeed.z;

            shape.position.x = shape.userData.originalPosition.x + Math.sin(time + index) * 0.5;
            shape.position.y = shape.userData.originalPosition.y + Math.cos(time + index * 0.5) * 0.3;
        });
    }

    // Mouse parallax effect
    const mouseX = (window.mouseX || 0) * 0.0001;
    const mouseY = (window.mouseY || 0) * 0.0001;

    if (camera) {
        camera.position.x += (mouseX - camera.position.x) * 0.05;
        camera.position.y += (-mouseY - camera.position.y) * 0.05;
        camera.lookAt(scene.position);
    }

    renderer.render(scene, camera);
}

function startAnimations() {
    animate();
}

function onWindowResize() {
    if (!camera || !renderer) return;

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Navigation
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Scroll effect on navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);

            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }

            // Close mobile menu
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');

            // Update active link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
}

// Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll(`
        .feature-card,
        .skill-card,
        .method-card,
        .testimonial-card,
        .about-content,
        .cta-content
    `);

    animatedElements.forEach((el, index) => {
        el.classList.add('fade-in');
        el.style.transitionDelay = (index * 0.1) + 's';
        observer.observe(el);
    });
}

// Skill Visualizations
function initSkillVisuals() {
    const skillCanvases = document.querySelectorAll('.skill-canvas');

    skillCanvases.forEach(canvas => {
        const skill = canvas.getAttribute('data-skill');
        createSkillVisualization(canvas, skill);
    });
}

function createSkillVisualization(canvas, skillType) {
    const ctx = canvas.getContext('2d');
    canvas.width = 200;
    canvas.height = 150;

    let animationFrame;

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const time = Date.now() * 0.001;

        switch (skillType) {
            case 'price-action':
                drawCandlesticks(ctx, time);
                break;
            case 'risk-management':
                drawRiskChart(ctx, time);
                break;
            case 'precision-trading':
                drawPrecisionIndicator(ctx, time);
                break;
            case 'trading-mindset':
                drawMindsetVisualization(ctx, time);
                break;
        }

        animationFrame = requestAnimationFrame(animate);
    }

    animate();

    // Clean up on scroll away
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting && animationFrame) {
                cancelAnimationFrame(animationFrame);
            } else if (entry.isIntersecting) {
                animate();
            }
        });
    });

    observer.observe(canvas);
}

function drawCandlesticks(ctx, time) {
    const candlesticks = 8;
    const candleWidth = 20;
    const spacing = 25;

    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;

    for (let i = 0; i < candlesticks; i++) {
        const x = 10 + i * spacing;
        const baseHeight = 60 + Math.sin(time + i) * 20;
        const high = baseHeight + 20;
        const low = baseHeight - 20;
        const open = baseHeight + Math.sin(time + i * 0.5) * 10;
        const close = baseHeight + Math.sin(time + i * 0.7) * 15;

        const isGreen = close > open;
        ctx.fillStyle = isGreen ? '#10b981' : '#ef4444';
        ctx.strokeStyle = isGreen ? '#10b981' : '#ef4444';

        // Draw wick
        ctx.beginPath();
        ctx.moveTo(x + candleWidth / 2, 130 - high);
        ctx.lineTo(x + candleWidth / 2, 130 - low);
        ctx.stroke();

        // Draw body
        const bodyTop = Math.max(130 - open, 130 - close);
        const bodyHeight = Math.abs(open - close);
        ctx.fillRect(x, bodyTop, candleWidth, bodyHeight);
    }
}

function drawRiskChart(ctx, time) {
    const centerX = 100;
    const centerY = 75;
    const radius = 50;

    // Draw circular progress
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';

    // Background circle
    ctx.strokeStyle = '#27272a';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.stroke();

    // Progress arc
    const progress = (Math.sin(time) + 1) / 2; // 0 to 1
    ctx.strokeStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, -Math.PI / 2, -Math.PI / 2 + (progress * 2 * Math.PI));
    ctx.stroke();

    // Center text
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(Math.floor(progress * 100) + '%', centerX, centerY + 5);
}

function drawPrecisionIndicator(ctx, time) {
    const centerX = 100;
    const centerY = 75;

    // Draw crosshairs
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;

    const offset = Math.sin(time) * 10;

    // Horizontal line
    ctx.beginPath();
    ctx.moveTo(20, centerY + offset);
    ctx.lineTo(180, centerY + offset);
    ctx.stroke();

    // Vertical line
    ctx.beginPath();
    ctx.moveTo(centerX + offset * 0.5, 20);
    ctx.lineTo(centerX + offset * 0.5, 130);
    ctx.stroke();

    // Center dot
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(centerX + offset * 0.5, centerY + offset, 6, 0, 2 * Math.PI);
    ctx.fill();

    // Concentric circles
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(centerX + offset * 0.5, centerY + offset, i * 15, 0, 2 * Math.PI);
        ctx.stroke();
    }
}

function drawMindsetVisualization(ctx, time) {
    const centerX = 100;
    const centerY = 75;

    // Draw brain-like network
    const nodes = 6;
    const nodePositions = [];

    for (let i = 0; i < nodes; i++) {
        const angle = (i / nodes) * 2 * Math.PI;
        const radius = 40 + Math.sin(time + i) * 5;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        nodePositions.push({ x, y });
    }

    // Draw connections
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes; i++) {
        for (let j = i + 1; j < nodes; j++) {
            const opacity = (Math.sin(time + i + j) + 1) / 4 + 0.1;
            ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
            ctx.beginPath();
            ctx.moveTo(nodePositions[i].x, nodePositions[i].y);
            ctx.lineTo(nodePositions[j].x, nodePositions[j].y);
            ctx.stroke();
        }
    }

    // Draw nodes
    nodePositions.forEach((node, index) => {
        const pulse = Math.sin(time * 2 + index) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(99, 102, 241, ${0.7 + pulse * 0.3})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 4 + pulse * 2, 0, 2 * Math.PI);
        ctx.fill();
    });
}

// Interactive Elements
function initInteractions() {
    // Mouse tracking for parallax
    document.addEventListener('mousemove', (e) => {
        window.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        window.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    // Button hover effects
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            btn.style.transform = 'translateY(-2px) scale(1.05)';
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Card hover effects
    const cards = document.querySelectorAll('.feature-card, .skill-card, .method-card, .testimonial-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px) rotateX(5deg)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) rotateX(0deg)';
        });
    });

    // Floating cards interaction
    const floatingCards = document.querySelectorAll('.trading-card');
    floatingCards.forEach((card, index) => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-20px) rotateY(10deg) scale(1.1)';
            card.style.zIndex = '10';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) rotateY(0deg) scale(1)';
            card.style.zIndex = '1';
        });
    });
}

// Utility functions
function lerp(start, end, factor) {
    return start + (end - start) * factor;
}

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }
    if (renderer) {
        renderer.dispose();
    }
});

// Export for debugging
window.TradeLearnApp = {
    scene,
    camera,
    renderer,
    particles
};