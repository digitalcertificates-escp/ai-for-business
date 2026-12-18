
'use strict';
const pages=JSON.parse(document.getElementById('data').textContent);
const key='escp-ai-for-business-playbook-v1';
const $=id=>document.getElementById(id);
const chapterNumbers=pages.map(p=>p.chapter);
function titleFor(i){
 const n=chapterNumbers[i];return (n?'M'+n[0]+' · Chapter '+n[1]+' · ':'')+pages[i].title;
}
const compactSidebar=window.matchMedia('(max-width:820px)');
const sections=[[0, "Cover"], [1, "Your professors · Modules 1–3"], [2, "Your professors · Modules 4–6"], [3, "1 · Value creation and capture with Data & AI"], [7, "Prosuma: decision reflection"], [8, "2 · AI concepts and technologies"], [14, "3 · AI ethics and governance"], [19, "4 · Designing an AI roadmap"], [26, "Peer review: my AI roadmap"], [27, "5 · From Generative AI to Agentic AI"], [31, "6 · Change management"], [36, "My capstone: AI implementation"]];
let notes={},drafts=Object.create(null),index=0,bookmark=null,storage=true,turn=null,touch=null,feedback='';
try{const old=JSON.parse(localStorage.getItem(key)||'null');if(old&&old.notes&&typeof old.notes==='object'){notes=old.notes;if(valid(old.index))index=old.index;if(valid(old.bookmark))bookmark=old.bookmark;}}catch{storage=false;}
function valid(i){return Number.isInteger(i)&&i>=0&&i<pages.length;}
function persist(snapshot=notes){
 try{
  // Preserve any rich reflection metadata from a previous build; this plain editor does not use it.
  let previous=null;
  try{previous=JSON.parse(localStorage.getItem(key)||'null');}catch{}
  const preserved=previous?.richNotes&&typeof previous.richNotes==='object'?{richNotes:previous.richNotes}:{};
  localStorage.setItem(key,JSON.stringify({notes:snapshot,index,bookmark,...preserved}));storage=true;return true;
 }catch{storage=false;return false;}
}
const idFor=(i,f)=>(i+1)+'-'+f.key;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const valueFor=(i,f)=>{const k=idFor(i,f);return own(drafts,k)?drafts[k]:typeof notes[k]==='string'?notes[k]:'';};
function saveStatus(){
 const fields=pages[index].fields, dirty=fields.some(f=>own(drafts,idFor(index,f)));
 $('saveReflection').disabled=!dirty;
 $('saveReflection').textContent=!dirty&&fields.some(f=>valueFor(index,f).trim())?'Saved':'Save reflection';
 const message=feedback||(!storage?(dirty?'Could not save in this browser. Keep this tab open.':'This browser may not allow saving.'):(dirty?'Unsaved changes on this page.':fields.some(f=>valueFor(index,f).trim())?'Saved privately in this browser.':'Your reflections are private. Nothing is posted automatically.'));
 if($('status').textContent!==message)$('status').textContent=message;
}
// GoatCounter pixel: only fixed labels and approved campaign tags leave the page.
// Keep third-party scripts out of the reader where private reflections are stored.
function trackPlaybook(action){
 try {
  if(location.hostname!=='digitalcertificates-escp.github.io'||window.top!==window||
     navigator.globalPrivacyControl||navigator.doNotTrack==='1'||navigator.webdriver)return;
  const query=new URLSearchParams(location.search);
  const params=new URLSearchParams({p:action||'/ai-for-business/',t:action||'AI for Business Learning Playbook',rnd:Math.random().toString(36).slice(2,10)});
  if(action)params.set('e','true');
  if(query.get('utm_campaign')==='christmas_2026'&&query.get('utm_source')==='email'){
   params.set('q','?utm_source=email&utm_medium=newsletter&utm_campaign=christmas_2026');
   params.set('r','Christmas 2026 email');
  }
  const pixel=new Image();
  pixel.referrerPolicy='no-referrer';
  pixel.src='https://lanaeee.goatcounter.com/count?'+params;
 } catch { /* Analytics must never interrupt reading or saving. */ }
}
function readingSection(i){
 const module=chapterNumbers[i]?.[0];
 if(module)return 'module-'+module;
 if(i===7)return 'module-1';
 if(i===26)return 'module-4';
 if(i===36)return 'capstone-view';
 return null;
}
function saveCurrent(){
 const keys=pages[index].fields.map(f=>idFor(index,f)).filter(k=>own(drafts,k));
 if(!keys.length)return;
 const snapshot={...notes};for(const k of keys){if(drafts[k])snapshot[k]=drafts[k];else delete snapshot[k];}
 if(persist(snapshot)){if(keys.some(k=>snapshot[k]?.trim()))trackPlaybook('reflection-saved');notes=snapshot;for(const k of keys)delete drafts[k];feedback='Saved privately in this browser.';}
 else feedback='Could not save in this browser. Keep this tab open.';
 saveStatus();
}
function place(el,rect){[el.style.left,el.style.top,el.style.width,el.style.height]=rect.map(z=>z+'%');}
function removeTurn(){if(turn){const old=turn;turn=null;old.nextElementSibling?.classList.contains('page-turn-shadow')&&old.nextElementSibling.remove();old.remove();}}
function go(i){
 if(!valid(i)||i===index)return;
 const previous=pages[index],dir=Math.sign(i-index),previousWasCapstone=isCapstone();removeTurn();
 const section=readingSection(i);
 if(section&&section!==readingSection(index))trackPlaybook(section);
 index=i;
 feedback='';render();persist();saveStatus();$('viewport').scrollLeft=0;
 if(previousWasCapstone||isCapstone()||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const layer=document.createElement('div'),front=document.createElement('div'),back=document.createElement('div'),print=document.createElement('img'),shadow=document.createElement('div');
 layer.className='turn-layer';layer.setAttribute('aria-hidden','true');
 front.className='flip-face flip-front';back.className='flip-face flip-back';shadow.className='page-turn-shadow';
 front.style.setProperty('--fold-angle',dir>0?'to right':'to left');
 back.style.setProperty('--fold-angle',dir>0?'to right':'to left');
 print.alt='';print.src=previous.img;front.append(print);layer.append(front,back);
 $('page').querySelector('.page-art').append(layer,shadow);turn=layer;
 layer.style.transformOrigin=dir>0?'left center':'right center';
 shadow.style.transformOrigin=layer.style.transformOrigin;
 if(typeof layer.animate!=='function'){removeTurn();return;}
 const duration=690,easing='cubic-bezier(.27,.12,.28,1)';
 const anim=layer.animate([
  {transform:'perspective(2100px) rotateY(0deg)'},
  {transform:'perspective(2100px) rotateY('+(-37*dir)+'deg) scaleX(.985)',offset:.43},
  {transform:'perspective(2100px) rotateY('+(-97*dir)+'deg) scaleX(.95)',opacity:1,offset:.83},
  {transform:'perspective(2100px) rotateY('+(-126*dir)+'deg) scaleX(.93)',opacity:0}
 ],{duration,easing,fill:'forwards'});
 shadow.animate([
   {transform:'scaleX(.04)',opacity:0},
   {transform:'scaleX(.85)',opacity:.18,offset:.46},
   {transform:'scaleX(1)',opacity:0}
 ],{duration,easing,fill:'forwards'});
 anim.onfinish=()=>{if(turn===layer)removeTurn();};anim.oncancel=anim.onfinish;
}
function isCapstone(){return Boolean(pages[index].special&&compactSidebar.matches);}
function controls(){
 const fits=isCapstone(),zoomed=$('page').classList.contains('zoom');
 $('viewport').classList.toggle('is-zoom',zoomed&&!fits);
 $('zoom').hidden=fits;
 $('zoom').disabled=zoomed||fits;
 $('zoom').title=zoomed&&!fits?'Page enlarged':'';
 $('pageCount').textContent='Page '+(index+1)+' of '+pages.length;$('chapterLabel').textContent=titleFor(index);$('prev').disabled=index===0;$('next').disabled=index===pages.length-1;
 $('resume').disabled=bookmark===null;$('resume').textContent=bookmark===null?'Go to bookmark':'Bookmark: page '+(bookmark+1);
 $('bookmark').setAttribute('aria-pressed',String(bookmark===index));$('bookmark').textContent=bookmark===index?'Bookmarked':'Bookmark';
 const selectedModule=chapterNumbers[index]?.[0];
 for(const item of $('sections').querySelectorAll('[data-page-index]')){
  if(Number(item.dataset.pageIndex)===index)item.setAttribute('aria-current','page');
  else item.removeAttribute('aria-current');
 }
 for(const module of $('sections').querySelectorAll('[data-module]')){
  const current=Number(module.dataset.module)===selectedModule;
  module.classList.toggle('current-module',current);
  if(current)module.open=true;
 }
}
function node(tag,cls,content){
 const el=document.createElement(tag);if(cls)el.className=cls;if(content)el.textContent=content;return el;
}
function bindAnswer(input,f){
 const id=idFor(index,f);
 input.placeholder='Type here';input.autocomplete='off';input.value=valueFor(index,f);
 input.addEventListener('input',()=>{
  feedback='';
  if(input.value===(notes[id]||''))delete drafts[id];else drafts[id]=input.value;
  saveStatus();
 });
}
function renderResponsiveCapstone(page,entry){
 const board=node('div','page-art'),img=node('img','art'),text=node('p','sr-only',entry.text),body=node('div','capstone-body reflection-forms');
 img.src=entry.img;img.alt='';
 body.append(node('h3','','Your reflections'),node('p','capstone-intro',entry.summary));
 for(const f of entry.fields){
  const id=idFor(index,f),card=node('div','capstone-card'),label=node('label','capstone-label',f.caption),question=node('p','capstone-question',f.label),answer=node('textarea','capstone-answer'),hint=node('p','capstone-note');
  answer.id='answer-'+id;label.htmlFor=answer.id;
  question.id='question-'+id;hint.id='reflection-note-'+id;
  hint.append('No word limit. Select ',node('strong','','Save reflection'),' to download your answer as a PDF later.');
  answer.setAttribute('aria-describedby',question.id+' '+hint.id);
  bindAnswer(answer,f);card.append(label,question,answer,hint);body.append(card);
 }
 board.append(img,text,body);page.replaceChildren(board);
}
function announcePage(){
 $('announce').textContent='Page '+(index+1)+' of '+pages.length+': '+titleFor(index);controls();
}
function render(){
 const capstone=isCapstone(),frame=$('page');
 frame.classList.toggle('responsive-capstone',capstone);
 if(capstone){
  frame.setAttribute('aria-label','Page '+(index+1)+': '+pages[index].title);
  renderResponsiveCapstone(frame,pages[index]);announcePage();return;
 }
 const entry=pages[index],page=$('page'),img=document.createElement('img'),accessible=document.createElement('p');img.className='art';img.src=entry.img;img.width=1191;img.height=1685;img.alt='';
 accessible.className='sr-only';accessible.textContent=entry.text;
 page.setAttribute('aria-label','Page '+(index+1)+': '+entry.title);
 const artboard=document.createElement('div');artboard.className='page-art';artboard.append(img,accessible);page.replaceChildren(artboard);
 if(index===pages.length-1){const feedback=document.createElement('div');feedback.className='feedback-overlay';feedback.innerHTML='<span><strong>What do you think about the playbook?</strong> Let us know how we can improve.<br><small>Lan-Anh Pham Vu · EdTech</small></span><a href="mailto:lphamvu@escp.eu?subject=Feedback%20on%20the%20AI%20for%20Business%20playbook">Share feedback</a>';artboard.append(feedback);}
 for(const link of entry.external){
  const a=document.createElement('a');a.className='external-link';a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';
  a.setAttribute('aria-label',link.label+' (opens in a new tab)');a.title=link.label;
  if(link.label==='Discover ESCP online certificates')a.addEventListener('click',()=>trackPlaybook('certificate-discovery'));
  place(a,link.rect);artboard.append(a);
 }
 entry.jumps.forEach(o=>{const a=document.createElement('a');a.className='jump';a.href='#page-'+o.page;a.textContent='Go to '+o.label;place(a,o.rect);
 a.addEventListener('click',e=>{e.preventDefault();openChapter(o.page-1);});artboard.append(a);});
 for(const f of entry.fields){
  const id=(index+1)+'-'+f.key,input=document.createElement(f.multi?'textarea':'input');if(!f.multi)input.type='text';input.className='entry';input.setAttribute('aria-label',f.label);
  const rect=[...f.rect];
  if(f.multi){
   const hint=document.createElement('p'),save=document.createElement('strong');
   hint.id='reflection-note-'+id;hint.className='reflection-note';save.textContent='Save reflection';
   input.setAttribute('aria-describedby',hint.id);
   if(f===entry.fields[0]){
    hint.classList.add('reflection-note-main');
    hint.append('No word limit. Select ',save,' to download your answer as a PDF later.');
    page.append(hint);
   }else{input.removeAttribute('aria-describedby');}
  }
  place(input,rect);bindAnswer(input,f);artboard.append(input);
 }
 announcePage();
}
function openChapter(i){
 if(compactSidebar.matches)$('rail').open=false;
 goFromFooter(i);
}
function sidebarLink(i,text){
 const link=document.createElement('button');
 link.type='button';link.textContent=text;link.dataset.pageIndex=String(i);
 link.addEventListener('click',()=>openChapter(i));
 return link;
}
for(const [start,label] of sections){
 const n=chapterNumbers[start];
 if(!n){$('sections').append(sidebarLink(start,label));continue;}
 const group=document.createElement('details'),head=document.createElement('summary'),links=document.createElement('div');
 group.className='module-group';group.dataset.module=String(n[0]);
 head.textContent=label;links.className='chapter-links';
 for(const [i,chapter] of chapterNumbers.entries()){
  if(chapter?.[0]===n[0])links.append(sidebarLink(i,'Chapter '+chapter[1]+' · '+pages[i].title));
 }
 group.append(head,links);$('sections').append(group);
}
$('sections').append(sidebarLink(pages.length-1,'Thank you'));
$('rail').open=!compactSidebar.matches;
compactSidebar.addEventListener('change',()=>{$('rail').open=!compactSidebar.matches;render();saveStatus();});
function goFromFooter(i){
 if(!valid(i))return;go(i);
 $('chapterLabel').focus({preventScroll:true});$('chapterLabel').scrollIntoView({block:'start'});
}
$('prev').addEventListener('click',()=>goFromFooter(index-1));$('next').addEventListener('click',()=>goFromFooter(index+1));
$('bookmark').addEventListener('click',()=>{bookmark=bookmark===index?null:index;controls();if(persist()&&bookmark!==null)trackPlaybook("bookmark-added");saveStatus();});
$('resume').addEventListener('click',()=>{if(bookmark!==null)go(bookmark);});
$('zoom').addEventListener('click',()=>{$('page').classList.add('zoom');$('viewport').classList.add('is-zoom');$('zoom').disabled=true;$('zoom').title='Page enlarged';});
const isEditor=e=>e&&e.closest&&e.closest('input,textarea,select,button,a,[contenteditable="true"]');
document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||isEditor(e.target))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));}});
const viewport=$('viewport');
viewport.addEventListener('touchstart',e=>{touch=null;if(e.touches.length!==1||isEditor(e.target)||viewport.classList.contains('is-zoom'))return;touch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
viewport.addEventListener('touchcancel',()=>touch=null,{passive:true});
viewport.addEventListener('touchend',e=>{if(!touch||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)go(index+(dx<0?1:-1));},{passive:true});
$('saveReflection').addEventListener('click',saveCurrent);
window.addEventListener('beforeunload',event=>{
 if(Object.keys(drafts).length){event.preventDefault();event.returnValue=true;}
});
const exportTakeaways=pages.map(p=>p.takeaways);
function savedEntries(){
 return pages.flatMap((p,i)=>{
  const answers=p.fields.flatMap(f=>{
   const v=notes[idFor(i,f)];
   return typeof v==='string'&&v.trim()?[{label:f.label,value:v.trim()}]:[];
  });
  return answers.length?[{number:i+1,title:titleFor(i),answers,takeaways:exportTakeaways[i]}]:[];
 });
}
function createLearningPDF(entries){
 const sheetW=595,sheetH=842,scale=2,left=50,right=545,bottom=775, art=[];
 let cv,ctx,y,pageNo=0;
 function newPage(){
  if(cv)finish();
  cv=document.createElement('canvas');cv.width=sheetW*scale;cv.height=sheetH*scale;ctx=cv.getContext('2d',{alpha:false});
  if(!ctx)throw Error('Canvas unavailable');
  ctx.scale(scale,scale);ctx.textBaseline='top';
  ctx.fillStyle='#fff';ctx.fillRect(0,0,sheetW,sheetH);
  ctx.fillStyle='#180b45';ctx.fillRect(0,0,sheetW,116);
  ctx.fillStyle='#f0cb6e';ctx.fillRect(left,28,44,3);ctx.font='700 11px sans-serif';ctx.fillText('ARTIFICIAL INTELLIGENCE FOR BUSINESS',left,39);
  ctx.fillStyle='#fff';ctx.font='700 29px sans-serif';ctx.fillText('My saved learning',left,57);
  ctx.fillStyle='#e7dff8';ctx.font='12px sans-serif';ctx.fillText('Chapter takeaways and private reflections',left,94);
  y=145;pageNo++;
 }
 function finish(){
  ctx.fillStyle='#d9d3e8';ctx.fillRect(left,796,right-left,1);ctx.fillStyle='#5b5270';ctx.font='10px sans-serif';ctx.fillText('Learning Playbook  |  Personal copy',left,809);
  ctx.textAlign='right';ctx.fillText(String(pageNo),right,809);ctx.textAlign='left';
  const raw=atob(cv.toDataURL('image/jpeg',.88).split(',')[1]);art.push(Uint8Array.from(raw,c=>c.charCodeAt(0)));
 }
 function splitRows(input,font){
  ctx.font=font;const rows=[], max=right-left;
  for(const para of input.replace(/\r/g,'').split('\n')){
   if(!para.trim()){rows.push('');continue;}
   let line='';
   for(const chunk of para.match(/\S+|\s+/gu)||[]){
    if(ctx.measureText(line+chunk).width<=max){if(line||chunk.trim())line+=chunk;continue;}
    if(line.trim())rows.push(line.trimEnd()); line='';
    if(!chunk.trim())continue;
    for(const c of Array.from(chunk)){
     if(line&&ctx.measureText(line+c).width>max){rows.push(line);line='';}line+=c;
    }
   }
   if(line)rows.push(line.trimEnd());
  }return rows;
 }
 function row(t,font,color,step){
  if(y+step>bottom)newPage();
  ctx.font=font;ctx.fillStyle=color;ctx.fillText(t,left,y);y+=step;
 }
 newPage();
 for(const e of entries){
  if(y+120>bottom)newPage();
  if(y>145){ctx.fillStyle='#ddd6ed';ctx.fillRect(left,y-5,right-left,1);y+=15;}
  for(const t of splitRows(e.title,'700 17px sans-serif'))row(t,'700 17px sans-serif','#3d1a76',23);
  y+=4;
  if(e.takeaways.length){
   row('Key takeaways','700 12px sans-serif','#542a9a',18);
   for(const t of e.takeaways){
    const text=(t.bullet?'•  ':'')+t.text;
    const font='12px sans-serif';
    for(const line of splitRows(text,font))row(line,font,'#2b2940',16);
    y+=5;
   }
   y+=8;
  }
  if(y+60>bottom)newPage();
  row('Saved reflections','700 12px sans-serif','#542a9a',18);
  for(const ans of e.answers){
   if(y+55>bottom)newPage();
   for(const t of splitRows(ans.label,'700 13px sans-serif'))row(t,'700 13px sans-serif','#211545',18);
   y+=4;
   for(const t of splitRows(ans.value,'14px sans-serif'))row(t,'14px sans-serif','#2b2940',19);
   y+=13;
  }
  y+=7;
 }
 finish();
 const encoder=new TextEncoder(), chunks=[], offsets=[0];let cursor=0;
 function put(a){const b=typeof a==='string'?encoder.encode(a):a;chunks.push(b);cursor+=b.length;}
 function obj(n,body,bin){offsets[n]=cursor;put(n+' 0 obj\n'+body);if(bin){put('\nstream\n');put(bin);put('\nendstream');}put('\nendobj\n');}
 put('%PDF-1.4\n');put(Uint8Array.from([37,226,227,207,211,10]));
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+art.length+' /Kids ['+art.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 for(const [i,img] of art.entries()){
  const p=3+i*3,c=p+1,x=p+2, body=encoder.encode('q\n'+sheetW+' 0 0 '+sheetH+' 0 0 cm\n/Art Do\nQ');
  obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+sheetW+' '+sheetH+'] /Resources << /XObject << /Art '+x+' 0 R >> >> /Contents '+c+' 0 R >>');
  obj(c,'<< /Length '+body.length+' >>',body);
  obj(x,'<< /Type /XObject /Subtype /Image /Width '+(sheetW*scale)+' /Height '+(sheetH*scale)+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>',img);
 }
 const xref=cursor;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}
$('downloadPdf').addEventListener('click',()=>{
 const entries=savedEntries();
 if(!entries.length){feedback='Save a reflection first, then download your PDF.';saveStatus();return;}
 try{
  const url=URL.createObjectURL(createLearningPDF(entries)),link=document.createElement('a');
  link.href=url;link.download='AI-for-Business-My-Saved-Learning.pdf';document.body.append(link);link.click();trackPlaybook('pdf-export');link.remove();setTimeout(()=>URL.revokeObjectURL(url),12000);
  feedback=Object.keys(drafts).length?'PDF downloaded. Unsaved changes were not included.':'PDF downloaded with saved answers and matching chapter takeaways.';saveStatus();
 }catch{feedback='Could not create the PDF. Your saved answers are unchanged.';saveStatus();}
});

render();persist();saveStatus();

trackPlaybook();
if(readingSection(index))trackPlaybook(readingSection(index));
