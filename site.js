const demo = document.querySelector('#demo');
if (demo) {
  const $ = id => document.getElementById(id);
  const cams = Array.from(demo.querySelectorAll('.cam'));
  const names = cams.map(c => c.getAttribute('aria-label').slice(8));
  let preview = 0, program = 1;
  function draw() {
    for (const [id, n] of [['preview', preview], ['program', program]]) {
      $(id).className = 'shot s' + n;
      $(id).setAttribute('aria-label', id + ' ' + names[n]);
      $(id).setAttribute('role', 'img');
    }
    cams.forEach((c, i) => {
      c.classList.toggle('next', i === preview);
      c.classList.toggle('air', i === program);
      c.setAttribute('aria-pressed', i === preview);
    });
  }
  function take(fade) {
    const old = $('program').cloneNode(false);
    [preview, program] = [program, preview];
    draw();
    if (fade && !matchMedia('(prefers-reduced-motion: reduce)').matches && old.animate) {
      old.id = '';
      old.setAttribute('aria-hidden', 'true');
      old.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
      $('program').append(old);
      old.animate([{opacity:1},{opacity:0}],500).onfinish = () => old.remove();
    }
    $('hint').textContent = names[program] + ' is on air in the demo. Choose another shot.';
  }
  cams.forEach((cam,i) => cam.onclick = () => {
    if (i === program) { $('hint').textContent = names[i] + ' is already on air. Choose another shot.'; return; }
    preview = i;
    draw();
    $('hint').textContent = names[i] + ' in Preview. Press Cut or Fade.';
  });
  $('cut').onclick = () => take(false);
  $('fade').onclick = () => take(true);
  $('try').onclick = () => {
    take(true);
    demo.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    $('cut').focus({preventScroll:true});
  };
  draw();
}