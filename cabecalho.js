(() => {
const nav=document.querySelector('nav'),menu=document.querySelector('#toggle');
const header=menu.closest('header'),bar=menu.closest('.bar'),reopen=document.querySelector('#reabrir');
const narrow=matchMedia('(max-width:920px)');
const services=nav.querySelector('a[href="solucoes.html"]');
const group=document.createElement('div');
group.className='services-nav';
services.replaceWith(group);
group.append(services);
group.insertAdjacentHTML('beforeend',`
<button type="button" aria-label="Opções de soluções" aria-expanded="false" aria-controls="services-list"><svg viewBox="0 0 20 20"><path d="M5 8l5 5 5-5"/></svg></button>
<div id="services-list" hidden>
<a href="solucoes.html">Todas as soluções</a>
<a href="lean-manufacturing.html">Lean Manufacturing</a>
<a href="ferramentaria.html">Ferramentaria</a>
<a href="recursos-humanos.html">Gestão de Pessoas</a>
</div>`);
const disclosure=group.querySelector('button'),list=group.querySelector('#services-list');
function showList(open){
  disclosure.setAttribute('aria-expanded',String(open));
  list.hidden=!open;
}
disclosure.onclick=()=>showList(list.hidden);
group.addEventListener('focusout',e=>{
  if(e.relatedTarget&&!group.contains(e.relatedTarget))showList(false);
});
group.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!list.hidden){
    e.stopPropagation();
    showList(false);
    disclosure.focus();
  }
});
let compact=false,openedAt=null;
function collapse(value){
  if(compact===value)return;
  compact=value;
  header.classList.toggle('compact',value);
  bar.inert=value;
  reopen.inert=!value;
  showMenu(false);
}
function onScroll(){
  if(openedAt!==null&&Math.abs(scrollY-openedAt)>48){
    openedAt=null;
    showMenu(false);
  }
  if(scrollY<40)collapse(false);
  else if(scrollY>112&&openedAt===null)collapse(true);
}
function dismiss(){
  openedAt=null;
  showMenu(false);
  onScroll();
}
reopen.inert=true;
reopen.onclick=()=>{
  openedAt=scrollY;
  collapse(false);
  showMenu(narrow.matches);
  (narrow.matches?menu:nav.querySelector('a')).focus({preventScroll:true});
};
addEventListener('scroll',onScroll,{passive:true});
addEventListener('pageshow',onScroll);
narrow.addEventListener('change',dismiss);
function showMenu(open){
  if(!open)showList(false);
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>nav.classList.contains('open')?dismiss():showMenu(true);
document.addEventListener('click',e=>{if(!e.target.closest('header button'))dismiss()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(nav.classList.contains('open')||openedAt!==null)){
    dismiss();
    (compact?reopen:menu).focus({preventScroll:true});
  }
});
header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))dismiss()});
})();
