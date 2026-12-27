// Thimblekeep engineering example. Selected excerpts; not the complete game.
// Decisions live on the combatants, not the pooled GLB or the save file.
// Each patrol keeps its original point scout, even after a partial clear.
const {sin,cos,atan2,hypot,abs,min}=Math
export const soldier=e=>e.castKey==='goblin'&&!e.def?.boss&&!e.opening&&e.kind!=='thief'
export const pointScout=e=>e.roadScout&&e.party===0&&e.rank===0
export const leader=e=>e.kind==='mug'||pointScout(e)
export function temperament(e){
 if(e.instinct!=null)return e.instinct
 // Stable preference, independent of frame rate, UI effects and load order.
 let seed=23
 for(const char of e.id||e.kind)seed=(Math.imul(seed,31)+char.charCodeAt(0))>>>0
 return e.instinct=seed
}
const side=e=>e.lane?Math.sign(e.lane):temperament(e)%2?1:-1

// A crooked jab starts with the shoulder and hook winding up. The real
// attack gets its own full cue, a fixed facing and its original impact time.
export function shouldFeint(e,now,d,busy){
 if(!soldier(e)||e.kind==='shaman'||e.kind==='spear'||e.kind==='brute'||
   d<.84||d>1.73||busy||now<e.bluffUntil||e.hp<e.maxHP*.46)return false
 // Only disguise the longer wind-ups. Quick jab beats stay reliable.
 return e.cycle%2===0&&(e.cycle+temperament(e))%3===0
}

// time so a flanker never takes a shortcut through the knight. Keep
// one side open for a roll and abandon the plan at a wall or doorway.
export function flank(e,tx,tz,target,pack,now,free){
 const plan=e.flank
 if(plan&&plan.target===target&&now<plan.until&&hypot(tx-plan.tx,tz-plan.tz)<1.05)return plan.open?plan:null
 const from=atan2(e.x-tx,e.z-tz),wing=side(e),r=2.55+(temperament(e)%3)*.25
 const choice={target,tx,tz,until:now+.42+(temperament(e)%5)*.045,open:false}
 e.flank=choice
 let high=-Infinity
 for(const delta of [.64,-.64,1.05,-1.05,0]){
   const yaw=from+wing*delta,x=tx+sin(yaw)*r,z=tz+cos(yaw)*r
   let space=2.65
   for(const o of pack){
     if(o===e||o.hp<=0||abs(o.x-x)>space||abs(o.z-z)>space)continue
     space=min(space,hypot(o.x-x,o.z-z))
   }
   if(space<.84)continue
   const score=space+(delta>0?.32:0)+(abs(delta)===.64?.28:0)
   if(score<=high||!free(x,z))continue
   high=score;choice.x=x;choice.z=z;choice.open=true
   if(score>3.23)break
 }
 return choice.open?choice:null
}

// Count real blade contacts witnessed by nearby grunts. One wide swing
// is one beat even if it struck multiple targets. A deliberate pause,
// a counter or a different weapon action breaks the read.
export function watchCuts(victim,pack,swing,now,x,z,visible){
 if(!soldier(victim)||!swing||swing.observed)return
 swing.observed=true
 const cut=!swing.power&&!swing.riposte&&(swing.name==='Slash'||swing.name==='Backslash'||swing.finisher)
 for(const e of pack){
   if(e.hp<=0||e.kind!=='grunt'||!soldier(e)||e.realm!==victim.realm||e.castPending||e.holdGate||e.rout||e.warded||
      e.flee>0||e.panic||hypot(e.x-x,e.z-z)>4.8)continue
   if(e!==victim&&(cos(atan2(x-e.x,z-e.z)-(e.renderHeading??0))<-.12||!visible(e.x,e.z,x,z)))continue
   e.beats=cut?(now-e.lastCut<.49?e.beats+1:1):0
   e.lastCut=now
 }
}
export function brace(e,pack,now,d){
 if(e.kind!=='grunt'||!soldier(e)||!(e.beats>=2)||now-e.lastCut>.56||now<e.braceRest||
   e.panic||e.fallBack||e.knock||e.frozen>0||e.parryWindow>0||e.warded||e.withdrawal||e.def.guard||
   e.stun>0||e.recover>0||e.tumble||e.move||now<e.plantedUntil||d>1.77||e.hp<=0)return false
 let support=false
 for(const o of pack){
   if(o===e||!soldier(o)||o.realm!==e.realm||hypot(o.x-e.x,o.z-e.z)>5.3)continue
   if(o.move?.brace||now<o.braceRest)return false
   if(o.hp>0&&!o.panic&&!o.warded&&!o.rout&&!o.holdGate&&!o.castPending&&!o.flee)support=true
 }
 if(!support)return false
 const beats=e.beats
 e.beats=0;e.braceRest=now+2.6
 return beats
}
