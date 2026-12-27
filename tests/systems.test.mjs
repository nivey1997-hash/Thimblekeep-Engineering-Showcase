import {test} from 'node:test';
import assert from 'node:assert/strict';
import {temperament,shouldFeint,flank,watchCuts,brace} from '../examples/enemy-decisions.mjs';
import {normalizeArmy,formationExample} from '../examples/squad-formation.mjs';
import {reactiveMove,dragonChoice,challenge,scalingExample} from '../examples/boss-decisions.mjs';
import {defenseExample} from '../examples/defense-timing.mjs';
import {powers,relic,keys,level,recharge} from '../examples/boss-powers.mjs';
import {ribbon} from '../examples/power-effects.mjs';
import {openSegment,findGroundDetour,nextCorner,groundRange,inReach,attackStation,rectangleSweep} from '../examples/navigation.mjs';
import {choosePower,DefensePilotExample} from '../examples/qa-pilot.mjs';
import {makeBattleAudio,scoreMode,Tension} from '../examples/combat-audio.mjs';

const ground=()=>0, free=()=>true, blocked=()=>false;
function goblin(overrides={}) {
  return {id:'fixture-grunt',castKey:'goblin',kind:'grunt',def:{},realm:'fixture',
    x:0,z:0,hp:4,maxHP:4,cycle:2,instinct:1,bluffUntil:0,braceRest:0,
    beats:0,lastCut:-10,renderHeading:0,...overrides};
}

