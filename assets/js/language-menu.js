(() => {
  const menu = document.querySelector('details.language-menu');
  const toggle = menu.querySelector('summary');

  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) {
      menu.open = false;
    }
  });

  document.addEventListener('keydown', event => {
    if (menu.open && event.key === 'Escape') {
      event.preventDefault();
      menu.open = false;
      toggle.focus();
    }
  });
})();
