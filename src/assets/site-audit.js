(() => {
  const root = document.getElementById('root');
  const support = document.getElementById('booking-support');
  const focusable = 'a[href],button,input,select,textarea,[tabindex]';
  const blocked = new Set();
  let overlay = null;
  let opener = null;
  let lastTrigger = null;

  function report(event) {
    document.dispatchEvent(new CustomEvent('bernandetta:booking', { detail: { event } }));
  }

  function availableControls(container) {
    return [...container.querySelectorAll(focusable)].filter(element =>
      element.tabIndex >= 0 && !element.disabled && element.getClientRects().length &&
      !element.closest('[hidden],[inert],[aria-hidden="true"]'));
  }

  function syncOverlay() {
    const menu = root.querySelector(':scope > div:has(button[aria-label="Закрыть меню"])');
    const menuOpen = menu?.getAttribute('aria-hidden') === 'false';
    if (menu && menu.inert === menuOpen) menu.inert = !menuOpen;
    if (menuOpen && !menu.hasAttribute('role')) {
      menu.setAttribute('role', 'dialog');
      menu.setAttribute('aria-modal', 'true');
      menu.setAttribute('aria-label', 'Меню сайта');
    }

    const modal = [...root.querySelectorAll('[role="dialog"][aria-modal="true"]')]
      .filter(element => element !== menu).at(-1) || (menuOpen ? menu : null);
    if (modal === overlay) return;

    for (const element of blocked) element.inert = false;
    blocked.clear();

    if (!modal) {
      overlay = null;
      if (opener?.isConnected && (document.activeElement === document.body || menu?.contains(document.activeElement))) {
        opener.focus({ preventScroll: true });
      }
      opener = null;
      return;
    }

    if (!overlay) opener = lastTrigger;
    overlay = modal;
    for (let item = modal; item !== root; item = item.parentElement) {
      for (const sibling of item.parentElement.children) {
        if (sibling !== item && !sibling.inert) {
          sibling.inert = true;
          blocked.add(sibling);
        }
      }
    }

    if (!modal.contains(document.activeElement)) {
      availableControls(modal)[0]?.focus({ preventScroll: true });
    }
  }

  document.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || !overlay) return;
    const elements = availableControls(overlay);
    const active = document.activeElement;
    if (!elements.length) {
      event.preventDefault();
      return;
    }
    if (!overlay.contains(active) || active === (event.shiftKey ? elements[0] : elements.at(-1))) {
      event.preventDefault();
      (event.shiftKey ? elements.at(-1) : elements[0]).focus();
    }
  }, true);

  function linkBookingAtSmallWidths() {
    const menuButton = root.querySelector('header button[aria-label="Открыть меню"]');
    if (!menuButton || menuButton.parentElement.querySelector('.small-booking-link')) return;
    const link = document.createElement('a');
    link.className = 'small-booking-link';
    link.href = './booking.html';
    link.textContent = 'Бронь';
    link.setAttribute('aria-label', 'Забронировать');
    menuButton.before(link);
  }

  root.addEventListener('click', event => {
    const element = event.target instanceof Element ? event.target.closest('a,button') : null;
    if (!element) return;
    if (!overlay) lastTrigger = element;
    if (element.getAttribute('href') === './booking.html' || element.textContent.trim() === 'Забронировать') {
      report('booking_open');
    }
  }, true);

  root.addEventListener('submit', event => {
    if (event.target.matches('#booking form')) report('search_submit');
  }, true);

  let moduleReady = false;
  window.addEventListener('message', event => {
    const iframe = root.querySelector('#booking_iframe iframe');
    if (moduleReady || !iframe || event.source !== iframe.contentWindow ||
        event.origin !== 'https://reservationsteps.ru' || typeof event.data !== 'string' ||
        !event.data.startsWith('[iFrameSizer]')) return;

    moduleReady = true;
    const status = document.getElementById('booking-status');
    if (status) status.textContent = '';
    const heading = root.querySelector('#booking h1');
    if (support?.previousElementSibling === heading && !support.contains(document.activeElement)) {
      support.open = false;
      heading.parentElement.append(support);
    }
    report('booking_module_ready');
  });

  function syncBookingSupport() {
    if (!support || support.dataset.enhanced) return;
    const heading = root.querySelector('#booking h1');
    if (!heading) return;
    support.dataset.enhanced = 'true';
    heading.parentElement.append(support);

    const direct = support.querySelector('a[data-bnovo-direct]');
    const search = new URLSearchParams(location.search);
    const destination = new URL(direct.href);
    for (const key of ['dfrom', 'dto']) {
      const value = search.get(key);
      if (/^\d{2}-\d{2}-\d{4}$/.test(value)) destination.searchParams.set(key, value);
    }
    const adults = search.get('adults');
    if (/^[1-5]$/.test(adults)) destination.searchParams.set('adults', adults);
    direct.href = destination.href;

    setTimeout(() => {
      if (!moduleReady) {
        support.open = true;
        const status = document.getElementById('booking-status');
        status.textContent = 'Форма загружается дольше обычного.';
        heading.after(support);
        report('booking_module_timeout');
      }
    }, 10000);
  }

  const limitMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let playback = limitMotion.matches ? 'paused' : 'auto';
  const preparedVideos = new WeakSet();

  function videoButton(video) {
    return video.closest('section')?.querySelector('button[aria-label$="видео"]');
  }

  function showPlayButton(video) {
    const button = videoButton(video);
    if (button && button.getAttribute('aria-label') !== 'Включить видео') {
      button.setAttribute('aria-label', 'Включить видео');
      button.textContent = '▶';
    }
  }

  root.addEventListener('play', event => {
    if (!(event.target instanceof HTMLVideoElement) || playback !== 'paused') return;
    event.target.pause();
    showPlayButton(event.target);
  }, true);

  root.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('button[aria-label$="видео"]') : null;
    const video = button?.closest('section')?.querySelector('video');
    if (!video) return;
    event.preventDefault();
    event.stopPropagation();
    if (button.getAttribute('aria-label') !== 'Включить видео') {
      playback = 'paused';
      video.pause();
      showPlayButton(video);
      return;
    }

    playback = 'playing';
    const source = video.querySelector('source[data-video-src]');
    if (source) {
      source.src = source.dataset.videoSrc;
      delete source.dataset.videoSrc;
      video.load();
    }
    video.play().then(() => {
      if (playback !== 'playing') return;
      button.setAttribute('aria-label', 'Остановить видео');
      button.textContent = '❚❚';
    }, () => showPlayButton(video));
  }, true);

  function syncVideo() {
    const video = root.querySelector('main video');
    if (!video) return;
    if (playback === 'paused') showPlayButton(video);
    if (preparedVideos.has(video)) return;
    preparedVideos.add(video);
    video.preload = 'metadata';
    if (playback !== 'paused') return;

    video.autoplay = false;
    video.preload = 'none';
    video.pause();
    const source = video.querySelector('source[src]');
    if (source) {
      source.dataset.videoSrc = source.getAttribute('src');
      source.removeAttribute('src');
      video.load();
    }
  }

  limitMotion.addEventListener('change', event => {
    if (!event.matches) return;
    playback = 'paused';
    const video = root.querySelector('main video');
    if (video) {
      video.autoplay = false;
      video.pause();
      showPlayButton(video);
    }
  });

  function updateDocumentWindow() {
    if (!overlay) return;
    const heading = overlay.getAttribute('aria-label') || '';
    if (heading === 'Правила проживания') {
      const intro = [...overlay.querySelectorAll('p')].find(p => p.textContent.includes('будут добавлены'));
      if (intro) {
        intro.textContent = 'Общие условия бронирования будут опубликованы позже. До оплаты проверьте условия отмены и предоплаты в выбранном тарифе Bnovo или уточните их у администратора.';
      }
    }

    if (heading === 'Политика обработки персональных данных') {
      const placeholder = [...overlay.querySelectorAll('p')].find(p => p.textContent.includes('Здесь будет политика'));
      if (placeholder) {
        const read = document.createElement('a');
        read.href = './docs/personal-data-consent.pdf';
        read.textContent = 'Согласие на обработку персональных данных (PDF)';
        const contact = document.createElement('a');
        contact.href = 'mailto:kamenevaev@yandex.ru';
        contact.textContent = 'Написать администратору по вопросам обработки данных';
        const after = placeholder.nextElementSibling;
        const documents = document.createElement('p');
        documents.append(read, document.createTextNode(' · '), contact);
        placeholder.textContent = 'Политика обработки персональных данных будет опубликована позже.';
        if (after) after.replaceWith(documents);
        else placeholder.after(documents);
      }
    }
  }

  const photoSelector = '#domes button[aria-label^="Фото "]';

  function syncStayGallery() {
    const photos = [...root.querySelectorAll(photoSelector)];
    for (const photo of photos) {
      const active = photo.style.opacity === '1';
      photo.tabIndex = active ? 0 : -1;
      if (active) photo.setAttribute('aria-current', 'true');
      else photo.removeAttribute('aria-current');
    }
    const largePhoto = root.querySelector('#domes button[aria-label="Следующее фото"]')?.parentElement;
    for (const panel of largePhoto?.children || []) {
      if (panel.tagName !== 'DIV' || !panel.querySelector('img')) continue;
      const hidden = panel.style.opacity === '0';
      if (hidden && panel.getAttribute('aria-hidden') !== 'true') panel.setAttribute('aria-hidden', 'true');
      if (!hidden && panel.hasAttribute('aria-hidden')) panel.removeAttribute('aria-hidden');
    }
  }

  root.addEventListener('keydown', event => {
    const button = event.target instanceof Element ? event.target.closest(photoSelector) : null;
    if (!button || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const photos = [...root.querySelectorAll(photoSelector)];
    const i = photos.indexOf(button);
    const next = event.key === 'Home' ? photos[0] : event.key === 'End' ? photos.at(-1) :
      photos[(i + (event.key === 'ArrowRight' ? 1 : -1) + photos.length) % photos.length];
    event.preventDefault();
    next.click();
    next.focus({ preventScroll: true });
  });

  function syncContent() {
    const main = root.querySelector('main');
    if (main && !main.id) {
      main.id = 'site-main';
      main.tabIndex = -1;
    }
    linkBookingAtSmallWidths();
    syncBookingSupport();
    syncOverlay();
    updateDocumentWindow();
    syncVideo();
    syncStayGallery();
  }

  syncContent();
  new MutationObserver(syncContent).observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['aria-hidden']
  });
})();
