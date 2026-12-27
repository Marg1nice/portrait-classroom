/* 光影课堂 · 调色工作台。仅在内存中预览，不改源文件。 */
(() => {
'use strict';
const root=document.getElementById('darkroom');
if(!root)return;
const qs=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const tabs=['基础','曲线','混色','分级','蒙版'];
const bands=[['红',0,'#e9685d'],['橙',30,'#ed9b5e'],['黄',60,'#f0d464'],['绿',120,'#6dbc76'],['青',180,'#47bdc6'],['蓝',230,'#668fe7'],['紫',290,'#c784d9']];
const scenes=[
 {file:'04a.jpg',name:'树下',pos:[55,34,24],band:5,
  values:[{ev:.4,high:-60,shadow:44,temp:4},{q1:5,q2:10,q3:1},{h5:-7,s5:14,l5:6},{cool:-14,warm:8},{spot:.68,radius:24,soft:73}],
  cues:['脸在树荫里，白袜和天空已经很亮。先猜一猜，整张加一档会先损失哪里的纹理？','曝光只加一点，再抬阴影、压高光。看深色衣领里有没有出现褶皱，右侧天空还能不能分出树枝。','提起中间调，保留上方亮部。对照手背和脸，观察两处亮度是否协调。','蓝色稍偏青，衣服和天空都会变。注意领口白线，它不该和蓝色布料一起变得很艳。','给阴影少量冷色，亮部略暖。留意肤色偏暗的部分有没有跟着变青。','将柔和的径向蒙版放到脸上，局部加亮。切到分屏，比较脸、手背和右侧亮天空。']},
 {file:'05a.jpg',name:'近景',pos:[62,30,37],band:1,
  values:[{ev:.22,high:-34,shadow:18,temp:-12,tint:5},{q1:-3,q2:7,q3:6},{h1:-5,s1:-15,l1:6},{cool:-11,warm:4},{spot:.18,radius:37,soft:88}],
  cues:['近景的脸偏暖，头发和衣服都有深色。先看脸、耳朵和手，哪一处最偏黄？','略微调冷，再向品红方向移动一点。比较脸颊与领口，确认白色没有明显发蓝。','把中间调提起来，最暗的头发仍有分量。观察眼睛周围有没有显得过硬。','橙色略向红移动并减饱和，重点观察嘴唇和手。需要自然肤色时，先做小幅调整。','阴影稍冷。留意头发蓝不蓝，再看脸上的阴影，两个区域会同时受到影响。','少量提亮脸部，试试把羽化调到零，观察边缘，再调回柔和过渡。']},
 {file:'03a.jpg',name:'温室',pos:[49,24,21],band:3,
  values:[{ev:.25,high:-38,shadow:32,tint:9},{q1:-4,q2:8,q3:2},{h3:10,s3:-32,l3:-12},{cool:-9,warm:11},{spot:.42,radius:21,soft:72}],
  cues:['先看脸旁的白袖子和叶片反光。想减轻绿色干扰，同时留住黑裙的细节。','阴影稍微打开，色调向品红微调。近处的白色蕾丝可以用来检查有无过度校正。','压一点深色、抬一点中间调，检查黑裙与暗叶有没有粘在一起。','压低绿色的饱和度和明度。右侧亮叶偏黄，改绿色效果有限，可以再点黄色色带。','给暗部一点冷色，亮部一点暖色。观察叶片的光泽和白色袖口。','让脸部亮一点，避免提高整片玻璃顶棚的亮度。打开范围预览，检查蒙版是否罩到了前景。']},
 {file:'02a.jpg',name:'粉黛',pos:[50,31,18],band:0,
  values:[{ev:.38,high:-52,shadow:39,temp:-7,tint:6},{q1:6,q2:9,q3:0},{h0:-10,s0:17,l0:8},{cool:-12,warm:5},{spot:.38,radius:18,soft:80}],
  cues:['白伞与白裙是最亮的两块。目标是让粉色草穗更轻盈，同时让脸成为视觉中心。','提高暗部，收住白伞的亮度。检查伞面花纹是否还看得见。','适度抬起中间调。暗部如果一片灰，试着把左侧控制点向下拉。','将红色略推向品红并增加亮度。看草穗的同时也看嘴唇，避免红色过浓。','给暗部一点冷色，让暖色草穗更突出。若白裙发黄，减少亮部暖色。','将光圈状的渐变放在脸和肩上。适当缩小范围，避免白伞也跟着变亮。']},
 {file:'raw-8573.jpg',name:'逆光',pos:[36,31,27],band:0,
 values:[{ev:.18,shadow:58,high:-49,temp:-14,tint:9},{q1:6,q2:9,q3:1},{h0:-10,s0:12,l0:5},{cool:-11,warm:4},{spot:.58,radius:26,soft:84}],
 cues:['逆光让脸比草穗暗。先看白色外套和右上角的阳光，决定哪些亮部需要保留纹理。','先提阴影，再压高光。围栏和头发也会变亮。把画面稍调冷，观察白色毛领的黄调。','稍微抬起暗部和中间调。留意靠左的木桩，若它显得发灰，就少抬一点暗部。','把红色往品红方向偏，观察草穗与双颊。若肤色太红，撤回一部分饱和度。','暗部稍冷，高光留暖。注意阳光和毛领，看哪里仍需要保留夕阳的颜色。','局部提亮脸部。分屏查看毛领与脸的亮度关系，再点「看成片」，比较你会保留多少逆光的暖意。']},
 {file:'raw-1426.jpg',name:'雪夜',pos:[56,30,24],band:5,
 values:[{ev:.08,shadow:13,high:-21,temp:8,tint:-2},{q1:-6,q2:6,q3:4},{h5:-11,s5:-38,l5:-10},{cool:-6,warm:9},{spot:.32,radius:23,soft:77}],
 cues:['从提灯、脸到远处的背景，亮度有怎样的顺序？保持夜色，同时让视线回到人物。','只轻推阴影，让黑衣看得出轮廓。观察头发边缘，亮线太白就收一点高光。','轻压深色，抬起脸部所在的中间调。比较头发、衣领和背景是否仍然分得开。','减弱蓝色饱和度，微微压暗蓝色。看雪地和背景是否开始退到后面。','保留环境的冷色，同时给亮部一点暖色。注意提灯和白领有没有偏黄。','只提亮面部附近。点「看成片」比较夜色深浅，留意真实成片还有哪些局部差异。']},
 {file:'raw-0794.jpg',name:'白纱',pos:[44,31,30],band:1,
 values:[{ev:.06,shadow:30,high:-23,temp:-10,tint:3},{q1:7,q2:5,q3:0},{h1:-3,s1:-28,l1:9},{cool:-8,warm:2},{spot:.2,radius:30,soft:87}],
 cues:['墙、白纱和头饰占据了大量亮部。怎样让画面更轻，同时留住衣袖的褶皱？','整体亮度少动，先观察右侧书架的阴影。微调冷暖，留意头发从金色变成了什么颜色。','抬起暗部与中间调，稍微减弱反差。看手指有没有融入白衣。','降低橙色饱和度，轻提明度。脸、手和头发都会变化，注意肤色不要褪成灰色。','很轻地改变冷暖，让背景和头发的颜色更协调。高调照片对白色偏色尤其敏感。','局部提亮面部，保留眼睛的明暗边界。与作者成片对比，看看嘴唇和头发颜色是否一样。']},
 {file:'raw-0353.jpg',name:'彩灯',pos:[51,38,26],band:3,
 values:[{ev:.45,shadow:33,high:-26,temp:-5,tint:6},{q1:-3,q2:7,q3:3},{h3:21,s3:-19,l3:8},{cool:-20,warm:13},{spot:.38,radius:26,soft:74}],
 cues:['粉发、绿叶和暖黄灯光都很抢眼。先找人物的眼睛，再比较周围哪一块颜色最亮。','提亮整体并控制帽子的高光。观察左侧暗叶和脸颊，哪里还需要单独调整？','上提中间调，保留最暗处的反差。不要让头发和皮肤之间的分界消失。','绿色向青偏一点。注意桌布和背景一起改变，黄色灯光应当相对稳定。','给阴影加冷色，高光加暖色。注意人物皮肤也会受到影响，比较下巴和脸颊。','轻提脸部，检查玩偶边缘是否出现光晕，再和真实成片的明暗分布比较。']}
];
const icons={split:'M12 3v18M9 5H3v14h6m6 0h6V5h-6',reset:'M3 4v6h6M3 10a9 9 0 1 1 2.5 9',expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',play:'M6 4l13 8-13 8z',pause:'M8 4v16m8-16v16',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7'};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[name]+'"/></svg>';
let ready=false, mounted=false, pending, generation=0, photo=4, tab=0, band=5, step=0, mode='edit', split=.5, showMask=false, warn=false;
let alternate=null, version='A';
let state={}, base, output, src, width, height, ctx, canvas, tick=0, playTimer=0, playing=false, tween=0, editing=false;
const curveNames=['q1','q2','q3'];
const neutral=()=>{
 const [x,y,radius]=scenes[photo].pos;
 const v={ev:0,high:0,shadow:0,temp:0,tint:0,sat:0,q1:0,q2:0,q3:0,cool:0,warm:0,spot:0,x,y,radius,soft:75,invert:0};
 bands.forEach((_,i)=>{v['h'+i]=v['s'+i]=v['l'+i]=0});
 return v;
};
function mount(){
 root.innerHTML=`
 <div class="dk-head">
  <div class="dk-samples" aria-label="选择练习照片"><select id="dkSet" aria-label="样片组"><option value="4">RAW 解码</option><option value="0">课内样片</option></select>${scenes.map((s,i)=>`<button data-scene="${i}" aria-label="${s.name}" title="${s.name}"><img alt="" src="assets/comp/${s.file}">${s.name}</button>`).join('')}</div>
  <div class="dk-actions">
   <button id="dkRaw" title="切换到原片，再点一次返回">原片</button>
   <button id="dkSplit">${icon('split')}分屏</button>
   <button id="dkReset">${icon('reset')}复位</button>
   <button id="dkExpand" title="放大演示（Esc 退出）" aria-label="放大演示">${icon('expand')}</button>
  </div>
 </div>
 <div class="dk-work">
   <div class="dk-view">
    <div class="dk-stage"><img id="dkTarget" hidden alt="作者实际成片"><canvas id="dkPhoto" tabindex="0" aria-label="照片预览"></canvas>
     <div class="dk-tags"><span>原片</span><span>调整后</span></div>
    </div>
    <div class="dk-status"><span id="dkReadout"></span>
     <button id="dkA" hidden>A 版</button><button id="dkB" title="复制当前调整，在同一张照片上试另一版">复制为 B</button>
     <button id="dkFinish">看成片</button><button id="dkWarn" title="标出预览中至少一个通道到达 255 的像素">高光警告</button></div>
   </div>
   <div class="dk-panel">
    <div class="dk-hist"><canvas id="dkHist" width="512" height="124" role="img" aria-label="当前预览的亮度分布直方图"></canvas></div>
    <div class="dk-ticks"><span>暗部</span><span id="dkPercent"></span><span>亮部</span></div>
    <div class="dk-tabs">${tabs.map((n,i)=>`<button data-tab="${i}">${n}</button>`).join('')}</div>
    <div id="dkTools"></div>
   </div>
 </div>
 <div class="dk-steps">
   <div class="dk-playback"><button id="dkBack" aria-label="上一步">${icon('left')}</button><button id="dkPlay">${icon('play')}播放示范</button><button id="dkNext" aria-label="下一步">${icon('right')}</button></div>
   <div class="dk-waypoints">${['原片',...tabs].map((n,i)=>`<button data-step="${i}"><small>0${i}</small>${n}</button>`).join('')}</div>
 </div>
 <div class="dk-foot" aria-live="polite"><strong></strong><span></span></div>`;
 canvas=qs('#dkPhoto');ctx=canvas.getContext('2d');
 qs('#dkSet').onchange=e=>load(+e.target.value);
 root.addEventListener('click',handle);
 root.addEventListener('input',e=>{
   const k=e.target.dataset.key;if(!k)return;
   manual();state[k]=+e.target.value;refresh();schedule();
 });
 root.addEventListener('keydown',e=>{
   if(e.key.startsWith('Arrow'))e.stopPropagation();
   if(e.target!==canvas||!e.key.startsWith('Arrow'))return;
   const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
   e.preventDefault();
   if(mode==='split'){split=clamp(split+.03*dx);refresh()}
   else if(tab===4&&mode!=='raw'){manual();state.x=clamp(state.x+dx,0,100);state.y=clamp(state.y+dy,0,100);refresh()}
   schedule();
 });
 let drag=null;
 function move(e){
   if(!drag||e.pointerId!==drag.id)return;
   const r=drag.target.getBoundingClientRect();
   let u=clamp((e.clientX-r.left)/r.width),v=clamp((e.clientY-r.top)/r.height);
   if(drag.target===canvas){
     if(mode==='split')split=u;
     else{state.x=Math.round(u*100);state.y=Math.round(v*100)}
   }else{
     const i=drag.node;
     state[curveNames[i-1]]=clamp(Math.round((1-v)*255-64*i),-30,30);
   }
   refresh();schedule();
 }
 root.addEventListener('pointerdown',e=>{
   if(!ready || e.button!==0)return;
   if(e.target===canvas && (mode==='split'||(tab===4&&mode==='edit'))){
     if(mode!=='split')manual();
   }else if(e.target.id==='dkGraph')manual();
   else return;
   const r=e.target.getBoundingClientRect();
   drag={id:e.pointerId,target:e.target,node:clamp(Math.round((e.clientX-r.left)/r.width*4),1,3)};
   e.target.setPointerCapture(e.pointerId);move(e)
 });
 root.addEventListener('pointermove',move);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,()=>{drag=null});
 mounted=true;
}
function tools(){
 const row=(k,n,a=-100,b=100,grad='',inc=1)=>`<div class="dk-row"><label for="dk-${k}">${n}</label><input id="dk-${k}" data-key="${k}" type="range" min="${a}" max="${b}" step="${inc}" style="--track:linear-gradient(90deg,${grad||'#45474d,#83858b'})"><button data-zero="${k}" aria-label="重置${n}" title="单击复位"></button></div>`;
 const note=t=>'<p class="dk-note">'+t+'</p>';
 const blue='#6899da,#e8a75d',ev=(k,n)=>row(k,n,-1.5,1.5,'#44464a,#dbd9d4',.01);
 let html;
 if(tab===0)html=ev('ev','曝光')+row('high','高光')+row('shadow','阴影')+row('temp','冷暖',-60,60,blue)+row('tint','色调',-60,60,'#73c793,#d884c1')+row('sat','饱和度')+note('点数值可单项复位。冷暖和色调用相对刻度，曝光按档调整。');
 if(tab===1)html=`<div class="dk-set"><button data-shape="0">直线</button><button data-shape="1">S 曲线</button><button data-shape="2">反 S 曲线</button></div><canvas id="dkGraph" width="520" height="260" aria-label="拖动三个点改变曲线，也可用下方滑块调整"></canvas>`
  +curveNames.map((k,i)=>row(k,['暗部','中间调','亮部'][i],-30,30)).join('')+note('横轴为输入，纵轴为输出。点位向上提亮，向下压暗。');
 if(tab===2)html='<div class="dk-bands">'+bands.map(([n,h,c],i)=>`<button data-band="${i}" aria-pressed="${band===i}"><i style="background:${c}"></i>${n}</button>`).join('')+'</div>'
  +row('h'+band,'色相',-35,35,`hsl(${bands[band][1]-35} 70% 60%),${bands[band][2]},hsl(${bands[band][1]+35} 70% 60%)`)+row('s'+band,'饱和度',-100,100,'#858585,'+bands[band][2])+row('l'+band,'明度',-50,50,'#272729,'+bands[band][2]+',#eee')+note('七个色带可分别调整。相邻色带平滑过渡，同色物体会一起变化。');
 if(tab===3)html=row('cool','阴影',-60,60,blue)+row('warm','高光',-60,60,blue)+note('左冷右暖。分别给暗处和亮处上色，观察中间调的过渡。')+
  '<div class="dk-set"><button data-grade="1">冷影暖光</button><button data-grade="2">暖影冷光</button><button data-grade="0">清除分级</button></div>';
 if(tab===4)html='<div class="dk-set"><button id="dkOverlay">显示范围</button><button id="dkInvert">反选</button></div>'+ev('spot','局部曝光')+row('radius','半径',5,70)+row('soft','羽化',0,100)+row('x','水平',0,100)+row('y','垂直',0,100)+note('在照片上拖动中心，或用方向键微调。分屏时拖动分割线。');
 qs('#dkTools').innerHTML=html;
 refresh();
}
const signed=(n,d=0)=>((+n.toFixed(d))>0?'+':'')+n.toFixed(d);
function refresh(){
 all('[data-key]').forEach(el=>{
   const k=el.dataset.key,d=k==='ev'||k==='spot'?2:0;
   el.value=state[k];el.nextElementSibling.textContent=el.min==='0'?Math.round(state[k])+'%':signed(state[k],d);
 });
 for(const [sel,value] of [['#dkRaw',mode==='raw'],['#dkSplit',mode==='split'],['#dkWarn',warn],['#dkOverlay',showMask],['#dkInvert',!!state.invert],['#dkExpand',root.classList.contains('dk-wide')]])qs(sel)?.setAttribute('aria-pressed',value);
 for(const [key,val] of [['tab',tab],['scene',photo],['step',editing?-1:step]])all('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',+b.dataset[key]===val));
 const target=qs('#dkTarget');
 const final=mode==='final';
 target.hidden=!final;canvas.hidden=final;
 if(final){
   const file='assets/comp/'+scenes[photo].file.replace('raw-','final-');
   if(target.getAttribute('src')!==file)target.src=file;
 }
 qs('#dkFinish').setAttribute('aria-pressed',final);
 qs('#dkFinish').textContent=final?'回到调整':'看成片';
 qs('#dkWarn').disabled=final;
 qs('#dkA').hidden=!alternate;
 qs('#dkB').textContent=alternate?'B 版':'复制为 B';
 qs('#dkB').title=alternate?'切换至 B 版':'复制当前调整，在同一张照片上试另一版';
 for(const id of ['A','B'])qs('#dk'+id).setAttribute('aria-pressed',!!alternate&&version===id);
 if(!alternate)qs('#dkB').disabled=mode!=='edit';
 else qs('#dkB').disabled=false;
 const tag=qs('.dk-tags');tag.firstElementChild.hidden=mode!=='split';tag.lastElementChild.textContent=mode==='raw'?'原片':mode==='split'?'调整后':showMask?'蒙版范围':editing?'手动调整':step?'调整后':'原片';
 if(final)tag.lastElementChild.textContent='作者成片';
 else if(alternate&&mode!=='raw')tag.lastElementChild.textContent=version+' 版 · '+tag.lastElementChild.textContent;
 canvas.dataset.mode=mode==='split'?'split':tab===4&&mode==='edit'?'mask':'edit';
 qs('#dkBack').disabled=step===0;
 qs('#dkNext').disabled=step===tabs.length;
 const hint=editing?['脸暗时，先试着加曝光，再改用阴影滑块。盯住天空或白裙，比较哪种方式能保留更多层次。','试试 S 曲线与反 S 曲线。对比脸部明暗交界处，判断哪种反差更适合这张照片。','先将所选色带饱和度拉到最低，找出画面里一起褪色的区域，随后点数值复位。','冷暖分级会同时影响画面中亮度相近的区域。注意头发和肤色，不只看背景。','点击「显示范围」看作用区域。调整中心、半径和羽化，再隐藏范围检查接缝。'][tab]:scenes[photo].cues[step];
 qs('.dk-foot strong').textContent=editing?'自由练习':'0'+step+' / 05';
 qs('.dk-foot span').textContent=hint;
 qs('#dkReadout').textContent=final?'成片参考':mode==='split'?'左原片 · 右调整　'+Math.round(split*100)+'%':mode==='raw'?'原片预览':showMask?'橙色为选中范围':scenes[photo].name+'　/　'+tabs[tab]+'调整';
}
// 课堂示意曲线，三个内部结点固定横坐标，限制纵向移动，保证映射单调。
function curve(){
 const values=[0,64+state.q1,128+state.q2,192+state.q3,255];
 const line=new Float32Array(256);
 for(let i=0;i<256;i++){
   const p=i>>6;line[i]=values[p]+(values[p+1]-values[p])*((i-64*p)/(p===3?63:64));
 }
 const graph=qs('#dkGraph');
 if(graph){
   const c=graph.getContext('2d'),w=graph.width,h=graph.height;
   c.clearRect(0,0,w,h);c.beginPath();c.strokeStyle='#ffffff28';c.lineWidth=2;
   for(let i=1;i<4;i++){
     c.moveTo(w*i/4,0);c.lineTo(w*i/4,h);c.moveTo(0,h*i/4);c.lineTo(w,h*i/4)
   }
   c.moveTo(0,h);c.lineTo(w,0);c.stroke();
   c.beginPath();c.lineWidth=4;c.strokeStyle='#ffbe84';
   values.forEach((v,j)=>c.lineTo(w*j/4,h-v/255*h));c.stroke();
   for(let j=1;j<=3;j++){c.beginPath();c.arc(w*j/4,h-values[j]*h/255,9,0,2*Math.PI);c.fillStyle='#fff2d8';c.fill()}
 }
 return line;
}
const luma=new Uint32Array(256),toLinear=new Float32Array(256),toSRGB=new Uint8ClampedArray(16385);
for(let i=0;i<256;i++){const v=i/255;toLinear[i]=v<=.04045?v/12.92:((v+.055)/1.055)**2.4}
for(let i=0;i<toSRGB.length;i++){const v=i/16384;toSRGB[i]=255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)}
function histogram(){
 const c=qs('#dkHist').getContext('2d');c.clearRect(0,0,512,124);
 c.strokeStyle='#ffffff1f';c.lineWidth=2;
 for(let x=128;x<512;x+=128){c.beginPath();c.moveTo(x,0);c.lineTo(x,124);c.stroke()}
 const max=Math.sqrt(Math.max(...luma))||1;
 c.fillStyle='#d7d8d8';
 for(let i=0;i<256;i++){
   const h=116*Math.sqrt(luma[i])/max;
   c.fillRect(2*i,124-h,2,h);
 }
}
function mixTable(){
 const arr=bands.map(([,h],i)=>[h,state['h'+i],state['s'+i]/100,state['l'+i]/100]);
 if(!arr.some(x=>x[1]||x[2]||x[3]))return null;
 arr.push([360,...arr[0].slice(1)]);
 const lut=new Float32Array(361*3);
 for(let i=0,h=0;h<=360;h++){
   if(h>arr[i+1][0])i++;
   const a=arr[i],b=arr[i+1],t=(h-a[0])/(b[0]-a[0]);
   for(let j=0;j<3;j++)lut[3*h+j]=a[j+1]*(1-t)+b[j+1]*t;
 }
 return lut;
}
function hueChannel(h,amp,mid){
 h=(h+12)%12;
 return mid-amp*clamp(Math.min(h-3,9-h),-1,1);
}
function paint(){
 tick=0;if(!ready||root.closest('.sec').hidden)return;
 const v=state, line=curve(), lut=mixTable();
 const pixels=output.data,source=src.data;
 const cut=mode==='split'?Math.round(width*split):0;
 const size=Math.min(width,height)*v.radius/100,inner=size*(1-v.soft/100);
 const cx=width*v.x/100,cy=height*v.y/100;
 const gain=new Float32Array(256),bias=new Float32Array(256);
 for(let i=0;i<256;i++){
   const t=i/255;
   gain[i]=16384*(2**(v.ev+v.shadow*.016*(1-t)**2+v.high*.012*t*t));
   bias[i]=v.temp*.004+v.cool*.007*(1-t)**2+v.warm*.007*t*t;
 }
 const tint=v.tint*.003,local=(2**v.spot)-1;
 let clipped=0;
 luma.fill(0);
 for(let y=0,k=0;y<height;y++){
   for(let x=0;x<width;x++,k+=4){
     let r=source[k],g=source[k+1],b=source[k+2],weight=0;
     const raw=mode==='raw';
     if(!raw){
       if(local||showMask){
         const d=Math.sqrt((x-cx)**2+(y-cy)**2);
         const t=clamp((size-d)/Math.max(.1,size-inner));
         weight=t*t*(3-2*t);if(v.invert)weight=1-weight;
       }
       const old=(54*r+183*g+19*b)>>8,ev=gain[old]*(1+local*weight),temp=bias[old];
       r=line[toSRGB[Math.min(16384,Math.round(toLinear[r]*ev*(1+temp+tint*.5)))]];
       g=line[toSRGB[Math.min(16384,Math.round(toLinear[g]*ev*(1-tint)))]];
       b=line[toSRGB[Math.min(16384,Math.round(toLinear[b]*ev*(1-temp+tint*.5)))]];
       if(lut||v.sat){
         const hi=Math.max(r,g,b),lo=Math.min(r,g,b),diff=hi-lo;
         if(diff>.001){
           let h=(hi===r?(g-b)/diff:hi===g?2+(b-r)/diff:4+(r-g)/diff)*60;
           if(h<0)h+=360;
           const j=3*Math.round(h);
           let mid=(hi+lo)*.5;
           const sat=diff/(2*Math.min(mid,255-mid));
           const strength=clamp(sat*5);
           if(lut){h+=lut[j]*strength;mid+=lut[j+2]*strength*Math.min(mid,255-mid)}
           const amp=clamp(sat*(1+v.sat/100)*(1+(lut?lut[j+1]:0)))*Math.min(mid,255-mid);
           const hv=h/30;
           r=hueChannel(hv,amp,mid);g=hueChannel(hv+8,amp,mid);b=hueChannel(hv+4,amp,mid);
         }
       }
     }
     luma[(54*r+183*g+19*b)>>8]++;
     const isHot=Math.max(r,g,b)>=254.5;
     if(isHot)clipped++;
     if(x<cut){r=source[k];g=source[k+1];b=source[k+2]}
     else if(showMask&&!raw){const a=.66*weight;r+=(252-r)*a;g+=(121-g)*a;b+=(38-b)*a}
     else if(warn&&isHot){r=255;g=46;b=72}
     pixels[k]=r;pixels[k+1]=g;pixels[k+2]=b;pixels[k+3]=255;
   }
 }
 ctx.putImageData(output,0,0);
 if(mode==='split'){
   ctx.strokeStyle='white';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cut,0);ctx.lineTo(cut,height);ctx.stroke();
   ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(cut,height/2,18,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#18191b';ctx.textAlign='center';ctx.font='bold 22px sans-serif';ctx.fillText('↔',cut,height/2+7);
 }else if(showMask&&mode==='edit'){
   ctx.strokeStyle='white';ctx.lineWidth=2;ctx.setLineDash([6,5]);
   for(const r of [size,inner]){ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke()}
   ctx.setLineDash([]);ctx.beginPath();ctx.arc(cx,cy,5,0,Math.PI*2);ctx.stroke()
 }
 qs('.dk-hist').style.opacity=mode==='final'?'0.2':'1';
 histogram();
 qs('#dkPercent').textContent=mode==='final'?'参数仅作用于练习图':(mode==='split'?'调整后 ':'')+'通道触顶 '+(100*clipped/(width*height)).toFixed(1)+'%';
}
function schedule(){if(!tick)tick=requestAnimationFrame(paint)}
function stop(){
 playing=false;clearTimeout(playTimer);cancelAnimationFrame(tween);
 qs('#dkPlay').innerHTML=icon('play')+(step===5&&!editing?'重新播放':'播放示范');
}
function manual(){
 editing=true;stop();if(mode==='raw'||mode==='final')mode='edit';
}
function go(n,animate=true){
 cancelAnimationFrame(tween);clearTimeout(playTimer);
 const from={...state},target=neutral();
 step=n;editing=false;mode='edit';showMask=false;warn=false;
 const scene=scenes[photo];tab=Math.max(0,n-1);band=scene.band;
 for(let i=0;i<n;i++)Object.assign(target,scene.values[i]);
 tools();
 const start=performance.now(),duration=(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches)?0:760;
 function frame(time){
   const p=duration?clamp((time-start)/duration):1,t=p*p*(3-2*p);
   if(p===1)state=target;
   else for(const k in target)state[k]=k==='invert'?target[k]:from[k]+(target[k]-from[k])*t;
   refresh();paint();
   if(p<1)tween=requestAnimationFrame(frame);
   else if(playing&&step<5)playTimer=setTimeout(()=>go(step+1),4900);
   else stop();
 }
 frame(start);
}
let offline;
function getSource(file){
 if(location.protocol!=='file:')return Promise.resolve('assets/comp/'+file);
 if(!offline)offline=new Promise((resolve,reject)=>{
   const node=document.createElement('script');node.src='assets/darkroom/samples.js';
   node.onload=()=>{node.remove();resolve(window.portraitSamples)};
   node.onerror=()=>{node.remove();offline=null;reject(Error('找不到样片文件'))};
   node.dataset.temporary='';document.head.append(node);
 });
 return offline.then(files=>files[file]);
}
async function load(i,openTab=0){
 stop();ready=false;const token=++generation;
 qs('#dkSet').value=i>=4?'4':'0';
 all('[data-scene]').forEach(b=>b.hidden=(+b.dataset.scene>=4)!==(i>=4));
 qs('#dkFinish').hidden=i<4;
 qs('#dkTarget').hidden=true;
 alternate=null;version='A';photo=i;state=neutral();tab=openTab;band=scenes[i].band;step=0;editing=false;
 mode='edit';split=.5;warn=false;showMask=false;
 root.setAttribute('aria-busy','true');
 qs('#dkReadout').textContent='载入样片…';
 try{
   const im=new Image();im.src=await getSource(scenes[i].file);await im.decode();
   if(token!==generation)return;
   base=im;
   resize();
   ready=true;stop();tools();schedule();
 }catch(err){
   if(token!==generation)return;
   qs('#dkReadout').textContent='样片载入失败，请确认 assets 文件夹完整';
   console.error(err);
 }finally{if(token===generation)root.removeAttribute('aria-busy')}
}
function resize(){
 if(!base)return;
 const size=root.classList.contains('dk-wide')?1160:760;
 const factor=Math.min(1,size/Math.max(base.naturalWidth,base.naturalHeight));
 width=canvas.width=Math.round(base.naturalWidth*factor);height=canvas.height=Math.round(base.naturalHeight*factor);
 ctx.drawImage(base,0,0,width,height);src=ctx.getImageData(0,0,width,height);output=ctx.createImageData(width,height);
 canvas.setAttribute('aria-label',scenes[photo].name+'人像。分屏时左右键移动分界，蒙版面板下用方向键移动中心。');
 fit();
}
function fit(){
 if(!base||!root.clientWidth)return;
 const box=canvas.parentElement;
 const scale=Math.min(box.clientWidth/width,box.clientHeight/height);
 canvas.style.width=(width*scale)+'px';canvas.style.height=(height*scale)+'px';
}
function expand(on){
 root.classList.toggle('dk-wide',on);
 qs('#dkExpand').setAttribute('aria-label',on?'退出放大':'放大演示');
 resize();refresh();schedule();
}
function handle(e){
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.scene!==undefined){load(+d.scene);return}
 if(!ready)return;
 if(d.step!==undefined){stop();go(+d.step);return}
 if(d.tab!==undefined){
   stop();tab=+d.tab;showMask=false;tools();schedule();return
 }
 if(d.band!==undefined){stop();band=+d.band;tools();return}
 if(d.zero){manual();state[d.zero]=neutral()[d.zero]}
 if(d.shape!==undefined){
   manual();const delta=[0,16,-16][+d.shape];state.q1=-delta;state.q2=0;state.q3=delta;
 }
 if(d.grade!==undefined){
   manual();const delta=[0,32,-32][+d.grade];state.cool=-delta;state.warm=delta;
 }
 switch(b.id){
  case 'dkA':
  case 'dkB':{
    stop();
    const next=b.id.slice(-1);
    if(next!==version){
      const current={state:{...state},step,editing,tab,band};
      if(alternate)({state,step,editing,tab,band}=alternate);
      alternate=current;version=next;
    }
    mode='edit';showMask=warn=false;
    stop();tools();schedule();return;
  }
  case 'dkReset':stop();split=.5;go(0,false);return;
  case 'dkPlay':
    if(playing){
      stop();
      // 暂停时保持已选步骤的完整数值，便于讲解和继续播放。
      go(step,false);return;
    }
    if(editing||step===5)go(0,false);
    playing=true;b.innerHTML=icon('pause')+'暂停示范';go(step+1);return;
  case 'dkBack':stop();go(Math.max(0,step-1));return;
  case 'dkNext':stop();go(Math.min(5,step+1));return;
  case 'dkFinish':stop();mode=mode==='final'?'edit':'final';showMask=warn=false;break;
  case 'dkRaw':stop();mode=mode==='raw'?'edit':'raw';showMask=false;warn=false;break;
  case 'dkSplit':stop();mode=mode==='split'?'edit':'split';showMask=false;warn=false;break;
  case 'dkWarn':warn=!warn;showMask=false;break;
  case 'dkOverlay':stop();mode='edit';showMask=!showMask;warn=false;break;
  case 'dkInvert':manual();state.invert=1-state.invert;break;
  case 'dkExpand':expand(!root.classList.contains('dk-wide'));return;
 }
 refresh();schedule();
}
function activate(){
 if(root.closest('.sec').hidden){
   if(mounted){
     stop();if(root.classList.contains('dk-wide'))expand(false);
   }
   return;
 }
 const requested=pending;pending=undefined;
 if(!mounted){
   mount();new ResizeObserver(fit).observe(canvas.parentElement);
   load(requested?.scene??4,requested?.tab??0);
 }else if(requested){
   if(!ready||requested.scene!==undefined&&requested.scene!==photo)load(requested.scene??photo,requested.tab);
   else{stop();tab=requested.tab;mode='edit';showMask=warn=false;tools();schedule()}
 }else{fit();schedule()}
}
document.addEventListener('click',e=>{
 const jump=e.target.closest('[data-desk]');
 if(jump){
   pending={tab:+jump.dataset.desk,scene:jump.dataset.example!==undefined?+jump.dataset.example:undefined};
   if(location.hash==='#darkroom')activate();
 }
 const opt=e.target.closest('.dk-drill button');if(!opt)return;
 const box=opt.closest('.dk-drill');
 box.querySelectorAll('button').forEach(b=>{b.classList.toggle('ok',b===opt&&b.hasAttribute('data-ok'));b.setAttribute('aria-pressed',opt===b)});
 box.querySelector('output').textContent=(opt.hasAttribute('data-ok')?'答对了。':'再想一步。')+opt.dataset.why;
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&root.classList.contains('dk-wide'))expand(false);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mounted)stop()});
window.addEventListener('resize',()=>{if(innerWidth<=710&&root.classList.contains('dk-wide'))expand(false)});
window.addEventListener('course-route',activate);
})();
