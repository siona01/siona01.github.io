// Run in the document head before the gallery, quiz or result can read progress.
(() => {
  const navigation = performance.getEntriesByType('navigation')[0];
  const reloading = navigation ? navigation.type === 'reload' : performance.navigation?.type === 1;
  const generationKey = 'crystalline-restart';
  const generation = () => {
    try { return sessionStorage.getItem(generationKey); } catch { return null; }
  };

  if (reloading) {
    history.scrollRestoration = 'manual';
    try {
      localStorage.removeItem('crystalline-six-branches-v1');
      localStorage.removeItem('crystalline-final-profile-v1');
    } catch {}
    try {
      sessionStorage.removeItem('observations-index');
      sessionStorage.removeItem('crystalline-internal-return-v1');
      sessionStorage.setItem(generationKey, String(Date.now()));
    } catch {}
    if (location.pathname !== '/' || location.search || location.hash) {
      location.replace('/');
      return;
    }
  }

  // Back/forward cache may otherwise restore a previous question or result.
  const initialGeneration = generation();
  window.addEventListener('pageshow', event => {
    if (event.persisted && generation() !== initialGeneration) location.replace('/');
  });
})();
