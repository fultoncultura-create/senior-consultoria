const title=document.querySelector('h1'),paragraph=document.querySelector('.copy p');
const slides=[
 [title.innerHTML,paragraph.textContent],
 ['Pessoas que<br>transformam<br>processos.','Observamos o trabalho com a sua equipe para identificar gargalos, reduzir esperas e melhorar o fluxo de produção.'],
 ['Conhecimento<br>que gera<br>resultados.','Acompanhamos as melhorias e preparamos sua equipe para dar continuidade ao trabalho.']
];
let current=0;
const chapters=[...document.querySelectorAll('.chapters button')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function displaySlide(index){
  if(index===current)return;
  document.querySelector('.hero').dispatchEvent(new CustomEvent('advance',{detail:{index}}));
  current=index;
  chapters.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===current)));
  document.querySelectorAll('.photos img').forEach((photo,n)=>{
    photo.classList.toggle('on',n===current);
    photo.setAttribute('aria-hidden',String(n!==current));
  });
  title.innerHTML=slides[index][0];
  paragraph.textContent=slides[index][1];
  if(!reduced.matches){
    [title,paragraph].forEach((node,i)=>node.animate(
      [{opacity:.2,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
      {duration:400,delay:i*55,easing:'ease-out',fill:'backwards'}));
  }
}
chapters.forEach((button,i)=>button.onclick=()=>displaySlide(i));
document.querySelectorAll('.arrows button:not(#playback)').forEach((button,i)=>{
  button.onclick=()=>displaySlide((current+(i?1:-1)+slides.length)%slides.length);
});
const steps=[...document.querySelectorAll('#metodo details')];
steps.forEach((step,i)=>{
  step.querySelector('summary').addEventListener('click',event=>{
    if(step.open)event.preventDefault();
  });
  step.addEventListener('toggle',()=>{
    if(!step.open)return;
    steps.forEach(other=>{if(step!==other)other.open=false});
    document.querySelector('.sequence').style.setProperty('--step',i);
  });
});
if('IntersectionObserver' in window){
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.classList.add('seen');
      reveal.unobserve(entry.target);
    }
  },{threshold:.12});
  document.querySelectorAll('article,.portrait,.statement,.sequence').forEach(item=>reveal.observe(item));
}
const film = document.querySelector('#film');
const playback = document.querySelector('#playback');
const scene = document.querySelector('.hero');
const economical = navigator.connection?.saveData;
let wanted = !reduced.matches && !economical;
let visible = true;
function playerState() {
  const playing = !film.paused;
  playback.setAttribute('aria-label', playing ? 'Pausar vídeo' : 'Reproduzir vídeo');
  playback.querySelector('path').setAttribute('d',playing ? 'M8 5v14M16 5v14' : 'M6 4v16l13-8z');
}
function syncFilm(){
  if (!wanted || !visible || document.hidden) {
    film.pause();
    return;
  }
  if (!film.src) film.src=film.dataset.src;
  film.muted=true;
  film.play().catch(e=>{
    if(e.name==='NotAllowedError'){wanted=false;playerState()}
  });
}
film.addEventListener('playing',()=>{
  scene.classList.add('has-film');
  playerState();
});
film.addEventListener('pause',playerState);
film.addEventListener('error',()=>{
  scene.classList.remove('has-film');
  playback.hidden=true;
  wanted=false;
});
playback.onclick=()=>{wanted=film.paused;syncFilm()};
reduced.addEventListener('change',()=>{
  wanted=!reduced.matches && !economical;
  if(!wanted)scene.classList.remove('has-film');
  syncFilm();
});
document.addEventListener('visibilitychange',syncFilm);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  syncFilm();
}).observe(scene);
playback.hidden=false;
playerState();
syncFilm();
