/* 一次索引课程、实验室和作品。正文编辑完成后再次打开搜索会重建索引。 */
(()=>{
 const synonyms=[['景深','虚化','散景'],['色温','白平衡'],['布光','光位','灯位'],['后期','调色','修图'],['焦段','焦距'],['冷暖','色温'],['打闪','闪光','闪灯'],['人像姿势','摆姿','动作','姿势','引导'],['逆光','轮廓光','侧逆光'],['非洲菊','白纱'],['雪景','雪夜','提灯','雪花'],['钢琴','琴房','法式花园'],['高调','亮调'],['低调','暗调'],['取景','构图'],['曝光三角','曝光三要素'],['直方图','柱状图'],['hsl','混色'],['iso','感光度']];
 const norm=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
 const keywords=[...new Set([...synonyms.flat(),'有纯','木屋','南烛','对焦','实验室','蒙版','人像','光圈','快门','曝光','侧光','前景','樱花','花园'])].sort((a,b)=>b.length-a.length);
 function terms(q){
  return q.trim().toLowerCase().split(/[\s,，、/]+/).flatMap(v=>{
   const whole=norm(v),parts=[];let s=whole;
   while(s){const k=keywords.find(k=>s.startsWith(k));if(!k)break;parts.push(k);s=s.slice(k.length)}
   return s?[whole]:parts
  }).filter(Boolean).map(k=>[k,...new Set(synonyms.filter(g=>g.includes(k)).flat().filter(a=>a!==k))])
 }
 const fields=(p,labels)=>[p.series,p.ref,'#'+String(p.i).padStart(2,'0'),p.note,...p.meta,...p.tags.map(t=>labels[t])].join(' ');
 window.findPortrait=(p,labels,q)=>{const s=norm(fields(p,labels));return terms(q).every(g=>g.some(k=>s.includes(k)))};
 window.courseSearch=({lessons,chapterName,lessonName,photos,labels,labs,menu})=>{
  const $=id=>document.getElementById(id),dialog=$('searchDialog'),query=$('query'),results=$('results'),byId=new Map(photos.map(p=>[p.i,p]));
  const node=(tag,t='',cls='')=>{const n=document.createElement(tag);n.textContent=t;n.className=cls;return n};
  const filters=node('div','','searchFilters'),count=node('span');filters.setAttribute('aria-label','结果类型');count.setAttribute('role','status');
  dialog.insertBefore(filters,results);
  let data=[],scope='全部',active=-1;
  function build(){
   data=[
    ...labs.map(([i,t,body,id])=>({type:'实验室',title:t,body:body+' '+({lightpos:'灯位 主光 补光 伦勃朗 蝴蝶光 暗侧 鼻影 3D',perspective:'机位 距离 焦距 背景压缩',darkroom:'蒙版 曲线 HSL 混色 分级 调色',cropstudio:'三分线 留白 比例 居中 九宫格',evstudio:'光圈 快门 感光度 ISO'}[id]||''),id,img:byId.get(i).src})),
    ...lessons.map(l=>{
     const parts=[...l.querySelectorAll('p,li,h4,figcaption,.tip,td,summary,.slidercap')].filter(n=>!n.closest('.mini,.lp,.hs,.fls,.wbs,#darkroom,.tools')&&!n.parentElement.closest('figcaption,.tip,li,.slidercap')).map(n=>{
       const pic=byId.get(+n.closest('.shot')?.dataset.i);
       return {n,text:pic?[pic.series,pic.ref,n.querySelector('p')?.textContent].filter(Boolean).join('　'):n.textContent.trim(),tags:pic?fields(pic,labels):''}
     });
     const text=parts.map(p=>p.text);
     const names=[...l.querySelectorAll('.shot')].map(c=>byId.get(+c.dataset.i)?.series).filter(Boolean);
     return {type:'课程',id:l.id,parts,title:lessonName(l),body:text.join('　'),sub:chapterName(l.unit)+' '+[...new Set(names)].join(' ')}
    }),
    ...photos.map(p=>({type:'样片',title:'#'+String(p.i).padStart(2,'0')+'　'+(p.series||p.tags.slice(0,2).map(t=>labels[t]).join(' · ')||'人像习作'),body:p.note,sub:fields(p,labels),p,img:p.src}))
   ];
   for(const item of data){item.head=norm(item.title);item.index=norm(item.type+item.title+(item.sub||"")+item.body)}
  }
  function snippet(parent,text,keys){
   const at=keys.map(k=>text.toLowerCase().indexOf(k)).filter(i=>i>=0);
   const start=at.length?Math.max(0,Math.min(...at)-16):0;
   let value=(start?'…':'')+text.slice(start,start+86)+(text.length>start+86?'…':'');
   if(!keys.length){parent.textContent=value;return}
   const pattern=keys.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
   const bits=value.split(new RegExp('('+pattern+')','ig'));
   bits.forEach((t,i)=>parent.append(i%2?node('mark',t):t))
  }
  const groups=['全部','课程','样片','实验室'];
  function run(){
   const q=query.value.trim(),keys=terms(q),flat=[...new Set(keys.flat())];
   const rank=item=>{
    if(!q)return 0;
    let score=item.head===norm(q)?200:0;
    for(const group of keys){
     const k=group.find(k=>item.index.includes(k));if(!k)return -1;
     score+=(group[0]===k?20:2)+(item.head.includes(k)?14:0)+(norm(item.body).includes(k)?3:0);
    }
    return score
   };
   const hits=data.map(item=>({item,score:rank(item)})).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score).map(v=>v.item);
   const list=hits.filter(r=>scope==='全部'||r.type===scope);
   filters.replaceChildren();results.replaceChildren();active=-1;
   groups.forEach(t=>{
    const b=node('button',t+' '+hits.filter(r=>t==='全部'||r.type===t).length);
    b.setAttribute('aria-pressed',t===scope);b.onclick=()=>{scope=t;run();query.focus()};filters.append(b)
   });
   count.textContent=list.length+' 条结果';count.className='sr-count';filters.append(count);
   if(!q){
    const hot=node('div','','hotwords');
    for(const t of ['雪夜 逆光','非洲菊','法式花园','曝光三要素','伦勃朗','构图','南烛']){
      const b=node('button',t);b.onclick=()=>{query.value=t;scope='全部';run();query.focus()};hot.append(b)
    }
    results.append(hot)
   }
   const album=list.filter(x=>x.p).map(x=>x.p);
   list.forEach(hit=>{
    const a=node(hit.p?'button':'a','','hit');
    if(!hit.p)a.href='#'+hit.id;
    if(hit.img){const img=node('img');img.alt='';img.src=hit.img;img.loading='lazy';a.append(img)}
    const block=node('div');const title=node('strong');snippet(title,hit.title,flat);
    block.append(node('small',hit.type+(hit.type==='课程'?'　/　'+hit.sub.split(' ')[0]:'')),title);
    let best,score=0;
    if(hit.parts&&keys.length)for(const part of hit.parts){
     const str=norm(part.text),tags=norm(part.tags);
     const points=keys.reduce((v,g)=>v+(str.includes(g[0])?6:g.some(k=>str.includes(k))?3:g.some(k=>tags.includes(k))?1:0),0);
     if(points>score){score=points;best=part}
    }
    const extra=node('span');snippet(extra,best?.text||hit.body,flat);block.append(extra);a.append(block);
    a.onclick=()=>{
     dialog.close();
     if(hit.p)window.previewSet(album,album.indexOf(hit.p));
     else if(hit.type==='课程'&&keys.length&&!keys.every(g=>g.some(k=>hit.head.includes(k)))){
      setTimeout(()=>{
       const candidates=[...$(hit.id).querySelectorAll('p,h4,td,.slidercap,li')].filter(n=>n.getClientRects().length&&!n.closest('.mini,#darkroom,.hs,.wbs,.fls'));
       const hidden=best?.n.closest('.shot.is-hidden');
       if(hidden)hidden.closest('.gallery')?.nextElementSibling?.closest('.more')?.click();
       if(best?.n.closest('details'))best.n.closest('details').open=true;
       const el=best?.n||candidates.find(n=>keys.every(g=>g.some(k=>norm(n.textContent).includes(k))))||candidates.find(n=>flat.some(k=>norm(n.textContent).includes(k)));
       if(el){(el.closest('.shot')||el).scrollIntoView({block:'center'});if(!matchMedia('(prefers-reduced-motion:reduce)').matches)el.animate([{backgroundColor:'#f5ca8d88'},{backgroundColor:'transparent'}],{duration:2600})}
      },120)
     }
    };results.append(a)
   });
   if(!list.length)results.append(node('p','没有匹配结果。试试减少关键词，或切换到「全部」。'));
   results.scrollTop=0;
  }
  $('lookup').onclick=()=>{menu(false);scope='全部';query.value='';build();run();dialog.showModal();query.focus()};
  dialog.querySelector('.searchline button').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  query.oninput=run;
  query.onkeydown=e=>{
   if(e.isComposing)return;
   const hits=[...results.querySelectorAll('.hit')];
   if(e.key==='Enter'){e.preventDefault();hits[Math.max(0,active)]?.click();return}
   if(!['ArrowDown','ArrowUp'].includes(e.key)||!hits.length)return;
   e.preventDefault();hits[active]?.classList.remove('chosen');active=active<0?(e.key==='ArrowDown'?0:hits.length-1):(active+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;
   hits[active].classList.add('chosen');hits[active].scrollIntoView({block:'nearest'})
  }
 }
})();
