import {h,i,render,toast,empty,send,submit} from '../../ui/app.js'
import {badge} from '../../ui/controls.js'
import {act,actions,search,fmt,chips,editor,dropzone,attach,download,calendars,line,title,stat,countdown,cutoff,textArea,confirmAction} from '../shared/tools.js'
import {schedule,announcements,timetable,profile} from '../shared/index.js'
import {attendance,percent,totals,plan,ringStat} from './attendance.js'

const pending=a=>!a.submitted
function status(a){return a.submitted?'sent':cutoff(a.deadline)<Date.now()?'late':'pending'}
async function dashboard(ctx){
 const {host,api,user}=ctx
 const [att,week,tasks,notices]=await Promise.all(['/me/attendance','/timetable','/assignments','/announcements'].map(k=>api(k)))
 const [p,t]=totals(att.subjects),waiting=tasks.filter(pending).sort((a,b)=>cutoff(a.deadline)-cutoff(b.deadline))
 function draw(){
 const now=new Date(),hour=now.getHours(),today=week.filter(r=>+r.weekday===now.getDay()).sort((a,b)=>a.start.localeCompare(b.start))
 const next=today.find(x=>!x.is_break&&x.start.slice(0,5)>now.toTimeString().slice(0,5))
 const mins=next?+next.start.slice(0,2)*60+Number(next.start.slice(3,5))-hour*60-now.getMinutes():0
 render(host,h`<section class="welcome"><div><div class="caption">${now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</div><h2>Good ${hour<12?'morning':hour<17?'afternoon':'evening'}, ${user.name.split(' ')[0]}</h2><p>${plan(p,t)}</p><a href="#attendance">View details ${i('arrow',16)}</a></div>${ringStat(p,t)}</section>
 <div class="tiles">${stat('Attendance',t?percent(p,t)+'%':'—','tasks','attendance')}${stat('Pending tasks',waiting.length,'file','assignments')}${stat('Unread notices',notices.filter(x=>!x.seen).length,'bell','announcements')}${stat('Next class',next?mins+' min':'None today','clock','timetable')}</div>
 <div class="columns"><section class="card">${title('Today’s classes',h`<a href="#timetable">Full week</a>`)}${schedule(today)}</section>
 <section class="card">${title('Due soon',h`<a href="#assignments">View all</a>`)}${waiting.length?waiting.slice(0,4).map(a=>line(a.title,h`<span class="badge ${status(a)}">${countdown(a.deadline)}</span>`)):h`<p>Nothing due. Enjoy it.</p>`}</section></div>
 <div class="card">${title('Latest announcements',h`<a href="#announcements">Read all</a>`)}${notices.length?notices.slice(0,3).map(n=>line(n.title,fmt(n.created))):'No announcements yet.'}</div>
 <div class="row quick"><a href="#ai">${i('spark')} Ask AI</a><a href="#notes">${i('folder')} Open notes</a><a href="#assignments">${i('upload')} Submit assignment</a></div>`)
 }
 draw();const timer=setInterval(()=>{if(!host.contains(document.activeElement))draw()},60000)
 return ()=>clearInterval(timer)
}
function highlight(text,q){
 const n=text.toLowerCase().indexOf(q.toLowerCase())
 return n<0||!q?text:h`${text.slice(0,n)}<mark>${text.slice(n,n+q.length)}</mark>${text.slice(n+q.length)}`
}
async function notes(ctx){
 const data=await ctx.api('/notes'),host=ctx.host
 const subjects=['All',...new Set(data.map(x=>x.subject))]
 let tab=0,alpha=false,list=false,timer
 render(host,h`<div class="row">${search('Search notes')}${act('sort','Newest','','outline','sort')}${act('view','List','','outline','list')}</div><div class="subjects"></div><div class="resultsArea" aria-live="polite"></div>`)
 const input=host.querySelector('input')
 function draw(){
 const q=input.value.trim()
 render(host.querySelector('.subjects'),chips(subjects,tab,'tab'))
 const rows=data.filter(x=>(!tab||x.subject===subjects[tab])&&(x.title+' '+x.subject).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>alpha?a.title.localeCompare(b.title):b.uploaded.localeCompare(a.uploaded))
 render(host.querySelector('.resultsArea'),rows.length?h`<div class="${list?'stack':'tiles'}">${rows.map(r=>h`<article class="card ${list?'row':'stack'}"><span class="tile">${i('file')}</span><div class="grow"><h3>${highlight(r.title,q)}</h3><small>${r.subject} · ${fmt(r.uploaded)}</small></div>${act('download','Download',r.id,'outline','download')}</article>`)}</div>`:empty(data.length?'No matches. Try another subject.':'Notes appear after your lecturer uploads them.'))
 }
 draw()
 input.oninput=()=>{clearTimeout(timer);timer=setTimeout(draw,200)}
 actions(ctx,{tab:n=>{tab=+n;draw()},sort:(_,b)=>{alpha=!alpha;b.textContent=alpha?'A to Z':'Newest';draw()},view:(_,b)=>{list=!list;b.textContent=list?'Grid':'List';draw()},download:(id,b)=>download(ctx,'/notes/'+id+'/file',b)})
 return ()=>clearTimeout(timer)
}
async function assignments(ctx){
 const rows=await ctx.api('/assignments'),keys=['all','pending','sent','late']
 let tab=0
 function draw(){
 const filtered=k=>rows.filter(r=>k==='all'||status(r)===k)
 const list=filtered(keys[tab])
 render(ctx.host,h`${chips(['All','Pending','Submitted','Overdue'].map((s,n)=>s+' ('+filtered(keys[n]).length+')'),tab,'tab')}
 <p>Late submissions and replacements are subject to college policy. The server confirms acceptance.</p>
 ${list.length?list.map(a=>h`<section class="card stack"><div class="between"><h2>${a.title}</h2>${badge(status(a))}</div><small>${a.subject} · Due ${a.deadline} · ${countdown(a.deadline)}</small><details><summary>Instructions</summary><p class="prose">${a.details}</p></details><ol class="timeline"><li>Assigned</li><li>${a.submitted?'Submitted '+a.submitted:'Awaiting submission'}</li></ol>${act('submit',a.submitted?'Resubmit':'Submit assignment',a.id,'primary','upload')}</section>`):empty('No assignments in this group.')}`)
 }
 draw()
 actions(ctx,{tab:n=>{tab=+n;draw()},submit:id=>{
 const a=rows.find(x=>x.id==id)
 const form=editor(a.title,dropzone(),a.submitted?'Replace submission':'Submit',async()=>{
 await upload((file,progress)=>{const body=new FormData();body.append('file',file);return ctx.api('/assignments/'+id+'/submit',{body,progress})})
 ctx.refresh();toast('Assignment submitted.')
 })
 const upload=attach(form)
 }})
}
function ai(ctx){
 const {host,api,user,signal}=ctx,key='chat.'+user.id
 let history=JSON.parse(sessionStorage.getItem(key)||'[]'),last='',timer
 const prompts=['Explain a difficult topic','Quiz me on algebra','Help me plan revision']
 render(host,h`<div class="chat card stack"><div class="between"><small>AI can make mistakes. Check answers against your notes.</small>${act('clear','Clear chat')}</div><div class="thread stack" role="log"></div><div class="row suggestions">${prompts.map((x,n)=>act('prompt',x,n))}</div><form novalidate class="stack">${textArea('Your question','question',1000)}${send('Ask AI')}</form></div>`)
 const thread=host.querySelector('.thread'),form=host.querySelector('form'),q=form.elements.question
 function draw(){
 render(thread,history.map(([ask,answer],n)=>h`<div class="messages stack"><span class="ask">${ask}</span><span class="answer prose">${answer}</span></div><div class="row">${act('copy','Copy',n)}${act('again','Regenerate',n)}</div>`))
 host.querySelector('.suggestions').hidden=!!history.length
 thread.scrollTop=thread.scrollHeight
 }
 draw()
 form.onsubmit=e=>{e.preventDefault();submit(form,async({question})=>{
 if(!navigator.onLine)throw new Error('You’re offline. Reconnect to ask a question.')
 last=question.trim()
 const progress=document.createElement('p');progress.textContent='Thinking…';thread.append(progress);thread.scrollTop=thread.scrollHeight
 let answer
 try{({answer}=await api('/ai',{body:{question:last}}))}catch(err){if(err.status===429)throw new Error('Too many questions. Wait a minute and try again.');if(err.status===503)throw new Error('AI unavailable. '+err.message);throw err}finally{progress.remove()}
 history.push([last,answer]);history=history.slice(-25);sessionStorage.setItem(key,JSON.stringify(history));q.value='';draw()
 clearInterval(timer)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.body.classList.contains('reduce')){
 const out=[...thread.querySelectorAll('.answer')].at(-1),words=answer.split(/(\s+)/);let n=0;out.textContent=''
 timer=setInterval(()=>{n+=4;out.textContent=words.slice(0,n).join('');thread.scrollTop=thread.scrollHeight;if(n>=words.length)clearInterval(timer)},28)
 }
 })}
 actions(ctx,{prompt:n=>{q.value=prompts[n];q.focus()},copy:async n=>{await navigator.clipboard.writeText(history[n][1]);toast('Answer copied.')},again:n=>{q.value=history[n][0];form.requestSubmit()},clear:()=>confirmAction('Clear chat','Remove this tab’s study history?',()=>{clearInterval(timer);history=[];sessionStorage.removeItem(key);draw()})})
 signal.addEventListener('abort',()=>clearInterval(timer))
}
const screens={dashboard,attendance,timetable,notes,assignments,announcements,ai,profile}
/** Mount the authorized student page. */
export async function mount(ctx){
 calendars(ctx)
 return await screens[ctx.id](ctx)||(()=>{})
}
