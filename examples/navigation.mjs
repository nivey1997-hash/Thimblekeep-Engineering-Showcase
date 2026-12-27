// Thimblekeep engineering example. Selected excerpts; not the complete game.
// A swept check is also used when pruning corners, moving quickly or falling
// back to an earlier waypoint. A passable destination alone isn't enough.
// Review revision: check each complete edge, with an exact swept predicate
// when geometry is available. Point sampling alone cannot guarantee detection
// of an obstacle thinner than the sample interval.
export function openSegment(ax,az,bx,bz,free,spacing=.05,segmentFree=null){
 if(!Number.isFinite(spacing)||spacing<=0)throw new RangeError('spacing must be positive');
 if(segmentFree&&!segmentFree(ax,az,bx,bz))return false
 const dx=bx-ax,dz=bz-az,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/spacing))
 for(let i=1;i<=n;i++)if(!free(ax+dx*i/n,az+dz*i/n))return false
 return true
}

// Bounded local A*. The search can leave the direct line and temporarily
// increase distance to escape a cul-de-sac. Occupied cells cost time but
// never permanently close a gate because a guard happens to be in it.
export function findGroundDetour(sx,sz,gx,gz,walkable,{cell=.65,budget=520,extent=23,cost=null,spacing=.05,segmentFree=null}={}){
 const dist=Math.hypot(gx-sx,gz-sz)
 if(dist<.26)return []
 const reach=Math.min(extent-.5,dist),tx=(gx-sx)*reach/dist,tz=(gz-sz)*reach/dist
 const grid=(x,z)=>x*1024+z,open=[],best=new Map(),staticCache=new Map()
 const heuristic=(x,z)=>Math.hypot(tx-x*cell,tz-z*cell)/cell
 const fits=(x,z)=>{const key=grid(x,z);if(!staticCache.has(key))staticCache.set(key,walkable(sx+x*cell,sz+z*cell));return staticCache.get(key)}
 const push=n=>{open.push(n);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p].f<=n.f)break;open[i]=open[p];i=p}open[i]=n}
 function pop(){const first=open[0],last=open.pop();if(open.length){let i=0;while(true){let j=i*2+1;if(j>=open.length)break;if(j+1<open.length&&open[j+1].f<open[j].f)j++;if(open[j].f>=last.f)break;open[i]=open[j];i=j}open[i]=last}return first}
 const origin={x:0,z:0,g:0,h:heuristic(0,0),f:heuristic(0,0),prev:null};push(origin);best.set(0,0)
 let closest=origin,used=0
 const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]
 while(open.length&&used++<budget){
  const n=pop();if(n.g>best.get(grid(n.x,n.z))+.0001)continue
  if(n.h<closest.h)closest=n
  if(n.h<=.75){closest=n;break}
  for(const [dx,dz] of dirs){
   const x=n.x+dx,z=n.z+dz,k=grid(x,z)
   let g=n.g+(dx&&dz?1.41421356:1)
   if(best.has(k)&&best.get(k)<=g||Math.abs(x*cell)>extent||Math.abs(z*cell)>extent||!fits(x,z))continue
   if(dx&&dz&&(!fits(n.x+dx,n.z)||!fits(n.x,n.z+dz)))continue
   const wx=sx+x*cell,wz=sz+z*cell
   const px=sx+n.x*cell,pz=sz+n.z*cell
   if(!openSegment(px,pz,wx,wz,walkable,spacing,segmentFree))continue
   if(cost)g+=cost(wx,wz)
   if(best.has(k)&&best.get(k)<=g)continue
   best.set(k,g);const h=heuristic(x,z);push({x,z,g,h,f:g+h*1.12,prev:n})
  }
 }
 if(closest===origin)return []
 const route=[];for(let n=closest;n.prev;n=n.prev)route.unshift([sx+n.x*cell,sz+n.z*cell])
 if(reach===dist&&closest.h<1.5&&Math.hypot(route.at(-1)[0]-gx,route.at(-1)[1]-gz)>1e-9&&openSegment(...route.at(-1),gx,gz,walkable,spacing,segmentFree))route.push([gx,gz])
 return route
}

// Consume a corner only once the actor can really get to the next one.
export function nextCorner(route,x,z,free,tolerance=.24,{spacing=.05,segmentFree=null}={}){
 while(route?.length){
  const [u,v]=route[0],d=Math.hypot(u-x,v-z)
  if(d>tolerance||route.length>1&&!openSegment(x,z,...route[1],free,spacing,segmentFree))break
  route.shift()
 }
 return route?.[0]
}

// World distance, including each actor's actual supporting surface.
export function groundRange(ground,x,z,u,v){
 return Math.hypot(u-x,v-z,ground(u,v)-ground(x,z))
}
// Sample the segment at weapon height. Ridge crests can hide a target even
// when the endpoints have the same elevation. Props use the movement hulls.
export function openRay(ground,blocked,x,y,z,u,h,v,r=.045){
 const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.115))
 for(let i=1;i<steps;i++){
  const t=i/steps,a=x+(u-x)*t,b=z+(v-z)*t
  if(ground(a,b)+r>=y+(h-y)*t||blocked(a,b,r))return false
 }
 return true
}
export function inReach(ground,blocked,x,z,u,v,reach,rise=.98){
 const d=Math.hypot(u-x,v-z)
 if(d>reach)return false
 const a=ground(x,z),b=ground(u,v)
 if(Math.abs(a-b)>rise||Math.hypot(d,b-a)>reach)return false
 return openRay(ground,blocked,x,a+.79,z,u,b+.72,v)
}

// Prefer a station on the same contour. Used only when a direct approach
// would leave a weapon behind cover or underneath the opponent.
export function attackStation(ax,az,x,z,r,valid){
 const angle=Math.atan2(ax-x,az-z)
 for(const scale of [1,.72,1.23])for(const t of [0,.48,-.48,.95,-.95,1.45,-1.45,1.9,-1.9,2.5,-2.5,Math.PI]){
  const u=x+Math.sin(angle+t)*r*scale,v=z+Math.cos(angle+t)*r*scale
  if(valid(u,v))return [u,v]
 }
 return null
}

/**
 * Showcase-only geometry adapter: exact segment versus expanded axis-aligned
 * rectangles. This provides a conservative clearance hull; it does not require
 * any of Thimblekeep's original world geometry. A boundary touch is blocked.
 */
export function rectangleSweep(rectangles,clearance=0){
 if(!Number.isFinite(clearance)||clearance<0)throw new RangeError('clearance must be nonnegative')
 const boxes=rectangles.map(({minX,minZ,maxX,maxZ})=>{
  if(![minX,minZ,maxX,maxZ].every(Number.isFinite)||minX>maxX||minZ>maxZ)throw new RangeError('invalid rectangle')
  return {minX:minX-clearance,minZ:minZ-clearance,maxX:maxX+clearance,maxZ:maxZ+clearance}
 })
 return (ax,az,bx,bz)=>!boxes.some(box=>{
  let low=0,high=1
  // Clip the parameter interval of the line against each slab.
  for(const [start,delta,min,max] of [[ax,bx-ax,box.minX,box.maxX],[az,bz-az,box.minZ,box.maxZ]]){
   if(delta===0){if(start<min||start>max)return false;continue}
   const a=(min-start)/delta,b=(max-start)/delta
   low=Math.max(low,Math.min(a,b));high=Math.min(high,Math.max(a,b))
   if(low>high)return false
  }
  return true
 })
}
