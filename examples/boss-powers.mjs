// Thimblekeep engineering example. Selected excerpts; not the complete game.
// Data projected from the six production power definitions: no art paths or campaign geography.
export const powers=Object.freeze([
  {
    "id": "emberdrake",
    "name": "Flameblade",
    "pad": "X",
    "color": "#ff9453",
    "cd": 14,
    "effect": "Ignite your sword for 6 seconds. Every cut burns hotter.",
    "bonus": "Burn for 9s"
  },
  {
    "id": "rimewing",
    "name": "Frost Nova",
    "pad": "Y",
    "color": "#83e4ff",
    "cd": 16,
    "clip": "Backslash",
    "reach": 5.4,
    "damage": 1.4,
    "effect": "Freeze nearby foes. Shatter the ice with a heavy strike.",
    "bonus": "Wider freeze"
  },
  {
    "id": "aurelion",
    "name": "Skyfall",
    "pad": "A",
    "color": "#ffe28c",
    "cd": 10,
    "clip": "Heavy",
    "reach": 3,
    "travel": 5.6,
    "damage": 3,
    "effect": "Leap forward, evade a hit and crash into the pack.",
    "bonus": "Longer dive"
  },
  {
    "id": "warden",
    "name": "Earthsplitter",
    "pad": "RT",
    "color": "#9ee9a2",
    "cd": 15,
    "clip": "Heavy",
    "reach": 4.8,
    "damage": 2.6,
    "effect": "Slam the ground to break guards and scatter enemies.",
    "bonus": "Wider quake"
  },
  {
    "id": "mug",
    "name": "Shield Rush",
    "pad": "LB",
    "color": "#ffb884",
    "cd": 9,
    "clip": "Thrust",
    "travel": 4.6,
    "reach": 1.9,
    "damage": 2.1,
    "effect": "Ram through guards. Follow up with a riposte.",
    "bonus": "Refill guard"
  },
  {
    "id": "sable",
    "name": "Shadowstep",
    "pad": "RB",
    "color": "#c9a9ff",
    "cd": 12,
    "clip": "Combo",
    "reach": 2.55,
    "travel": 4,
    "damage": 1.2,
    "effect": "Dash into reach and carve three slashes in quick succession.",
    "bonus": "Deadly final cut"
  }
].map(Object.freeze));
export const relic=id=>powers.find(p=>p.id===id)
export const keys=['aurelion','mug','warden','sable','emberdrake','rimewing']

export const powerData=s=>s.relics??={won:[],skill:{},lit:[],crowned:false}

export const level=(s,p)=>{const n=powerData(s).skill[p.id]||0;return n>=7?3:n>=3?2:1}
export const recharge=(s,p)=>Math.round(p.cd*(level(s,p)>=2?.8:1))
