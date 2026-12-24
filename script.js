const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,root=document.documentElement;

/* name: letters swell toward the pointer while the line keeps its width */
const h1=$('#name');
const lines=$$('#name .ln').map(l=>{const t=l.textContent;l.textContent='';return{el:l,ch:[...t].map(c=>{const i=document.createElement('i');i.textContent=c;l.append(i);return{el:i,v:0}})}});
const set=(c,w,d)=>c.el.style.fontVariationSettings=`'wght' ${w.toFixed(0)},'wdth' ${d.toFixed(1)}`;
function fit(){lines.forEach(l=>{l.ch.forEach(c=>{c.v=0;set(c,500,106)});l.el.style.fontSize='100px';const w=l.el.getBoundingClientRect().width;l.el.style.fontSize=Math.min(100*(h1.clientWidth/w)*.96,104)+'px'});}
let px=null,py=null,raf=0,sweep=null;
function tick(now){
  raf=0;let moving=false;
  lines.forEach((l,li)=>{
    const box=l.el.getBoundingClientRect(),reach=box.height*1.5;
    const goal=l.ch.map((c,i)=>{
      if(sweep!==null){const p=(now-sweep)/1400*1.6-.3-li*.12;return Math.max(0,1-Math.abs(i/(l.ch.length-1)-p)*3.2)}
      if(px===null)return 0;
      const r=c.el.getBoundingClientRect();return Math.max(0,1-Math.hypot(px-r.left-r.width/2,py-r.top-r.height/2)/reach)});
    l.ch.forEach((c,i)=>{c.v+=(goal[i]-c.v)*.16;if(Math.abs(goal[i]-c.v)>.004)moving=true});
    const mean=l.ch.reduce((s,c)=>s+c.v,0)/l.ch.length;
    l.ch.forEach(c=>set(c,500+(c.v-mean)*(c.v>mean?300:240),106+(c.v-mean)*28));
  });
  if(sweep!==null&&now-sweep>1600)sweep=null;
  if(moving||sweep!==null)raf=requestAnimationFrame(tick);
}
const go=()=>{raf||(raf=requestAnimationFrame(tick))};
document.fonts.ready.then(()=>{fit();if(!calm){sweep=performance.now()+250;go()}});
let W=innerWidth;addEventListener('resize',()=>{if(innerWidth!==W){W=innerWidth;fit()}});
if(!calm){
  h1.addEventListener('pointermove',e=>{sweep=null;px=e.clientX;py=e.clientY;go()});
  ['pointerleave','pointercancel','pointerup'].forEach(n=>h1.addEventListener(n,()=>{px=null;go()}));
}

/* FinIQ */
const inr=n=>'₹'+(+n).toLocaleString('en-IN');
function finance(){const i=+$('#inc').value,e=+$('#exp').value,r=(i-e)/i*100;$('#iv').textContent=inr(i);$('#ev').textContent=inr(e);$('#rate').textContent=Math.round(r)+'%';
$('#advice').textContent=r>=20?`You’re saving about ${Math.round(r)}% of your income this month. Solid.`:r>=0?`You’re saving about ${Math.round(r)}% this month. Aim for 20% or more.`:'You’re spending more than you earn this month.'}
$('#inc').oninput=$('#exp').oninput=finance;finance();

function seg(id,fn){const bs=$$(id+' button');bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b)});fn(bs[0])}
const flows={brand:['Post a campaign brief','Discover micro-creators who fit','Track engagement while it runs','Judge the return'],creator:['Build a profile','Find campaigns that suit your audience','Deliver the work','See how your posts performed']};
seg('#role',b=>$('#flow').innerHTML=flows[b.dataset.r].map(s=>`<li>${s}</li>`).join(''));
const args=['An entrance exam only means something if every rank is earned. One dishonest score takes a seat from someone who did the work, and leniency invites the next attempt.','One act under heavy pressure should not end an education. The penalty must be proportionate, the evidence tested, and the student heard before anything is decided.'];
seg('#side',b=>$('#arg').textContent=args[b.dataset.s]);

