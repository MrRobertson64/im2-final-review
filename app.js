'use strict';
const LAND = [
 ['Trailhead Shrine',142,457,'Warm up with five puzzles at the trailhead.'],
 ['Lantern Sanctuary',265,493,'The longer Skills Practice has ten puzzles and its own version of Problem 3.'],
 ['Anglewatch Fields',174,239,'Follow the angle markings through the fields.'],
 ['Twin Triangle Ruins',310,153,'Find the clues that establish congruence.'],
 ['Summit Keep',483,121,'Connect triangle clues, coordinates and the area model.'],
 ['Chancewood Grove',679,175,'Work through probability and transformations in the woods.'],
 ['The Similarity Crossing',796,318,'Find matching sides and use them to cross the river.'],
 ['Tangent Tides',724,475,'Use right-triangle ratios around the bay.'],
 ['Echo Caverns',527,527,'Trace trig and algebra clues in the caverns.'],
 ['Mirror Peak Citadel',467,330,'Climb through square roots, mirror lines and parabola features.']
];
const $ = id => document.getElementById(id);
const elt = (tag, cls, content) => { const n=document.createElement(tag); if(cls)n.className=cls; if(content!==undefined)n.textContent=content; return n; };
const pages = s => 'PDF '+(s.sourcePages.length===1?'p. ':'pp. ')+s.sourcePages.join('–');
const anchor = (label, href, cls) => { const a=elt('a',cls,label);a.href=href;return a; };
let sections=[], visited=new Set(), lastRoute='';
try { visited=new Set(JSON.parse(localStorage.getItem('im2-review-opened')||'[]')); }catch{}
function map(){
 const pins=$('pins'), list=$('journal-list');pins.replaceChildren();list.replaceChildren();
 sections.forEach((s,i)=>{
   const [name,x,y]=LAND[i], opened=visited.has(s.id), link='#'+s.id;
   const pin=anchor(String(i+1),link,'pin'+(opened?' visited':''));
   pin.style.setProperty('--x',x/9.6+'%');pin.style.setProperty('--y',y/6.4+'%');
   pin.setAttribute('aria-label',name+' — '+s.title);pin.title=name+' · '+s.title;pins.append(pin);
   const li=elt('li'), a=anchor('',link,opened?'opened':null);
   a.append(elt('span','badge',opened?'✓':String(i+1)));
   const label=elt('span');label.append(elt('span','place',name),elt('span','source',s.title+' · '+pages(s)));a.append(label);li.append(a);list.append(li);
 });
 const p=$('progress');p.replaceChildren(elt('strong',null,String(sections.filter(s=>visited.has(s.id)).length)+' / '+sections.length),document.createTextNode(' destinations explored on this device'));
}
function trail(s){
 const idx=sections.indexOf(s), [name,,,blurb]=LAND[idx];
 visited.add(s.id);
 try{localStorage.setItem('im2-review-opened',JSON.stringify([...visited]));}catch{}
 const dest=$('destination');dest.replaceChildren();
 const head=elt('div','trail-head');
 head.append(elt('p','eyebrow','✦  '+pages(s)+'  ·  '+s.title),elt('h1',null,name),elt('p','source-line',blurb));
 head.children[1].id='dest-title';head.children[1].tabIndex=-1;dest.append(head);
 const grid=elt('div','trail-grid'), nav=elt('nav','trail-nav'), runes=elt('div','runes'), puzzle=elt('article','puzzle');
 nav.setAttribute('aria-label','Choose a problem');nav.append(elt('p','eyebrow small','FIELD NOTES'),elt('h2',null,'Choose a puzzle'),runes,elt('p',null,'Try it on paper first. Click once to read a hint, then click again to see the math for that step. Use degree mode for trigonometry.'));
 grid.append(nav,puzzle);dest.append(grid);
 const end=elt('div','trail-end');end.append(anchor('Return to the map','#map'));if(sections[idx+1])end.append(anchor('Next destination: '+LAND[idx+1][0],'#'+sections[idx+1].id));dest.append(end);
 function paint(p){
   for(const b of runes.children)b.setAttribute('aria-current',b.dataset.n===String(p.number)?'true':'false');
   puzzle.replaceChildren(elt('p','eyebrow small','PUZZLE '+p.number+' OF '+s.problems.length),elt('h2',null,'Problem '+p.number),elt('p','prompt',p.prompt));
   const list = elt('ol', 'clue-list');
   list.setAttribute('role', 'list');
   const status = elt('p', 'sr');
   status.setAttribute('role', 'status');

   const rows = p.steps.map(({ hint, math }) => {
     const row = elt('li');
     const pair = elt('div', 'step-pair');
     const clue = elt('div', 'step-clue');
     const work = elt('div', 'step-math');
     clue.append(elt('span', 'step-label', 'Hint'), elt('p', null, hint));
     work.append(elt('span', 'step-label', 'Math'), elt('p', null, math));
     row.hidden = work.hidden = true;
     pair.append(clue, work);
     row.append(pair);
     list.append(row);
     return { row, work, hint, math };
   });

   const answer = elt('div', 'answer');
   answer.hidden = true;
   answer.append(elt('p', 'eyebrow', '✦  CHEST OPENED · FINAL ANSWER'), elt('p', null, p.answer));
   puzzle.append(list, answer, status);
   const controls = elt('div', 'actions');
   const next = elt('button', 'action primary', 'Reveal first hint');
   const reset = elt('button', 'action', 'Reset solution');
   reset.hidden = true;
   next.type = reset.type = 'button';
   controls.append(next, reset);
   puzzle.append(controls);

   let stepIndex = 0;
   next.addEventListener('click', () => {
     const step = rows[stepIndex];
     if (!step) {
       answer.hidden = false;
       next.disabled = true;
       next.textContent = 'Answer revealed';
       status.textContent = 'Final answer. ' + p.answer;
       reset.focus({ preventScroll: true });
     } else if (step.row.hidden) {
       step.row.hidden = false;
       reset.hidden = false;
       next.textContent = 'Reveal math';
       status.textContent = 'Step ' + (stepIndex + 1) + ' hint. ' + step.hint;
     } else {
       step.work.hidden = false;
       stepIndex += 1;
       next.textContent = stepIndex === rows.length ? 'Reveal final answer' : 'Reveal next hint';
       status.textContent = 'Step ' + stepIndex + ' math. ' + step.math;
     }
   });

   reset.addEventListener('click', () => {
     for (const { row, work } of rows) row.hidden = work.hidden = true;
     stepIndex = 0;
     answer.hidden = true;
     next.disabled = false;
     next.textContent = 'Reveal first hint';
     reset.hidden = true;
     status.textContent = 'Solution reset.';
     next.focus({ preventScroll: true });
   });
 }
 for(const p of s.problems){const b=elt('button',null,p.number);b.type='button';b.dataset.n=p.number;b.setAttribute('aria-label','Problem '+p.number);b.addEventListener('click',()=>paint(p));runes.append(b);}
 paint(s.problems[0]);
}
function route(){
 const id=location.hash.slice(1), s=sections.find(x=>x.id===id);
 $('world').hidden=Boolean(s);$('destination').hidden=!s;$('map-back').hidden=!s;
 if(s){trail(s);if(lastRoute!==id){$('dest-title').focus({preventScroll:true});window.scrollTo(0,0);}}
 else{map();if(lastRoute&&lastRoute!=='map'){$('world-title').focus({preventScroll:true});window.scrollTo(0,0);}}
 lastRoute=id||'map';
}
fetch('review.json?v=a91bfb5f31').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{sections=data.sections;window.addEventListener('hashchange',route);route();}).catch(()=>{$('message').textContent='The review could not load. Refresh the page to try again.';});