test('enemy temperament remains deterministic for the same ID',()=>{
 const a=goblin({instinct:null}),b=goblin({instinct:null});
 assert.equal(temperament(a),temperament(b));
 assert.equal(a.instinct,temperament(a));
});
test('feint policy requires range, courage and a clear action',()=>{
 const e=goblin(); assert.equal(shouldFeint(e,1,1.2,false),true);
 assert.equal(shouldFeint(e,1,4,false),false);
 assert.equal(shouldFeint(e,1,1.2,true),false);
 assert.equal(shouldFeint({...e,hp:1},1,1.2,false),false);
});
test('flanker selects a free station and retains its short-lived plan',()=>{
 const e=goblin({x:0,z:2.8});const target={};
 const plan=flank(e,0,0,target,[e],1,(x,z)=>x>=0);
 assert.ok(plan?.open); assert.ok(plan.x>=0);
 assert.equal(flank(e,0,0,target,[e],1.1,free),plan);
});
test('flanking cannot fabricate a station when all positions are obstructed',()=>{
 const e=goblin({x:0,z:2.8});
 assert.equal(flank(e,0,0,{},[e],1,()=>false),null);
});
test('one swing is one witnessed beat, even if it contacts multiple targets',()=>{
 const a=goblin(),b=goblin({id:'second',x:.5});
 const swing={name:'Slash'};
 watchCuts(a,[a,b],swing,1,0,0,free);
 watchCuts(a,[a,b],swing,1.01,0,0,free);
 assert.equal(a.beats,1);
 watchCuts(a,[a,b],{name:'Backslash'},1.3,0,0,free);
 assert.equal(a.beats,2);
});
test('brace uses witnessed beats, local support, and a refractory period',()=>{
 const a=goblin({beats:2,lastCut:1}),b=goblin({id:'second',x:1});
 assert.equal(brace(a,[a],1.1,1.1),false);
 assert.equal(brace(a,[a,b],1.1,1.1),2);
 assert.equal(brace(a,[a,b],1.2,1.1),false);
});
test('squad persisted recruitment count is bounded and orders normalized',()=>{
 assert.equal(normalizeArmy({version:1,enlisted:99,command:'bogus'},1).enlisted,6);
 assert.equal(normalizeArmy({version:1,enlisted:-1,command:'bogus'},1).command,'follow');
 assert.equal(normalizeArmy(null,1).enlisted,3);
});
test('squad slots are individually reserved, walkable and separated',()=>{
 const {formation,reserveSlot}=formationExample();
 const c={x:0,z:0,angle:0,state:{command:'follow'},ground,blocked:(x,z)=>x<-.9};
 const taken=[];
 for(let i=0;i<6;i++){
   const u={i,x:2,z:4}; const desired=formation(u,c);const slot=reserveSlot(u,desired,c,taken);
   assert.ok(slot);assert.ok(!c.blocked(slot.x,slot.z));assert.ok(taken.every(p=>Math.hypot(p.x-slot.x,p.z-slot.z)>1.05));taken.push(slot);
 }
});
test('narrow bridge formation uses paired columns rather than the open field',()=>{
 const {formation}=formationExample();
 const c={x:0,z:0,angle:0,state:{command:'follow'},bridge:()=>({x:0,z:0})};
 assert.equal(formation({i:0},c).x,-.57);
 assert.equal(formation({i:1},c).x,.57);
 assert.ok(formation({i:2},c).z<formation({i:0},c).z);
});
test('no valid squad slot yields null, not an invalid spawn',()=>{
 const {reserveSlot}=formationExample();
 assert.equal(reserveSlot({i:0,x:2,z:2},{x:1,z:1},{x:0,z:0,ground,blocked:()=>true},[]),null);
});
test('boss reacts once to a defense and avoids a repeated special',()=>{
 const e={kind:'sable',phase:2,cycle:3,lastDefense:'dodge'};
 assert.equal(reactiveMove(e,1.2,'TurningCut'),'FalseCleave');
 assert.equal(e.lastDefense,null);
 assert.equal(reactiveMove(e,1.2,'TurningCut'),'TurningCut');
 assert.equal(reactiveMove({...e,lastDefense:'dodge',lastSpecial:'FalseCleave'},1.2,'TurningCut'),'TurningCut');
});
test('dragon decisions change by range and phase',()=>{
 assert.equal(dragonChoice({phase:1,cycle:0},5),'FireBreath');
 assert.equal(dragonChoice({phase:1,cycle:1},2),'TailSmash');
 assert.equal(dragonChoice({phase:2,cycle:0,lastDefense:'dodge'},2),'ClawSwipe');
});
test('encounter difficulty uses gear, powers and mastery with a ceiling',()=>{
 const fresh={gifts:[],campaign:{stage:0}};
 const mature={gifts:['steel','heart','armor','boots'],campaign:{stage:6},relics:{skill:{x:3,y:7}}};
 assert.equal(challenge(fresh,0),0);assert.equal(challenge(mature,6),4);
});
test('difficulty scaling applies once and does not heal a wounded boss',()=>{
 const {adaptEnemy}=scalingExample(e=>e.def?.boss);
 const e={kind:'sable',def:{boss:true},hp:80,maxHP:100};
 adaptEnemy(e,3); const scaled=e.maxHP;
 assert.ok(scaled>100);assert.equal(e.hp,80);
 adaptEnemy(e,4);assert.equal(e.maxHP,scaled);
});
const knight={time:.2,clips:{Parry:{contactSeconds:[.2]},Roll:{travelStart:.1}}};
const def=(extra={})=>defenseExample({knight,state:{gifts:[]},...extra});
test('parry timing uses the animation contact marker and margin',()=>{
 assert.equal(def().parryTimed(.2),true);assert.equal(def().parryTimed(.36),false);
 assert.equal(def().parryTimed(.32,.02),false);
 assert.equal(def({state:{gifts:['parry']}}).parryTimed(.36),true);
});
test('heavy cue is a roll window; light cue is a parry window',()=>{
 assert.equal(def().defenseCue(true,.2),true);
 assert.equal(def().defenseCue(true,.5),false);
 assert.equal(def().defenseCue(false,.2),true);
});
test('precision evade is single-use and confined to roll travel',()=>{
 const m={name:'Roll',perfect:false,clip:{travelStart:.1,travelEnd:.3}};
 let events=0;const d=def({moveState:m,perfect:(_,k)=>{assert.equal(k,'dodge');events++;}});
 assert.equal(d.precisionEvade({x:1,z:1},{x:0,y:0,z:0}),true);
 assert.equal(d.precisionEvade({x:1,z:1}),false);assert.equal(events,1);
 assert.equal(def({moveState:{name:'Roll',clip:{travelStart:.3,travelEnd:.7}}}).precisionEvade({x:1,z:1}),false);
});
test('riposte chooses a valid preferred target and rejects blocked or airborne foes',()=>{
 const e={x:1,z:0,hp:3,parryWindow:.5,altitude:0};
 assert.equal(def({counterTarget:e,enemies:[e]}).availableCounter(),e);
 assert.equal(def({counterTarget:e,enemies:[e],solid:(x)=>x>.4&&x<.6}).availableCounter(),undefined);
 assert.equal(def({enemies:[{...e,altitude:1}]}).availableCounter(),undefined);
});
test('normal block counter expires at its own shorter window',()=>{
 const e={x:1,z:0,hp:2,parryWindow:0};
 assert.equal(def({clock:1.2,quick:{foe:e,until:1.4}}).availableCounter(),e);
 assert.equal(def({clock:1.5,quick:{foe:e,until:1.4}}).availableCounter(),undefined);
});
test('all six powers have unique identifiers and controller assignments',()=>{
 assert.equal(powers.length,6);assert.equal(new Set(powers.map(p=>p.pad)).size,6);
 assert.ok(keys.every(id=>relic(id)));
});
test('power mastery increases at three and seven uses; recharge falls',()=>{
 const p=relic('rimewing'),s={relics:{skill:{rimewing:0}}};
 assert.equal(level(s,p),1);assert.equal(recharge(s,p),16);
 s.relics.skill.rimewing=3;assert.equal(level(s,p),2);assert.equal(recharge(s,p),13);
 s.relics.skill.rimewing=7;assert.equal(level(s,p),3);
});
test('tapered visual ribbon emits four triangles per segment, finite vertices',()=>{
 const tris=[];ribbon({tri:(...v)=>tris.push(v)},[[0,0,0],[1,1,0],[2,1,0]],[0,0,1],.2,0x80ffff,.8);
 assert.equal(tris.length,8);assert.ok(tris.every(t=>t.slice(0,3).flat().every(Number.isFinite)));
 assert.ok(tris.every(t=>t.includes(0))); // transparent feathered edges
});
test('swept navigation rejects an obstacle between otherwise valid endpoints',()=>{
 assert.equal(openSegment(-2,0,2,0,(x)=>Math.abs(x)>.5),false);
});
test('bounded local search routes around a short barrier on fixture terrain',()=>{
 const walk=(x,z)=>!(Math.abs(x)<.34&&Math.abs(z)<1.05);
 const route=findGroundDetour(-2,0,2,0,walk,{cell:.5,budget:520,extent:8});
 assert.ok(route.length>2);
 assert.ok(route.some(([,z])=>Math.abs(z)>=1.05));
 assert.ok(route.every(([x,z])=>walk(x,z)));
 let prev=[-2,0];for(const p of route){assert.ok(openSegment(...prev,...p,walk));prev=p;}
 assert.ok(Math.hypot(prev[0]-2,prev[1])<.51);
});
test('route does not invent waypoints when all neighboring cells are blocked',()=>{
 assert.deepEqual(findGroundDetour(0,0,4,0,(x,z)=>Math.hypot(x,z)<.2),[]);
});
test('waypoint consumption retains a corner until it can truly be reached',()=>{
 const route=[[.15,0],[1,0]];
 assert.deepEqual(nextCorner(route,0,0,x=>x<.4),[.15,0]);
});
test('melee contact rejects different elevations and ridge occlusion',()=>{
 assert.equal(groundRange((x)=>2*x,0,0,1,0),Math.sqrt(5));
 assert.equal(inReach(x=>2*x,blocked,0,0,1,0,3),false);
 assert.equal(inReach(x=>Math.abs(x-1)<.25?2:0,blocked,0,0,2,0,3),false);
 assert.equal(inReach(ground,blocked,0,0,1,0,2),true);
});
test('attack station returns only a position that passes the injected validity check',()=>{
 let spot=attackStation(-1,0,0,0,1,(x)=>x>0);
 assert.ok(spot?.[0]>0); assert.equal(attackStation(0,0,1,0,1,()=>false),null);
});
const foe=(overrides={})=>({x:1,z:0,hp:3,altitude:0,...overrides});
test('QA power selection prioritizes frozen-target shatter and shield rush',()=>{
 const frozen=foe({frozen:true});const shield=foe({shield:true,x:2});
 const snapshot={x:0,z:0,foes:[frozen,shield],ready:['warden','mug'],fireTime:0,canStrike:free,guardEnergy:100};
 assert.equal(choosePower(snapshot).id,'warden');
 assert.equal(choosePower({...snapshot,ready:['mug']}).target,shield);
});
test('QA power selection ignores unreachable and invulnerable targets without mutating input',()=>{
 const s={x:0,z:0,foes:[foe({warded:true}),foe({x:10})],ready:['aurelion'],canStrike:()=>false,fireTime:0,guardEnergy:100};
 const before=JSON.stringify(s.foes);assert.equal(choosePower(s),null);assert.equal(JSON.stringify(s.foes),before);
});
test('QA pilot selects an ordinary roll input for heavy attacks',()=>{
 const p=new DefensePilotExample(), s={clock:1,x:0,z:0,guardEnergy:100,walkable:free};
 assert.equal(p.decide(s,{name:'fixture',x:1,z:0,contact:.2,heavy:true}).action,'roll');
 assert.ok(Math.abs(p.vector[0])===0);assert.ok(Math.abs(p.vector[1])===1);assert.equal(s.x,0);
});
test('QA pilot selects parry for a readable light attack; guard when too early',()=>{
 const s={clock:1,x:0,z:0,guardEnergy:100,walkable:free};
 assert.equal(new DefensePilotExample().decide(s,{x:1,z:0,contact:.2}).action,'Parry');
 assert.equal(new DefensePilotExample().decide(s,{x:1,z:0,contact:.4}).action,'guard');
});
test('combat audio uses variation, pan and accent ducking without media assets',()=>{
 const calls=[];let ducks=0;
 const play=makeBattleAudio({play:(...args)=>{calls.push(args);return true;}},{duck:()=>ducks++});
 assert.equal(play('slash',-.7,.8),true);play('slash',.2,1);
 assert.notEqual(calls[0][0],calls[1][0]);assert.equal(calls[0][2].pan,-.7);
 assert.equal(ducks,0);play('parry');assert.equal(ducks,1);
 assert.equal(play('unknown'),false);assert.equal(play('slash',0,.001),false);
});
test('score prioritizes siege and battle, with short hysteresis on disengage',()=>{
 assert.equal(scoreMode({boss:true,engaged:true}),'siege');
 const t=new Tension();t.reset();assert.equal(t.choose({engaged:true},1),'battle');
 assert.equal(t.choose({engaged:false},2),'battle');assert.equal(t.choose({ice:true},5),'ridge');
});


