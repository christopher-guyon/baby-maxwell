/* The RSVP form. Replies go to the Google Sheet through Google Apps Script (README, step 5).
   Each confirmation email has a private link (…/#edit=…) that opens this page with the reply filled in. */
(() => {
  'use strict';
  const form = document.querySelector('.rsvp-form');
  if (!form) return;

  const C = window.SHOWER_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const MAX = Math.min(12, Math.max(1, parseInt(C.maxPartySize, 10) || 6));
  const endpoint = String(C.rsvpEndpoint || '').trim();
  const onThisComputer = location.protocol === 'file:'
    || /^(localhost|127\.0\.0\.1|\[::1\])$|\.(localhost|local)$/.test(location.hostname);
  const baby = C.babyName || 'Maxwell';
  const askContact = C.contactName && C.contactPhone ? `text ${C.contactName} at ${C.contactPhone}` : 'let us know';

  const section = form.closest('section');
  const eyebrow = $('[data-rsvp-eyebrow]', section);
  const heading = $('[data-rsvp-title]', section);
  const sub = $('[data-rsvp-sub]', section);
  const note = $('[data-form-note]', form);
  const name = $('#rsvp-name', form);
  const email = $('#rsvp-email', form);
  const emailNote = $('#rsvp-email-note', form);
  const radios = [...form.querySelectorAll('input[name="attendance"]')];
  const reveal = $('[data-attending-fields]', form);
  const party = $('#rsvp-party', form);
  const guestBox = $('[data-guest-names]', form);
  const guestList = $('[data-guest-list]', form);
  const dietary = $('#rsvp-dietary', form);
  const message = $('#rsvp-message', form);
  const trap = $('#rsvp-website', form);
  const send = $('[data-send]', form);
  const sendLabel = $('[data-send-label]', form);
  const status = $('[data-status]', form);
  const thanks = $('[data-thanks]', section);
  const thanksTitle = $('[data-thanks-title]', thanks);
  const thanksText = $('[data-thanks-text]', thanks);
  const thanksEmail = $('[data-thanks-email]', thanks);
  const thanksCalendar = $('[data-thanks-calendar]', thanks);
  const preview = $('[data-preview]', thanks);
  const again = $('[data-again]', thanks);

  let token = '';        // the private key from the email link (or from the last save)
  let busy = false;
  let requestId = '';    // same answers sent twice = one reply, even if the first answer got lost
  let settle = 0;
  const remembered = []; // guest names typed so far, kept when the party size changes

  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const choice = () => (radios.find((r) => r.checked) || {}).value || '';
  const newRequest = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    requestId = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  };
  const invite = (() => {
    const id = new URLSearchParams(location.search).get('invite') || '';
    return /^[A-Za-z0-9_-]{1,40}$/.test(id) ? id : '';
  })();

  /* ---------- Party size and guest names ---------- */
  party.replaceChildren(...Array.from({ length: MAX }, (_, i) => new Option(String(i + 1))));

  const guestInputs = () => [...guestList.querySelectorAll('input')];
  const renderGuests = () => {
    guestInputs().forEach((input, i) => { remembered[i] = input.value; });
    const count = Math.max(0, (parseInt(party.value, 10) || 1) - 1);
    while (guestList.children.length > count) guestList.lastElementChild.remove();
    for (let i = guestList.children.length; i < count; i++) {
      const row = document.createElement('div');
      const label = document.createElement('label');
      const input = document.createElement('input');
      row.className = 'guest-row';
      input.id = `rsvp-guest-${i + 2}`;
      label.htmlFor = input.id;
      label.textContent = `Guest ${i + 2}`;
      input.type = 'text';
      input.name = 'guest';
      input.maxLength = 100;
      input.autocomplete = 'off';
      input.placeholder = 'First and last name';
      input.setAttribute('autocapitalize', 'words');
      input.value = remembered[i] || '';
      row.append(label, input);
      guestList.append(row);
    }
    guestBox.hidden = count === 0;
  };

  // "Joyfully accept" opens the party size, guest names and dietary questions.
  const showAttending = (open) => {
    clearTimeout(settle);
    reveal.classList.remove('is-settled');
    reveal.classList.toggle('is-open', open);
    reveal.toggleAttribute('inert', !open);
    if (open) settle = setTimeout(() => reveal.classList.add('is-settled'), reduced.matches ? 0 : 420);
  };

  /* ---------- Checking answers ---------- */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const setError = (key, text) => {
    const box = $(`#rsvp-${key}-error`, form);
    box.textContent = text || '';
    box.hidden = !text;
    if (key === 'attendance') box.closest('.field').classList.toggle('invalid', Boolean(text));
    else $(`#rsvp-${key}`, form).setAttribute('aria-invalid', text ? 'true' : 'false');
  };
  const check = () => {
    const errors = {};
    if (clean(name.value).split(' ').length < 2) errors.name = 'Please add your first and last name.';
    const address = email.value.trim();
    if (!address) errors.email = 'Please add your email address.';
    else if (!EMAIL.test(address)) errors.email = 'Please check your email address.';
    if (!choice()) errors.attendance = 'Please choose one.';
    return errors;
  };
  const say = (text, calm = false) => {
    status.textContent = text || '';
    status.classList.toggle('is-note', calm);
  };

  /* ---------- Talking to the Google Sheet ---------- */
  const post = async (data) => {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 30000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST', body: new URLSearchParams(data), credentials: 'omit', cache: 'no-store', signal: stop.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const reply = await res.json(); // a real answer from the Sheet, never a guess
      if (!reply || typeof reply.ok !== 'boolean') throw new Error('Unexpected reply');
      return reply;
    } finally {
      clearTimeout(timer);
    }
  };

  const setBusy = (on) => {
    busy = on;
    send.disabled = on;
    send.classList.toggle('is-busy', on);
    form.setAttribute('aria-busy', String(on));
    sendLabel.textContent = on ? 'Sending' : token ? 'Save changes' : 'Submit RSVP';
  };

  // "Will you be joining us?" steps aside while the thank-you shows.
  const showIntro = (on) => { [eyebrow, heading, sub].forEach((el) => { el.hidden = !on; }); };

  const editing = () => {
    eyebrow.textContent = 'Your RSVP';
    heading.textContent = 'Update your RSVP';
    sub.textContent = 'Make any changes below, then save.';
    emailNote.textContent = 'We’ll email your updated details here.';
    sendLabel.textContent = 'Save changes';
  };

  /* ---------- Thank you ---------- */
  const snowBurst = () => {
    if (reduced.matches) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'snowfall';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    const w = innerWidth;
    const h = innerHeight;
    const scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.fillStyle = '#a9bfd8';
    const flakes = Array.from({ length: 90 }, () => ({
      x: Math.random() * w,
      y: h * (Math.random() * 1.05 - 0.45), // some already falling across the top half, the rest just above
      r: 1.4 + Math.random() * 2.8,
      fall: 55 + Math.random() * 95,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.55 + Math.random() * 0.3,
    }));
    const LENGTH = 5200;
    const begin = performance.now();
    let last = begin;
    const step = (now) => {
      const t = now - begin;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const fade = Math.min(1, t / 400, (LENGTH - t) / 1300);
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f) => {
        f.y += f.fall * dt;
        f.x += Math.sin(now / 900 + f.sway) * 20 * dt;
        ctx.globalAlpha = Math.max(0, f.alpha * fade);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      if (t < LENGTH) requestAnimationFrame(step);
      else canvas.remove();
    };
    requestAnimationFrame(step);
  };

  const showThanks = ({ going, updated = false, emailed = false, address = '', isPreview = false }) => {
    thanksTitle.textContent = updated ? 'Your changes are saved.'
      : going ? 'Thank you for your RSVP!' : 'Thank you for letting us know.';
    thanksText.textContent = going ? 'We can’t wait to celebrate with you.'
      : `We’ll miss you and appreciate your love for Baby ${baby}.`;
    thanksEmail.hidden = isPreview;
    if (!isPreview) {
      const to = document.createElement('span');
      to.textContent = address;
      if (!emailed) thanksEmail.replaceChildren('Your reply is saved, but we couldn’t send the confirmation email just now.');
      else if (updated) thanksEmail.replaceChildren('We’ve emailed your updated details to ', to, '.');
      else thanksEmail.replaceChildren('We’ve emailed a confirmation to ', to, ', with a private link in case anything changes.');
    }
    thanksCalendar.hidden = !going;
    preview.hidden = !isPreview;
    showIntro(false);
    form.hidden = true;
    thanks.hidden = false;
    thanksTitle.focus({ preventScroll: true });
    thanks.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'auto' : 'smooth' });
    if (going) snowBurst();
  };

  /* ---------- Sending ---------- */
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    say('');
    const errors = check();
    const keys = ['name', 'email', 'attendance'];
    keys.forEach((key) => setError(key, errors[key]));
    const first = keys.find((key) => errors[key]);
    if (first) {
      (first === 'attendance' ? radios[0] : $(`#rsvp-${first}`, form)).focus();
      return;
    }

    const going = choice() === 'accept';
    const data = {
      action: 'submit',
      requestId,
      name: clean(name.value),
      email: email.value.trim(),
      attendance: choice(),
      partySize: going ? party.value : '0',
      guests: JSON.stringify(going ? guestInputs().map((input) => clean(input.value)).filter(Boolean) : []),
      dietary: going ? clean(dietary.value) : '',
      message: message.value.trim(),
      website: trap.value,
    };
    if (token) data.token = token;
    if (invite) data.invite = invite;

    if (!endpoint) {
      if (onThisComputer) showThanks({ going, isPreview: true });
      else say(`Online RSVP isn’t set up yet. Please ${askContact}.`);
      return;
    }

    setBusy(true);
    let reply;
    try {
      reply = await post(data);
    } catch {
      reply = { ok: false, error: 'network' };
    }
    setBusy(false);

    if (reply.ok) {
      if (reply.token) token = reply.token;
      showThanks({
        going: reply.status === 'attending', updated: Boolean(reply.updated), emailed: Boolean(reply.emailed), address: data.email,
      });
      return;
    }
    switch (reply.error) {
      case 'validation': {
        const fields = reply.fields || {};
        keys.forEach((key) => { if (fields[key]) setError(key, fields[key]); });
        say(fields.other || 'Please check your answers above.');
        break;
      }
      case 'duplicate':
        say(reply.resent
          ? 'You’ve already replied with this email address. We’ve just emailed you a private link to change your answer.'
          : 'You’ve already replied with this email address. Use the private link in your confirmation email to change your answer.', true);
        break;
      case 'email_taken':
        setError('email', 'Another RSVP already uses this email address.');
        email.focus();
        break;
      case 'invalid_token':
      case 'not_found':
        say(`This private link has stopped working. Please use the newest link from your email, or ${askContact}.`);
        break;
      case 'rate_limited':
      case 'busy':
        say('Lots of replies are arriving right now. Please wait a minute, then try again.');
        break;
      default:
        say(`Sorry, your RSVP didn’t go through. Please try again, or ${askContact}.`);
    }
  });

  /* ---------- Changing a reply ---------- */
  const fill = (r) => {
    const going = r.status !== 'declined';
    name.value = r.name || '';
    email.value = r.email || '';
    radios.forEach((radio) => { radio.checked = radio.value === (going ? 'accept' : 'decline'); });
    party.value = String(Math.min(MAX, Math.max(1, parseInt(r.partySize, 10) || 1)));
    guestList.replaceChildren();
    remembered.length = 0;
    (Array.isArray(r.guests) ? r.guests : []).forEach((guest, i) => { remembered[i] = String(guest); });
    renderGuests();
    dietary.value = r.dietary || '';
    message.value = r.message || '';
    showAttending(going);
    ['name', 'email', 'attendance'].forEach((key) => setError(key, ''));
    say('');
    newRequest();
  };

  const openFromLink = async () => {
    const key = new URLSearchParams(location.hash.slice(1)).get('edit');
    if (key === null) return;
    history.replaceState(history.state, '', location.pathname + location.search); // keep the key out of sight
    thanks.hidden = true;
    showIntro(true);
    form.hidden = false;
    note.hidden = false;
    section.scrollIntoView({ block: 'start' });
    if (!/^[A-Za-z0-9._-]{8,200}$/.test(key)) {
      note.textContent = 'That link looks incomplete. Please open it again from your email, or reply below.';
      return;
    }
    if (!endpoint) {
      note.textContent = `Changing a reply online isn’t set up yet. Please ${askContact}.`;
      return;
    }
    note.textContent = 'Opening your RSVP…';
    send.disabled = true;
    let reply;
    try {
      reply = await post({ action: 'get', token: key });
    } catch {
      reply = { ok: false, error: 'network' };
    }
    send.disabled = false;
    if (reply.ok && reply.rsvp) {
      token = key;
      fill(reply.rsvp);
      editing();
      note.hidden = true;
      note.textContent = '';
    } else if (reply.error === 'invalid_token' || reply.error === 'not_found') {
      note.textContent = 'We couldn’t find that RSVP. Please use the newest link from your email, or reply below.';
    } else {
      note.textContent = `We couldn’t open your RSVP just now. Please try the link again in a minute, or ${askContact}.`;
    }
  };

  again.addEventListener('click', () => {
    thanks.hidden = true;
    showIntro(true);
    form.hidden = false;
    if (token) editing();
    say('');
    newRequest();
    name.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'auto' : 'smooth' });
  });

  /* ---------- Start ---------- */
  radios.forEach((radio) => radio.addEventListener('change', () => {
    showAttending(choice() === 'accept');
    setError('attendance', '');
  }));
  party.addEventListener('change', renderGuests);
  [name, email].forEach((input) => input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') setError(input === name ? 'name' : 'email', '');
  }));
  form.addEventListener('input', newRequest);
  form.addEventListener('change', newRequest);
  window.addEventListener('hashchange', openFromLink);
  newRequest();
  renderGuests();
  openFromLink();
})();
