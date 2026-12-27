(()=>{
'use strict';
const T=window.THREE,$=id=>document.getElementById(id),stage=$('stage');
const {PRESETS,classify}=LightLabPresets,rad=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
if(parent!==window)document.body.classList.add('embed');
const lessons=[
 ['平视时，鼻影藏在鼻子下方，两颊亮度接近。','近镜头的小面积主光仍可能在人物身后的墙上投影。'],
 ['看鼻尖正下方的短影，再看左右颧骨是否对称。','慢慢降低灯位，找到鼻影尚未碰到上唇、眼窝仍有光的位置。'],
 ['鼻影向斜下方延伸，与暗侧脸颊的阴影之间留出缝隙。','继续向侧面移灯，观察两块阴影何时相接。'],
 ['找暗侧眼下的小块亮区，观察鼻影是否与脸颊的阴影相接。','角度只给出起点。转动脸、调整灯高和光源大小都会改变三角形。'],
 ['沿着鼻梁观察亮面和暗面，两边是否接近各占一半？','增加环境补光，比较暗侧细节与面部起伏。'],
 ['看近灯一侧的颧骨，再找鼻子在另一边投下的阴影。','保持水平方位，慢慢抬灯，比较眼窝和鼻影长度。'],
 ['看眉弓遮住了多少眼窝，再看下巴在颈部的投影。','试着降低灯高，或增加正面补光，让眼神重新清楚。'],
 ['鼻影向上延伸，下巴比眉骨更亮，明暗顺序与顶光相反。','把灯移回视线高度，比较同一张脸的表情变化。'],
 ['观察发卷、脸颊外缘和肩部的亮边。','控制主光强度，再用环境补光找回脸部细节。'],
 ['看亮边怎样沿头顶和肩线移动，正脸主要由补光照亮。','把补光降到零，观察剪影。真实拍摄还需留意背景曝光和镜头眩光。']
];
const state={orbit:false,gypsum:false,camAz:0,camEl:0,camDist:1,az:48,el:40,intensity:1,ambient:.14};
const inputs=[['Az','方位',-180,180,'az'],['El','高度',-45,90,'el'],['Int','主光',10,200,'intensity'],['Amb','补光',0,60,'ambient']];
let renderer;
try{
 const canvas=document.createElement('canvas'),opts={alpha:true,antialias:true,preserveDrawingBuffer:true};
 const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
 if(context)renderer=new T.WebGLRenderer({...opts,canvas,context})
}catch{}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.01,20);
const key=new T.DirectionalLight(0xfff4e6,3),fill=new T.HemisphereLight(0xf5f6ff,0xb9bac6,1);
key.castShadow=true;key.shadow.mapSize.set(1536,1536);
Object.assign(key.shadow.camera,{left:-.34,right:.34,top:.34,bottom:-.34,near:.2,far:2});
key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00015;key.shadow.normalBias=.0007;key.shadow.radius=3;
scene.add(key,fill);
const bytes=Uint8Array.from(atob(bustAsset.mesh),c=>c.charCodeAt(0)).buffer;
const geo=new T.BufferGeometry();
for(const [name,start,n] of [['position',0,3],['normal',116952,3],['uv',233904,2]])geo.setAttribute(name,new T.BufferAttribute(new Float32Array(bytes,start,9746*n),n));
geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes,311872,52368),1));
geo.translate(.012,-.334,-.039);
geo.rotateY(.23);
const mat=new T.MeshStandardMaterial({roughness:.78});
const bust=new T.Mesh(geo,mat);bust.castShadow=bust.receiveShadow=true;scene.add(bust);
let queued=false;
function request(){if(!queued){queued=true;requestAnimationFrame(render)}}
function texture(src,srgb){
 const map=new T.TextureLoader().load('data:image/jpeg;base64,'+src,request);
 map.flipY=false;if(srgb)map.colorSpace=T.SRGBColorSpace;return map
}
const diffuse=texture(bustAsset.diff,true);
mat.normalMap=texture(bustAsset.normal);mat.normalScale.set(.84,.84);
const canvas=renderer?.domElement||document.createElement('canvas');
canvas.setAttribute('aria-label','主光照射下的半身像。拖动改变视角，方向键微调。');canvas.tabIndex=0;stage.append(canvas);
if(renderer){
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
}
const fallback=renderer?null:window.softwareBust?.(canvas,geo,T);
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!h||!w)return;
 camera.aspect=w/h;camera.updateProjectionMatrix();
 renderer?.setSize(w,h,false);request();
}
new ResizeObserver(resize).observe(stage);
if(parent!==window)new ResizeObserver(()=>parent.postMessage({lightLabHeight:Math.ceil(document.querySelector('main').getBoundingClientRect().height)},'*')).observe(document.querySelector('main'));
function render(){
 queued=false;
 const s=state,a=s.az*rad,h=s.el*rad;
 key.position.set(Math.sin(a)*Math.cos(h),Math.sin(h),Math.cos(a)*Math.cos(h));
 key.intensity=3.15*s.intensity;fill.intensity=3.3*s.ambient;
 key.color.set(s.gypsum?0xffffff:0xfff4e6);fill.color.set(s.gypsum?0xffffff:0xe6edff);fill.groundColor.set(s.gypsum?0xcccccc:0xbcb6b0);
 const tex=s.gypsum?null:diffuse;
 if(mat.map!==tex){mat.map=tex;mat.needsUpdate=true}
 mat.color.set(s.gypsum?0xcecece:0xffffff);
 const az=s.camAz*rad,el=s.camEl*rad,r=.81*s.camDist;
 camera.position.set(Math.sin(az)*Math.cos(el)*r,Math.sin(el)*r-.028,Math.cos(az)*Math.cos(el)*r);
 camera.lookAt(0,-.028,0);
 if(renderer)renderer.render(scene,camera);
 else fallback?.(camera,key.position,s);
}
const pa=PRESETS.map((p,i)=>{
 const b=document.createElement('button');b.className='preset';b.textContent=p.name;
 b.onclick=()=>preset(i);$('presets').append(b);return b
});
function preset(i){
 const p=PRESETS[i];Object.assign(state,{az:p.az,el:p.el,ambient:p.ambient,intensity:p.intensity,orbit:false});sync()
}
for(const [id,title,min,max,k] of inputs){
 const row=document.createElement('label');row.className='row';
 row.innerHTML=title+'<input type="range" aria-label="'+title+'" min="'+min+'" max="'+max+'" id="s'+id+'"><output id="v'+id+'"></output>';
 $('controls').append(row);
 $('s'+id).oninput=e=>{state[k]=+e.target.value/(id.length>2?100:1);if(id==='Az')state.orbit=false;sync()}
}
let last=-1;
function sync(){
 const s=state;
 s.tAz=s.az;s.tEl=s.el;
 for(const [id,title,min,max,k] of inputs){
  const percent=id.length>2,n=Math.round(s[k]*(percent?100:1));
  $('s'+id).value=n;$('v'+id).value=n+(percent?'%':'°')
 }
 const a=s.az*rad,x=54*Math.sin(a),y=54*Math.cos(a);
 $('lamp').setAttribute('cx',x);$('lamp').setAttribute('cy',y);
 $('beam').setAttribute('d','M'+x+' '+y+' L'+(y*.32)+' '+(-x*.32)+' L'+(-y*.32)+' '+(x*.32)+'Z');
 $('dial').setAttribute('aria-valuenow',Math.round(s.az));
 const az=Math.round(s.az),hi=Math.round(s.el);
 $('where').textContent=(Math.abs(az)>150?'后方':Math.abs(az)<5?'正前方':(az<0?'画面左':'画面右')+(Math.abs(az)>90?'后侧':'侧'))+' · '+(hi<0?'低于眼睛':'高于眼睛')+Math.abs(hi)+'°';
 $('readout').textContent=az+'° / '+hi+'°';
 $('swPlain').setAttribute('aria-pressed',s.gypsum);$('swOrbit').setAttribute('aria-pressed',s.orbit);
 $('swOrbit').textContent=s.orbit?'停止环绕':'自动环绕';
 const i=PRESETS.findIndex(p=>p.id===classify(az,hi).key);
 if(i!==last){
  last=i;$('name').textContent=PRESETS[i].name;$('effect').textContent=lessons[i][0];$('use').textContent=lessons[i][1];
  pa.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 }
 request()
}
function drag(node,fn){
 let pointer;
 node.onpointerdown=e=>{if(e.button!==0)return;pointer=e.pointerId;node.setPointerCapture(pointer);fn(e,true)};
 node.onpointermove=e=>{if(e.pointerId===pointer)fn(e,false)};
 node.onlostpointercapture=()=>pointer=null;
}
let prev;
function view(dx,dy){state.camAz=clamp(state.camAz+dx,-48,48);state.camEl=clamp(state.camEl+dy,-20,24);request()}
drag(canvas,(e,first)=>{if(!first)view((prev.x-e.clientX)*.28,(e.clientY-prev.y)*.23);prev={x:e.clientX,y:e.clientY}});
drag($('dial'),e=>{
 const r=$('dial').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 if(Math.hypot(x,y)<8)return;
 state.orbit=false;state.az=Math.round(Math.atan2(x,y)/rad);sync()
});
for(const n of [canvas,$('dial')])n.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),dy=Number(e.key==='ArrowUp')-Number(e.key==='ArrowDown');
 if(n===canvas)view(dx*3,dy*3);else{state.orbit=false;state.az=clamp(state.az+dx*3,-180,180);state.el=clamp(state.el+dy*3,-45,90);sync()}
};
function zoom(d){state.camDist=clamp(state.camDist+d,.68,1.55);request()}
canvas.onwheel=e=>{if(!canvas.matches(':focus')&&parent!==window)return;e.preventDefault();zoom(Math.sign(e.deltaY)*.045)};
$('in').onclick=()=>zoom(-.1);$('out').onclick=()=>zoom(.1);
$('front').onclick=()=>{Object.assign(state,{camAz:0,camEl:0,camDist:1});request()};
$('reset').onclick=()=>{$('front').click();state.gypsum=false;preset(3)};
$('mirror').onclick=()=>{state.az=-state.az;state.orbit=false;sync()};
$('swPlain').onclick=()=>{state.gypsum=!state.gypsum;sync()};
let stamp,raf;
function circle(now){
 if(!state.orbit)return;
 state.az=(state.az+Math.min(80,now-stamp)*.021+540)%360-180;stamp=now;sync();
 raf=requestAnimationFrame(circle);
}
$('swOrbit').onclick=()=>{cancelAnimationFrame(raf);state.orbit=!state.orbit;stamp=performance.now();sync();if(state.orbit)raf=requestAnimationFrame(circle)};
window.__lab={bustRoot:bust,state,camera,renderer};window.__labReady=!!(renderer||fallback);
resize();preset(3);
})();
