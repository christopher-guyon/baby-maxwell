/* Baby Maxwell's shower page: words from config.js, the calendar and map links,
   the snow globe, and the music. The RSVP form lives in rsvp.js. */
(() => {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const C = window.SHOWER_CONFIG || {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const valid = (d) => d instanceof Date && !Number.isNaN(d.getTime());

  /* ---------- 1. Words from config.js ---------- */
  const tz = C.timeZone || 'America/Detroit';
  const start = new Date(C.eventStart);
  const end = new Date(C.eventEnd);
  const deadline = new Date(`${C.rsvpDeadline}T12:00:00`);
  const clock = (d) => {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' })
      .formatToParts(d).forEach((x) => { p[x.type] = x.value; });
    return { t: p.minute === '00' ? p.hour : `${p.hour}:${p.minute}`, ap: String(p.dayPeriod || '').toUpperCase() };
  };
  const timeRange = () => {
    const a = clock(start);
    const b = clock(end);
    return a.ap === b.ap ? `${a.t}–${b.t} ${b.ap}` : `${a.t} ${a.ap}–${b.t} ${b.ap}`;
  };
  const glue = (text) => text.replace(/ /g, '\u00a0'); // words that must stay on one line
  const words = {
    babyName: C.babyName,
    // "Saturday, February 6, 2027" may break only after the weekday; "1\u20134 PM" never breaks.
    date: valid(start) && new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      .format(start).replace(/, (.*)/, (_, rest) => `, ${glue(rest)}`),
    time: valid(start) && valid(end) && glue(timeRange()),
    venueName: C.venueName,
    // A long address breaks only after a comma: "21311 Telegraph Rd," / "Brownstown Township, MI 48183".
    venueAddress: C.venueAddress && C.venueAddress.split(', ').map(glue).join(', '),
    deadline: valid(deadline) && new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(deadline),
  };
  Object.entries(words).forEach(([key, text]) => {
    if (text) $$(`[data-fill="${key}"]`).forEach((el) => { el.textContent = text; });
  });
  if (valid(start)) $$('time[data-fill="date"]').forEach((el) => el.setAttribute('datetime', C.eventStart));

  const contact = $('[data-fill="contact"]');
  if (contact && C.contactName && C.contactPhone) {
    const digits = C.contactPhone.replace(/\D/g, '');
    const link = document.createElement('a');
    link.href = `sms:${digits.length === 10 ? '+1' + digits : '+' + digits}`;
    link.textContent = glue(C.contactPhone);
    contact.replaceChildren(`${C.contactName} at `, link);
  }

  /* ---------- 2. Calendar and map links: open the app each phone prefers ---------- */
  const ua = navigator.userAgent;
  const place = [C.venueName, C.venueAddress].filter(Boolean).join(', ');
  if (place) {
    const apple = /iPhone|iPad|iPod|Macintosh/i.test(ua);
    const googleMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
      + (C.venuePlaceId ? `&query_place_id=${encodeURIComponent(C.venuePlaceId)}` : '');
    $$('.map-link').forEach((a) => {
      a.href = apple
        ? `https://maps.apple.com/?q=${encodeURIComponent(C.venueName || place)}&address=${encodeURIComponent(C.venueAddress || '')}`
        : googleMaps;
    });
  }
  if (/Android/i.test(ua) && valid(start) && valid(end)) {
    const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const google = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
      + `&text=${encodeURIComponent(`Baby shower for Baby ${C.babyName}`)}`
      + `&dates=${utc(start)}%2F${utc(end)}`
      + `&location=${encodeURIComponent(place)}`
      + `&details=${encodeURIComponent('Bring a pack of diapers for the raffle and a book for baby.')}`;
    $$('.calendar-link').forEach((a) => { a.href = google; a.target = '_blank'; a.rel = 'noopener'; });
  }

  /* ---------- 3. Snow globe: drifting snow, tap or swipe for a flurry, tilt a phone to look around ---------- */
  // All positions are in a 900 × 900 scene that lines up with the globe pictures.
  const globe = $('.globe');
  if (globe) {
    const ctx = $('canvas', globe).getContext('2d');
    const camera = $('.camera', globe);
    const bears = $('.bears', globe);
    const field = $('.field', globe);
    const glass = $('.glass', globe);
    const shine = $('.shine-light', globe);
    const IDLE = 340;  // flakes always falling
    const BURST = 210; // extra flakes after a tap
    const rand = Math.random;
    const clamp = (n) => Math.max(-1, Math.min(1, n));
    const snow = Array.from({ length: IDLE + BURST }, (_, i) => ({
      x: rand() * 900, y: rand() * 790, r: 1.15 + rand() ** 1.6 * 4.3, phase: i * 3.87, vx: 0, vy: 0,
    }));
    let last = 0;
    let frame = 0;
    let onScreen = true;
    let down = false;
    let previousX = 0;
    let targetX = 0;
    let targetY = 0;
    let lookX = 0;
    let lookY = 0;
    let time = 0;
    let power = 0;
    let tiltNow = null; // phones: how the phone is tilted, in degrees ({ side, pitch })
    let rest = null;    // the tilt that counts as "straight on"
    const TILT = 15;    // degrees of tilt for the full turn

    const shake = (push = 0) => {
      if (reduced.matches) return;
      const fresh = power < 0.005;
      power = 1;
      snow.forEach((f, i) => {
        const extra = i >= IDLE;
        if (extra && fresh) f.y = -rand() * 130; // a fresh curtain of flakes from the top
        f.vx = (rand() - 0.5) * 68 + push * 0.24;
        f.vy = extra ? 310 + rand() * 200 : 90 + rand() * 135;
      });
    };

    const paint = (now) => {
      const dt = Math.max(0, Math.min(0.04, (now - last) / 1000));
      last = now;
      power *= Math.exp(-dt * 1.3);
      if (tiltNow && !down) {
        rest = rest || { ...tiltNow };
        const follow = 1 - Math.exp(-dt / 3); // "straight on" follows how the guest holds the phone, over a few seconds
        rest.side += (tiltNow.side - rest.side) * follow;
        rest.pitch += (tiltNow.pitch - rest.pitch) * follow;
        targetX = clamp((tiltNow.side - rest.side) / TILT);
        targetY = clamp((tiltNow.pitch - rest.pitch) / TILT);
      }
      lookX += (targetX - lookX) * (1 - Math.exp(-dt * 5));
      lookY += (targetY - lookY) * (1 - Math.exp(-dt * 5));
      time += dt;
      const drift = reduced.matches ? 0 : 1;
      const x = lookX + 0.27 * Math.sin(time * 0.43) * drift;
      const y = lookY + 0.24 * Math.sin(time * 0.57) * drift;
      const zoom = 1 + drift * (0.015 + 0.005 * Math.sin(time * 0.35));
      camera.style.transform = `translate(${-x * 0.75}%, ${-y * 0.54}%) scale(${zoom})`;
      bears.style.transform = `translate(${-x * 1.35}%, ${-y * 0.78}%)`;
      field.style.transform = `translate(${-x * 0.44}%, ${-y * 0.25}%)`;
      // Light on the glass slides the other way, the glint further than the painted highlight.
      glass.style.transform = `translate(${x * 2.2}%, ${y * 1.6}%)`;
      shine.style.translate = `${x * 5}% ${y * 4}%`;

      ctx.clearRect(0, 0, 900, 900);
      ctx.save();
      ctx.beginPath();
      ctx.arc(450, 443, 425, 0, Math.PI * 2); // inside the glass
      ctx.clip();
      ctx.beginPath();
      ctx.rect(0, 0, 900, 776); // above the stand
      ctx.clip();
      ctx.fillStyle = '#fff';
      for (let i = 0; i < snow.length; i++) {
        if (i >= IDLE && power < 0.005) break;
        const f = snow[i];
        f.vx *= Math.exp(-dt * 1.8);
        f.vy *= Math.exp(-dt * 0.66);
        f.x = (900 + f.x + dt * (f.vx + 17 * Math.sin(time * 1.1 + f.phase) + 10 * Math.sin(time * 0.62) + lookX * 20)) % 900;
        f.y += dt * (f.vy + 19 + f.r * 12);
        if (f.y >= 790) { f.y -= 790; f.x = rand() * 900; }
        if (f.y < 0) continue;
        const alpha = i < IDLE ? 0.68 + f.r * 0.052 : Math.min(0.9, power * 30);
        ctx.globalAlpha = alpha * Math.min(1, Math.max(0, (772 - f.y) / 60));
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      frame = requestAnimationFrame(paint);
    };

    globe.addEventListener('click', () => shake());
    globe.addEventListener('pointerdown', (e) => {
      down = true;
      previousX = e.clientX;
      globe.setPointerCapture(e.pointerId);
    });
    globe.addEventListener('pointermove', (e) => {
      const box = globe.getBoundingClientRect();
      targetX = clamp((2 * (e.clientX - box.left)) / box.width - 1);
      targetY = clamp((2 * (e.clientY - box.top)) / box.height - 1);
      if (down && Math.abs(e.clientX - previousX) > 9) {
        shake(Math.sign(e.clientX - previousX) * 150);
        previousX = e.clientX;
      }
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => globe.addEventListener(type, () => {
      down = false;
      targetX = 0;
      targetY = 0;
    }));

    // Phones and tablets: tilting turns the scene, the way the mouse does on a computer.
    const touch = matchMedia('(hover: none) and (pointer: coarse)');
    addEventListener('deviceorientation', (e) => {
      if (e.beta == null || e.gamma == null || !touch.matches) return;
      const deg = Math.PI / 180;
      const turn = ((screen.orientation ? screen.orientation.angle : window.orientation) || 0) * deg;
      // Which way gravity pulls across the screen. Smooth however the phone is held (beta and gamma alone jump near upright).
      const gx = Math.sin(e.gamma * deg) * Math.cos(e.beta * deg);
      const gy = -Math.sin(e.beta * deg);
      const gz = -Math.cos(e.gamma * deg) * Math.cos(e.beta * deg);
      const across = gx * Math.cos(turn) - gy * Math.sin(turn);
      const along = gx * Math.sin(turn) + gy * Math.cos(turn);
      tiltNow = { side: Math.asin(clamp(across)) / deg, pitch: Math.atan2(gz, -along) / deg };
    });
    // iPhones and iPads ask before a page may read the tilt: the first tap on the globe asks.
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      globe.addEventListener('click', () => {
        if (touch.matches && !reduced.matches) DeviceOrientationEvent.requestPermission().catch(() => {});
      }, { once: true });
    }

    // Only animate while the globe is on screen, and hold still for "reduce motion".
    const sync = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        lookX = lookY = targetX = targetY = power = 0;
        paint(last); // one still frame of snow
        cancelAnimationFrame(frame);
      } else if (onScreen && !document.hidden) {
        frame = requestAnimationFrame(paint);
      }
    };
    new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; sync(); }).observe(globe);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    sync();
  }

  /* ---------- 4. Music: starts with the guest's first tap; the button mutes it ---------- */
  // Phones and browsers block sound until someone taps, clicks or presses a key on the page.
  const music = $('[data-music-audio]');
  const toggle = $('[data-music]');
  if (music && toggle) {
    const KEY = 'baby-maxwell-music';
    const VOLUME = 0.6;
    let wanted = true; // guests who muted it before stay muted
    try { wanted = localStorage.getItem(KEY) !== 'off'; } catch { /* storage blocked */ }
    let resume = false;
    let fade = 0;
    const remember = (on) => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage blocked */ } };

    // The button shows what you hear: a speaker with waves while the music plays.
    const show = () => {
      const on = !music.paused;
      toggle.setAttribute('aria-pressed', String(on));
      toggle.title = on ? 'Mute music' : 'Play music';
    };
    const gestures = ['pointerup', 'keydown', 'touchend', 'click'];
    const onGesture = (e) => { if (!toggle.contains(e.target)) play(); };
    const listen = (on) => gestures.forEach((type) => document[on ? 'addEventListener' : 'removeEventListener'](type, onGesture, true));
    function play() {
      if (!wanted || document.hidden || !music.paused) return;
      const started = music.play();
      if (!started) return;
      started.then(() => {
        listen(false);
        clearInterval(fade); // fade in over about two seconds
        music.volume = 0;
        fade = setInterval(() => {
          music.volume = Math.min(VOLUME, music.volume + VOLUME / 25);
          if (music.volume >= VOLUME) clearInterval(fade);
        }, 80);
      }).catch(() => { /* not allowed yet: wait for the next tap */ });
    }

    toggle.addEventListener('click', () => {
      if (music.paused) {
        wanted = true;
        remember(true);
        play();
      } else {
        wanted = false;
        remember(false);
        clearInterval(fade);
        music.pause();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { resume = !music.paused; music.pause(); }
      else if (resume) { resume = false; play(); }
    });
    music.addEventListener('playing', show);
    music.addEventListener('pause', show);
    music.addEventListener('error', () => { toggle.hidden = true; });
    show();
    listen(true);
    play(); // a browser that allows sound right away (a return visit, say) starts now
  }
})();
