// Thimblekeep engineering example. Selected excerpts; not the complete game.
// Keep loud player contacts separate from quieter, spatialized squad and enemy cues.
const cues={
  feint:['steel',.23,.35,4], sidestep:['roll',.33,.3], panic:['grunt',.68,.55,2],
  swish:['steel',.78,.048,4], wind:['wind',.93,.055],
  slash:['hit',.98,.037,4], heavy:['heavy',1,.064], finisher:['finisher',1,.075],
  clang:['clang',.86,.063,2], break:['shatter',1,.095], riposte:['riposte',.99,.09],
  parry:['parry',1,.1], dodge:['dodge',.84,.1], kill:['fall',.51,.25],
  ally:['hit',.42,.12,4], hurt:['heavy',.86,.12], down:['fall',.97,1],
  warning:['grunt',.37,1.65,2], block:['buckle',.53,.27,2],
  enemy:['steel',.46,.116,4], axe:['wind',.63,.17], stagger:['thud',.49,.11],
  slam:['thud',.83,.15], loose:['loose',.74,.15], arrow:['arrow',.81,.17],
  draw:['draw',.51,.48], roar:['roar',.75,2.5], snarl:['snarl',.8,1.08],
  flame:['flame',.65,1.4], ice:['ice',.48,.95], wings:['wings',.58,.5],
  jump:['jump',.45,.17], roll:['roll',.65,.23], land:['thud',.45,.18],
  row:['row',.55,1,4], coin:['loot',.44,.8], chest:['chest',.69,.65], menu:['click',.33,.09],
  forge:['steel',.24,.81,4], sluice:['buckle',.5,.18,2], order:['buckle',.61,.22,2], horn:['horn',.52,4], bell:['bell',.43,2.55],
  unlock:['parry',.58,.8], discovery:['loot',.37,1], equip:['buckle',.67,.25,2]
}
export function makeBattleAudio(bank,score){
  const counts={}
  return function play(kind,pan=0,level=1){
    const cue=cues[kind]
    if(!cue||level<.02)return false
    const [key,gain,space,count]=cue
    const n=counts[kind]||0
    const speed=kind==='hurt'?.78:kind==='down'?.83:
      ['bell','horn','unlock','menu'].includes(kind)?1:[1,.976,1.037,.954,1.015][n%5]
    const ok=bank.play(count?key+(n%count):key,level*gain,{pan,speed,tag:kind,space,max:space>=.18?1:2})
    if(ok){
      counts[kind]=n+1
      if(['parry','break','riposte','finisher','slam','down'].includes(kind))score?.duck()
    }
    return ok
  }
}

// Original stereo performances. Movement between cues follows the fight, not a playlist.
export const scoreNames={
  wander:'The Old Road',ridge:'Frostbound',approach:'On the March',
  battle:'Rally the Guard',war:'Iron Gates',siege:'The Last Champion'
}
const fighting=mode=>mode==='siege'||mode==='battle'||mode==='war'
export function scoreMode({height=0,region='',stage=0,engaged=false,alarm=false,nearKeep=false,
                           warfront=false,boss=false,threat=false,ice=false}={}){
  if(boss||stage===5&&nearKeep&&(engaged||alarm))return 'siege'
  if(warfront)return 'war'
  if(engaged)return 'battle'
  if(threat)return 'approach'
  return ice||height>7.5||['pass','highlands','ridge'].includes(region)?'ridge':'wander'
}

// Distance bands have different entry and exit thresholds. Hold the current
// arrangement through dodge rolls, brief breaks in sight and gaps between waves.
export class Tension{
  reset(){this.mode=null;this.until=0}
  choose(scene,time){
    const raw=scoreMode(scene)
    // A boss can fly or leap out of range while its foot soldiers remain.
    if(this.mode==='siege'&&fighting(raw)&&raw!=='siege'&&time<this.until)return this.mode
    if(fighting(raw)){
      this.until=time+3.4
      this.mode=raw
    }else if(this.mode&&time<this.until)return this.mode
    else if(raw==='approach'){
      this.until=time+1.9
      this.mode=raw
    }else this.mode=raw
    return this.mode
  }
}
