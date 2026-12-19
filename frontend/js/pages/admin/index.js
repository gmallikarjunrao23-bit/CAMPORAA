import {h,render,toast,empty,field,select} from '../../ui/app.js'
import {announcements,profile} from '../shared/index.js'
import {act,actions,csv,dateKey,editor,line,search,stat,table,title} from '../shared/tools.js'
import {people} from './people.js'
import {timetable} from './timetable.js'
const percent=r=>r.total?Math.round(1000*r.present/r.total)/10+'%':'—'
const headers=['Student','Present','Total','Attendance']
const values=x=>[x.name,x.present,x.total,percent(x)]
// Derived from per-student totals. Missing data stays outside percentage bands.
function chart(rows){
 const bands=[0,0,0,0]
 for(const x of rows){
 const ratio=x.present/x.total
 bands[!x.total?3:ratio>=.75?0:ratio>=.6?1:2]++
 }
 return h`<section class="card stack"><h2>Attendance distribution</h2>${['75% and above','60% to under 75%','Below 60%','No records'].map((name,n)=>h`<div><div class="between"><span>${name}</span><strong>${bands[n]}</strong></div><progress aria-label="${name}" max="${rows.length||1}" value="${bands[n]}"></progress></div>`)}</section>`
}
async function dashboard({host,api}){
 const [rows,users,classes]=await Promise.all(['/admin/report','/admin/users','/classes'].map(p=>api(p)))
 const sum=k=>rows.reduce((a,x)=>a+Number(x[k]),0)
 const low=rows.filter(x=>x.total&&x.present/x.total<.75).sort((a,b)=>a.present/a.total-b.present/b.total)
 render(host,h`<section class="card welcome stack"><small>All records · ${dateKey()}</small><h2>${low.length?low.length+' below 75% attendance':sum('total')?'Everyone with records is at 75% or above':'No attendance recorded yet'}</h2><div class="row"><a class="primary" href="#reports">View report</a><a class="outline" href="#people">Manage people</a></div></section>
 <div class="tiles">${stat('Attendance',percent({total:sum('total'),present:sum('present')}),'chart','reports')}${stat('Students',users.filter(x=>x.role==='student').length,'user','people')}${stat('Lecturers',users.filter(x=>x.role==='lecturer').length,'book','people')}${stat('Classes',classes.length,'layers','academics')}</div>
 <div class="columns">${chart(rows)}<section class="card">${title('Needs attention')}${low.length?low.slice(0,10).map(x=>line(x.name,h`<span class="badge ${x.present/x.total<.6?'late':'pending'}">${percent(x)}</span>`)):h`<p>No students below the threshold.</p>`}</section></div>`)
}
async function reports(ctx){
 const {host,api}=ctx,rows=await api('/admin/report')
 let matches=rows
 render(host,h`<div class="row">${search('Filter by student')}${act('csv','Export CSV')}${act('print','Print / Save PDF','','primary')}</div><div class="report stack"></div>`)
 const draw=()=>{
 const q=host.querySelector('input').value.trim()
 matches=rows.filter(r=>r.name.toLowerCase().includes(q.toLowerCase()))
 render(host.querySelector('.report'),h`<strong>CAMPORA · Attendance report · ${dateKey()}</strong><small>All records · ${matches.length} students ${q?'· '+q:''}</small>${matches.length?h`${chart(matches)}<section class="card">${table(headers,matches.map(values))}</section>`:empty('No matching records.')}`)
 }
 draw();host.querySelector('input').oninput=draw
 actions(ctx,{csv:()=>csv('attendance-'+dateKey(),[headers,...matches.map(values)]),print:()=>window.print()})
}
async function academics(ctx){
 const {host,api,refresh}=ctx,[classes,users,periods]=await Promise.all(['/classes','/admin/users','/timetable'].map(p=>api(p)))
 const staff=users.filter(x=>x.role==='lecturer')
 render(host,h`<div class="row">${act('add','Add class','','primary','plus')}${classes.length&&staff.length?act('subject','Assign subject'):'Add a class and lecturer before assigning subjects.'}</div><div class="columns">${classes.length?classes.map(c=>{
 const names=[...new Set(periods.filter(r=>r.class_name===c.name&&!r.is_break).map(r=>r.subject+' · '+r.lecturer))]
 return h`<section class="card stack"><h2>${c.name}</h2><small>Scheduled subjects</small>${names.length?names.map(x=>line(x)):'No periods scheduled.'}</section>`
 }):empty('Create your first class.')}</div>`)
 actions(ctx,{add:()=>editor('Add class',field('Class name','name'),'Add class',async body=>{await api('/admin/classes',{body});refresh();toast('Class added.')}),subject:()=>editor('Assign subject',h`${field('Subject name','name')}${select('Class','class_id',classes)}${select('Lecturer','lecturer_id',staff)}`,'Assign',async data=>{
 const result=await api('/admin/subjects',{body:{name:data.name,class_id:+data.class_id,lecturer_id:+data.lecturer_id}})
 refresh();toast('Subject assigned.'+(result.id?' ID '+result.id:''))
 })})
}
function unavailable({host,id}){
 render(host,empty(id==='audit'?'This campus server does not provide an activity log.':'Institution settings are managed on the campus server.',h`<a class="outline" href="#dashboard">Back to dashboard</a>`))
}
const screens={dashboard,people,academics,timetable,reports,announcements,audit:unavailable,settings:unavailable,profile}
/** Mount the selected administration screen. */
export async function mount(ctx){return await screens[ctx.id](ctx)||(()=>{})}