/* Arcade: minimax */
const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const win=b=>{for(const[a,c,d]of L)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];return b.every(Boolean)?'draw':null};
function mm(b,m,d){const w=win(b);if(w)return w==='O'?10-d:w==='X'?d-10:0;const s=[];for(let i=0;i<9;i++)if(!b[i]){b[i]=m;s.push(mm(b,m==='O'?'X':'O',d+1));b[i]=''}return m==='O'?Math.max(...s):Math.min(...s)}
let bd=Array(9).fill('');
const cells=bd.map((_,i)=>{const c=document.createElement('button');c.type='button';c.onclick=()=>play(i);$('#ttt').append(c);return c});
function draw(){cells.forEach((c,i)=>{c.textContent=bd[i];c.dataset.v=bd[i];c.setAttribute('aria-label',`Square ${i+1}, ${bd[i]||'empty'}`)});const w=win(bd);$('#tmsg').textContent=w?(w==='draw'?'A draw. Well played.':w==='O'?'Minimax wins this one.':'You win.'):'Your move.'}
function play(i){if(bd[i]||win(bd))return;bd[i]='X';if(!win(bd)){let best=-99,at;for(let j=0;j<9;j++)if(!bd[j]){bd[j]='O';const s=mm(bd,'X',0);bd[j]='';if(s>best){best=s;at=j}}bd[at]='O'}draw()}
$('#again').onclick=()=>{bd.fill('');draw()};draw();

/* Task Companion parser */
function parse(){
  const t=$('#task').value.trim(),days=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  let d=new Date(),dated=false;const low=t.toLowerCase();
  if(/\btomorrow\b/.test(low)){d.setDate(d.getDate()+1);dated=true}else if(/\btoday\b|\btonight\b/.test(low))dated=true;
  else days.forEach((n,i)=>{if(new RegExp('\\b'+n+'\\b').test(low)){d.setDate(d.getDate()+((i-d.getDay()+7)%7||7));dated=true}});
  const m=low.match(/\bat (\d{1,2})(?::(\d\d))?\s*(am|pm)?\b/)||low.match(/\b(\d{1,2})(?::(\d\d))?\s*(am|pm)\b/);
  let time='No time given';
  if(m){let h=+m[1];if(m[3]==='pm'&&h<12)h+=12;if(m[3]==='am'&&h===12)h=0;if(h<24)time=String(h).padStart(2,'0')+':'+(m[2]||'00')}
  const items=t?['Saved as a task',(dated?d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}):'No date given')+', '+time.toLowerCase(),dated?'Calendar event prepared':'Add a day to put it on the calendar']:['Type something to do'];
  if(/\bcall\b/.test(low))items.push('Voice agent would be triggered');
  $('#parsed').innerHTML=items.map(s=>`<li>${s}</li>`).join('');
}
$('#task').oninput=parse;parse();

