/* ==========================================================================
   HOUSIE ULTIMATE — Advanced Horror Cyberpunk JavaScript Engine
   Features: Particle System, Custom Cursor Trail, 3D Card Tilt,
             Scroll Animations, Counter Animation, Glitch Events,
             Modal Manager, Mobile Drawer
   ========================================================================== */

(function () {
    'use strict';

    /* ------------------------------------------------------------------
       UTILITY
       ------------------------------------------------------------------ */
    const qs  = (sel, root = document) => root.querySelector(sel);
    const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];
    const lerp = (a, b, t) => a + (b - a) * t;
    const rand = (min, max) => Math.random() * (max - min) + min;

    /* ------------------------------------------------------------------
       CUSTOM CURSOR
       ------------------------------------------------------------------ */
    const cursorDot  = qs('#cursor-dot');
    const cursorRing = qs('#cursor-ring');
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (cursorDot) {
            cursorDot.style.left = mouseX + 'px';
            cursorDot.style.top  = mouseY + 'px';
        }
    });

    function animateCursor() {
        ringX = lerp(ringX, mouseX, 0.12);
        ringY = lerp(ringY, mouseY, 0.12);
        if (cursorRing) {
            cursorRing.style.left = ringX + 'px';
            cursorRing.style.top  = ringY + 'px';
        }
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Cursor grow on interactive elements
    const interactiveEls = 'a, button, .feature-card, .mode-card, .step-card, .prize-item, .download-badge';
    document.addEventListener('mouseover', e => {
        if (e.target.closest(interactiveEls)) {
            if (cursorRing) {
                cursorRing.style.width  = '56px';
                cursorRing.style.height = '56px';
                cursorRing.style.borderColor = 'rgba(255,0,60,0.8)';
            }
        }
    });
    document.addEventListener('mouseout', e => {
        if (e.target.closest(interactiveEls)) {
            if (cursorRing) {
                cursorRing.style.width  = '36px';
                cursorRing.style.height = '36px';
                cursorRing.style.borderColor = 'rgba(255,0,60,0.5)';
            }
        }
    });

    /* ------------------------------------------------------------------
       CURSOR BLOOD TRAIL
       ------------------------------------------------------------------ */
    const trailPool = [];
    const TRAIL_LENGTH = 14;

    for (let i = 0; i < TRAIL_LENGTH; i++) {
        const dot = document.createElement('div');
        dot.className = 'trail-dot';
        dot.style.opacity = '0';
        document.body.appendChild(dot);
        trailPool.push({ el: dot, x: 0, y: 0 });
    }

    const trailPositions = new Array(TRAIL_LENGTH).fill({ x: 0, y: 0 });

    document.addEventListener('mousemove', e => {
        trailPositions.unshift({ x: e.clientX, y: e.clientY });
        trailPositions.length = TRAIL_LENGTH;
    });

    function animateTrail() {
        trailPool.forEach((dot, i) => {
            const pos = trailPositions[i] || trailPositions[trailPositions.length - 1];
            dot.x = lerp(dot.x, pos.x, 0.35);
            dot.y = lerp(dot.y, pos.y, 0.35);
            const scale = 1 - (i / TRAIL_LENGTH);
            const alpha = scale * 0.7;
            dot.el.style.cssText = `
                left: ${dot.x}px;
                top: ${dot.y}px;
                opacity: ${alpha};
                transform: translate(-50%,-50%) scale(${scale});
                position: fixed;
                width: 5px; height: 5px;
                border-radius: 50%;
                pointer-events: none;
                z-index: 99990;
                background: rgb(${255 - i * 8}, ${i * 2}, ${i * 4});
                box-shadow: 0 0 ${6 - i * 0.3}px rgba(255,0,60,${alpha});
            `;
        });
        requestAnimationFrame(animateTrail);
    }
    animateTrail();

    /* ------------------------------------------------------------------
       PARTICLE SYSTEM (Floating Tambola Numbers)
       ------------------------------------------------------------------ */
    const canvas = qs('#particleCanvas');
    const ctx    = canvas ? canvas.getContext('2d') : null;

    if (canvas && ctx) {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            canvas.width  = window.innerWidth;
            canvas.height = window.innerHeight;
        });

        const NUMBERS = Array.from({ length: 45 }, () => Math.floor(rand(1, 90)));
        const particles = NUMBERS.map(n => ({
            num: n,
            x: rand(0, canvas.width),
            y: rand(0, canvas.height),
            size: rand(10, 26),
            speedX: rand(-0.2, 0.2),
            speedY: rand(-0.45, -0.1),
            alpha: rand(0.04, 0.2),
            rotation: rand(0, Math.PI * 2),
            rotSpeed: rand(-0.005, 0.005),
            colorType: Math.floor(rand(0, 3)), // 0=purple, 1=cyan, 2=magenta
        }));

        function drawParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.globalAlpha = p.alpha;

                // Color and glow based on type
                let color, shadowColor;
                if (p.colorType === 0) { color = '#c24bff'; shadowColor = 'rgba(194,75,255,0.8)'; }
                else if (p.colorType === 1) { color = '#00e5ff'; shadowColor = 'rgba(0,229,255,0.8)'; }
                else { color = '#ff00cc'; shadowColor = 'rgba(255,0,204,0.8)'; }

                ctx.shadowBlur  = 14;
                ctx.shadowColor = shadowColor;
                ctx.fillStyle   = color;
                ctx.font = `bold ${p.size}px "Orbitron", monospace`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(String(p.num).padStart(2, '0'), 0, 0);
                ctx.restore();

                p.x += p.speedX;
                p.y += p.speedY;
                p.rotation += p.rotSpeed;

                if (p.y < -30) { p.y = canvas.height + 30; p.x = rand(0, canvas.width); }
                if (p.x < -30) p.x = canvas.width + 30;
                if (p.x > canvas.width + 30) p.x = -30;
            });

            requestAnimationFrame(drawParticles);
        }
        drawParticles();
    }

    /* ------------------------------------------------------------------
       NAVBAR SCROLL
       ------------------------------------------------------------------ */
    const navbar = qs('#navbar');
    window.addEventListener('scroll', () => {
        navbar && navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });

    /* ------------------------------------------------------------------
       MOBILE NAVIGATION DRAWER
       ------------------------------------------------------------------ */
    const menuToggle    = qs('#menuToggle');
    const navLinks      = qs('#navLinks');
    const drawerOverlay = qs('#drawerOverlay');

    function openDrawer() {
        navLinks.classList.add('active');
        drawerOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeDrawer() {
        navLinks.classList.remove('active');
        if (!termsModal || !termsModal.classList.contains('active')) {
            drawerOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    menuToggle && menuToggle.addEventListener('click', () => {
        navLinks.classList.contains('active') ? closeDrawer() : openDrawer();
    });

    qsa('.nav-item').forEach(item => item.addEventListener('click', closeDrawer));

    /* ------------------------------------------------------------------
       TERMS & CONDITIONS MODAL
       ------------------------------------------------------------------ */
    const termsModal        = qs('#termsModal');
    const openModalBtn      = qs('#openModalBtn');
    const footerTermsLink   = qs('#footerTermsLink');
    const closeModalBtn     = qs('#closeModalBtn');
    const closeModalBtnFtr  = qs('#closeModalBtnFooter');

    function openModal() {
        if (!termsModal) return;
        closeDrawer();
        termsModal.classList.add('active');
        drawerOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeModal() {
        if (!termsModal) return;
        termsModal.classList.remove('active');
        drawerOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (termsModal) {
        if (openModalBtn && openModalBtn.tagName === 'BUTTON') {
            openModalBtn.addEventListener('click', openModal);
        }
        if (footerTermsLink && footerTermsLink.getAttribute('href') === 'javascript:void(0)') {
            footerTermsLink.addEventListener('click', openModal);
        }
        closeModalBtn   && closeModalBtn.addEventListener('click', closeModal);
        closeModalBtnFtr && closeModalBtnFtr.addEventListener('click', closeModal);
        drawerOverlay   && drawerOverlay.addEventListener('click', () => {
            if (termsModal.classList.contains('active')) closeModal();
            else closeDrawer();
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                if (termsModal.classList.contains('active')) closeModal();
                else if (navLinks.classList.contains('active')) closeDrawer();
            }
        });
    } else {
        drawerOverlay   && drawerOverlay.addEventListener('click', closeDrawer);
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                closeDrawer();
            }
        });
    }

    /* ------------------------------------------------------------------
       COUNTER ANIMATION (Hero Stats)
       ------------------------------------------------------------------ */
    function animateCounter(el) {
        const target = parseInt(el.dataset.target, 10);
        if (isNaN(target)) return;
        const duration = 1800;
        const start    = performance.now();
        function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const ease = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(ease * target);
            el.textContent = String(current).padStart(2, '0');
            if (progress < 1) requestAnimationFrame(tick);
            else el.textContent = String(target).padStart(2, '0');
        }
        requestAnimationFrame(tick);
    }

    /* ------------------------------------------------------------------
       INTERSECTION OBSERVER — Scroll Animations & Counters
       ------------------------------------------------------------------ */
    const observerOpts = { threshold: 0.15, rootMargin: '0px 0px -60px 0px' };

    const animObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;

            // Animate counters
            qsa('[data-target]', el.closest('section') || document).forEach(counter => {
                if (!counter.dataset.animated) {
                    counter.dataset.animated = '1';
                    animateCounter(counter);
                }
            });

            // Scroll reveal
            el.style.opacity    = '1';
            el.style.transform  = 'translateY(0) scale(1)';
            animObserver.unobserve(el);
        });
    }, observerOpts);

    qsa('[data-aos]').forEach(el => {
        el.style.opacity   = '0';
        el.style.transform = 'translateY(40px) scale(0.96)';
        el.style.transition = 'opacity 0.7s cubic-bezier(0.4,0,0.2,1), transform 0.7s cubic-bezier(0.4,0,0.2,1)';
        const delay = el.dataset.aosDelay;
        if (delay) el.style.transitionDelay = delay + 'ms';
        animObserver.observe(el);
    });

    /* ------------------------------------------------------------------
       3D TILT EFFECT ON FEATURE CARDS
       ------------------------------------------------------------------ */
    qsa('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top  + rect.height / 2;
            const dx = (e.clientX - cx) / (rect.width  / 2);
            const dy = (e.clientY - cy) / (rect.height / 2);
            const rx = dy * -12;
            const ry = dx * 12;
            card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-10px) scale(1.02)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
            setTimeout(() => { card.style.transition = ''; }, 500);
        });
    });

    /* ------------------------------------------------------------------
       RANDOM GLITCH FLASH
       ------------------------------------------------------------------ */
    function triggerGlitchFlash() {
        const overlay = document.createElement('div');
        const isType1 = Math.random() > 0.5;
        overlay.style.cssText = `
            position:fixed;top:0;left:0;width:100vw;height:100vh;
            background:${isType1 ? 'rgba(140,0,255,0.04)' : 'rgba(0,229,255,0.03)'};
            pointer-events:none;z-index:9996;
            animation:glitchFlash 0.18s steps(1) forwards;
        `;
        document.body.appendChild(overlay);
        setTimeout(() => overlay.remove(), 250);
    }

    const glitchStyle = document.createElement('style');
    glitchStyle.textContent = `
        @keyframes glitchFlash {
            0%,100%{opacity:0}
            20%{opacity:1;background:rgba(140,0,255,0.05);clip-path:polygon(0 20%,100% 20%,100% 35%,0 35%)}
            40%{opacity:0}
            60%{opacity:1;background:rgba(0,229,255,0.04);clip-path:polygon(0 60%,100% 60%,100% 75%,0 75%)}
            80%{opacity:0}
        }
    `;
    document.head.appendChild(glitchStyle);

    // Random interval glitch
    function scheduleGlitch() {
        const delay = rand(4000, 10000);
        setTimeout(() => {
            triggerGlitchFlash();
            scheduleGlitch();
        }, delay);
    }
    scheduleGlitch();

    /* ------------------------------------------------------------------
       SMOOTH SCROLL FOR ANCHOR LINKS
       ------------------------------------------------------------------ */
    qsa('a[href^="#"]').forEach(link => {
        link.addEventListener('click', e => {
            const target = qs(link.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    /* ------------------------------------------------------------------
       ACTIVE NAV HIGHLIGHTING
       ------------------------------------------------------------------ */
    const sections = qsa('section[id]');
    const navItems = qsa('.nav-item');

    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navItems.forEach(item => {
                    item.style.color = item.getAttribute('href') === `#${id}`
                        ? 'var(--neon-red)'
                        : '';
                });
            }
        });
    }, { threshold: 0.4 });

    sections.forEach(s => sectionObserver.observe(s));

    /* ------------------------------------------------------------------
       WEB AUDIO SYNTH ENGINE (Casino Retro Sounds)
       ------------------------------------------------------------------ */
    let audioCtx = null;
    let soundEnabled = true;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    function playTone(freq, type, duration, delay = 0, vol = 0.1) {
        if (!soundEnabled) return;
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
            
            gain.gain.setValueAtTime(vol, audioCtx.currentTime + delay);
            // Exponential decay
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + delay + duration);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start(audioCtx.currentTime + delay);
            osc.stop(audioCtx.currentTime + delay + duration);
        } catch (e) {
            console.warn("AudioContext block/error:", e);
        }
    }

    function playSpinClick() {
        playTone(180, 'sawtooth', 0.04, 0, 0.06);
    }

    function playStopClick() {
        playTone(320, 'square', 0.12, 0, 0.08);
        playTone(160, 'sine', 0.12, 0, 0.12);
    }

    function playWinSound() {
        const tempo = 0.11;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C Major arpeggio
        notes.forEach((freq, i) => {
            playTone(freq, 'triangle', 0.35, i * tempo, 0.15);
            playTone(freq * 1.5, 'sine', 0.2, i * tempo, 0.06);
        });
    }

    function playScratchClick() {
        playTone(rand(900, 1400), 'sine', 0.03, 0, 0.02);
    }

    /* Sound Toggle Control */
    const soundToggle = qs('#sound-toggle');
    const iconOn = qs('.sound-icon-on', soundToggle);
    const iconOff = qs('.sound-icon-off', soundToggle);

    soundToggle && soundToggle.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        if (soundEnabled) {
            initAudio();
            iconOn.style.display = 'block';
            iconOff.style.display = 'none';
            playTone(440, 'sine', 0.15, 0, 0.08);
        } else {
            iconOn.style.display = 'none';
            iconOff.style.display = 'block';
        }
    });

    /* ------------------------------------------------------------------
       PHYSICS COIN RAIN ENGINE
       ------------------------------------------------------------------ */
    let coinCanvas = null;
    let coinCtx = null;
    let coins = [];
    let coinRainActive = false;

    function initCoinRain() {
        if (coinCanvas) return;
        coinCanvas = document.createElement('canvas');
        coinCanvas.id = 'coinRainCanvas';
        coinCanvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:99995;';
        document.body.appendChild(coinCanvas);
        coinCtx = coinCanvas.getContext('2d');
        coinCanvas.width = window.innerWidth;
        coinCanvas.height = window.innerHeight;
        
        window.addEventListener('resize', () => {
            if (coinCanvas) {
                coinCanvas.width = window.innerWidth;
                coinCanvas.height = window.innerHeight;
            }
        });
    }

    class Coin {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = rand(7, 13);
            this.vx = rand(-5, 5);
            this.vy = rand(-16, -6);
            this.gravity = 0.45;
            this.bounce = rand(0.42, 0.55);
            this.color = Math.random() > 0.4 ? '#ffd700' : '#ff00cc'; // Gold or cyber pink
            this.angle = rand(0, Math.PI * 2);
            this.rotationSpeed = rand(-0.25, 0.25);
            this.opacity = 1.0;
        }
        update() {
            this.vy += this.gravity;
            this.x += this.vx;
            this.y += this.vy;
            this.angle += this.rotationSpeed;

            // Bounce on window bottom boundary
            if (this.y > window.innerHeight - this.size) {
                this.y = window.innerHeight - this.size;
                this.vy = -this.vy * this.bounce;
                this.vx *= 0.85; // drag
            }
            if (Math.abs(this.vy) < 1 && this.y >= window.innerHeight - this.size) {
                this.opacity -= 0.025;
            }
        }
        draw() {
            coinCtx.save();
            coinCtx.translate(this.x, this.y);
            coinCtx.rotate(this.angle);
            coinCtx.globalAlpha = Math.max(0, this.opacity);
            
            coinCtx.beginPath();
            // Create spinning 3D perspective ellipse
            coinCtx.ellipse(0, 0, this.size, this.size * Math.abs(Math.sin(this.angle)), 0, 0, Math.PI * 2);
            
            coinCtx.shadowBlur = 12;
            coinCtx.shadowColor = this.color;
            coinCtx.fillStyle = this.color;
            coinCtx.fill();
            
            coinCtx.strokeStyle = '#ffffff';
            coinCtx.lineWidth = 1;
            coinCtx.stroke();
            
            coinCtx.restore();
        }
    }

    function triggerCoinRain(count = 70) {
        initCoinRain();
        for (let i = 0; i < count; i++) {
            coins.push(new Coin(rand(window.innerWidth * 0.1, window.innerWidth * 0.9), rand(-50, -10)));
        }
        if (!coinRainActive) {
            coinRainActive = true;
            animateCoinRain();
        }
    }

    function animateCoinRain() {
        if (coins.length === 0) {
            coinRainActive = false;
            coinCtx && coinCtx.clearRect(0, 0, coinCanvas.width, coinCanvas.height);
            return;
        }
        coinCtx.clearRect(0, 0, coinCanvas.width, coinCanvas.height);
        
        coins.forEach((coin, index) => {
            coin.update();
            coin.draw();
            if (coin.opacity <= 0 || coin.x < -30 || coin.x > coinCanvas.width + 30) {
                coins.splice(index, 1);
            }
        });
        
        requestAnimationFrame(animateCoinRain);
    }

    /* ------------------------------------------------------------------
       CYBER SPIN SLOT MACHINE ENGINE
       ------------------------------------------------------------------ */
    const REEL_BALLS = [
        { num: '77', class: 'slot-ball-77' },
        { num: '07', class: 'slot-ball-07' },
        { num: '90', class: 'slot-ball-90' },
        { num: '11', class: 'tambola-ball' },
        { num: '22', class: 'tambola-ball' },
        { num: '45', class: 'tambola-ball' },
        { num: '88', class: 'tambola-ball' },
        { num: '03', class: 'tambola-ball' },
        { num: '63', class: 'tambola-ball' },
        { num: '17', class: 'tambola-ball' }
    ];

    let currentCredits = 500;
    let currentBet = 10;
    let isSpinning = false;

    // Elements
    const slotBalanceEl = qs('#slot-balance');
    const slotBetEl     = qs('#slot-bet');
    const slotWinningsEl = qs('#slot-winnings');
    const spinButton    = qs('#spin-button');
    const leverRod      = qs('#lever-rod');
    const ledMessageEl  = qs('#led-message');
    const betMinusBtn   = qs('#bet-minus');
    const betPlusBtn    = qs('#bet-plus');
    const betMaxBtn     = qs('#bet-max');

    const reelStrips = [qs('#reel-1'), qs('#reel-2'), qs('#reel-3')];
    function getBallHeight() {
        return window.innerWidth <= 768 ? 46 : 60; // 38px size + 8px margin on mobile vs 48px size + 12px margin on desktop
    }
    const VIEW_BALLS_COUNT = 3;

    function formatNumber(num, length = 5) {
        return String(Math.floor(num)).padStart(length, '0');
    }

    function updateScreens(winnings = 0) {
        if (slotBalanceEl) slotBalanceEl.textContent = formatNumber(currentCredits);
        if (slotBetEl) slotBetEl.textContent = formatNumber(currentBet);
        if (slotWinningsEl) slotWinningsEl.textContent = formatNumber(winnings);
    }

    // Initialize reel contents
    function populateReel(reelStrip, finalIndex) {
        const balls = [];
        // Add random balls leading up to the final visible sequence
        for (let i = 0; i < 24; i++) {
            const rBall = REEL_BALLS[Math.floor(Math.random() * REEL_BALLS.length)];
            balls.push(rBall);
        }
        // Set the targeted 3 landing balls (middle one is finalIndex)
        const finalBall = REEL_BALLS[finalIndex];
        const nextBall  = REEL_BALLS[(finalIndex + 1) % REEL_BALLS.length];
        const prevBall  = REEL_BALLS[(finalIndex - 1 + REEL_BALLS.length) % REEL_BALLS.length];
        
        balls.push(prevBall, finalBall, nextBall);

        reelStrip.innerHTML = balls.map(b => `
            <div class="tambola-ball ${b.class}">${b.num}</div>
        `).join('');

        return balls.length;
    }

    function initSlot() {
        populateReel(reelStrips[0], 0);
        populateReel(reelStrips[1], 1);
        populateReel(reelStrips[2], 2);
        updateScreens();
    }

    function spinSlot() {
        if (isSpinning) return;
        if (currentCredits < currentBet) {
            if (ledMessageEl) {
                ledMessageEl.textContent = "INSUFFICIENT CREDITS!";
                ledMessageEl.style.color = 'var(--neon-magenta)';
            }
            playTone(130, 'sawtooth', 0.3, 0, 0.15);
            return;
        }

        // Trigger Audio Start
        initAudio();
        isSpinning = true;
        
        // Deduct Bet
        currentCredits -= currentBet;
        updateScreens(0);

        if (ledMessageEl) {
            ledMessageEl.textContent = "SPINNING REELS...";
            ledMessageEl.style.color = 'var(--electric-cyan)';
        }

        // Animate Lever
        if (leverRod) {
            leverRod.classList.add('pulled');
            setTimeout(() => leverRod.classList.remove('pulled'), 400);
        }

        // Sound Engine Spin Loop
        let delayTime = 50;
        function playReelTick() {
            if (!isSpinning) return;
            playSpinClick();
            delayTime *= 1.15;
            if (delayTime < 600) {
                setTimeout(playReelTick, delayTime);
            }
        }
        playReelTick();

        // Landing Indices for each reel
        const targetIndices = [
            Math.floor(Math.random() * REEL_BALLS.length),
            Math.floor(Math.random() * REEL_BALLS.length),
            Math.floor(Math.random() * REEL_BALLS.length)
        ];

        // Animate each reel strip
        reelStrips.forEach((strip, reelIdx) => {
            const numBalls = populateReel(strip, targetIndices[reelIdx]);
            strip.classList.add('spinning');
            strip.style.transition = 'none';
            strip.style.transform = 'translateY(0)';

            // Staggered stop times
            const duration = 1500 + reelIdx * 700; 
            
            setTimeout(() => {
                const displacement = (numBalls - VIEW_BALLS_COUNT) * getBallHeight();
                strip.style.transition = `transform ${duration}ms cubic-bezier(0.1, 0.82, 0.15, 1)`;
                strip.style.transform = `translateY(-${displacement}px)`;
            }, 50);

            setTimeout(() => {
                strip.classList.remove('spinning');
                playStopClick();
                
                // If it's the last reel, evaluate results
                if (reelIdx === 2) {
                    evaluateResults(targetIndices);
                }
            }, 1500 + reelIdx * 700);
        });
    }

    function evaluateResults(indices) {
        const results = indices.map(idx => REEL_BALLS[idx].num);
        let winMultiplier = 0;
        let ledText = "";

        if (results[0] === results[1] && results[1] === results[2]) {
            // Three numbers matching
            const matchedVal = results[0];
            if (matchedVal === '77' || matchedVal === '07' || matchedVal === '90') {
                winMultiplier = 45; // Special balls jackpot
                ledText = `💥 ULTRA JACKPOT! MATCHED 3x [${matchedVal}] 💥`;
            } else {
                winMultiplier = 20; // Standard match 3
                ledText = `🎰 SUPER SPIN WIN! MATCHED 3x [${matchedVal}] 🎰`;
            }
        } else if (results[0] === results[1] || results[1] === results[2] || results[0] === results[2]) {
            // Two numbers matching
            winMultiplier = 4;
            let matchedPair = results[0] === results[1] ? results[0] : results[2];
            ledText = `🎉 WIN! MATCHED 2x [${matchedPair}] 🎉`;
        } else {
            // Check for lucky combination (7, 77, 90 in any configuration)
            const luckyBalls = ['07', '77', '90'];
            const matchCount = results.filter(val => luckyBalls.includes(val)).length;
            if (matchCount === 3) {
                winMultiplier = 12;
                ledText = "⚡ CYBER LUCKY RUN: 7, 77 & 90! ⚡";
            } else if (matchCount === 2) {
                winMultiplier = 2;
                ledText = "✨ LUCKY PAIR REVEALED! ✨";
            } else {
                ledText = "TRY AGAIN! PLAY FOR THE JACKPOT";
            }
        }

        const totalWinnings = winMultiplier * currentBet;
        currentCredits += totalWinnings;
        
        if (totalWinnings > 0) {
            playWinSound();
            triggerCoinRain(Math.min(50 + totalWinnings / 2, 180));
            if (ledMessageEl) {
                ledMessageEl.textContent = ledText;
                ledMessageEl.style.color = 'var(--toxic-green)';
            }
        } else {
            if (ledMessageEl) {
                ledMessageEl.textContent = ledText;
                ledMessageEl.style.color = 'var(--neon-red)';
            }
        }

        updateScreens(totalWinnings);
        isSpinning = false;
    }

    // Bind Button & Lever clicks
    spinButton && spinButton.addEventListener('click', spinSlot);
    
    // Add click listener on lever knob/rod itself
    const leverMechanism = qs('.lever-mechanism');
    leverMechanism && leverMechanism.addEventListener('click', spinSlot);

    // Bet controls
    betMinusBtn && betMinusBtn.addEventListener('click', () => {
        if (isSpinning) return;
        currentBet = Math.max(10, currentBet - 10);
        playTone(200, 'sine', 0.08, 0, 0.08);
        updateScreens();
    });
    betPlusBtn && betPlusBtn.addEventListener('click', () => {
        if (isSpinning) return;
        currentBet = Math.min(100, currentBet + 10);
        playTone(240, 'sine', 0.08, 0, 0.08);
        updateScreens();
    });
    betMaxBtn && betMaxBtn.addEventListener('click', () => {
        if (isSpinning) return;
        currentBet = 100;
        playTone(280, 'sine', 0.12, 0, 0.12);
        updateScreens();
    });

    initSlot();


    /* ------------------------------------------------------------------
       ADVANCED TICKET SCRATCH CARD LOGIC
       ------------------------------------------------------------------ */
    const scratchCanvas = qs('#scratch-canvas');
    const scratchCtx    = scratchCanvas ? scratchCanvas.getContext('2d') : null;
    const scratchBadge  = qs('#scratch-win-badge');
    const resetScratchBtn = qs('#reset-scratch-btn');
    
    let isScratching = false;
    let scratchCompleted = false;

    function initScratchCard() {
        if (!scratchCanvas || !scratchCtx) return;
        
        scratchCompleted = false;
        scratchBadge && scratchBadge.classList.remove('active');
        
        // Reset canvas composites
        scratchCtx.globalCompositeOperation = 'source-over';
        
        // Canvas dimensions
        const rect = scratchCanvas.getBoundingClientRect();
        scratchCanvas.width = rect.width || 340;
        scratchCanvas.height = rect.height || 130;

        // Draw Holographic Metallic Silver Cover
        const grad = scratchCtx.createLinearGradient(0, 0, scratchCanvas.width, scratchCanvas.height);
        grad.addColorStop(0, '#594d73');
        grad.addColorStop(0.2, '#b3a2cf');
        grad.addColorStop(0.5, '#775e9e');
        grad.addColorStop(0.8, '#b3a2cf');
        grad.addColorStop(1, '#392a54');
        scratchCtx.fillStyle = grad;
        scratchCtx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);

        // Tech Grid Texture Overlay
        scratchCtx.strokeStyle = 'rgba(0, 229, 255, 0.18)';
        scratchCtx.lineWidth = 1;
        for (let x = 15; x < scratchCanvas.width; x += 20) {
            scratchCtx.beginPath();
            scratchCtx.moveTo(x, 0);
            scratchCtx.lineTo(x, scratchCanvas.height);
            scratchCtx.stroke();
        }
        for (let y = 15; y < scratchCanvas.height; y += 18) {
            scratchCtx.beginPath();
            scratchCtx.moveTo(0, y);
            scratchCtx.lineTo(scratchCanvas.width, y);
            scratchCtx.stroke();
        }

        // Draw HUD Glitch Warning text on the scratch coating
        scratchCtx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        scratchCtx.font = 'bold 0.85rem "Orbitron", sans-serif';
        scratchCtx.textAlign = 'center';
        scratchCtx.textBaseline = 'middle';
        scratchCtx.shadowColor = 'rgba(0, 229, 255, 0.8)';
        scratchCtx.shadowBlur = 8;
        scratchCtx.fillText('// DECRYPT_TICKET.SHIELD', scratchCanvas.width / 2, scratchCanvas.height / 2 - 10);
        
        scratchCtx.font = '0.65rem "Share Tech Mono", monospace';
        scratchCtx.fillStyle = 'var(--neon-magenta)';
        scratchCtx.shadowColor = 'var(--neon-magenta)';
        scratchCtx.fillText('[ SCRATCH WITH POINTER TO REVEAL ]', scratchCanvas.width / 2, scratchCanvas.height / 2 + 15);
        
        // Reset shadow
        scratchCtx.shadowBlur = 0;
    }

    function getCoords(e) {
        const rect = scratchCanvas.getBoundingClientRect();
        if (e.touches && e.touches.length > 0) {
            return {
                x: e.touches[0].clientX - rect.left,
                y: e.touches[0].clientY - rect.top
            };
        }
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    function scratch(e) {
        if (!isScratching || scratchCompleted || !scratchCtx) return;
        e.preventDefault();

        const coords = getCoords(e);
        
        // Use composite operation to clear pixels
        scratchCtx.globalCompositeOperation = 'destination-out';
        scratchCtx.beginPath();
        scratchCtx.arc(coords.x, coords.y, 16, 0, Math.PI * 2);
        scratchCtx.fill();

        // Periodically trigger audio clicks for scratch feedback
        if (Math.random() > 0.7) {
            playScratchClick();
        }

        // Check if cleared
        checkScratchCleared();
    }

    let scratchThrottle = 0;
    function checkScratchCleared() {
        if (scratchCompleted) return;
        
        // Throttle check to avoid UI latency
        scratchThrottle++;
        if (scratchThrottle % 18 !== 0) return;

        // Sample pixels on a sparse grid to verify decryption ratio
        const checkPoints = 64;
        let cleared = 0;
        
        for (let i = 0; i < checkPoints; i++) {
            const sampleX = Math.floor(rand(10, scratchCanvas.width - 10));
            const sampleY = Math.floor(rand(10, scratchCanvas.height - 10));
            const imgData = scratchCtx.getImageData(sampleX, sampleY, 1, 1).data;
            if (imgData[3] === 0) { // Alpha is 0 (fully scratched/transparent)
                cleared++;
            }
        }

        const clearedRatio = cleared / checkPoints;
        if (clearedRatio > 0.8) {
            scratchCompleted = true;
            
            // Sweep away rest of the canvas smoothly
            scratchCtx.clearRect(0, 0, scratchCanvas.width, scratchCanvas.height);
            
            // Show badge
            scratchBadge && scratchBadge.classList.add('active');
            
            // Payout reward
            currentCredits += 150;
            updateScreens(0);
            playWinSound();
            triggerCoinRain(90);

            if (ledMessageEl) {
                ledMessageEl.textContent = "SCRATCH CARD REDEEMED! +150 COINS";
                ledMessageEl.style.color = 'var(--toxic-green)';
            }
        }
    }

    if (scratchCanvas) {
        const startScratch = (e) => {
            initAudio();
            isScratching = true;
            scratch(e);
        };
        const endScratch = () => { isScratching = false; };

        scratchCanvas.addEventListener('mousedown', startScratch);
        scratchCanvas.addEventListener('touchstart', startScratch);
        
        window.addEventListener('mousemove', scratch);
        window.addEventListener('touchmove', scratch, { passive: false });
        
        window.addEventListener('mouseup', endScratch);
        window.addEventListener('touchend', endScratch);

        // Initial paint
        setTimeout(initScratchCard, 500);
        
        // Handle resizing redraws
        window.addEventListener('resize', () => {
            if (!scratchCompleted) {
                initScratchCard();
            }
        });
    }

    resetScratchBtn && resetScratchBtn.addEventListener('click', () => {
        initAudio();
        initScratchCard();
        playTone(300, 'sine', 0.1, 0, 0.08);
    });

    // Global Gambling Click Interaction: spawn gold coins & sound beeps on button clicks!
    document.addEventListener('click', (e) => {
        const interactiveSelector = 'a, button, .feature-card, .mode-card, .step-card, .prize-item, .download-badge, .email-link';
        if (e.target.closest(interactiveSelector)) {
            const isSlotControl = e.target.closest('#spin-button, #sound-toggle, #bet-minus, #bet-plus, #bet-max, .lever-mechanism');
            const isScratchControl = e.target.closest('#reset-scratch-btn, #scratch-canvas');
            
            if (!isSlotControl && !isScratchControl) {
                initAudio();
                // Play arcade casino sound
                playTone(rand(700, 1100), 'sine', 0.07, 0, 0.05);
                // Trigger 10 coin splashes
                triggerCoinRain(10);
            }
        }
    });

})();
