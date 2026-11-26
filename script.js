(() => {
  'use strict';
  // Add your deployed Google Apps Script Web App URL here after setup.
  const CONFIG = { enquiryEndpoint: '' };
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  $('#year').textContent = new Date().getFullYear();

  const menuToggle = $('#menuToggle'), nav = $('#nav');
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('is-open'); menuToggle.setAttribute('aria-expanded', 'false'); }));

  // Scroll reveal + top progress + restrained 3D/parallax depth.
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: .12 });
  $$('.reveal').forEach(el => revealObserver.observe(el));
  let ticking = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    $$('[data-depth]').forEach(el => {
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - innerHeight / 2) * Number(el.dataset.depth || .08);
      if (innerWidth > 760 && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.style.transform = `translate3d(0,${-offset}px,0) rotateX(${Math.max(-2, Math.min(2, offset / 30))}deg)`;
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(updateScroll); ticking = true; } }, { passive: true });
  updateScroll();

  // Popup: one time per browser tab/session, delayed, dismissible and never blocks browsing.
  const modal = $('#leadModal');
  const openModal = () => { modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open'); const first = $('input', modal); if (first) first.focus({ preventScroll: true }); };
  const closeModal = () => { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); sessionStorage.setItem('starEnquiryPopupSeen', '1'); };
  if (!sessionStorage.getItem('starEnquiryPopupSeen')) setTimeout(openModal, 2600);
  $$('[data-close-modal]').forEach(el => el.addEventListener('click', closeModal));
  addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); if (e.key === 'Escape') closeLightbox(); });
  $$('.service-link').forEach(link => link.addEventListener('click', () => {
    const service = link.dataset.service;
    if (service) { const select = $('select[name="service"]', $('#quoteForm')); if (select) select.value = service; }
  }));

  // Lightbox for portfolio references.
  const lightbox = $('#lightbox');
  const closeLightbox = () => { lightbox.classList.remove('is-open'); lightbox.setAttribute('aria-hidden', 'true'); };
  $$('.project[data-lightbox]').forEach(card => card.addEventListener('click', () => {
    $('img', lightbox).src = card.dataset.lightbox;
    lightbox.classList.add('is-open'); lightbox.setAttribute('aria-hidden', 'false');
  }));
  $('.lightbox-close').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  function setStatus(form, message, isError = false) {
    const status = $('.form-status', form);
    if (status) { status.textContent = message; status.style.color = isError ? '#e7a2b5' : '#a9c7ad'; }
  }
  function getLead(form) {
    const data = new FormData(form);
    return { name: String(data.get('name') || '').trim(), phone: String(data.get('phone') || '').trim(), location: String(data.get('location') || '').trim(), service: String(data.get('service') || '').trim(), message: String(data.get('message') || '').trim(), source: form.id === 'popupForm' ? 'Homepage popup' : 'Website contact form' };
  }
  async function submitLead(form, event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const lead = getLead(form);
    if (!/^[6-9]\d{9}$/.test(lead.phone)) { setStatus(form, 'Please enter a valid 10-digit Indian mobile number.', true); return; }
    const button = $('button[type="submit"]', form), original = button.textContent;
    button.disabled = true; button.textContent = 'Sending enquiry…';
    if (!CONFIG.enquiryEndpoint) {
      setStatus(form, 'The enquiry receiver is not connected yet. No details were sent or saved. Please call or WhatsApp +91 92903 38786 for now.', true);
      button.disabled = false; button.textContent = original; return;
    }
    try {
      const response = await fetch(CONFIG.enquiryEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lead), redirect: 'follow' });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error(result.message || 'Submission was not confirmed');
      setStatus(form, result.notificationSent === false ? 'Your enquiry was saved, but our instant alert did not go through. We will still receive your details; you can also call or WhatsApp us if urgent.' : 'Thank you — your enquiry has been received. We will contact you shortly.');
      form.reset();
      if (form.id === 'popupForm') setTimeout(closeModal, 1700);
    } catch (err) {
      setStatus(form, 'We could not confirm your enquiry. Please call or WhatsApp +91 92903 38786 instead.', true);
    } finally { button.disabled = false; button.textContent = original; }
  }
  $('#quoteForm').addEventListener('submit', e => submitLead($('#quoteForm'), e));
  $('#popupForm').addEventListener('submit', e => submitLead($('#popupForm'), e));
})();
