import {h,render} from '../../ui/app.js'
/** Show a signed-in account in the shell during integration. */
export function mount({user,host}){
 render(host,h`<div class="card"><h2>${user.name}</h2><p>${user.role}</p></div>`)
 return ()=>{}
}
