/* Original WebGL sculpture. No Three.js, external textures, or remote scripts. */
(() => {
  const canvas=document.querySelector('#hero-canvas');if(!canvas)return;
  const fallback=document.querySelector('.sculpture-fallback');
  const button=document.querySelector('#motion-toggle');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});
  if(!gl){if(button)button.hidden=true;return;}
  const vertex=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const fragment=`precision highp float;
  uniform vec2 resolution;uniform vec2 mouse;uniform float time;
  mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
  float scene(vec3 p){
    p.xz=rot(time*.13+mouse.x*.45)*p.xz;
    p.yz=rot(.4+mouse.y*.3)*p.yz;
    p.xy=rot(.45*sin(p.z*1.6+time*.2))*p.xy;
    float a=atan(p.y,p.x);float r=length(p.xy);
    float waves=.09*sin(a*5.+p.z*2.+time*.28);
    float shell=length(vec2(r-(.91+waves),p.z))-.31;
    float cut=abs(sin(a*3.+p.z*2.4))-.20;
    return max(shell,-cut*.24);
  }
  vec3 normal(vec3 p){vec2 e=vec2(.002,0.);return normalize(vec3(scene(p+e.xyy)-scene(p-e.xyy),scene(p+e.yxy)-scene(p-e.yxy),scene(p+e.yyx)-scene(p-e.yyx)));}
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*resolution)/min(resolution.x,resolution.y);
    vec3 ro=vec3(0.,0.,4.0);vec3 rd=normalize(vec3(uv*2.65,-3.));
    float t=0.;float d=0.;bool hit=false;
    for(int i=0;i<64;i++){vec3 p=ro+rd*t;d=scene(p);if(d<.002){hit=true;break;}t+=max(d*.8,.001);if(t>7.)break;}
    if(!hit){gl_FragColor=vec4(0.);return;}
    vec3 p=ro+rd*t,n=normal(p),view=-rd;
    vec3 l=normalize(vec3(-2.,3.,4.));float diffuse=max(dot(n,l),0.);
    float fres=pow(1.-max(dot(n,view),0.),3.);
    float spec=pow(max(dot(reflect(-l,n),view),0.),32.);
    vec3 copper=vec3(.57,.22,.095);vec3 cream=vec3(1.,.84,.62);
    vec3 env=mix(copper*.32,cream,pow(n.y*.5+.5,2.));
    vec3 col=mix(copper,env,.62)*(.42+diffuse*.8)+spec*.7+fres*vec3(.27,.16,.08);
    float band=pow(.5+.5*sin(n.x*6.+n.y*3.),10.);col+=band*.16;
    col=pow(col,vec3(.88));gl_FragColor=vec4(col,1.);
  }`;
  const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw new Error('Shader compilation unavailable')}return s};
  let program;
  try{program=gl.createProgram();const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Shader link unavailable');gl.deleteShader(vs);gl.deleteShader(fs);}
  catch{if(button)button.hidden=true;return;}
  gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const res=gl.getUniformLocation(program,'resolution'),pointer=gl.getUniformLocation(program,'mouse'),clock=gl.getUniformLocation(program,'time');let t=0,frame=0,last=0,visible=true,paused=media.matches,lost=false,mx=0,my=0,tx=0,ty=0;
  function draw(){if(lost)return;gl.uniform2f(res,canvas.width,canvas.height);gl.uniform2f(pointer,mx,my);gl.uniform1f(clock,t);gl.drawArrays(gl.TRIANGLES,0,6);canvas.classList.add('ready');fallback?.classList.add('hidden');}
  function size(){const rect=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,innerWidth<700?1:1.3);canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);gl.viewport(0,0,canvas.width,canvas.height);draw();}
  function tick(now){frame=0;if(paused||!visible||document.hidden||lost)return;if(now-last>32){t+=Math.min((now-last)/1000,.06);last=now;mx+=(tx-mx)*.09;my+=(ty-my)*.09;draw()}frame=requestAnimationFrame(tick)}
  function start(){if(!frame&&!paused&&visible&&!document.hidden&&!lost){last=performance.now();frame=requestAnimationFrame(tick)}}
  function label(){button.textContent=paused?'Play motion':'Pause motion';button.setAttribute('aria-pressed',String(paused));document.documentElement.classList.toggle('motion-paused',paused);}
  button.onclick=()=>{paused=!paused;label();start()};media.addEventListener('change',e=>{paused=e.matches;label();start()});
  canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5});canvas.addEventListener('pointerleave',()=>{tx=ty=0});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;canvas.classList.remove('ready');fallback?.classList.remove('hidden');button.hidden=true});
  new ResizeObserver(size).observe(canvas);new IntersectionObserver(e=>{visible=e[0].isIntersecting;start()}).observe(canvas);document.addEventListener('visibilitychange',start);size();label();start();
})();
