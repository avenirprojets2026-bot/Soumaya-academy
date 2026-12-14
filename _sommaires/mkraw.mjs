const app=process.argv[2]; const out=process.argv[3];
const { SCENES } = await import(`/home/claude/work/${app}/src/js/scenes.js`);
import fs from 'node:fs';
const d={};
for (const [k,s] of Object.entries(SCENES)) {
  if (!s.hotspots) continue;
  d[k]={title:s.title, hs:s.hotspots.map(h=>({id:h.id,x:h.x,y:h.y,label:h.label,icon:h.icon,cls:h.cls,type:h.act&&h.act.type,act:h.act,subs:h.act&&h.act.cineSub?[...h.act.cineSub].map(x=>x.txt):null}))};
}
fs.writeFileSync(out, JSON.stringify(d));
console.log(Object.keys(d).length);
