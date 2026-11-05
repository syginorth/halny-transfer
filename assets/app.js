(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } }
  };

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-menu');
  if (toggle && menu) {
    const items = [...menu.children];
    items.forEach((el, i) => { el.style.transitionDelay = `${Math.min(i * 60, 400)}ms`; });

    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  /* ---------- Scroll reveal (once) ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Tagline: words light up one by one as they cross a line at 65% of the viewport ---------- */
  const tagline = document.querySelector('[data-tagline]');
  if (tagline) {
    const words = tagline.textContent.trim().split(/\s+/);
    tagline.setAttribute('aria-label', tagline.textContent.trim());
    tagline.innerHTML = words.map((w) => `<span class="word" aria-hidden="true">${w}</span>`).join(' ');
    const spans = [...tagline.querySelectorAll('.word')];
    if (reduceMotion || !('IntersectionObserver' in window)) {
      spans.forEach((s) => s.classList.add('is-lit'));
    } else {
      // Each word has its own position in reading order; words on the same line light up with a short stagger.
      const wordIo = new IntersectionObserver((entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => spans.indexOf(a.target) - spans.indexOf(b.target))
          .forEach((e, i) => {
            setTimeout(() => e.target.classList.add('is-lit'), i * 70);
            wordIo.unobserve(e.target);
          });
      }, { rootMargin: '0px 0px -35% 0px' });
      spans.forEach((s) => wordIo.observe(s));
    }
  }

  /* ---------- Current section in nav ---------- */
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.removeAttribute('aria-current'));
        const link = navLinks.find((a) => a.getAttribute('href') === `#${entry.target.id}`);
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navIo.observe(s));
  }

  /* ---------- Booking form ---------- */
  const PRICES = {
    KRK: { shared: 89, private: 449, van: 619, time: 'około 1 h 50 min', name: 'Kraków Balice' },
    KTW: { shared: 129, private: 689, van: 879, time: 'około 2 h 35 min', name: 'Katowice Pyrzowice' }
  };
  const form = document.getElementById('booking');
  const quote = document.getElementById('quote');
  const errorBox = document.getElementById('form-error');
  const dateInput = document.getElementById('date');
  let direction = 'from';

  const pad = (n) => String(n).padStart(2, '0');
  const toLocalInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (dateInput) {
    const min = new Date(Date.now() + 3 * 60 * 60 * 1000);
    min.setMinutes(0, 0, 0);
    dateInput.min = toLocalInput(min);
  }

  // Direction tabs
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      direction = tab.dataset.dir;
      document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      document.querySelector('[data-label-airport]').textContent = direction === 'from' ? 'Odbiór z lotniska' : 'Lotnisko docelowe';
      document.querySelector('[data-label-address]').textContent = direction === 'from' ? 'Adres docelowy' : 'Adres odbioru';
      const icon = document.querySelector('[data-icon-airport]');
      icon.className = direction === 'from' ? 'ph ph-airplane-landing' : 'ph ph-airplane-takeoff';
      quote.hidden = true;
    });
  });

  // Pricing buttons preselect the service
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      const service = preset === 'shared' ? 'shared' : 'private';
      form.querySelector(`input[name="service"][value="${service}"]`).checked = true;
      if (preset === 'van') form.pax.value = '6';
      setTimeout(() => form.address.focus({ preventScroll: true }), 600);
    });
  });

  const showError = (msg, field) => {
    form.querySelectorAll('[data-invalid]').forEach((f) => f.removeAttribute('data-invalid'));
    if (!msg) { errorBox.classList.remove('is-visible'); return; }
    errorBox.querySelector('span').textContent = msg;
    errorBox.classList.add('is-visible');
    if (field) {
      field.closest('.field').setAttribute('data-invalid', 'true');
      field.focus();
    }
  };

  const formatPrice = (n) => `${n.toLocaleString('pl-PL')} zł`;
  const formatDate = (d) => d.toLocaleString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const address = form.address.value.trim();
      const dateValue = form.date.value;
      if (address.length < 4) return showError('Podaj adres w Zakopanem lub okolicy, np. ulicę i numer domu.', form.address);
      if (!dateValue) return showError('Wybierz datę i godzinę przejazdu.', form.date);
      const when = new Date(dateValue);
      if (when.getTime() < Date.now() + 3 * 60 * 60 * 1000) return showError('Przejazd rezerwujemy z wyprzedzeniem co najmniej 3 godzin. Wybierz późniejszą godzinę.', form.date);
      showError('');

      const airport = PRICES[form.airport.value];
      const pax = Number(form.pax.value);
      const service = form.service.value;
      let total; let label;
      if (service === 'shared') { total = airport.shared * pax; label = `Wspólny bus, ${pax} ${pax === 1 ? 'osoba' : pax < 5 ? 'osoby' : 'osób'}`; }
      else if (pax <= 4) { total = airport.private; label = `Transfer prywatny, do 4 osób`; }
      else { total = airport.van; label = `Van prywatny, ${pax} osób`; }

      const submit = form.querySelector('[type="submit"]');
      submit.setAttribute('aria-busy', 'true');
      quote.hidden = false;
      quote.innerHTML = '<div class="skeleton" aria-label="Liczymy cenę"><div></div><div></div><div></div></div>';

      setTimeout(() => {
        submit.removeAttribute('aria-busy');
        const route = direction === 'from' ? `${airport.name} → ${address}` : `${address} → ${airport.name}`;
        quote.innerHTML = `
          <div class="quote-box">
            <div class="quote-row">
              <span class="title-3">${label}</span>
              <span class="heading-5">${formatPrice(total)}</span>
            </div>
            <ul class="quote-meta caption-2">
              <li><i class="ph ph-path" aria-hidden="true"></i><span></span></li>
              <li><i class="ph ph-clock" aria-hidden="true"></i>${formatDate(when)}, ${airport.time}</li>
              <li><i class="ph ph-check-circle" aria-hidden="true"></i>Cena ostateczna, narty i 60 minut oczekiwania w cenie</li>
            </ul>
            <form class="quote-book" novalidate>
              <div class="field">
                <i class="ph ph-phone" aria-hidden="true"></i>
                <div class="field-body">
                  <label class="caption-5" for="phone">Telefon do potwierdzenia SMS</label>
                  <input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="512 384 207" required>
                </div>
              </div>
              <button class="btn btn-primary btn-block button-md" type="submit">Zarezerwuj za ${formatPrice(total)}</button>
              <p class="form-error caption-2" role="alert"><i class="ph ph-warning-circle" aria-hidden="true"></i><span></span></p>
            </form>
          </div>`;
        quote.querySelector('.quote-meta li span').textContent = route; // user text, set safely
        bindBooking(quote.querySelector('.quote-book'), total);
      }, reduceMotion ? 200 : 900);
    });
  }

  function bindBooking(bookForm, total) {
    bookForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const phone = bookForm.phone.value.replace(/[\s()]/g, '');
      const err = bookForm.querySelector('.form-error');
      const field = bookForm.querySelector('.field');
      if (!/^(\+?48)?\d{9}$/.test(phone)) {
        err.querySelector('span').textContent = 'Numer telefonu powinien mieć 9 cyfr, np. 512 384 207.';
        err.classList.add('is-visible');
        field.setAttribute('data-invalid', 'true');
        bookForm.phone.focus();
        return;
      }
      const digits = phone.slice(-9).replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
      quote.innerHTML = `
        <div class="quote-box quote-done">
          <i class="ph-fill ph-check-circle" aria-hidden="true"></i>
          <div>
            <p class="title-3">Rezerwacja przyjęta</p>
            <p class="caption-2 muted">Potwierdzenie na ${formatPrice(total)} wyślemy SMS na numer ${digits} w ciągu 15 minut.</p>
          </div>
        </div>`;
    });
  }

  /* ---------- Cookie notice ---------- */
  const cookie = document.getElementById('cookie');
  const showCookie = (show) => {
    cookie.classList.toggle('is-visible', show);
    cookie.setAttribute('aria-hidden', String(!show));
  };
  if (cookie) {
    if (!store.get('halny-cookies')) setTimeout(() => showCookie(true), 1200);
    cookie.querySelectorAll('[data-cookie]').forEach((btn) => btn.addEventListener('click', () => {
      store.set('halny-cookies', btn.dataset.cookie);
      showCookie(false);
    }));
    document.querySelector('[data-cookie-open]')?.addEventListener('click', () => showCookie(true));
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
