const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ============================================================
// MODAL
// ============================================================
let lastFocused = null;

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  lastFocused = document.activeElement;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  const box = modal.querySelector('.modal-box');
  box.tabIndex = -1;
  box.scrollTop = 0;
  box.focus();
}

function closeModal(modal) {
  modal.classList.remove('open');
  document.body.style.overflow = '';
  lastFocused?.focus();
}

document.querySelectorAll('[data-modal]').forEach((button) => {
  button.addEventListener('click', () => openModal(button.dataset.modal));
});

document.querySelectorAll('.modal').forEach((modal) => {
  if (!modal.hasAttribute('aria-labelledby')) {
    modal.setAttribute('aria-label', modal.querySelector('.modal-title').textContent);
  }
  modal.querySelector('.modal-close').addEventListener('click', () => closeModal(modal));
  modal.querySelector('.modal-overlay').addEventListener('click', () => closeModal(modal));
});

document.addEventListener('keydown', (e) => {
  const modal = document.querySelector('.modal.open');
  if (!modal) return;
  if (e.key === 'Escape') closeModal(modal);
  if (e.key !== 'Tab') return;

  // Keep keyboard focus inside the open dialog.
  const focusable = modal.querySelectorAll('a[href], button');
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const inside = [...focusable].includes(document.activeElement);
  if (e.shiftKey && (!inside || document.activeElement === first)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});

// ============================================================
// CAROUSEL
// ============================================================
document.querySelectorAll('.carousel').forEach((carousel) => {
  const track = carousel.querySelector('.carousel-track');
  const slides = [...track.querySelectorAll('.carousel-slide')];
  const prev = carousel.querySelector('.carousel-prev');
  const next = carousel.querySelector('.carousel-next');

  // Selecting a figure opens it at full size.
  slides.forEach((slide) => {
    const img = slide.querySelector('img');
    const link = document.createElement('a');
    link.href = img.getAttribute('src');
    link.target = '_blank';
    link.rel = 'noopener';
    img.replaceWith(link);
    link.append(img);
  });

  const bar = carousel.querySelector('.carousel-dots');
  bar.className = 'carousel-bar';
  const count = document.createElement('span');
  bar.append(prev, count, next);
  if (slides.length <= 1) bar.hidden = true;

  const current = () => Math.round(track.scrollLeft / (track.clientWidth || 1));
  const update = () => { count.textContent = `${current() + 1} / ${slides.length}`; };
  const goTo = (i) => track.scrollTo({
    left: ((i + slides.length) % slides.length) * track.clientWidth,
    behavior: reduceMotion.matches ? 'auto' : 'smooth',
  });

  prev.addEventListener('click', () => goTo(current() - 1));
  next.addEventListener('click', () => goTo(current() + 1));
  track.addEventListener('scroll', update, { passive: true });
  update();
});
