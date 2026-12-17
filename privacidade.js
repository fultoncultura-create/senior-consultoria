(() => {
  const links = [...document.querySelectorAll('aside a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let active;
  function update() {
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const index = atEnd ? links.length - 1 : Math.max(0,sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .35));
    if (active === links[index]) return;
    active?.removeAttribute('aria-current');
    active = links[index];
    active.setAttribute('aria-current','location');
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  addEventListener('pageshow',update);
  update();
})();