/* Experience timeline. Months counted from January 2025 = 0 */
const now=(()=>{const d=new Date();return (d.getFullYear()-2025)*12+d.getMonth()+1})();
const START=-3,END=Math.max(24,Math.ceil(now/12)*12);
const roles=[
{n:'Celebal Technologies',r:'Data Science Intern',w:'May to July 2026, Jaipur',s:16,e:19,p:['Worked through data problems end to end with Python, SQL, machine learning, deep learning and generative AI.','Cleaned, explored and reshaped raw datasets to surface patterns and prepare features a model could use.','Built, trained and evaluated machine learning and deep learning models, iterating on features and hyperparameters to improve predictions.','Explored LLM use cases, using prompt-driven workflows to automate analysis and content tasks.','Worked in an agile setup with mentors and fellow interns, documenting experiments and presenting findings to the team.']},
{n:'AIC-MUJ',r:'Student Lead',w:'November 2024 to now, Atal Incubation Centre',s:-2,e:now,p:['Rose from the core team to co-lead to lead.','Organised Incubation 4.0, covering logistics, stakeholders and media for over 200 participants.','Helped incubate more than 75 startups.','Coordinated Startup Weekend Jaipur, Incubation 3.0, Startup Mela and several cohorts, connecting founders with mentors and investors.']},
{n:'MysTrip',r:'Founding Team Member',w:'June 2025 to July 2026, Jaipur',s:5,e:19,p:['An AI-powered travel startup that made over ₹12 lakh in direct sales with zero external funding, and became an official travel partner with AIC-MUJ.','Contributed to personalised itineraries, real-time crowd insights, interactive maps and curated local guides.','Supported the launch of Apex Treks, a fully managed trekking service with safety and logistics built in.','Coordinated product, marketing and operations.']},
{n:'GirlScript Summer of Code',r:'Open Source Contributor',w:'September to December 2025, remote',s:8,e:12,p:['Implemented features and fixed bugs across several open source projects.','Took part in code reviews and documentation with developers around the world.']},
{n:'Rivals',r:'Beta Tester and QA Engineer',w:'May to June 2025, remote',s:4,e:6,p:['Found more than 15 bugs and usability issues in patches and gameplay mechanics.','Worked with developers to document, prioritise and verify fixes, with regression testing across versions.']}];
const pct=m=>(m-START)/(END-START)*100;
let yr='';for(let y=2025;(y-2025)*12<END;y++)yr+=`<span style="position:absolute;left:${pct((y-2025)*12)}%">${y}</span>`;
$('#years').innerHTML=yr;$('#years').style.cssText='position:relative;height:30px';
const rows=roles.map((o,i)=>{const b=document.createElement('button');b.type='button';b.className='row';b.setAttribute('role','tab');b.setAttribute('aria-controls','detail');
b.innerHTML=`<b>${o.n}</b><span class="track"><span class="bar" style="--s:${pct(o.s)}%;--w:${pct(o.e)-pct(o.s)}%"></span></span>`;b.onclick=()=>pick(i);
b.onkeydown=e=>{const k={ArrowDown:1,ArrowUp:-1}[e.key];if(k){e.preventDefault();const j=(i+k+roles.length)%roles.length;pick(j);rows[j].focus()}};$('#rows').append(b);return b});
function pick(i){const o=roles[i];rows.forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1});
$('#detail').innerHTML=`<div><h3>${o.n}</h3><p><b>${o.r}</b></p><p>${o.w}</p></div><ul>${o.p.map(t=>`<li>${t}</li>`).join('')}</ul>`}
pick(0);

/* theme: circular reveal from the button */
const tb=$('#theme');
const label=()=>$('meta[name=theme-color]').content=root.dataset.theme==='dark'?'#080808':'#f4f4f1',name_=()=>tb.setAttribute('aria-label','Switch to '+(root.dataset.theme==='dark'?'light':'dark')+' mode');
const sync=()=>{label();name_()};sync();
tb.onclick=()=>{
  const next=root.dataset.theme==='dark'?'light':'dark';
  const apply=()=>{root.dataset.theme=next;sync();try{localStorage.setItem('theme',next)}catch(e){}};
  if(!document.startViewTransition||calm)return apply();
  const r=tb.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  document.startViewTransition(apply).ready.then(()=>root.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:700,easing:'cubic-bezier(.6,0,.2,1)',pseudoElement:'::view-transition-new(root)'}));
};

/* mobile menu */
const burger=$('#burger'),bar=$('#bar');
const menu=o=>{bar.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)};
burger.onclick=()=>menu(!bar.classList.contains('open'));
$$('#menu a').forEach(a=>a.addEventListener('click',()=>menu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

/* current section in the top bar, and reading progress */
const links=$$('#menu a'),secs=links.map(a=>$(a.getAttribute('href')));
function spy(){let on=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)on=i});
  if(innerHeight+scrollY>=root.scrollHeight-4)on=secs.length-1;
  links.forEach((a,i)=>i===on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  bar.style.setProperty('--read',scrollY/Math.max(1,root.scrollHeight-innerHeight))}
addEventListener('scroll',spy,{passive:true});spy();

/* resume viewer */
const cv=$('#cv');
$$('[data-cv]').forEach(b=>b.onclick=()=>{menu(false);cv.showModal()});
$('#close').onclick=()=>cv.close();
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
$$('[data-case]').forEach(b=>b.onclick=()=>{$('#case').showModal();$('#case').scrollTop=0});
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());

