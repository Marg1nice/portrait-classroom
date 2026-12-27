(()=>{
'use strict';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),photo=id=>window.LIBRARY.photos.find(p=>p.i===id).src;
const row=(id,label,min,max,v)=>`<label class="pr-row">${label}<input aria-label="${label}" type="range" min="${min}" max="${max}" value="${v}" id="${id}"><output id="${id}Val" for="${id}"></output></label>`;
const group=(key,names)=>'<div class="pr-buttons">'+names.map((v,i)=>'<button type="button" data-'+key+'="'+i+'">'+v+'</button>').join('')+'</div>';
function ui(root,title,media,controls,reset){
 root.innerHTML='<div class="pr-head"><strong>'+title+'</strong><button type="button">复位</button></div><div class="pr-grid"><div class="pr-photo">'+media+'</div><div class="pr-panel">'+controls+'</div></div><div class="pr-tip" aria-live="polite"></div>';
 root.querySelector('.pr-head button').onclick=reset;
 return s=>root.querySelector(s)
}
function bind(root,key,callback){root.querySelectorAll('[data-'+key+']').forEach(el=>el.onclick=()=>callback(+el.dataset[key]))}
function select(root,key,v){root.querySelectorAll('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',+el.dataset[key]===v))}
function ev(root){
 const f=[1.4,2,2.8,4,5.6,8,11,16],speed=[30,60,125,250,500,1000,2000,4000],iso=[100,200,400,800,1600,3200,6400];
 const q=ui(root,'曝光三要素 · 保持亮度',`<img src="${photo(122)}" alt="雪夜抬脚的全身像"><b class="read"></b>`,
 group('trial',['凝固动作','增加景深','夜景手持'])+row('evTime','快门',0,7,3)+row('evF','光圈',0,7,2)+row('evIso','ISO',0,6,2)+'<div class="ev-meter"><i></i></div><div class="ev-scale"><span>−3</span><span>基准</span><span>+3</span></div><div class="ev-stats"></div><button class="pr-auto">用 ISO 补偿</button>',()=>set(3,2,2));
 function set(t,a,i){$('evTime').value=t;$('evF').value=a;$('evIso').value=i;paint()}
 const signed=v=>v>0?'+'+v:String(v);
 function paint(){
  const t=+$('evTime').value,a=+$('evF').value,i=+$('evIso').value;
  const light=5-t-a,total=light+i-2;
  $('evTimeVal').textContent='1/'+speed[t];$('evFVal').textContent='f/'+f[a];$('evIsoVal').textContent=iso[i];
  q('img').style.filter='brightness('+2**(clamp(total,-7,7)/2.2)+')';
  q('.read').textContent='输出 '+signed(total)+' EV';
  q('.ev-meter i').style.left=clamp(50+total*50/3,0,100)+'%';
  q('.ev-stats').textContent='进光量约 '+signed(light)+' 档　·　ISO '+signed(i-2)+' 档';
  q('.pr-tip').textContent=(total===0?'已回到基准亮度。':total>0?'画面偏亮，试着降低 ISO 或缩短曝光时间。':'画面偏暗，试着提高 ISO 或开大光圈。')+(t>3?'快门更快，动作拖影会更短。':t<3?'快门变慢，手脚更容易拖影。':'')+(a>2?'光圈收小，景深增加。':a<2?'大光圈让对焦更挑剔。':'')+(light<0?'传感器收到的光变少，即使补回亮度也可能更容易看见噪点。':'')+' 以 1/250、f/2.8、ISO 400 为练习起点，按整档近似，只模拟亮度。';
 }
 root.oninput=paint;
 bind(root,'trial',n=>set(...[[5,2,2],[3,4,2],[2,1,3]][n]));
 q('.pr-auto').onclick=()=>{
   const i=+$('evTime').value + +$('evF').value-3;
   $('evIso').value=clamp(i,0,6);paint();
   if(i<0||i>6)q('.pr-tip').textContent='ISO 已到练习范围边界。还差 '+Math.abs(i-clamp(i,0,6))+' 档，请再调整光圈或快门。';
 };paint()
}
function lens(root){
 let mode=1;
 const q=ui(root,'焦距与透视',`<svg viewBox="0 0 540 394" role="img" aria-label="取景器内人物与后方窗户的相对大小">
 <defs><linearGradient id="windowSky" x2=".2" y2="1"><stop stop-color="#bbd6d8"/><stop offset="1" stop-color="#ffe6b6"/></linearGradient>
 <pattern id="wall" x="0" y="-130" width="142" height="260" patternUnits="userSpaceOnUse"><rect width="142" height="260" fill="#797468"/><path d="M5 0v260M137 0v260" stroke="#a49b88"/><rect x="13" y="16" width="116" height="224" fill="url(#windowSky)"/><path d="M13 175l31-24 25 17 28-39 32 32v79H13" fill="#8faba0"/><path d="M13 210q28-36 58-17t58-7v54H13" fill="#5a7970"/><path d="M71 16v224M13 97h116" stroke="#797468" stroke-width="6"/></pattern>
 </defs>
 <rect width="540" height="394" fill="#857864"/><g id="windows"><rect x="-2000" y="-130" width="4000" height="260" fill="url(#wall)"/><rect x="-2000" y="130" width="4000" height="800" fill="#b89d80"/></g>
 <g id="subject"><ellipse rx="52" ry="7" cy="134" fill="#63493155"/>
 <path fill="#313238" d="M-27 8h52l-5 110 13 10q2 6-22 5L0 35l-14 97h-22l12-15Z"/>
 <path fill="#43312b" d="M-23-109q0-31 23-29t24 38l4 35h-57Z"/>
 <path fill="#edb58f" d="M-8-100v18l-8 6 18 19 15-18-10-8v-19Z"/>
 <path fill="#f2c7a4" d="M-16-117l8-12q7 12 24 15 1 24-15 26-17-2-17-29"/>
 <path d="M-6-106h2m9 0h2" stroke="#54453d" stroke-width="2.5" stroke-linecap="round"/>
 <path fill="#b54e34" d="M-10-82q10 12 20 0l19 7 10 65-11 4-7-45 5 47 13 43h-78l16-51 2-37-9 45-11-4 13-66Z"/>
 <path fill="#fbdfb8" d="M-14-81l14 9 14-9-4 14-10-4-11 5Z"/>
 <path d="M-22-12h45" stroke="#6a3c30" stroke-width="5"/></g>
 <path d="M16 46V16h30m448 0h30v30M16 348v30h30m448 0h30v-30" fill="none" stroke="#fff" stroke-width="2"/></svg>`,
 group('lock',['固定机位','保持人物大小'])+row('focalLen','焦距',24,105,50)+group('lens',['24','35','50','85'])+row('wallGap','人到窗',1,12,4)+'<div class="lens-note"></div>',()=>{mode=1;$('focalLen').value=50;$('wallGap').value=4;paint()});
 function paint(){
  const f=+$('focalLen').value,gap=+$('wallGap').value,d=mode?5*f/50:5;
  const a=f/50*5/d,b=f/50*9/(d+gap);
  q('#windows').setAttribute('transform','translate(270 197) scale('+b+') translate(-71 0)');
  q('#subject').setAttribute('transform','translate(270 197) scale('+a+')');
  $('focalLenVal').textContent=f+' mm';$('wallGapVal').textContent=gap+' m';
  select(root,'lock',mode);select(root,'lens',[24,35,50,85].indexOf(f));
  q('.lens-note').textContent='相机到人物　'+d.toFixed(1)+' m　\n相机到窗户　'+(d+gap).toFixed(1)+' m';
  q('.pr-tip').textContent=mode?'焦距增加时，相机同步后退。人物在画面中的大小不变，窗户相对变大，画面容纳的窗格变少。':'相机固定在 5 米处。换焦距会同时放大或缩小人和窗户，二者大小之比保持不变。试着比较肩宽和一扇窗的宽度。';
 }
 bind(root,'lock',n=>{mode=n;paint()});bind(root,'lens',n=>{$('focalLen').value=[24,35,50,85][n];paint()});root.oninput=paint;paint()
}
function crop(root){
 const pics=[129,107,154,159,145,120],aspect=[1.5,1,.8,9/16,16/9],center=[[.54,.39],[.46,.36],[.58,.43],[.5,.39],[.46,.47],[.5,.4]];
 let i=0,format=0,grid=1,x,y,drag=null;
 const q=ui(root,'取景与裁切',`<div id="finder" tabindex="0" role="group" aria-label="拖动取景框，方向键微调"><img alt="裁切练习"><div class="box"><svg viewBox="0 0 90 90" preserveAspectRatio="none"><path/></svg></div></div>`,
 '<div class="pr-thumbs">'+pics.map((p,n)=>'<button data-pick="'+n+'"><img alt="切换到样片 '+p+'" src="'+photo(p)+'"></button>').join('')+'</div>'+group('fmt',['3:2','1:1','4:5','9:16','16:9'])+group('grid',['居中','三分','对角','隐藏'])+row('cropZoom','缩放',100,300,125)+'<button class="pr-auto">只看成图</button>',()=>{format=0;grid=1;load(i)});
 const finder=q('#finder'),box=q('.box'),img=q('#finder img');
 let preview=false,ratio;
 function load(id){
  i=id;[x,y]=center[i];preview=false;$('cropZoom').value=125;
  const p=LIBRARY.photos.find(p=>p.i===pics[i]);ratio=p.w/p.h;img.src=p.src;img.alt=p.note;paint()
 }
 function paint(){
  const a=aspect[format],scale=100/+$('cropZoom').value;
  const w=Math.min(1,a/ratio)*scale,h=Math.min(1,ratio/a)*scale;
  x=clamp(x,w/2,1-w/2);y=clamp(y,h/2,1-h/2);
  const l=x-w/2,t=y-h/2;
  const frame=preview?a:ratio;
  finder.style.aspectRatio=frame;finder.style.maxWidth=(frame*390)+'px';
  Object.assign(box.style,{width:w*100+'%',height:h*100+'%',left:l*100+'%',top:t*100+'%'});
  box.hidden=preview;
  Object.assign(img.style,{width:(preview?100/w:100)+'%',height:(preview?100/h:100)+'%',left:(preview?-100*l/w:0)+'%',top:(preview?-100*t/h:0)+'%'});
  q('path').setAttribute('d',['M45 0V90M0 45H90','M30 0V90M60 0V90M0 30H90M0 60H90','M0 0L90 90M90 0L0 90',''][grid]);
  select(root,'fmt',format);select(root,'pick',i);select(root,'grid',grid);
  $('cropZoomVal').textContent=$('cropZoom').value+'%';
  q('.pr-auto').textContent=preview?'返回取景':'只看成图';
  q('.pr-tip').textContent='保留 '+Math.round(w*h*100)+'% 的原图面积。'+(preview?'现在先看眼神，再沿四条边检查手指、衣摆和道具有没有被意外切断。':'在照片上拖动画框或按方向键微调。试试让眼睛落在上三分线，再点「只看成图」检查留白。')
 }
 bind(root,'pick',load);bind(root,'fmt',n=>{format=n;preview=false;paint()});bind(root,'grid',n=>{grid=n;preview=false;paint()});
 q('.pr-auto').onclick=()=>{preview=!preview;paint()};
 finder.onpointerdown=e=>{if(preview)return;finder.setPointerCapture(e.pointerId);drag={a:e.clientX,b:e.clientY,x,y}};
 finder.onpointermove=e=>{if(!drag)return;x=drag.x+(e.clientX-drag.a)/finder.clientWidth;y=drag.y+(e.clientY-drag.b)/finder.clientHeight;paint()};
 finder.onlostpointercapture=()=>drag=null;
 finder.onkeydown=e=>{if(!e.key.startsWith('Arrow')||preview)return;e.preventDefault();e.stopPropagation();x+=(Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'))*.01;y+=(Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))*.01;paint()};
 root.oninput=paint;load(0)
}
function closeup(root){
 const isCut=root.id==='joints';
 const q=ui(root,isCut?'画面下沿落在哪里？':'一张全身照的五种取景','<div class="size-frame"><img src="'+photo(120)+'" alt="雪夜全身照"><i></i></div>',
 isCut?row('cutPoint','下沿',37,100,70)+group('cut',['膝部','小腿','脚踝','全身']):group('size',['全身','七分身','半身','近景','特写']),()=>paint(isCut?70:0));
 function paint(n){
  if(isCut){
   $('cutPoint').value=n;$('cutPointVal').textContent=n+'%';
   q('i').style.top=n+'%';select(root,'cut',[70,77,84,100].indexOf(n));
   q('.pr-tip').textContent=n>91?'两只脚都留出来了。再多留一点雪地，人物站得更稳。':n>=81?'下沿靠近鞋和脚踝，试着拉到小腿中段或把鞋完整留下。':n>=74?'线落在小腿附近。比较两条腿，检查交叉的位置。':n>=65?'观察膝盖和裙摆相交的位置，稍微向上或向下移，看看哪种处理更自然。':'注意手腕和提灯。裁到半身时，先检查这些小道具的边缘。';
  }else{
   select(root,'size',n);q('img').style.transform='scale('+[1,1.55,2,3.1,5.1][n]+')';
   q('.pr-tip').textContent=['环境与脚下的雪地都在画面内。','下沿移向大腿附近，提灯和动作变得突出。','半身取景，姿势和神情比鞋子更重要。','留意提灯有没有被切断，近景要重新考虑道具。','眼睛成为中心。数码裁切会损失像素，透视关系保持不变。'][n]
  }
 }
 if(isCut){root.oninput=()=>paint(+$('cutPoint').value);bind(root,'cut',n=>paint([70,77,84,100][n]))}else bind(root,'size',paint);
 paint(isCut?70:0)
}
function ratio(root){
 const q=ui(root,'亮暗光比','<div class="sphere"></div>',row('gapEV','相差',0,5,2)+'<strong class="ratio-number"></strong><a href="#lightpos">去半身像上试补光 ↗</a>',()=>{$('gapEV').value=2;paint()});
 function paint(){
  const v=+$('gapEV').value;
  $('gapEVVal').textContent=v+' 档';q('.ratio-number').textContent=(2**v)+' ∶ 1';
  q('.sphere').style.setProperty('--dark',Math.round(230*2**(-v/2.2)));
  q('.pr-tip').textContent='左侧亮度固定，右侧约为左侧的 '+(100/2**v).toFixed(1)+'%。亮度比例按线性值计算，屏幕灰阶近似显示。光比变化时，分界线可以同样清晰。'
 }
 root.oninput=paint;paint()
}
const setup={evstudio:ev,perspective:lens,cropstudio:crop,sizes:closeup,joints:closeup,ratioLab:ratio};
window.addEventListener('course-route',()=>{
 for(const root of document.querySelectorAll('.sec:not([hidden]) .mini'))if(!root.dataset.ready){setup[root.id](root);root.dataset.ready='1'}
});
})();
