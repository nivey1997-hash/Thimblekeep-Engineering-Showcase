// Thimblekeep engineering example. Selected excerpts; not the complete game.
import {openSegment} from "./navigation.mjs";
const abs=Math.abs;
const isRoll = name => name === 'Roll' || name === 'RollForward'


// Fixture adapter: values and callbacks supplied by tests, not the live save or renderer.
export function defenseExample({knight,state,moveState,clock=0,x=0,z=0,counterTarget=null,enemies=[],quick=null,canStrike=()=>true,solid=()=>false,ground=()=>0,perfect=()=>{}}) {
 const T={Vector3:class {constructor(x,y,z){Object.assign(this,{x,y,z})}}};
// Use seconds to actual impact, including playback rate. The flash means
// a fresh input now reaches the defensive window at the authored marker.
// Leave one physics step for checks that cross a marker between samples.
function defenseCue(heavy,remaining){
 if(!heavy)return parryTimed(remaining,1/55)
 return remaining>=knight.clips.Roll.travelStart/1.5&&remaining<=.37
}

function parryTimed(t,margin=0){
 return abs(t-knight.clips.Parry.contactSeconds[0])+margin<=(state.gifts.includes('parry')?.189:.135)
}

function precisionEvade(e,at=null){
 if(!isRoll(moveState?.name)||moveState.perfect||knight.time<moveState.clip.travelStart||knight.time>moveState.clip.travelEnd)return false
 moveState.perfect=true
 perfect(e,'dodge',at||new T.Vector3((e.x+x)*.5,ground(x,z)+.77,(e.z+z)*.5))
 return true
}

function availableCounter(){
 const valid=e=>e?.hp>0&&!e.removed&&e.parryWindow>0&&(e.altitude||0)<=.65&&canStrike(x,z,e.x,e.z,4.65,1.36)&&
  openSegment(x,z,e.x,e.z,(u,v)=>!solid(u,v,.218))
 const perfect=valid(counterTarget)?counterTarget:enemies.find(valid)
 if(perfect)return perfect
 const e=quick?.foe
 if(e?.hp>0&&!e.removed&&clock<=quick.until&&(e.altitude||0)<=.65&&canStrike(x,z,e.x,e.z,2.95,1.28)&&
   openSegment(x,z,e.x,e.z,(u,v)=>!solid(u,v,.218)))return e
}

 return {parryTimed,defenseCue,precisionEvade,availableCounter};
}