$('#copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('aviyanshmanchanda@gmail.com');b.textContent='Email copied'}catch(_){b.textContent='Select the address above to copy'}setTimeout(()=>b.textContent='Copy email',2200)};

/* gliding underline in the top bar */
const nav=$('#menu'),gl=$('#glide');
function glide(a){a=a||nav.querySelector('[aria-current]');if(!a){gl.style.opacity=0;return}gl.style.opacity=1;gl.style.width=a.offsetWidth+'px';gl.style.transform=`translateX(${a.offsetLeft}px)`}
links.forEach(a=>{a.onpointerenter=a.onfocus=()=>glide(a);a.onblur=()=>glide()});
nav.onpointerleave=()=>glide();
new MutationObserver(()=>glide()).observe(nav,{subtree:true,attributeFilter:['aria-current']});
addEventListener('resize',()=>glide());document.fonts.ready.then(()=>glide());

/* section rules draw in, figures count up, once, as they are reached */
if(!calm&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const t=e.target;t.classList.remove('wait');
    if(t.tagName!=='DT')return;const full=t.textContent,m=full.match(/[\d,]+/),n=+m[0].replace(/,/g,''),t0=performance.now();
    const step=now=>{const k=Math.min(1,(now-t0)/1100);t.textContent=k<1?full.replace(m[0],Math.round(n*(1-Math.pow(1-k,3))).toLocaleString('en-IN')):full;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{rootMargin:'0px 0px -12% 0px'});
  $$('.head').forEach(h=>{h.classList.add('wait');io.observe(h)});$$('.stats dt').forEach(d=>io.observe(d));
}

/* tools used in each role, and a soft change between roles */
const used=[['Python','SQL','Machine learning','Deep learning','Generative AI'],['Programme management','Stakeholders','Media','Mentor network'],['Product','Marketing','Operations','Travel tech'],['Git','Code review','Documentation'],['QA','Regression testing','Bug triage']];
function extraFor(){const i=rows.findIndex(r=>r.getAttribute('aria-selected')==='true'),d=$('#detail');
  d.firstElementChild.insertAdjacentHTML('beforeend','<ul class="chips">'+used[i].map(x=>`<li>${x}</li>`).join('')+'</ul>');
  if(!calm&&d.animate)d.animate([{opacity:.25},{opacity:1}],{duration:380,easing:'ease-out'})}
extraFor();new MutationObserver(()=>{if(!$('#detail .chips'))extraFor()}).observe($('#detail'),{childList:true});

/* filter the showcase by technology */
const projs=$$('.proj'),tech=['React','TypeScript','Node.js','Express','MySQL','Prisma','Firebase','Python','Claude API','Web Audio API'];
const uses=(p,t)=>[...p.querySelectorAll('.chips li')].some(l=>l.textContent===t);
let sel=null;
tech.forEach(t=>{const n=projs.filter(p=>uses(p,t)).length;if(!n)return;const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');b.innerHTML=`${t} <small>${n}</small>`;
  b.onclick=()=>{sel=sel===t?null:t;$$('#filter button').forEach(x=>x.setAttribute('aria-pressed',x===b&&sel===t));
    projs.forEach(p=>{p.classList.toggle('off',!!sel&&!uses(p,sel));$$('.chips li').forEach(l=>l.classList.toggle('hit',l.textContent===sel))});
    $('#fnote').textContent=sel?`${sel}: ${projs.filter(p=>uses(p,sel)).map(p=>p.querySelector('h3').textContent).join(', ')}`:''};
  $('#filter').append(b)});

/* quick jump */
const jump=$('#jump'),q=$('#q'),hits=$('#hits');
const go_=s=>()=>$(s).scrollIntoView();
const acts=[['About',go_('#about')],['Selected work',go_('#work')],...projs.map(p=>[p.querySelector('h3').textContent,go_('#'+p.id)]),['Background',go_('#background')],['Credentials',go_('#credentials')],['Contact',go_('#contact')],
['Open resume',()=>cv.showModal()],['FinIQ case study',()=>$('#case').showModal()],['Switch light or dark mode',()=>tb.click()],['Copy email',()=>$('#copy').click()]];
let found=[],at=0;
function list(){found=acts.filter(a=>a[0].toLowerCase().includes(q.value.trim().toLowerCase()));at=Math.min(at,Math.max(0,found.length-1));
  hits.innerHTML='';found.forEach((a,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=a[0];if(i===at)b.className='on';b.onclick=()=>run(i);li.append(b);hits.append(li)});
  if(!found.length)hits.innerHTML='<li class="none">No match. Try a section or project name.</li>';hits.querySelector('.on')?.scrollIntoView({block:'nearest'})}
function run(i){const a=found[i];if(!a)return;jump.close();a[1]()}
function openJump(){if($('dialog[open]'))return;menu(false);q.value='';at=0;list();jump.showModal();q.focus()}
$$('[data-jump]').forEach(b=>b.onclick=openJump);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();jump.open?jump.close():openJump()}});
q.oninput=()=>{at=0;list()};
q.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();at=(at+(e.key==='ArrowDown'?1:-1)+found.length)%(found.length||1);list()}else if(e.key==='Enter'){e.preventDefault();run(at)}};

