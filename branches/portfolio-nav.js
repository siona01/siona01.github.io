(() => {
  const link = document.querySelector('.portfolio-back');
  if (!link) return;
  let leaving = false;
  window.addEventListener('pageshow', () => {
    leaving = false;
    document.body.classList.remove('portfolio-route-leaving');
  });

  const returnToObservations = event => {
    if (leaving) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    leaving = true;
    document.body.classList.add('portfolio-route-leaving');
    window.location.assign(link.href);
  };

  link.addEventListener('pointerdown', returnToObservations, {capture:true});
  link.addEventListener('click', returnToObservations, {capture:true});
  link.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') returnToObservations(event);
  }, {capture:true});
})();
