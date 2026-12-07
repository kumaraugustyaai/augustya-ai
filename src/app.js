(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const data=window.PORTFOLIO;
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const safeURL=s=>{try{const u=new URL(s,location.origin);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}};
 $$('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
 // Work gallery: native scroll and keyboard-accessible anchors remain available.
 const viewport=$('#project-viewport'), track=$('#project-track');
 if(track){
  /* Cards have a static no-JavaScript fallback. */
  track.innerHTML=data.projects.map(p=>`<a class="project-card" href="/projects/${p.slug}/" style="--ink:${p.color};--surface:${p.surface}" aria-label="Read ${escape(p.name)} case study"><div class="cover">${window.makeArt(p.art,p.color)}<span class="cover-label">${escape(p.label)}</span><span class="cover-metric">${escape(p.metric)}<small>${escape(p.metricLabel)}</small></span></div><div class="project-info"><div><h3>${escape(p.name)}</h3><p>${escape(p.short)}</p></div><span class="project-type">${escape(p.kind)}</span></div></a>`).join('');
  const cards=$$('.project-card',track);let current=0,raf=0,isIndex=false;
  function update(){raf=0;const vr=viewport.getBoundingClientRect();let dist=Infinity;cards.forEach((card,i)=>{if(isIndex){card.style.transform='none';return}const center=card.offsetLeft+card.offsetWidth/2-viewport.scrollLeft;const dx=(center-vr.width/2)/vr.width; if(Math.abs(dx)<dist){dist=Math.abs(dx);current=i}if(!reduced.matches){card.style.transform=`perspective(1400px) rotateY(${-dx*38}deg) translateY(${Math.min(55,Math.abs(dx)*65)}px) scale(${1-Math.min(.08,Math.abs(dx)*.12)})`;card.style.opacity=Math.max(.48,1-Math.abs(dx)*.35)}});$('#gallery-position').textContent=`${current+1} / ${cards.length}`;$('#prev-project').disabled=current===0;$('#next-project').disabled=current===cards.length-1;}
  viewport.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(update)},{passive:true});window.addEventListener('resize',update);update();
  function move(i){viewport.scrollTo({left:cards[i].offsetLeft-(viewport.clientWidth-cards[i].offsetWidth)/2,behavior:reduced.matches?'instant':'smooth'})}
  $('#prev-project').onclick=()=>move(Math.max(0,current-1));$('#next-project').onclick=()=>move(Math.min(cards.length-1,current+1));viewport.addEventListener('keydown',e=>{if(e.target!==viewport||isIndex)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(Math.max(0,Math.min(cards.length-1,current+(e.key==='ArrowRight'?1:-1))))}});
  function setLayout(index){const before=cards.map(c=>c.getBoundingClientRect());isIndex=index;viewport.classList.toggle('index-mode',index);$('#gallery-view').classList.toggle('active',!index);$('#index-view').classList.toggle('active',index);$('#gallery-view').setAttribute('aria-pressed',String(!index));$('#index-view').setAttribute('aria-pressed',String(index));viewport.scrollLeft=0;update();if(!reduced.matches)cards.forEach((c,i)=>{const r=c.getBoundingClientRect(),b=before[i];c.animate([{translate:`${b.left-r.left}px ${b.top-r.top}px`,opacity:.6},{translate:'0 0',opacity:1}],{duration:550,easing:'cubic-bezier(.2,.7,.2,1)'})});}
  $('#gallery-view').onclick=()=>setLayout(false);$('#index-view').onclick=()=>setLayout(true);
  let startX=0,scrollStart=0,down=false,moved=false;
  viewport.addEventListener('pointerdown',e=>{if(isIndex||e.pointerType==='touch'||e.button!==0)return;down=true;moved=false;startX=e.clientX;scrollStart=viewport.scrollLeft;});
  window.addEventListener('pointermove',e=>{if(!down)return;let delta=e.clientX-startX;if(Math.abs(delta)>6){moved=true;viewport.classList.add('dragging');viewport.scrollLeft=scrollStart-delta;}});
  window.addEventListener('pointerup',()=>{if(!down)return;down=false;viewport.classList.remove('dragging');if(moved)move(current)});
  viewport.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false;}},true);viewport.addEventListener('dragstart',e=>e.preventDefault());
  cards.forEach(c=>{c.addEventListener('click',()=>{$$('.cover',track).forEach(x=>x.style.viewTransitionName='none');$('.cover',c).style.viewTransitionName='project-cover';});});
 }
 // Blog previews are built into the HTML by scripts/build.mjs.
 const revealTargets=$$('.section-intro,.about-heading,.about-grid,.principles,.career-row,.writing-empty,.manifesto h2');
 if(!reduced.matches&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}}),{threshold:.08});revealTargets.forEach(el=>{el.classList.add('reveal');observer.observe(el)})}
 const cursor=$('.cursor-label');if(cursor&&matchMedia('(pointer:fine)').matches&&!reduced.matches){document.addEventListener('pointermove',e=>{cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px';cursor.classList.toggle('visible',Boolean(e.target.closest('.project-card .cover'))&&!viewport?.classList.contains('dragging'))})}
 const print=$('#print-resume');if(print)print.onclick=()=>window.print();
})();
