function createElement({element,id,innerText,innerHTML,style}) {
  const el = document.createElement(element); 
  if(id)el.id=id;
  if(innerText)el.innerText=innerText;
  if(innerHTML)el.innerHTML=innerHTML;
  if(style)el.style=style;
  return el;

}


console.log(createElement({element:'DIV',id:321}));