test('thin-obstacle regression: a path must not cross a fence between grid samples',()=>{
 const wall={minX:.20,maxX:.25,minZ:-.75,maxZ:.75}
 const walk=(x,z)=>!(x>=wall.minX&&x<=wall.maxX&&z>=wall.minZ&&z<=wall.maxZ)
 const exact=rectangleSweep([wall])
 // Before the review this direct step passed: endpoints and midpoint were free.
 assert.equal(openSegment(0,0,.65,0,walk),false)
 const route=findGroundDetour(0,0,2,0,walk,{cell:.65,extent:6})
 assert.ok(route.length>2)
 let prev=[0,0];for(const p of route){assert.ok(exact(...prev,...p));prev=p}
 assert.ok(Math.hypot(prev[0]-2,prev[1])<.6)
});
test('analytic rectangle sweep detects even a sub-sample-width obstacle',()=>{
 const wall={minX:.202,maxX:.203,minZ:-.5,maxZ:.5}
 const exact=rectangleSweep([wall])
 const walk=(x,z)=>!(x>=wall.minX&&x<=wall.maxX&&z>=wall.minZ&&z<=wall.maxZ)
 assert.equal(openSegment(0,0,.65,0,walk,.05,exact),false)
 const route=findGroundDetour(0,0,2,0,walk,{cell:.65,extent:6,segmentFree:exact})
 let prev=[0,0];for(const p of route){assert.ok(exact(...prev,...p));prev=p}
 assert.ok(Math.hypot(prev[0]-2,prev[1])<.6)
});
test('short final connection never appends an unreachable goal through a thin barrier',()=>{
 const exact=rectangleSweep([{minX:1.97,maxX:1.98,minZ:-10,maxZ:10}])
 const route=findGroundDetour(0,0,2,0,free,{cell:.65,extent:3,segmentFree:exact})
 assert.ok(route.length>0)
 let prev=[0,0];for(const p of route){assert.ok(exact(...prev,...p));prev=p}
 assert.notDeepEqual(route.at(-1),[2,0])
});
test('waypoint pruning cannot skip a thin barrier even inside the old near-corner threshold',()=>{
 const exact=rectangleSweep([{minX:.04,maxX:.05,minZ:-.1,maxZ:.1}])
 const route=[[.02,0],[.7,0]]
 assert.deepEqual(nextCorner(route,0,0,free,.24,{segmentFree:exact}),[.02,0])
});
test('expanded clearance hull treats touches and stationary overlap conservatively',()=>{
 const sweep=rectangleSweep([{minX:1,maxX:2,minZ:1,maxZ:2}],.2)
 assert.equal(sweep(0,.8,3,.8),false)
 assert.equal(sweep(1.5,1.5,1.5,1.5),false)
 assert.equal(sweep(0,.7,3,.7),true)
});
