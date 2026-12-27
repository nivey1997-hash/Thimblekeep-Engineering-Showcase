import {formationExample} from './examples/squad-formation.mjs';
import {findGroundDetour,openSegment} from './examples/navigation.mjs';
import {reactiveMove} from './examples/boss-decisions.mjs';
import {choosePower} from './examples/qa-pilot.mjs';
import {scoreMode} from './examples/combat-audio.mjs';
import {powers} from './examples/boss-powers.mjs';

const walk=(x,z)=>!(Math.abs(x)<.34&&Math.abs(z)<1.05);
const route=findGroundDetour(-2,0,2,0,walk,{cell:.5,extent:8});
const {formation,reserveSlot}=formationExample();
const context={x:0,z:0,angle:0,state:{command:'follow'},ground:()=>0,blocked:(x)=>x<-.9};
const slots=[];
for(let i=0;i<6;i++){
 const unit={i,x:2,z:4}; const p=reserveSlot(unit,formation(unit,context),context,slots);
 if(p)slots.push(p);
}
const target={x:1,z:0,hp:4,altitude:0,frozen:true};
const intent=choosePower({x:0,z:0,foes:[target],ready:['warden','rimewing'],fireTime:0,canStrike:()=>true,guardEnergy:100});
const move=reactiveMove({kind:'sable',phase:2,cycle:3,lastDefense:'dodge'},1.2,'TurningCut');
const round=p=>p.map(v=>+v.toFixed(2));
console.log('THIMBLEKEEP  /  ENGINEERING FIXTURE');
console.log('Direct path clear:',openSegment(-2,0,2,0,walk));
console.log('Detour waypoints:',route.map(round));
console.log('Six distinct guard positions:',slots.map(p=>round([p.x,p.z])));
console.log('Boss response to dodge:',move);
console.log('QA selected power:',powers.find(p=>p.id===intent?.id)?.name??'None');
console.log('Combat score mode:',scoreMode({boss:true,engaged:true}));
console.log('Fixtures only — no live game, network requests, renderer or save.');
