/* MiraFriends Revolution 6.0 — runtime metadata and progressive accessibility helpers. */
(() => {
  'use strict';
  const RELEASE_VERSION = '6.0.0';
  const API_CONTRACT = '5.3.0';
  const root = document.documentElement;
  root.dataset.mfRelease = RELEASE_VERSION;
  root.classList.add('mf-revolution-6');

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const reflectMotionPreference = () => root.classList.toggle('mf-reduced-motion', Boolean(reducedMotion?.matches));
  reflectMotionPreference();
  reducedMotion?.addEventListener?.('change', reflectMotionPreference);

  // Keep version/compatibility visible to diagnostics without exposing credentials.
  window.MF_REVOLUTION = Object.freeze({
    releaseVersion: RELEASE_VERSION,
    apiContract: API_CONTRACT,
    compatibilityMode: true,
    sourceRuntime: 'MiraFriends Web 5.3.4 compatibility layer',
    features: Object.freeze(['miraculous-themes', 'miradm', 'kwamis', 'mirax', 'miragames', 'responsive-ui'])
  });

  // Add a non-invasive accessible name to icon-only controls that already have a title.
  document.querySelectorAll('button[title]:not([aria-label])').forEach(button => {
    const title = button.getAttribute('title')?.trim();
    if (title && !button.textContent.trim()) button.setAttribute('aria-label', title);
  });
})();
