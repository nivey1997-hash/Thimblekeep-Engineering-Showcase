// Thimblekeep engineering example. Selected excerpts; not the complete game.
export const add=(p,v,t=1)=>[p[0]+v[0]*t,p[1]+v[1]*t,p[2]+v[2]*t]

// Feather both edges of a tapered stroke without a fullscreen bloom pass.
export function ribbon(sheet,points,side,w,h,alpha,taper=true){
 let prev,l,r,last
 const n=points.length-1
 for(let i=0;i<=n;i++){
  const t=i/n,k=taper?.025+.975*Math.sin(Math.PI*t)**.65:1
  const p=points[i],d=typeof side==='function'?side(t):side
  const sz=typeof w==='function'?w(t):w
  const a=typeof alpha==='function'?alpha(t):alpha
  const u=add(p,d,k*sz),v=add(p,d,-k*sz)
  if(prev){
   sheet.tri(prev,p,u,h,last,h,a,h,0);sheet.tri(prev,l,u,h,last,h,0,h,0)
   sheet.tri(prev,p,v,h,last,h,a,h,0);sheet.tri(prev,r,v,h,last,h,0,h,0)
  }
  prev=p;l=u;r=v;last=a
 }
}
