(() => {
  const view=document.querySelector('.team-view');
  const photos=view.querySelectorAll('.person-photo');
  const label=view.querySelector('.sample');
  const buttons=[...view.querySelectorAll('.thumbs button')];
  const bios=document.querySelectorAll('.person-bio');
  let active=0, start;
  function select(index){
    active=(index+buttons.length)%buttons.length;
    label.hidden=active===4;
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===active));
      photos[i].classList.toggle('is-active',i===active);
      bios[i].classList.toggle('is-active',i===active);
      bios[i].inert=i!==active;
      bios[i].setAttribute('aria-hidden',String(i!==active));
    });
  }
  function openProfile(){
    if(location.hash==='#edilson')select(4);
  }
  openProfile();
  window.addEventListener('hashchange',openProfile);
  buttons.forEach((button,i)=>button.onclick=()=>select(i));
  view.querySelector('.person-prev').onclick=()=>select(active-1);
  view.querySelector('.person-next').onclick=()=>select(active+1);
  view.addEventListener('keydown',event=>{
    if(!['ArrowRight','ArrowLeft'].includes(event.key))return;
    event.preventDefault();
    select(active+(event.key==='ArrowRight'?1:-1));
    buttons[active].focus({preventScroll:true});
  });
  view.onpointerdown=e=>{
    if(!e.isPrimary || e.target.closest('button'))return;
    start=e.clientX;
    view.setPointerCapture(e.pointerId);
  };
  view.onpointercancel=()=>start=undefined;
  view.onpointerup=e=>{
    if(start===undefined)return;
    const dx=e.clientX-start;
    start=undefined;
    if(Math.abs(dx)>45)select(active+(dx<0?1:-1));
  };
})();