/* hero drawing: ridge lines that rise toward the pointer */
const cvs=$('#field'),cx=cvs.getContext('2d');
let fw=0,fh=0,mx=.62,my=.45,tx=.62,ty=.45,seen=true,loop=0;
function size(){const r=cvs.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);fw=r.width;fh=r.height;cvs.width=fw*d;cvs.height=fh*d;cx.setTransform(d,0,0,d,0,0);paint(0)}
function paint(t){
  const st=getComputedStyle(root),bg=st.getPropertyValue('--wash'),ink=st.getPropertyValue('--soft'),hot=st.getPropertyValue('--pink'),N=24,s=t/2600;
  mx+=(tx-mx)*.06;my+=(ty-my)*.06;cx.clearRect(0,0,fw,fh);
  const near=Math.round(Math.max(0,Math.min(1,(my*fh-fh*.16)/(fh*.74)))*(N-1));
  for(let i=0;i<N;i++){
    const base=fh*.16+i/(N-1)*fh*.74,lift=Math.exp(-Math.pow((base/fh-my)*3.4,2));
    cx.beginPath();
    for(let x=0;x<=fw+4;x+=4){const u=x/fw,g=Math.exp(-Math.pow((u-mx)*4.2,2));
      const wave=Math.sin(u*11+i*.55+s)*.5+Math.sin(u*23-i*.3-s*1.3)*.28+Math.sin(u*5+i*.17+s*.6)*.4;
      const y=base-g*(14+fh*.13*lift)*(1+wave*.45)-wave*3.5;x?cx.lineTo(x,y):cx.moveTo(x,y)}
    cx.lineTo(fw+4,fh+4);cx.lineTo(0,fh+4);cx.fillStyle=bg;cx.fill();
    cx.beginPath();
    for(let x=0;x<=fw+4;x+=4){const u=x/fw,g=Math.exp(-Math.pow((u-mx)*4.2,2));
      const wave=Math.sin(u*11+i*.55+s)*.5+Math.sin(u*23-i*.3-s*1.3)*.28+Math.sin(u*5+i*.17+s*.6)*.4;
      const y=base-g*(14+fh*.13*lift)*(1+wave*.45)-wave*3.5;x?cx.lineTo(x,y):cx.moveTo(x,y)}
    cx.strokeStyle=i===near?hot:ink;cx.globalAlpha=i===near?1:.5;cx.lineWidth=i===near?1.6:1;cx.stroke();cx.globalAlpha=1;
  }
}
function frame(t){paint(t);loop=seen&&!calm?requestAnimationFrame(frame):0}
new ResizeObserver(size).observe(cvs);
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&!loop&&!calm)loop=requestAnimationFrame(frame)}).observe(cvs);
cvs.addEventListener('pointermove',e=>{const r=cvs.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;if(calm){mx=tx;my=ty;paint(0)}});
cvs.addEventListener('pointerleave',()=>{tx=.62;ty=.45});
new MutationObserver(()=>paint(performance.now())).observe(root,{attributeFilter:['data-theme']});
