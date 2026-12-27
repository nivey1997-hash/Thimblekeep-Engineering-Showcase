// Thimblekeep engineering example. Selected excerpts; not the complete game.
const commands=['follow','charge','hold','rally']
export const armyLabels={follow:'Follow formation',charge:'Charge!',hold:'Hold the line',rally:'Rally / disengage'}
export function normalizeArmy(v,stage=0){
 const ready=stage>=1,valid=v&&typeof v==='object'&&v.version===1
 return {version:1,enlisted:valid?Math.min(6,Math.max(0,Math.floor(Number(v.enlisted)||0))):ready?3:0,
  deployed:valid?!!v.deployed:ready,command:commands.includes(v?.command)?v.command:'follow',briarManual:valid?!!v.briarManual:false}
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),sin=Math.sin,cos=Math.cos


// Portfolio adapter: supply the two formation state values normally owned by createArmy.
export function formationExample({hold=null,marchHeading=0}={}) {
 function terrain(x,z,c){return !c.blocked(x,z,.28)&&c.ground(x,z)>-.62}
 // Slots must be actual walkable ground and distinct, not an impossible
 // point behind a rock. Reserve positions in unit-ID order, allowing gaps.
 function reserveSlot(u,desired,c,reserved){
  const fits=(x,z)=>terrain(x,z,c)&&Math.hypot(c.x-x,c.z-z)>.85&&reserved.every(p=>Math.hypot(p.x-x,p.z-z)>1.05)
  if(fits(desired.x,desired.z)){u.slot=desired;return desired}
  if(u.slot&&distance(u.slot,desired)<5&&fits(u.slot.x,u.slot.z)){return u.slot}
  for(let radius=.45;radius<=6.5;radius+=.45)for(let i=0;i<16;i++){
   const a=(i+(u.i%4)*.25)*Math.PI/8,x=desired.x+sin(a)*radius,z=desired.z+cos(a)*radius
   if(fits(x,z)){u.slot={x,z};return u.slot}
  }
  // No usable slot in the local obstruction: keep this soldier on valid
  // ground rather than stacking every failed assignment behind the player.
  if(fits(u.x,u.z)){u.slot={x:u.x,z:u.z};return u.slot}
  return null
 }

 function formation(u,c){
  const anchor=c.state.command==='hold'&&hold?hold:c,angle=c.state.command==='follow'?marchHeading:(anchor.angle??c.angle)
  const crossing=c.bridge?.(anchor.x,anchor.z,5.7)
  if(crossing&&Math.abs(cos(angle))>.5&&Math.abs(anchor.x-crossing.x)<3){
   const dir=Math.sign(cos(angle)),line=Math.floor(u.i/2)
   const z=anchor.z-dir*(2.05+line*1.23)
   if(Math.abs(z-crossing.z)<8.2||Math.abs(anchor.z-crossing.z)<7.7){
    return {x:crossing.x+(u.i%2?.57:-.57),z}
   }
  }
  const n=u.i,row=Math.floor(n/3),offset=[-1.45,1.45,0][n%3],back=2.65+row*1.7+(n%3===2?1:0)
  const x=anchor.x-sin(angle)*back+cos(angle)*offset,z=anchor.z-cos(angle)*back-sin(angle)*offset
  return {x,z}
 }

 return {formation,reserveSlot}
}
