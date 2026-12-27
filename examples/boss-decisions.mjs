// Thimblekeep engineering example. Selected excerpts; not the complete game.
// Change the next choice once after a successful defense. Never rotate or
// replace an attack already in progress, including a committed follow-up.
export function reactiveMove(e,d,fallback){
 const answer=e.lastDefense
 e.lastDefense=null
 if(!answer||!(e.phase>1||e.secretTitle)||e.cycle===0&&!e.secretTitle)return fallback
 const rolled=answer==='dodge'
 const choices={
  sable: d>2.56?'Gatebreaker':rolled?'FalseCleave':'BladeSlip',
  warden: rolled?'CrusherCombo':'GroundSmash',
  aurelion: rolled&&d<2.4?'TalonRake':'SkyDive',
  rimewing: rolled&&d<2.35?'GlacierClaw':'IceCross',
  mug: rolled&&d<1.76?'LowDouble':'LeapingStab'
 }
 const next=choices[e.kind]
 return !next||e.lastSpecial===next?fallback:next
}

export function dragonChoice(e,d){
 if(d>3.5)return 'FireBreath'
 if(e.phase===2){
   const answer=e.lastDefense
   e.lastDefense=null
   if(answer)return answer==='dodge'?'ClawSwipe':'TailSmash'
   return ['FireBreath','TailSmash','ClawSwipe','FireBreath'][e.cycle%4]
 }
 return e.cycle%3===1?'TailSmash':'ClawSwipe'
}

// Sample once per encounter. Never reapply multipliers on health changes,
// loading a saved battle, temporary buffs or earning a reward mid-fight.
export function challenge(state,powers){
 const gear=state.gifts.filter(v=>['steel','moonsteel','heart','flask','parry','boots','armor'].includes(v)).length
 const masteries=Object.values(state.relics?.skill||{}).filter(v=>v>=3).length
 const score=gear*1.4+powers*1.65+masteries*.5+Math.min(6,state.campaign.stage)*.55
 return Math.min(4,Math.floor(score/4))
}


// Portfolio adapter: production boss classifier is injected.
export function scalingExample(namedBoss) {
function adaptEnemy(e,tier){
 if(e.pressure!=null||!e.hp||(!namedBoss(e)&&e.kind!=='blackguard'))return
 e.pressure=tier
 const full=e.hp===e.maxHP
 const increase=e.firstFlight?.035*tier:e.kind==='blackguard'?.065*tier:.08+.13*tier
 e.maxHP=Math.round(e.maxHP*(1+increase))
 if(full)e.hp=e.maxHP
}

 return {adaptEnemy}
}
