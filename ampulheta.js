(() => {
  const video=document.getElementById('film');
  const host=video.closest('.hero');
  const layer=document.createElement('div');
  layer.className='signature';
  layer.classList.toggle('red',new URLSearchParams(location.search).get('linhas')==='vermelhas');
  layer.setAttribute('aria-hidden','true');
  host.querySelector('.photos').after(layer);
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 1515 1492');
  layer.append(svg);
  // Medidas no PNG original, relativas à caixa do símbolo. O vão central permanece livre.
  const contours=[['M395,0 674,680 683,713 686,742 683,781 673,816 395,1492', 'M395,0 674,680 683,713 686,742 683,781 673,816 395,1492 L395,1492 0,1492 0,176 7,136 17,109 26,92 50,60 80,34 94,25 119,13 154,3 186,0 394,0 Z'], ['M395,0 673,677 679,695 684,719 685,763 681,788 673,814 394,1492', 'M395,0 673,677 679,695 684,719 685,763 681,788 673,814 394,1492 L394,1492 0,1492 0,172 6,138 20,102 34,79 45,65 65,45 82,32 95,24 123,11 143,5 177,0 394,0 Z']];
  function path(d,style,reverse){
    const line=document.createElementNS(ns,'path');
    line.setAttribute('d',d);

    line.setAttribute('class',style);
    line.setAttribute('pathLength','1');
    if(reverse)line.setAttribute('transform','translate(1515 1492) rotate(180)');
    svg.append(line);
    return line;
  }
  const pairs=contours.map(([inner,outline],side)=>({
    edge:path(outline,'edge',side),
    glow:path(inner,'glow',side),
    beam:path(inner,'beam',side),
    tip:path(inner,'tip',side)
  }));
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  function draw(line,start,end){
    const a=clamp(start),b=clamp(end);
    line.style.visibility=b-a<.001?'hidden':'visible';
    line.setAttribute('stroke-dasharray',(b-a)+' 2');
    line.setAttribute('stroke-dashoffset',-a);
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const cuts=[0,78,192,276,384,480,576];
  const focus=[85,54,57,78,70,95];
  const rail=document.createElementNS(ns,'svg');
  rail.classList.add('tracks');
  svg.classList.add('hourglass');
  layer.prepend(rail);
  const tracks=seniorTracks.map(([first,frames])=>{
    const lines=['glow','beam','tip'].map(style=>{
      const line=path('',style,false);
      rail.append(line);
      return line;
    });
    return {first,frames,lines};
  });
  let box,shot=-1;
  function measure(){
    const rect=layer.getBoundingClientRect(),v=video.getBoundingClientRect();
    const w=rect.width,h=rect.height,scale=Math.max(v.width/320,v.height/180);
    const pos=getComputedStyle(video).objectPosition.split(' ').map(parseFloat);
    const ox=v.left-rect.left+(v.width-320*scale)*pos[0]/100;
    const oy=v.top-rect.top+(v.height-180*scale)*pos[1]/100;
    rail.setAttribute('viewBox',[0,0,w,h].join(' '));
    box={w,h,x:n=>ox+n*scale,y:n=>oy+n*scale,mobile:matchMedia('(max-width:680px)').matches};
  }
  function trace({first,frames,lines},frame){
    const f=frame-first;
    if(f<0||f>=frames.length){
      for(const l of lines)l.style.visibility='hidden';
      return;
    }
    const pts=frames[f];
    let d='';
    for(let j=0;j<pts.length;j+=2)d+=(j?' L':'M')+box.x(pts[j])+' '+box.y(pts[j+1]);
    const t=f/(frames.length-1);
    // Avanço quase uniforme. O traço fica inteiro na aresta antes de se dissipar.
    const p=clamp(t/.81);
    const head=.75*p+.25*smooth(p);
    const opacity=1-smooth((t-.84)/.16);
    lines.forEach((l,j)=>{
      l.setAttribute('d',d);
      l.style.opacity=opacity*(j===0?.36:j===2?.75:1);
      draw(l,j===2?Math.max(0,head-.045):0,head);
    });
  }
  // Entradas, escala e saída do símbolo por plano. Pontos de ancoragem no espaço do vídeo.
  const marks=[
    [24,77,140,103,105,109],
    [105,155,158,125,126,109],
    [213,275,213,134,200,131],
    [310,367,112,100,145,132],
    [419,479,109,113,128,112],
    [510,576,147,125,144,104]
  ];
  function paint(mediaTime=video.currentTime){
    if(!video.duration)return;
    const frame=Math.min(575,Math.floor(mediaTime*576/video.duration+.00001));
    const next=cuts.findIndex(v=>v>frame)-1;
    if(next!==shot){
      shot=next;
      host.dataset.shot=String(shot);
      host.style.setProperty('--focus',focus[shot]+'%');
      box=null;
    }
    if(motion.matches)return;
    if(!box)measure();
    tracks.forEach(track=>trace(track,frame));
    const [entry,stop,x0,y0,x1,y1]=marks[shot];
    const end=shot===5;
    // Manter a duração do desenho e reservar uma pausa completa antes do corte.
    const duration=stop-entry;
    const formation=Math.ceil(duration*.69);
    const hold=end?28:24,fade=10;
    const start=Math.min(entry,cuts[shot+1]-formation-hold-fade);
    const elapsed=frame-start;
    const u=elapsed/duration;
    const opacity=1-smooth((elapsed-formation-hold)/fade);
    svg.style.display=elapsed<0||opacity<=0?'none':'block';
    if(elapsed<0||opacity<=0)return;
    const {w,h,x,y,mobile}=box;
    const shrink=smooth((u-.44)/.22);
    const small=Math.min(h*(end ? .30 : .19),w*(mobile ? .22 : .14));
    const full=(h+4)*1515/1492;
    const size=small+(full-small)*(1-shrink);
    const left=x(x0+(x1-x0)*shrink),top=y(y0+(y1-y0)*shrink);
    const inset=Math.min(w*.49,size*.245+2);
    const cx=Math.max(inset,Math.min(w-inset,Math.max(w*(mobile ? .13 : .455),Math.min(w*.88,left))));
    const targetY=Math.max(h*.22,Math.min(h*(mobile ? .67 : .76),top));
    const cy=h/2+(targetY-h/2)*shrink;
    Object.assign(svg.style,{width:size+'px',height:size*1492/1515+'px',left:cx+'px',top:cy+'px',opacity});
    pairs.forEach(({edge,glow,beam,tip},i)=>{
      // O lado direito já está girado. Inverter o esquerdo faz os dois subirem juntos.
      const stroke=(line,a,b)=>i?draw(line,a,b):draw(line,1-b,1-a);
      const head=smooth(u/.40),tail=smooth((u-.60)/.09);
      stroke(beam,tail,head);
      stroke(glow,tail,head);
      stroke(tip,Math.max(tail,head-.045),head);
      draw(edge,0,smooth((u-.53)/.14));
    });
  }
  let handle;
  const useFrames='requestVideoFrameCallback' in video;
  function tick(now,metadata){
    paint(metadata?.mediaTime);
    if(!video.paused&&!motion.matches)handle=useFrames?video.requestVideoFrameCallback(tick):requestAnimationFrame(tick);
  }
  function refresh(){
    if(useFrames)video.cancelVideoFrameCallback(handle);else cancelAnimationFrame(handle);
    tick();
  }
  new ResizeObserver(()=>{box=null;refresh()}).observe(layer);
  ['playing','pause','seeked','loadedmetadata'].forEach(name=>video.addEventListener(name,refresh));
  video.addEventListener('timeupdate',()=>{if(motion.matches)paint()});
  motion.addEventListener('change',()=>{box=null;refresh()});
  refresh();
})();

