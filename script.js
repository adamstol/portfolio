/* Adam Stolnits · portfolio interactions */
(function () {
    'use strict';

    document.documentElement.classList.add('js');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- sounds (the classic easter eggs) ---------- */
    const secret = new Audio('./audios/Secret.mp4');
    const click = new Audio('./audios/Button.mp4');
    const quack = new Audio('./audios/Quack.mp4');
    [secret, click, quack].forEach(a => { a.preload = 'none'; a.volume = 0.6; });
    const play = (a) => { try { a.currentTime = 0; a.play().catch(() => {}); } catch (e) {} };

    document.getElementById('logo').addEventListener('click', () => play(secret));
    document.querySelectorAll('.job-card').forEach(el => el.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        play(click);
    }));
    document.querySelectorAll('.chip').forEach(el => el.addEventListener('click', () => {
        play(click);
        el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    }));

    /* type "quack" anywhere for a surprise */
    let keyBuf = '';
    window.addEventListener('keydown', (e) => {
        if (e.key.length !== 1) return;
        keyBuf = (keyBuf + e.key.toLowerCase()).slice(-5);
        if (keyBuf === 'quack') { play(quack); burst(window.innerWidth / 2, window.innerHeight / 2, 120); }
    });

    /* ---------- year ---------- */
    document.getElementById('year').textContent = new Date().getFullYear();

    /* ---------- nav: scrolled state, mobile menu, active link ---------- */
    const header = document.getElementById('header');
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const toggle = document.getElementById('menuToggle');
    const links = document.getElementById('navLinks');
    toggle.addEventListener('click', () => {
        const open = links.classList.toggle('open');
        toggle.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open);
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        links.classList.remove('open'); toggle.classList.remove('open'); toggle.setAttribute('aria-expanded', false);
    }));

    const navMap = {};
    links.querySelectorAll('a[href^="#"]').forEach(a => { navMap[a.getAttribute('href').slice(1)] = a; });
    const spy = new IntersectionObserver((entries) => {
        entries.forEach(en => {
            if (!en.isIntersecting) return;
            const id = en.target.id === 'now' ? 'about' : en.target.id;
            Object.values(navMap).forEach(a => a.classList.remove('active'));
            if (navMap[id]) navMap[id].classList.add('active');
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

    /* ---------- hero typing loop ---------- */
    const phrases = [
        'software engineer.',
        'full stack web · applied AI · systems.',
        'ex-Kyndryl software engineer intern.',
        'hackathon organizer.',
        'open to new grad SWE roles.'
    ];
    const typedEl = document.getElementById('typed');
    if (reduceMotion) {
        typedEl.textContent = phrases[0];
    } else {
        let p = 0, i = 0, deleting = false;
        const tick = () => {
            const word = phrases[p];
            i += deleting ? -1 : 1;
            typedEl.textContent = word.slice(0, i);
            let delay = deleting ? 28 : 55 + Math.random() * 45;
            if (!deleting && i === word.length) { deleting = true; delay = 1800; }
            else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 350; }
            setTimeout(tick, delay);
        };
        setTimeout(tick, 700);
    }

    /* ---------- terminal: type commands when scrolled into view ---------- */
    const term = document.getElementById('termBody');
    const tlines = Array.from(term.querySelectorAll('.tline'));
    const runTerminal = async () => {
        const sleep = (ms) => new Promise(r => setTimeout(r, ms));
        for (const line of tlines) {
            const cmd = line.querySelector('.c');
            if (cmd && !reduceMotion) {
                const full = cmd.textContent;
                cmd.textContent = '';
                line.classList.add('shown');
                await sleep(150);
                for (let k = 1; k <= full.length; k++) { cmd.textContent = full.slice(0, k); await sleep(45); }
                await sleep(220);
            } else {
                line.classList.add('shown');
                if (!reduceMotion) await sleep(260);
            }
        }
    };
    const termObs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { termObs.disconnect(); runTerminal(); }
    }, { threshold: 0.35 });
    termObs.observe(term);

    /* ---------- reveal on scroll + stat counters ---------- */
    const countUp = (el) => {
        const target = +el.dataset.count;
        if (reduceMotion) { el.textContent = target.toLocaleString(); return; }
        const t0 = performance.now(), dur = 1400;
        const step = (t) => {
            const k = Math.min(1, (t - t0) / dur);
            el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString();
            if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    const revealObs = new IntersectionObserver((entries) => {
        entries.forEach(en => {
            if (!en.isIntersecting) return;
            en.target.classList.add('in');
            en.target.querySelectorAll('[data-count]').forEach(countUp);
            revealObs.unobserve(en.target);
        });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((el) => {
        // stagger siblings in grids
        const sibs = el.parentElement ? Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal')) : [];
        const idx = sibs.indexOf(el);
        if (idx > 0 && el.parentElement.matches('.project-grid, .now-grid, .timeline')) {
            el.style.transitionDelay = Math.min(idx, 6) * 70 + 'ms';
        }
        revealObs.observe(el);
    });

    /* ---------- project card cursor glow ---------- */
    document.querySelectorAll('.project').forEach(card => {
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });

    /* ---------- ember particles ---------- */
    const canvas = document.getElementById('embers');
    const ctx = canvas.getContext('2d');
    const COLORS = ['#fbbf24', '#f97316', '#ef4444', '#fdba74'];
    let W = 0, H = 0, dpr = 1, embers = [], running = !reduceMotion;

    const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (x, y, burstMode) => ({
        x: x ?? Math.random() * W,
        y: y ?? H + Math.random() * 40,
        r: Math.random() * 1.6 + 0.5,
        vx: burstMode ? (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 0.3,
        vy: burstMode ? -Math.random() * 6 - 1 : -(Math.random() * 0.6 + 0.25),
        life: 0,
        max: burstMode ? 60 + Math.random() * 50 : 300 + Math.random() * 400,
        wob: Math.random() * Math.PI * 2,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        burst: !!burstMode
    });
    const target = () => Math.min(70, Math.round(W / 22));

    function burst(x, y, n) {
        if (!running) return;
        for (let k = 0; k < n; k++) embers.push(spawn(x, y, true));
    }
    window.burst = burst;

    // sparks when you click the big buttons
    document.querySelectorAll('.btn-fire, .pill, .nav-resume').forEach(b => {
        b.addEventListener('click', (e) => burst(e.clientX, e.clientY, 26));
    });

    const frame = () => {
        if (!running) return;
        ctx.clearRect(0, 0, W, H);
        let ambient = 0;
        for (const e of embers) if (!e.burst) ambient++;
        if (ambient < target() && Math.random() < 0.5) embers.push(spawn());

        ctx.globalCompositeOperation = 'lighter';
        embers = embers.filter(e => {
            e.life++;
            e.wob += 0.03;
            e.x += e.vx + Math.sin(e.wob) * 0.25;
            e.y += e.vy;
            if (e.burst) { e.vy += 0.12; e.vx *= 0.97; }
            const t = e.life / e.max;
            if (t >= 1 || e.y < -20) return false;
            const a = t < 0.1 ? t * 10 : 1 - (t - 0.1) / 0.9;
            ctx.globalAlpha = Math.max(0, a) * 0.9;
            ctx.fillStyle = e.c;
            ctx.shadowColor = e.c;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
            ctx.fill();
            return true;
        });
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        requestAnimationFrame(frame);
    };

    if (running) {
        resize();
        // seed some embers across the screen so it isn't empty on load
        for (let k = 0; k < target(); k++) { const e = spawn(); e.y = Math.random() * H; e.life = Math.random() * e.max * 0.5; embers.push(e); }
        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', () => {
            const was = running;
            running = !document.hidden;
            if (running && !was) requestAnimationFrame(frame);
        });
        requestAnimationFrame(frame);
    }

    console.log('%c🔥 hey, you found the console. try typing "quack" on the page.', 'color:#f97316;font:700 13px monospace');
})();
