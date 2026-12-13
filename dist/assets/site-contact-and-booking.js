(() => {
  const root = document.getElementById('root');
  if (!root) return;

  const oldPhone = '+7 (906) 510-30-77';
  const phone = '+7 (962) 157-59-71';
  const oldHref = 'tel:+79065103077';
  const phoneHref = 'tel:+79621575971';

  function updatePhoneLinks() {
    root.querySelectorAll(`a[href="${oldHref}"], a[href="${phoneHref}"]`).forEach(link => {
      if (link.getAttribute('href') === oldHref) link.setAttribute('href', phoneHref);
      if (link.textContent === oldPhone) link.textContent = phone;
      const label = link.getAttribute('aria-label');
      if (label?.includes(oldPhone)) link.setAttribute('aria-label', label.replace(oldPhone, phone));
    });
  }

  function styleBookingForm() {
    if (document.body.dataset.page === 'booking') return;
    const form = root.querySelector('#booking form');
    const heading = form?.closest('.wrap')?.querySelector('h2');
    if (!heading || form.classList.contains('booking-widget-form')) return;

    const kicker = document.createElement('p');
    kicker.className = 'booking-widget-kicker';
    kicker.textContent = 'Бронирование';
    heading.before(kicker);
    heading.classList.add('booking-widget-title');

    const description = document.createElement('p');
    description.className = 'booking-widget-description';
    description.textContent = 'Выберите даты — покажем свободные сферы и актуальные цены. Онлайн-оплата и подтверждение на почту.';
    heading.after(description);

    form.classList.add('booking-widget-form');
    form.parentElement.classList.add('booking-widget-card');
  }

  let galleryTrigger = null;
  let openGallery = null;

  root.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('button') : null;
    if (!button) return;

    const label = button.textContent.trim();
    if (label === 'Забронировать' && document.body.dataset.page !== 'booking' && button.closest('header, nav')) {
      event.preventDefault();
      event.stopPropagation();
      window.location.assign('./booking.html');
    } else if (label === 'Все фото' && button.closest('#domes')) {
      galleryTrigger = button;
    }
  }, true);

  function updateGalleryFocus() {
    if (!galleryTrigger) return;

    if (openGallery && !openGallery.isConnected) {
      if (galleryTrigger.isConnected && document.activeElement === document.body) {
        galleryTrigger.focus({ preventScroll: true });
      }
      openGallery = null;
      galleryTrigger = null;
      return;
    }

    if (!openGallery) {
      const dialog = root.querySelector('[role="dialog"][aria-modal="true"]');
      const close = dialog?.querySelector('button[aria-label="Закрыть"]');
      if (close && dialog.querySelector('button[aria-label="Следующее фото"]')) {
        openGallery = dialog;
        close.focus({ preventScroll: true });
      }
    }
  }

  function nameBookingIframe() {
    const iframe = root.querySelector('#booking_iframe iframe');
    const title = 'Онлайн-бронирование BERNANDETTA — Bnovo';
    if (iframe && iframe.title !== title) iframe.title = title;
  }

  function updatePage() {
    updatePhoneLinks();
    styleBookingForm();
    updateGalleryFocus();
    nameBookingIframe();
  }

  updatePage();
  new MutationObserver(updatePage).observe(root, {
    subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: ['href', 'aria-label', 'title']
  });
})();
