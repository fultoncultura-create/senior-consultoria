(() => {
  const journey = document.querySelector('.journey');
  const steps = [...journey.querySelectorAll('li')];
  const scenes = journey.querySelectorAll('.scene');
  const counter = journey.querySelector('.readout b');
  const clamp = n => Math.max(0, Math.min(1, n));
  let previous = -1, pending = false;
  function update() {
    pending = false;
    const marker = innerHeight * .48;
    const positions = steps.map(step => step.getBoundingClientRect().top + 20);
    let active = 0;
    positions.forEach((y,i) => { if (y <= marker) active = i; });
    const start = positions[active], end = positions[active + 1];
    const fraction = end === undefined ? 0 : clamp((marker - start)/(end - start));
    journey.style.setProperty('--progress',(active + 1 + fraction)/steps.length);
    steps[active].style.setProperty('--fill',fraction * 100 + '%');
    if (previous === active) return;
    previous = active;
    counter.textContent = String(active + 1).padStart(2,'0');
    steps.forEach((step,i) => {
      scenes[i].classList.toggle('current',i === active);
      step.classList.toggle('passed',i <= active);
      if (i !== active) step.style.setProperty('--fill',i < active ? '100%' : '0%');
    });
  }
  function schedule() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  new ResizeObserver(schedule).observe(journey);
  update();
})();
