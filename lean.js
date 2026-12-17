const minutes=document.getElementById('minutes');
const dial=document.querySelector('.setup-dial');
const rotor=dial.querySelector('#setup-rotor');
const arc=dial.querySelector('#elapsed-arc');
const needle=dial.querySelector('#setup-needle');
const upper=dial.querySelector('#upper-sand');
const lower=dial.querySelector('#lower-sand');
const stream=dial.querySelector('#falling-sand');
const still=matchMedia('(prefers-reduced-motion: reduce)');
function part(parent,name,attrs){
  const el=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  parent.append(el);
  return el;
}
for(let i=0;i<60;i++){
  part(rotor,'path',{d:'M0 -70v'+(i%5===0?6:2.5),transform:'rotate('+i*6+')'});
}
stream.setAttribute("opacity",0);
const grains=Array.from({length:6},()=>part(stream,'circle',{r:.85}));
let level=Number(minutes.value)/Number(minutes.max),target=level,animation,lastTime;
function drawDial(t){
  arc.setAttribute('stroke-dasharray',t+' 1');
  needle.setAttribute('transform','rotate('+(270*t-135)+')');
  rotor.setAttribute('transform','rotate('+(-90*t)+')');
  // A seção da ampulheta se alarga nas pontas. A área acompanha os minutos.
  const y=30*Math.sqrt(1-t);
  upper.setAttribute('d',t===1?'':`M-16 ${-y}H16L2 0H-2Z`);
  lower.setAttribute('d',t===0?'':`M-16 ${y}H16V31H-16Z`);
}
function moveDial(now){
  const dt=Math.max(0,now-lastTime);
  lastTime=now;
  level+=(target-level)*(1-Math.exp(-dt/80));
  if(still.matches||Math.abs(target-level)<.001){
    level=target;
    drawDial(level);
    stream.setAttribute('opacity',0);
    animation=null;
    return;
  }
  drawDial(level);
  const direction=target>level?1:-1;
  stream.setAttribute('opacity',1);
  grains.forEach((dot,i)=>{
    const phase=(now/380+i/grains.length)%1;
    dot.setAttribute('cy',30*Math.sqrt(1-level)*(direction>0?phase:1-phase));
    dot.setAttribute('cx',Math.sin(i*4+phase)*.85);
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


