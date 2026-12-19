import {h,render,field,select,empty,toast} from '../../ui/app.js'
import {act,actions,confirmAction,days,editor,title} from '../shared/tools.js'
const overlap=(a,b)=>a.start<b.finish.slice(0,5)&&a.finish>b.start.slice(0,5)
const clock=(label,name,value)=>field(label,name,'text',value,true,h`pattern="([01][0-9]|2[0-3]):[0-5][0-9]" placeholder="HH:MM"`)
const subject=(row,index='')=>row?.subject_id?h`<input type="hidden" name="subject${index}" value="${row.subject_id}">`:field((row?.subject||'Subject')+' · subject ID','subject'+index,'text','',true,h`inputmode="numeric" pattern="[1-9][0-9]*"`)
/** Check locally known conflicts before posting individual periods. */
export async function timetable(ctx){
 const {api,host,refresh}=ctx,[classes,rows]=await Promise.all([api('/classes'),api('/timetable')])
 if(!classes.length)return render(host,empty('Create a class before scheduling.',h`<a href="#academics">Open academics</a>`))
 const current=classes.find(c=>c.id==sessionStorage.scheduleClass)||classes[0]
 const periods=day=>rows.filter(r=>r.class_name===current.name&&r.weekday==day).sort((a,b)=>a.start.localeCompare(b.start))
 render(host,h`<div class="row">${select('Class','class',classes,current.id)}${act('print','Print')}</div><small>Use the subject ID from your campus records. Lecturer conflicts can only be checked where a matching lecturer is known.</small><div class="columns plannerGrid">${days.map((day,n)=>{
 const slots=periods(n+1)
 return h`<section class="card stack">${title(day)}${slots.length?slots.map(r=>h`<div class="line"><span>${r.start} – ${r.finish}<br><strong>${r.is_break?'Break':r.subject}</strong><br><small>${r.lecturer}</small></span>${act('remove','Delete',r.id,'danger')}</div>`):h`<small>No periods</small>`}<div class="row">${act('add','Period',n+1,'outline','plus')}${act('break','Break',n+1)}${slots.length?act('copy','Copy day',n+1):''}</div></section>`
 })}</div>`)
 host.querySelector('[name=class]').onchange=e=>{sessionStorage.scheduleClass=e.target.value;refresh()}
 function validate(slot,teacher){
 if(slot.start>=slot.finish)throw new Error('End time must be after start time.')
 if(rows.some(r=>r.weekday==slot.weekday&&overlap(slot,r)&&(r.class_name===current.name||teacher&&r.lecturer===teacher)))throw new Error('The class or lecturer already has a period at '+slot.start+'.')
 }
 const save=body=>api('/timetable',{body})
 function add(day,pause){
 editor(days[day-1]+' · '+(pause?'Break':'New period'),h`${pause?'':subject()}${clock('Start','start','09:00')}${clock('End','finish','10:00')}`,'Save period',async data=>{
 const slot={class_id:current.id,weekday:+day,is_break:pause,subject_id:pause?null:+data.subject,start:data.start,finish:data.finish}
 validate(slot,pause?null:rows.find(r=>r.subject_id==slot.subject_id)?.lecturer)
 await save(slot);refresh();toast('Period saved.')
 })
 }
 actions(ctx,{print:()=>window.print(),add:d=>add(d,false),break:d=>add(d,true),remove:id=>{
 const r=rows.find(r=>r.id==id)
 confirmAction('Delete period',days[r.weekday-1]+' · '+r.start+' · '+(r.subject||'Break'),async()=>{await api('/timetable/'+id+'/delete',{body:{}});refresh();toast('Period removed.')})
 },copy:day=>{
 const source=periods(day)
 editor('Copy '+days[day-1],h`${select('Destination day','day',days.map((name,n)=>({id:n+1,name})).filter(x=>x.id!=day))}${source.map((r,n)=>r.is_break?'':subject(r,n))}`,'Copy periods',async data=>{
 const slots=source.map((r,n)=>{
 const slot={class_id:current.id,weekday:+data.day,is_break:!!r.is_break,subject_id:r.is_break?null:+data['subject'+n],start:r.start.slice(0,5),finish:r.finish.slice(0,5)}
 validate(slot,r.lecturer);return slot
 })
 let count=0
 try{for(const slot of slots){await save(slot);count++}}catch(err){if(!count)throw err;refresh();toast(count+' copied. Check remaining periods. '+err.message);return}
 refresh();toast('Day copied.')
 })
 }})
}
