const tabs = [...document.querySelectorAll('.tour button')];
const photos = [...document.querySelectorAll('.tour figure')];
tabs.forEach((button,i) => button.onclick = () => {
  tabs.forEach((item,j) => {
    item.setAttribute('aria-pressed',i===j);
    photos[j].hidden = i!==j;
  });
});

const demo = document.querySelector('#demo');
if (demo) {
  const studio=demo.querySelector('iframe'), expand=document.querySelector('#expand');
  let previous;
  function show(open) {
    if(open) previous=document.activeElement;
    document.body.classList.toggle('studioOpen',open);
    studio.classList.toggle('expanded',open);
    expand.setAttribute('aria-expanded',open);
    expand.textContent=open?'Close studio ×':'Expand studio ↗';
    document.querySelectorAll('body > header, body > footer, main > section:not(.hero), .copy, .skip').forEach(n=>n.inert=open);
    studio.contentWindow.postMessage('resize',location.origin);
    if(open)studio.focus();else previous?.focus({preventScroll:true});
  }
  function escape(){if(studio.classList.contains('expanded'))show(false)}
  expand.onclick=()=>show(!studio.classList.contains('expanded'));
  document.querySelector('#try').onclick=()=>show(true);
  window.addEventListener('message',e=>{if(e.source===studio.contentWindow&&e.origin===location.origin&&e.data==='close-studio')escape()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')escape()});
}
