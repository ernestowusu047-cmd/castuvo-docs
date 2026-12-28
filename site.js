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
  const $ = id => document.getElementById(id);
  const cams = [...demo.querySelectorAll('.cam')];
  const names = cams.map(c => c.getAttribute('aria-label').slice(7));
  let next = 0, air = 1, black = false;
  function draw() {
    for (const [id,n] of [['preview',next],['program',air]]) {
      const off = id==='program' && black;
      $(id).className = off ? 'shot dark' : 'shot s'+n;
      $(id).setAttribute('aria-label',(id==='program'?'On Air, ':'Next, ')+(off?'Black':names[n]));
      $(id).setAttribute('role','img');
    }
    cams.forEach((c,i) => {
      c.classList.toggle('next',i===next);
      c.classList.toggle('air',i===air && !black);
      c.setAttribute('aria-pressed',i===next);
    });
    $('black').setAttribute('aria-pressed',black);
    $('black').textContent = black?'Restore':'To black';
    $('hint').textContent = (black?'Black':names[air])+' on air in the demo. Next up, '+names[next]+'.';
  }
  function take(animate) {
    const out = $('program');
    const old = out.cloneNode(false);
    out.querySelector('.outgoing')?.remove();
    [next,air] = [air,next];
    draw();
    if (black || !animate || matchMedia('(prefers-reduced-motion: reduce)').matches || !old.animate) return;
    old.removeAttribute('id');
    old.classList.add('outgoing');
    old.setAttribute('aria-hidden','true');
    out.append(old);
    const wipe = $('effect').value==='Wipe';
    old.animate(wipe ? [{clipPath:'inset(0)'},{clipPath:'inset(0 0 0 100%)'}] : [{opacity:1},{opacity:0}],450).onfinish = () => old.remove();
  }
  cams.forEach((cam,i) => cam.onclick = () => {
    if (i===air) {
      $('hint').textContent = names[i]+' is already selected for output. Choose another shot.';
      return;
    }
    next=i;
    draw();
  });
  $('black').onclick=()=>{ $('program').querySelector('.outgoing')?.remove(); black=!black; draw(); };
  $('cut').onclick=()=>take(false);
  $('fade').onclick=()=>take(true);
  $('try').onclick=()=>{
    demo.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    cams[next].focus({preventScroll:true});
    $('hint').textContent='Choose a source for Next. Cut instantly or use Take for a transition.';
  };
  draw();
}
