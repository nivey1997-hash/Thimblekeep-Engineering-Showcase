// Thimblekeep engineering example. Selected excerpts; not the complete game.
// QA-only tactical power input selector. Real game logic owns cooldowns,
 // contacts, damage, progress and saves.
export function choosePower({x,z,foes,ready,fireTime,canStrike,guardEnergy}) {
  const distance=e=>Math.hypot(e.x-x,e.z-z)
  const live=foes.filter(e=>e.hp>0&&!e.pending&&!e.warded&&!e.retreat&&!e.flight&&e.altitude<.66)
  const reachable=(radius,rise=1.34)=>live.filter(e=>distance(e)<=radius&&canStrike(x,z,e.x,e.z,radius,rise))
  const close=reachable(4.4),melee=reachable(2.2),mid=reachable(6.1,1.7)
  const nearest=arr=>arr.slice().sort((a,b)=>distance(a)-distance(b))[0]
  const shield=nearest(close.filter(e=>e.shield))
  const choose=(id,target)=>ready.includes(id)&&target?{id,target}:null
  // Freeze packs, then shatter with the normal earth/strike contact.
  const frozen=nearest(close.filter(e=>e.frozen))
  return choose('warden',frozen)
    ||(close.length>=3&&choose('rimewing',nearest(close)))
    ||choose('mug',shield)
    ||(close.length>=2&&choose('warden',nearest(close)))
    ||(guardEnergy<32&&choose('mug',nearest(mid)))
    ||(!fireTime&&choose('emberdrake',nearest(melee)))
    ||choose('aurelion',nearest(mid.filter(e=>distance(e)>2.5)))
    ||choose('sable',nearest(mid.filter(e=>!e.shield)))
    ||choose('rimewing',nearest(close.filter(e=>!e.frozen)))
    ||choose('warden',nearest(close))
    ||choose('mug',nearest(mid))
    ||choose('aurelion',nearest(mid))
    ||null
}


// Portfolio adapter: expose only the threat-response branch from the test controller.
export class DefensePilotExample {
 constructor(){this.side=1; this.nextAction=0;this.vector=[0,0];this.guard=false;this.label="Ready"}
 decide(s,threat){
  const now=s.clock;let action=null,order=null,interact=false;this.guard=false;this.vector=[0,0];
    if(threat && threat.contact>=-.08 && threat.contact<.46 && !s.invulnerable){
      const dx=threat.x-s.x,dz=threat.z-s.z,d=Math.hypot(dx,dz)||1
      if(threat.heavy||s.guardEnergy<26){
        // Ordinary roll input, perpendicular to the marked attack.
        let v=[-dz/d*this.side,dx/d*this.side]
        if(!s.walkable(s.x+v[0]*1.6,s.z+v[1]*1.6))v=[-v[0],-v[1]]
        this.vector=v;this.label='Dodging '+threat.name
        if(!s.rolling&&now>=this.nextAction){action='roll';this.nextAction=now+.35}
      }else{
        this.vector=[dx/d*.15,dz/d*.15]
        this.guard=true;this.label='Guarding '+threat.name
        if(!s.busy&&threat.contact>=.10&&threat.contact<=.32&&now>=this.nextAction){action='Parry';this.nextAction=now+.55}
        else if(!s.busy&&now>=this.nextAction){action='guard';this.nextAction=now+.14}
      }
      return {action,order,interact,look:Math.atan2(dx,-dz)}
    }

  return {action,order,interact};
 }
}
