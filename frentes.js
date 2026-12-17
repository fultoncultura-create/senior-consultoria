const topics=[...document.querySelectorAll('.topics details')];
const pictures=document.querySelectorAll('.work-photo img');
topics.forEach((topic,i)=>{
  topic.querySelector('summary').addEventListener('click',event=>{
    if(topic.open)event.preventDefault();
  });
  topic.addEventListener('toggle',()=>{
    if(!topic.open)return;
    topics.forEach((other,j)=>{
      if(i!==j)other.open=false;
      pictures[j].hidden=i!==j;
    });
  });
});
