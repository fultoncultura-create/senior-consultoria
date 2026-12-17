const symbol=document.querySelector('.symbol');
const outline=symbol.querySelector('.outline');
const preference=matchMedia('(prefers-reduced-motion: reduce)');
const year=document.querySelector('.year-art');
const digits=year.querySelector('.year-digits');
const trace=year.querySelector('.year-lines');
const clamp=n=>Math.min(1,Math.max(0,n));
function smooth(n){
  const t=clamp(n);
  return t*t*(3-2*t);
}
let pending=false;
function draw(){
  pending=false;
  // Medir o espaço fixo para que o zoom não altere o progresso ao rolar.
  const rect=year.getBoundingClientRect();
  const t=preference.matches?1:clamp((innerHeight-rect.top)/(rect.height+innerHeight*.25));
  const zoom=1+.24*(1-smooth(t/.68))-.055*Math.sin(Math.PI*smooth((t-.43)/.57));
  digits.style.transform='scale('+zoom+')';
  digits.style.opacity=smooth(t/.28);
  trace.style.strokeDashoffset=1-smooth((t-.08)/.55)-smooth((t-.7)/.3);
  trace.style.opacity=smooth(t/.26)*(1-smooth((t-.72)/.28));
  const bounds=symbol.getBoundingClientRect();
  const progress=(innerHeight-bounds.top)/(bounds.height+innerHeight*.18);
  outline.style.strokeDashoffset=preference.matches?0:1-Math.min(1,Math.max(0,progress));
}
function schedule(){
  if(!pending){pending=true;requestAnimationFrame(draw)}
}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
preference.addEventListener('change',schedule);
draw();

