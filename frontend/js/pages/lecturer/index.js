import {h,render,toast,empty,field,select} from '../../ui/app.js'
import {announcements,timetable,schedule,profile} from '../shared/index.js'
import {act,actions,attach,calendar,calendars,chips,cutoff,dateKey,download,dropzone,editor,fmt,line,stat,table,textArea,title} from '../shared/tools.js'
import {attendance} from './attendance.js'
const subject=rows=>select('Subject','subject_id',rows.map(r=>({...r,name:r.name+' · '+r.class_name})),rows.length===1?rows[0].id:'')
async function dashboard({host,api,user}){
 const [subjects,rows,notes,work]=await Promise.all(['/subjects','/timetable','/notes','/assignments'].map(p=>api(p)))
 const today=rows.filter(x=>+x.weekday===new Date().getDay()).sort((a,b)=>a.start.localeCompare(b.start))
 render(host,h`<section class="card welcome stack"><small>${fmt(dateKey())}</small><h2>Welcome, ${user.name}</h2><div class="row"><a class="primary" href="#attendance">Take attendance</a><a class="outline" href="#notes">Upload notes</a><a class="outline" href="#assignments">Assignments</a><a class="outline" href="#announcements">Announce</a></div></section>
 <div class="tiles">${stat('Subjects',subjects.length,'book','attendance')}${stat('Classes today',today.filter(x=>!x.is_break).length,'calendar','timetable')}${stat('Notes',notes.length,'folder','notes')}${stat('Assignments',work.length,'file','assignments')}</div>
 <div class="columns"><section class="card">${title('Today’s classes')}${schedule(today)}</section><section class="card">${title('Your subjects')}${subjects.length?subjects.map(r=>line(r.name,r.class_name)):empty('No subjects assigned yet.')}</section></div>`)
}
async function notes(ctx){
 const {api,host,refresh}=ctx
 const [subjects,rows]=await Promise.all([api('/subjects'),api('/notes')])
 render(host,h`<section class="card">${title('Class resources',subjects.length?act('upload','Upload notes','','primary','upload'):'')}${rows.length?rows.map(n=>line(h`<strong>${n.title}</strong><br><small>${n.subject} · ${fmt(n.uploaded)}</small>`,act('file','Download',n.id))):empty('No notes uploaded yet.')}</section>`)
 actions(ctx,{file:(id,b)=>download(ctx,'/notes/'+id+'/file',b),upload:()=>{
 const form=editor('Upload notes',h`${subject(subjects)}${field('Title','title')}${dropzone(true)}`,'Upload',async data=>{
 await upload(async(file,progress)=>{
 const body=new FormData();body.append('file',file);body.append('subject_id',data.subject_id);body.append('title',data.title+' · '+file.name)
 await api('/notes',{body,progress})
 })
 refresh();toast('Notes uploaded.')
 })
 const upload=attach(form)
 }})
}
const times=(count)=>Array.from({length:count},(_,n)=>({id:String(n).padStart(2,'0'),name:String(n).padStart(2,'0')}))
async function assignments(ctx){
 const {api,host,refresh}=ctx
 const [subjects,work]=await Promise.all([api('/subjects'),api('/assignments')])
 const lists=new Map()
 render(host,h`${title('Class work',subjects.length?act('create','New assignment','','primary','plus'):'')}${work.length?work.map(a=>h`<section class="card stack">${title(a.title,act('review','Review',a.id))}<small>${a.subject} · Due ${a.deadline.replace('T',' ')}</small><p class="prose">${a.details}</p><div data-review="${a.id}">Checking submissions…</div></section>`):empty('No assignments yet.')}`)
 function review(id,filter=-1){
 const rows=lists.get(id),due=cutoff(work.find(a=>a.id==id).deadline)
 const status=r=>!r.submitted?'Pending':typeof r.submitted==='string'&&cutoff(r.submitted)>due?'Late':'Submitted'
 const labels=['All','Submitted','Pending','Late']
 const visible=rows.filter(r=>filter<=0||status(r)===labels[filter])
 render(host.querySelector('[data-review="'+id+'"]'),h`<small>${rows.filter(x=>x.submitted).length} of ${rows.length} submitted</small>${filter<0?'':h`<div class="stack">${chips(labels,filter,'filter')}${visible.length?table(['Student','Status','Submitted','File'],visible.map(r=>[r.name,status(r),typeof r.submitted==='string'?r.submitted:'—',r.submitted?act('file','Download',r.id):'—'])):h`<p>No matching students.</p>`}</div>`}`)
 }
 async function load(id){
 const rows=await api('/assignments/'+id+'/submissions')
 lists.set(id,rows)
 }
 actions(ctx,{review:async id=>{if(!lists.has(id))await load(id);review(id,0)},filter:(n,b)=>review(b.closest('[data-review]').dataset.review,+n),file:(id,b)=>download(ctx,'/submissions/'+id+'/file',b),create:()=>editor('New assignment',h`${subject(subjects)}${field('Title','title')}${textArea('Instructions','details')}${calendar('Deadline','day')}<div class="row">${select('Hour','hour',times(24),'17')}${select('Minute','minute',times(60),'00')}</div>`,'Publish',async({day,hour,minute,subject_id,...data})=>{
 const deadline=day+'T'+hour+':'+minute
 if(cutoff(deadline)<=Date.now())throw new Error('Choose a future deadline.')
 await api('/assignments',{body:{...data,subject_id:+subject_id,deadline}});refresh();toast('Assignment published.')
 })})
 for(const a of work){
 if(ctx.signal.aborted)return
 const id=String(a.id)
 try{await load(id);if(!host.querySelector('[data-review="'+id+'"] .filters'))review(id)}catch{if(!ctx.signal.aborted)host.querySelector('[data-review="'+id+'"]').textContent='Count unavailable. Select Review to retry.'}
 }
}
const screens={dashboard,attendance,timetable,notes,assignments,announcements,profile}
/** Mount lecturer tools for assigned classes. */
export async function mount(ctx){
 calendars(ctx)
 return await screens[ctx.id](ctx)||(()=>{})
}
