// Original procedural illustrations. Abstract forms, not clinical or statistical data.
window.makeArt = function(type, color='#ae4829', bg='transparent') {
  let body=''; const line=(x1,y1,x2,y2,o=.3,w=.8)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" opacity="${o}" stroke-width="${w}" class="art-stream"/>`;
  if(type==='evidence'){
    for(let j=0;j<35;j++){let p=[];for(let i=0;i<=90;i++){const t=i/90*Math.PI*2, r=80+j*2.2;const x=310+Math.cos(t)*r,y=215+Math.sin(t)*r*.54+Math.sin(t*3+j*.12)*20;p.push(`${x.toFixed(2)},${y.toFixed(2)}`)}body+=`<polyline points="${p.join(' ')}" fill="none" stroke="${color}" stroke-width=".8" opacity="${.2+j*.015}"/>`}
    for(let i=0;i<90;i++){const a=i*2.399,r=Math.sqrt(i/90)*160;body+=`<circle cx="${310+Math.cos(a)*r}" cy="${215+Math.sin(a)*r*.6}" r="1.5" fill="${color}" opacity=".45"/>`}
  } else if(type==='retrieval'){
    for(let i=0;i<14;i++){const a=i*.18;body+=`<ellipse cx="310" cy="215" rx="${55+i*8}" ry="${125-i*2}" transform="rotate(${i*11} 310 215)" fill="none" stroke="${color}" stroke-width="1" opacity=".35"/>`}
    body+=`<circle cx="310" cy="215" r="25" fill="${color}"/><circle cx="310" cy="215" r="34" fill="none" stroke="${color}" opacity=".5"/>`;
  } else if(type==='signal'){
    for(let j=0;j<35;j++){let d='';for(let i=0;i<=100;i++){let x=100+i*4.2,y=135+j*4.5+Math.sin(i*.085+j*.05)*Math.exp(-Math.pow((i-50)/37,2))*55;d+=(i?'L':'M')+x+','+y}body+=`<path d="${d}" stroke="${color}" stroke-width="1" opacity="${.18+j*.018}" fill="none"/>`}
  } else if(type==='workflow'){
    const pts=[[180,150],[310,105],[440,150],[440,280],[310,325],[180,280]];pts.forEach((p,i)=>{const n=pts[(i+1)%6];body+=line(...p,...n,.4,1.5);body+=line(...p,310,215,.2);for(let r=10;r<40;r+=5)body+=`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="none" stroke="${color}" opacity="${.6-r/70}"/>`});body+=`<circle cx="310" cy="215" r="55" fill="none" stroke="${color}" stroke-width="1.5"/><circle cx="310" cy="215" r="5" fill="${color}"/>`;
  } else {
    for(let j=0;j<13;j++)for(let i=0;i<18;i++){let x=160+i*18,y=105+j*18,r=2+Math.sin(i*.3+j*.4)*1.3;body+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${.15+(Math.sin(i*.5+j*.25)+1)*.35}"/>`}
    body+=`<rect x="224" y="142" width="145" height="145" rx="2" fill="none" stroke="${color}" stroke-width="1.5" transform="rotate(-13 296 215)"/>`;
  }
  return `<svg viewBox="0 0 620 430" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="620" height="430" fill="${bg}"/><g class="art-core">${body}</g><g class="art-pulse"><circle cx="310" cy="215" r="175" fill="none" stroke="${color}" opacity=".12"/></g></svg>`;
};
