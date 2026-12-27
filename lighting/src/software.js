// WebGL 不可用时，在 CPU 上渲染同一张三角网格和主光深度图。
window.softwareBust=function(canvas,geo,T){
 const ctx=canvas.getContext('2d'),coord=geo.attributes.position,normal=geo.attributes.normal,ind=geo.index.array;
 const screen=new Float32Array(coord.count*3),sun=new Float32Array(coord.count*3),light=new Float32Array(coord.count);
 const vec=new T.Vector3(),axis=new T.Vector3(),north=new T.Vector3(),up=new T.Vector3(0,1,0);
 const side=512,depth=new Float32Array(side*side);
 let w,h,zbuf,out;
 function raster(arr,width,height,z,shade){
  for(let i=0;i<ind.length;i+=3){
   const a=ind[i],b=ind[i+1],c=ind[i+2],p=a*3,q=b*3,r=c*3;
   const x=arr[p],y=arr[p+1],u=arr[q]-x,v=arr[q+1]-y,f=arr[r]-x,g=arr[r+1]-y;
   const area=u*g-v*f;if(Math.abs(area)<.00001)continue;
   const x0=Math.max(0,Math.ceil(x+Math.min(0,u,f))),x1=Math.min(width-1,x+Math.max(0,u,f));
   const y0=Math.max(0,Math.ceil(y+Math.min(0,v,g))),y1=Math.min(height-1,y+Math.max(0,v,g));
   for(let sy=y0;sy<=y1;sy++)for(let sx=x0;sx<=x1;sx++){
    const l=((sx-x)*g-(sy-y)*f)/area,m=((sy-y)*u-(sx-x)*v)/area,n=1-l-m;
    if(l<0||m<0||n<0)continue;
    const idx=sy*width+sx,d=n*arr[p+2]+l*arr[q+2]+m*arr[r+2];
    if(z[idx]>=d)continue;
    z[idx]=d;
    if(shade)shade(idx,p,q,r,n,l,m)
   }
  }
 }
 return function(camera,dir,s){
  const scale=Math.min(1,580/Math.max(canvas.clientWidth,canvas.clientHeight));
  const width=Math.round(canvas.clientWidth*scale),height=Math.round(canvas.clientHeight*scale);
  if(!width||!height)return;
  if(w!==width||h!==height){w=canvas.width=width;h=canvas.height=height;out=ctx.createImageData(w,h);zbuf=new Float32Array(w*h)}
  camera.updateMatrixWorld();up.set(0,1,0);if(Math.abs(dir.y)>.999)up.set(0,0,1);
  axis.crossVectors(up,dir).normalize();north.crossVectors(dir,axis);
  depth.fill(-Infinity);zbuf.fill(-Infinity);out.data.fill(0);
  for(let i=0;i<coord.count;i++){
    const j=i*3;
    vec.fromBufferAttribute(coord,i);
    sun[j]=side*(.5+vec.dot(axis)*1.32);sun[j+1]=side*(.5+vec.dot(north)*1.32);sun[j+2]=vec.dot(dir);
    vec.project(camera);screen[j]=w*(vec.x+1)/2;screen[j+1]=h*(1-vec.y)/2;screen[j+2]=-vec.z;
    light[i]=Math.max(0,vec.fromBufferAttribute(normal,i).dot(dir));
  }
  raster(sun,side,side,depth);
  raster(screen,w,h,zbuf,(idx,p,q,r,a,b,c)=>{
    const x=Math.round(a*sun[p]+b*sun[q]+c*sun[r]),y=Math.round(a*sun[p+1]+b*sun[q+1]+c*sun[r+1]),z=a*sun[p+2]+b*sun[q+2]+c*sun[r+2];
    const facing=a*light[p/3]+b*light[q/3]+c*light[r/3];
    const lit=depth[y*side+x]>z+.0014+.006*(1-facing)**3?0:facing;
    const v=246*Math.sqrt(.58*s.ambient+.79*lit*s.intensity),k=idx*4;
    out.data[k]=v;out.data[k+1]=v*(s.gypsum?1:.92);out.data[k+2]=v*(s.gypsum?1:.81);out.data[k+3]=255;
  });
  ctx.putImageData(out,0,0)
 }
}
