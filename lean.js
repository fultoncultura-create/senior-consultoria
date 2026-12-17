const minutes=document.getElementById('minutes');
const dial=document.querySelector('.setup-dial');
const stream=dial.querySelector('#falling-sand');
const still=matchMedia('(prefers-reduced-motion: reduce)');
function part(parent,name,attrs){
  const el=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  parent.append(el);
  return el;
}
const rows=Array.from({length:12},(_,i)=>{
  const y=5+i*3.55, x=y*.41-1;
  return [-y,y].map(height=>part(dial.querySelector('#sand-lines'),'path',{d:`M${-x} ${height}H${x}`}));
});
const grains=Array.from({length:4},()=>part(stream,'path',{d:'M0 0v2'}));
let level=Number(minutes.value)/Number(minutes.max),target=level,animation,lastTime,phase=0;
function drawDial(t){
  rows.forEach(([upper],i)=>{
    const amount=Math.max(0,Math.min(1,t*rows.length-i));
    upper.setAttribute('opacity',1-amount);
    rows[rows.length-1-i][1].setAttribute('opacity',amount);
  });
}
function moveDial(now){
  const dt=Math.max(0,Math.min(50,now-lastTime));
  lastTime=now;
  const direction=Math.sign(target-level);
  level+=(target-level)*(1-Math.exp(-dt/105));
  if(still.matches||Math.abs(target-level)<.001){
    level=target;
    drawDial(level);
    stream.setAttribute('opacity',0);
    animation=null;
    return;
  }
  drawDial(level);
  phase=(phase+direction*dt*.0008+1)%1;
  stream.setAttribute('opacity',1);
  grains.forEach((dot,i)=>{
    const u=(phase+i/grains.length)%1;
    dot.setAttribute('transform',`translate(0 ${-45+level*42+u*46})`);
    dot.setAttribute('opacity',Math.sin(Math.PI*u));
  });
  animation=requestAnimationFrame(moveDial);
}
drawDial(level);
const downtime=minutes.closest('[data-simulation="paradas"]');
function duration(total){
  const hours=Math.floor(total/60),rest=total%60;
  return [hours && hours+' h', (rest||!hours) && rest+' min'].filter(Boolean).join(' ');
}
const steps=[...document.querySelectorAll('.shift-steps button')];
steps.forEach((button,index)=>button.addEventListener('click',()=>{
  minutes.value=index;
  updateControl();
}));
function showShift(index){
  document.getElementById('saved').value='0'+(index+1)+' de 03';
  minutes.setAttribute('aria-valuetext',steps[index].textContent+' do turno');
  steps.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  for(const selector of ['#decision > div','.dialogue p']){
    document.querySelectorAll(selector).forEach((panel,i)=>panel.hidden=i!==index);
  }
}
function measureSetup(saved){
  const percent=saved/(downtime?Number(minutes.max):40)*100;
  document.getElementById('improved').style.width=(100-percent)+'%';
  const result=document.getElementById('result');
  if(downtime){
    const recovered=saved*45;
    document.getElementById('after').textContent=duration((Number(minutes.max)-saved)*45);
    document.getElementById('saved').value=saved;
    minutes.setAttribute('aria-valuetext',saved+(saved===1?' parada evitada':' paradas evitadas'));
    result.querySelector('strong').textContent=duration(recovered);
    result.lastChild.textContent=' de tempo recuperado no mês.';
  }else{
    document.getElementById('after').textContent=(40-saved)+' min';
    document.getElementById('saved').value=saved+' min';
    minutes.setAttribute('aria-valuetext',saved+' min de preparação antecipada');
    result.querySelector('strong').textContent=percent.toLocaleString('pt-BR')+'%';
    result.lastChild.textContent=saved?' menos tempo de máquina parada por troca.':' de redução. A parada continua em 40 minutos.';
  }
}
function updateControl(){
  const saved=Number(minutes.value);
  if(steps.length)showShift(saved);
  else measureSetup(saved);
  minutes.style.setProperty('--progress',saved/Number(minutes.max)*100+'%');
  target=saved/Number(minutes.max);
  if(still.matches){
    level=target;
    drawDial(level);
  }else if(!animation&&level!==target){
    lastTime=performance.now();
    animation=requestAnimationFrame(moveDial);
  }
}
minutes.addEventListener('input',updateControl);
updateControl();


