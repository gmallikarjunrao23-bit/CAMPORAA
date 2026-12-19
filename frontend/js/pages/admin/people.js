import {h,render,toast,empty,field,select} from '../../ui/app.js'
import {act,actions,chips,confirmAction,csv,editor,search,table} from '../shared/tools.js'
const roles=['student','lecturer','admin']
function password(){
 return h`${field('New password','password','password','',true,h`autocomplete="new-password" minlength="10"`)}<button type="button" class="outline" data-generate>Generate and show password</button>`
}
function generator(form){
 form.querySelector('[data-generate]').onclick=()=>{
 const input=form.elements.password
 input.type='text'
 input.value=Array.from(crypto.getRandomValues(new Uint8Array(20)),n=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@'[n%64]).join('')
 input.select()
 }
}
/** Search and manage the account list using supported writes only. */
export async function people(ctx){
 const {api,user,host,refresh}=ctx,[users,classes]=await Promise.all([api('/admin/users'),api('/classes')])
 const person=sessionStorage.getItem('person')||''
 sessionStorage.removeItem('person')
 let tab=Math.max(0,roles.indexOf(users.find(x=>x.name===person)?.role)),page=0,order=1,filtered=[],timer
 const selected=new Set(),size=10
 render(host,h`<div class="row">${search('Name or email')}${act('add','Add user','','primary','plus')}</div><div class="results stack"></div>`)
 const input=host.querySelector('input'),out=host.querySelector('.results')
 input.value=person
 function draw(){
 const q=input.value.trim().toLowerCase()
 filtered=users.filter(x=>x.role===roles[tab]&&(x.name+' '+x.email).toLowerCase().includes(q)).sort((a,b)=>order*a.name.localeCompare(b.name))
 const visible=filtered.slice(page*size,(page+1)*size)
 render(out,h`${chips(['Students','Lecturers','Admins'],tab,'tab')}<section class="card stack"><div class="between"><output>${filtered.length} accounts · ${selected.size} selected</output><div class="row">${act('sort',order===1?'Name A–Z':'Name Z–A')}${filtered.length?act('csv',selected.size?'Export selected':'Export CSV'):''}</div></div>
 ${visible.length?table(['Select','Name','Email','Account'],visible.map(x=>[h`<label class="check"><input type="checkbox" value="${x.id}" aria-label="Select ${x.name}" ${selected.has(x.id)?h`checked`:''}></label>`,x.name,x.email,h`<div class="row">${act('reset','Reset password',x.id)}${x.id==user.id?'':act('remove','Delete',x.id,'danger')}</div>`])):empty('No matches. Try another name or role.',act('clear','Clear search'))}
 <div class="row">${page?act('prev','Previous'):''}Page ${page+1} of ${Math.max(1,Math.ceil(filtered.length/size))}${(page+1)*size<filtered.length?act('next','Next'):''}</div></section>`)
 }
 const reset=()=>{selected.clear();page=0;draw()}
 input.oninput=()=>{clearTimeout(timer);timer=setTimeout(reset,200)}
 out.onchange=e=>{const el=e.target;el.checked?selected.add(+el.value):selected.delete(+el.value);draw();out.querySelector('input[value="'+el.value+'"]')?.focus()}
 const find=id=>users.find(x=>x.id==id)
 actions(ctx,{tab:n=>{tab=+n;input.value='';reset()},clear:()=>{input.value='';reset()},sort:()=>{order*=-1;draw()},next:()=>{page++;draw()},prev:()=>{page--;draw()},csv:()=>csv('accounts',[['Name','Email','Role'],...filtered.filter(x=>!selected.size||selected.has(x.id)).map(x=>[x.name,x.email,x.role])]),
 add:()=>{
 const role=roles[tab]
 const form=editor('Add '+role,h`${field('Full name','name')}${field('Email','email','email')}${role==='student'?select('Class','class_id',classes):''}${password()}`,'Create '+role,async data=>{
 await api('/admin/users',{body:{...data,role,class_id:Number(data.class_id)||null}});refresh();toast('Account created.')
 })
 generator(form)
 },
 reset:id=>generator(editor('Reset password for '+find(id).name,password(),'Reset password',async body=>{await api('/admin/users/'+id+'/password',{body});toast('Password changed.')})),
 remove:id=>confirmAction('Delete '+find(id).name,'This permanently removes '+find(id).email+'. You cannot undo this.',async()=>{await api('/admin/users/'+id+'/delete',{body:{}});refresh();toast('User deleted.')})})
 draw()
 return ()=>clearTimeout(timer)
}
