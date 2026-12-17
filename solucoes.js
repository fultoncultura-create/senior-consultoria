(() => {
  const options=[...document.querySelectorAll('.finder input')];
  const matches=document.getElementById('matches');
  const reset=document.getElementById('clear');
  const intro=[...matches.children];
  function update(){
    const groups=new Map();
    for(const choice of options){
      if(!choice.checked)continue;
      if(!groups.has(choice.value))groups.set(choice.value,[]);
      groups.get(choice.value).push(choice.dataset.note);
    }
    reset.disabled=!groups.size;
    if(!groups.size){
      matches.replaceChildren(...intro);
      return;
    }
    const sections=[];
    for(const [area,notes] of groups){
      const card=document.getElementById(area);
      const section=document.createElement('section');
      const link=document.createElement('a');
      link.href=card.querySelector('a').getAttribute('href');
      link.textContent=card.querySelector('h3').textContent.trim();
      link.append(card.querySelector('svg').cloneNode(true));
      const text=document.createElement('p');
      text.textContent=notes.join(' ');
      section.append(link,text);
      sections.push(section);
    }
    matches.replaceChildren(...sections);
  }
  options.forEach(choice=>choice.addEventListener('change',update));
  reset.onclick=()=>{
    options.forEach(choice=>choice.checked=false);
    update();
    options[0].focus({preventScroll:true});
  };
  window.addEventListener('pageshow',update);
  update();
})();
