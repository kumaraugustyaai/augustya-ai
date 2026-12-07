/* Small, progressive interactions; the content stays readable without JavaScript. */
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(pointer: fine)');
 const $=s=>document.querySelector(s);
 const progress=$('.reading-progress');let pending=false;
 function scroll(){pending=false;const max=document.documentElement.scrollHeight-innerHeight;const p=max>0?scrollY/max:0;progress?.style.setProperty('--progress',p);document.documentElement.style.setProperty('--scroll',scrollY);document.querySelectorAll('.scroll-text span').forEach(el=>{const r=el.getBoundingClientRect();el.classList.toggle('lit',r.top<innerHeight*.73)});}
 addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(scroll)}},{passive:true});scroll();
 // Pointer magnetism: the link hit area stays still; only its inner text moves.
 if(fine.matches){document.querySelectorAll('.pill,.nav-contact,.view-switch button,.gallery-controls button').forEach(el=>{
   const inner=document.createElement('span');inner.className='magnetic-inner';while(el.firstChild)inner.append(el.firstChild);el.append(inner);
   el.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=el.getBoundingClientRect();inner.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.14}px,${(e.clientY-r.top-r.height/2)*.2}px)`});el.addEventListener('pointerleave',()=>inner.style.transform='');
 });}
 // Unify outgoing transitions; modifier-clicks, downloads, and anchor jumps remain native.
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.hasAttribute('download')||a.target==='_blank'||reduced.matches)return;const url=new URL(a.href);if(url.origin!==location.origin||url.pathname===location.pathname||url.hash)return;
   if(!document.startViewTransition){e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.assign(url.href),280);}
 });
 addEventListener('pageshow',()=>document.body.classList.remove('leaving'));
 // Animated material response for the supplied project illustrations.
 document.addEventListener('pointermove',e=>{if(!fine.matches||reduced.matches)return;const cover=e.target.closest('.cover,.case-art');if(!cover)return;const r=cover.getBoundingClientRect();cover.style.setProperty('--pointer-x',(e.clientX-r.left)/r.width);cover.style.setProperty('--pointer-y',(e.clientY-r.top)/r.height);cover.style.setProperty('--tilt-x',((e.clientY-r.top)/r.height-.5)*-8+'deg');cover.style.setProperty('--tilt-y',((e.clientX-r.left)/r.width-.5)*10+'deg');});
 // Meaningful project walkthrough: all labels describe the supplied engineering work.
 const explorer=$('.system-explorer');if(explorer){const slug=explorer.dataset.project,p=window.PORTFOLIO.projects.find(p=>p.slug===slug);if(p?.stages){
  const buttons=[...explorer.querySelectorAll('[data-stage]')],nodes=[...explorer.querySelectorAll('.flow-node')],title=$('#stage-title'),copy=$('#stage-copy'),counter=$('#stage-count'),trace=$('.flow-trace');let active=0;
  function select(index,focus=false){active=(index+p.stages.length)%p.stages.length;buttons.forEach((b,i)=>{b.classList.toggle('active',i===active);b.setAttribute('aria-selected',String(i===active));b.tabIndex=i===active?0:-1;});nodes.forEach((n,i)=>{n.classList.toggle('active',i===active);n.classList.toggle('visited',i<active)});$('#stage-panel').setAttribute('aria-labelledby',`stage-tab-${active}`);title.textContent=p.stages[active].name;copy.textContent=p.stages[active].description;counter.textContent=`${active+1} / ${p.stages.length}`;trace?.style.setProperty('--trace',active/(p.stages.length-1));if(!reduced.matches){copy.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})}if(focus)buttons[active].focus();}
  buttons.forEach((b,i)=>{b.onclick=()=>select(i);b.onkeydown=e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();select(e.key==='Home'?0:e.key==='End'?buttons.length-1:active+(e.key==='ArrowRight'?1:-1),true)}}});$('#stage-prev').onclick=()=>select(active-1);$('#stage-next').onclick=()=>select(active+1);select(0);
 }}
 // Case navigation follows the visible section.
 const nav=[...document.querySelectorAll('.case-aside a')];if(nav.length){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){nav.forEach(a=>{const current=a.hash==='#'+e.target.id;a.classList.toggle('current',current);if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}},{rootMargin:'-10% 0px -60% 0px'});document.querySelectorAll('.case-section,.system-explorer').forEach(s=>observer.observe(s));}
 // Technical drawing motions only run in visible media and stop with reduced motion.
 const visible=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('art-visible',e.isIntersecting)),{rootMargin:'50px'});
 function observeArt(){document.querySelectorAll('.cover,.case-art').forEach(el=>{if(!el.dataset.observed){el.dataset.observed='true';visible.observe(el)}})}
 observeArt();if($('#project-track'))new MutationObserver(observeArt).observe($('#project-track'),{childList:true});
})();
