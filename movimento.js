(() => {
  const hero = document.querySelector('.hero');
  const rail = hero.querySelector('.chapters');
  const portrait = document.querySelector('.portrait');
  const diagram = document.querySelector('.mechanism');
  const driver = document.querySelector('#drive');
  const follower = document.querySelector('#driven');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const radians = Math.PI / 180;

  // Involute profiles sharing a pitch of 9π and a pressure angle of 20°.
  function gear(group, teeth, holes) {
    const pitch = teeth * 4.5;
    const base = pitch * Math.cos(20 * radians);
    const root = pitch - 11.25;
    const tip = pitch + 9;
    const involute = r => {
      const a = Math.acos(base / r);
      return Math.tan(a) - a;
    };
    const width = r => Math.PI / (2 * teeth) + involute(pitch) - involute(r) - .001;
    const point = (r, a) => [(r*Math.cos(a)).toFixed(2), (r*Math.sin(a)).toFixed(2)].join(',');
    let points = [];
    for (let i=0; i<teeth; i++) {
      const center = i * 2 * Math.PI / teeth;
      points.push(point(root,center-width(base)-.012));
      for (const side of [-1,1]) {
        for (let j=0; j<=5; j++) {
          const r = base + (tip-base) * (side<0 ? j : 5-j) / 5;
          points.push(point(r,center+side*width(r)));
        }
      }
      points.push(point(root,center+width(base)+.012));
    }
    const ns = 'http://www.w3.org/2000/svg';
    function draw(tag,attrs) {
      const shape = document.createElementNS(ns,tag);
      for(const [key,value] of Object.entries(attrs))shape.setAttribute(key,value);
      group.append(shape);
    }
    draw('polygon',{points:points.join(' '), fill:'url(#steel)'});
    for(const r of [.86,.83,.34,.30,.19]) {
      draw('circle',{r:r*pitch,fill:r===.19?'white':'none'});
    }
    for(let i=0;i<holes;i++){
      const a=i*2*Math.PI/holes;
      draw('circle',{cx:Math.cos(a)*pitch*.585,cy:Math.sin(a)*pitch*.585,r:pitch*.165,fill:'white'});
    }
  }
  gear(driver,30,8);
  gear(follower,22,6);
  function rotate(degrees){
    driver.setAttribute('transform','rotate('+(-20+degrees)+')');
    follower.setAttribute('transform','rotate('+(160+180/22-degrees*30/22)+')');
  }
  function align(button){
    rail.style.setProperty('--rail-x',button.offsetLeft+'px');
    rail.style.setProperty('--rail-width',button.offsetWidth+'px');
  }
  const shutters = [...hero.querySelectorAll('.shutter i')];
  hero.addEventListener('advance',({detail})=>{
    align(rail.children[detail.index]);
    if(motion.matches)return;
    shutters.forEach((panel,i)=>{
      panel.getAnimations().forEach(a=>a.cancel());
      const pos = x => 'translateX('+(i?x:-x)+'%) rotate('+(i?180:0)+'deg)';
      panel.animate([
        {transform:pos(101),easing:'cubic-bezier(.55,0,.24,1)'},
        {transform:pos(3),offset:.4},
        {transform:pos(3),offset:.45,easing:'cubic-bezier(.62,0,.14,1)'},
        {transform:pos(101)}
      ],{duration:810});
    });
  });

  // Keep scrolling native. Interpolate only the decorative layers.
  let frame=0, last=0, target=scrollY, position=target, top, height, gearTop, photoTop, amplitude;
  function update(time){
    frame=0;
    const elapsed=Math.min(64,time-last || 16);
    last=time;
    position+=(target-position)*(1-Math.exp(-elapsed/105));
    if(Math.abs(target-position)<.25)position=target;
    const center=position+innerHeight/2;
    const clamp=x=>Math.max(-1,Math.min(1,x));
    if(position<top+height+200)hero.style.setProperty('--depth',Math.max(0,Math.min(height,position-top))*.085+'px');
    if(Math.abs(center-photoTop)<innerHeight+500)portrait.style.setProperty('--drift',clamp((center-photoTop)/innerHeight)*amplitude+'px');
    if(Math.abs(center-gearTop)<innerHeight+500)rotate(clamp((center-gearTop)/innerHeight)*125);
    if(position!==target)request();
  }
  function request(){
    if(!frame && !motion.matches)frame=requestAnimationFrame(update);
  }
  function measure(){
    align(rail.querySelector('[aria-pressed=true]'));
    top=hero.getBoundingClientRect().top+scrollY;
    height=hero.offsetHeight;
    gearTop=diagram.getBoundingClientRect().top+scrollY+diagram.offsetHeight/2;
    photoTop=portrait.getBoundingClientRect().top+scrollY+portrait.offsetHeight/2;
    amplitude=portrait.offsetHeight*.037;
    target=scrollY;
    if(motion.matches){
      cancelAnimationFrame(frame);frame=0;rotate(0); shutters.forEach(panel=>panel.getAnimations().forEach(a=>a.cancel()));
    }else request();
  }
  addEventListener('scroll',()=>{target=scrollY;request()},{passive:true});
  addEventListener('resize',measure);
  motion.addEventListener('change',measure);
  new ResizeObserver(measure).observe(document.body);
  document.fonts.ready.then(measure);
  measure();
})();

