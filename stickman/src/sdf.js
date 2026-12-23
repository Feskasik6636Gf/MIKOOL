// Distance functions + surface nets. Metres everywhere.
export const len=(x,y,z)=>Math.sqrt(x*x+y*y+z*z);
export const clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export const sphere=(c,r)=>(x,y,z)=>len(x-c[0],y-c[1],z-c[2])-r;
export const ell=(c,r)=>(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2];const k0=len(a,b,d),k1=len(a/r[0],b/r[1],d/r[2]);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1;};
export const cap=(a,b,r1,r2=r1)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1e-9;
  return (x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2];const t=clamp((px*d[0]+py*d[1]+pz*d[2])/L,0,1);return len(px-d[0]*t,py-d[1]*t,pz-d[2]*t)-(r1+(r2-r1)*t);};};
export const box=(c,h,r=0)=>(x,y,z)=>{const a=Math.abs(x-c[0])-h[0]+r,b=Math.abs(y-c[1])-h[1]+r,d=Math.abs(z-c[2])-h[2]+r;return len(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(Math.max(a,b,d),0)-r;};
export const U=(k,...f)=>(x,y,z)=>{let d=f[0](x,y,z);for(let i=1;i<f.length;i++)d=smin(d,f[i](x,y,z),k);return d;};
export const I=(k,...f)=>(x,y,z)=>{let d=f[0](x,y,z);for(let i=1;i<f.length;i++)d=smax(d,f[i](x,y,z),k);return d;};
export const sub=(f,g,k=.004)=>(x,y,z)=>smax(f(x,y,z),-g(x,y,z),k);
export const grow=(f,g)=>(x,y,z)=>f(x,y,z)-g;
export const mir=f=>(x,y,z)=>f(Math.abs(x),y,z);
// elliptical trunk through stations [y, halfWidth, halfDepth, zOffset]
export const trunk=st=>{const at=(y,i)=>{let n=0;while(n<st.length-2&&y>st[n+1][0])n++;const a=st[Math.max(0,n-1)],b=st[n],c=st[n+1],d=st[Math.min(st.length-1,n+2)];
    const t=clamp((y-b[0])/(c[0]-b[0]),0,1),h=c[0]-b[0];const m1=(c[i]-a[i])/(c[0]-a[0])*h,m2=(d[i]-b[i])/(d[0]-b[0])*h,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*b[i]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[i]+(t3-t2)*m2;};
  const y0=st[0][0],y1=st[st.length-1][0];
  return (x,y,z)=>{const w=at(y,1),d=at(y,2),o=at(y,3);const q=(Math.hypot(x/w,(z-o)/d)-1)*Math.min(w,d);const e=Math.max(y0-y,y-y1);return smax(q,e,.03);};};
// transform: f lives in a local frame given by origin o and axes X,Y,Z (orthonormal)
export const frame=(f,o,X,Y,Z)=>(x,y,z)=>{x-=o[0];y-=o[1];z-=o[2];return f(x*X[0]+y*X[1]+z*X[2],x*Y[0]+y*Y[1]+z*Y[2],x*Z[0]+y*Z[1]+z*Z[2]);};

export function mesh(f,lo,hi,h){
  const B=8,n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h/B)*B+1),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>i+nx*(j+ny*k);
  const half=B*h/2,diag=half*1.7321*1.9,act=[];
  for(let k=0;k<nz-1;k+=B)for(let j=0;j<ny-1;j+=B)for(let i=0;i<nx-1;i+=B){
    const d=f(lo[0]+i*h+half,lo[1]+j*h+half,lo[2]+k*h+half);let on=Math.abs(d)<diag;/* cut planes make f jump: look at the corners too */for(let c=0;c<8&&!on;c++){const e=f(lo[0]+(i+(c&1)*B)*h,lo[1]+(j+(c>>1&1)*B)*h,lo[2]+(k+(c>>2)*B)*h);on=Math.abs(e)<half*1.8||(e<0)!==(d<0);}if(on)act.push([i,j,k]);
    for(let c=0;c<=B;c++)for(let b=0;b<=B;b++)for(let a=0;a<=B;a++){const q=id(i+a,j+b,k+c);if(on)V[q]=f(lo[0]+(i+a)*h,lo[1]+(j+b)*h,lo[2]+(k+c)*h);else if(d<0&&V[q]===1)V[q]=-1;}
  }
  const P=[],vid=new Int32Array(nx*ny*nz).fill(-1),idx=[];
  const E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];const g=new Float32Array(8);
  for(const [bi,bj,bk] of act)for(let k=bk;k<bk+B;k++)for(let j=bj;j<bj+B;j++)for(let i=bi;i<bi+B;i++){
    let m=0;for(let c=0;c<8;c++){g[c]=V[id(i+(c&1),j+(c>>1&1),k+(c>>2))];if(g[c]<0)m|=1<<c;}
    if(m===0||m===255)continue;let x=0,y=0,z=0,cnt=0;
    for(const [a,b] of E){if((g[a]<0)===(g[b]<0))continue;const t=g[a]/(g[a]-g[b]);x+=(a&1)+t*((b&1)-(a&1));y+=(a>>1&1)+t*((b>>1&1)-(a>>1&1));z+=(a>>2)+t*((b>>2)-(a>>2));cnt++;}
    vid[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/cnt)*h,lo[1]+(j+y/cnt)*h,lo[2]+(k+z/cnt)*h);
  }
  const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;flip?idx.push(a,c,b,a,d,c):idx.push(a,b,c,a,c,d);};
  for(const [bi,bj,bk] of act)for(let k=bk;k<bk+B;k++)for(let j=bj;j<bj+B;j++)for(let i=bi;i<bi+B;i++){
    if(!i||!j||!k)continue;const s=V[id(i,j,k)]<0;
    if(s!==(V[id(i+1,j,k)]<0))quad(vid[id(i,j-1,k-1)],vid[id(i,j,k-1)],vid[id(i,j,k)],vid[id(i,j-1,k)],!s);
    if(s!==(V[id(i,j+1,k)]<0))quad(vid[id(i-1,j,k-1)],vid[id(i-1,j,k)],vid[id(i,j,k)],vid[id(i,j,k-1)],!s);
    if(s!==(V[id(i,j,k+1)]<0))quad(vid[id(i-1,j-1,k)],vid[id(i,j-1,k)],vid[id(i,j,k)],vid[id(i-1,j,k)],!s);
  }
  const N=new Float32Array(P.length),e=h*.5;
  for(let v=0;v<P.length;v+=3){let gx,gy,gz;
    for(let it=0;it<3;it++){const x=P[v],y=P[v+1],z=P[v+2];gx=(f(x+e,y,z)-f(x-e,y,z))/(2*e);gy=(f(x,y+e,z)-f(x,y-e,z))/(2*e);gz=(f(x,y,z+e)-f(x,y,z-e))/(2*e);
      if(it<2){const l2=Math.max(gx*gx+gy*gy+gz*gz,.2),s=clamp(f(x,y,z)/l2,-h*.5,h*.5);P[v]-=gx*s;P[v+1]-=gy*s;P[v+2]-=gz*s;}}
    const l=len(gx,gy,gz)||1;N[v]=gx/l;N[v+1]=gy/l;N[v+2]=gz/l;}
  // normals for the ink line: averaged over neighbours, so hard edges do not tear it open
  let A=N;for(let it=0;it<4;it++){const Q=new Float32Array(A);for(let i=0;i<idx.length;i+=3)for(let c=0;c<3;c++){const a=idx[i+c]*3,b=idx[i+(c+1)%3]*3;for(let q=0;q<3;q++){Q[a+q]+=A[b+q];Q[b+q]+=A[a+q];}}
    for(let v=0;v<Q.length;v+=3){const l=len(Q[v],Q[v+1],Q[v+2])||1;Q[v]/=l;Q[v+1]/=l;Q[v+2]/=l;}A=Q;}
  return {pos:new Float32Array(P),nor:N,oln:A,idx:new Uint32Array(idx)};
}
