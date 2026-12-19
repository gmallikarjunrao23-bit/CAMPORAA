import {h,render,i,field,select,send,submit,toast,tool,button} from '../../ui/app.js'
import {modes} from '../../ui/controls.js'
import {remember} from '../../core/auth.js'
import {allowed} from '../../core/router.js'
/** Public student registration and shared sign-in. */
export function mount({root,id,api,signal}){
 const join=id==='register'
 root.addEventListener("input",e=>e.target.toggleAttribute("data-filled",!!e.target.value),{signal})
 render(root,h`<main class="auth">
 <div class="brandPane"><a class="mark" href="./"><img width="38" height="38" alt="" src="assets/brand/orbit.svg">CAMPORA</a>
 <div class="art"><img src="assets/3d/core.svg" width="240" height="240" alt=""></div>
 <div class="slogan">Your Campus.<br>One Smart Platform.</div></div>
 <div class="entry"><div class="between"><a href="./">${i('left',16)} Back home</a>${modes()}</div>
 <form class="stack" novalidate>
 <div><div class="caption">${join?'Student registration':'Campus portal'}</div><h1 tabindex="-1">${join?'Create your account':'Welcome back'}</h1>
 <p>${join?'Choose the class you are enrolled in.':'Sign in with your college account.'}</p></div>
 ${join?field('Full name','name','text','',true,h`autocomplete="name" maxlength="100"`):''}
 ${field('Email address','email','email','',true,h`autocomplete="username" inputmode="email"`)}
 <div class="password">${field('Password','password','password','',true,join?h`minlength="8" autocomplete="new-password" placeholder="At least 8 characters"`:h`autocomplete="current-password"`)}${tool('show','eye','Show password')}</div>
 ${join?h`<div class="classes" aria-live="polite">Loading classes…</div>`:''}
 ${send(join?'Create account':'Log in')}
 <p class="swap">${join?'Already registered?':'New student?'} <a href="${join?'#login':'#register'}">${join?'Log in':'Create an account'}</a></p>
 </form><small>Made for diploma colleges</small></div></main>`)
 const form=root.querySelector('form'),show=form.querySelector('[data-do=show]'),pass=form.elements.password
 const submitter=form.querySelector('[type=submit]')
 show.onclick=()=>{pass.type=pass.type==='text'?'password':'text';show.title=pass.type==='text'?'Hide password':'Show password';show.setAttribute('aria-label',show.title)}
 async function classes(){
 const slot=form.querySelector('.classes')
 submitter.disabled=true
 try{const rows=await api('/classes')
 if(!rows.length)throw new Error('No classes are available. Ask your college to add one.')
 render(slot,select('Class','class_id',rows,'','Select your class'));submitter.disabled=false
 }catch(err){render(slot,h`<p class="bad">${err.message}</p>${button('Retry','classes')}`);slot.querySelector('button').onclick=classes}
 }
 if(join)classes()
 form.onsubmit=e=>{
 e.preventDefault()
 if(submitter.disabled)return
 submit(form,async data=>{
 data.email=data.email.trim()
 if(join){data.name=data.name.trim();data.class_id=Number(data.class_id);await api('/register',{body:data});location.hash='login';toast('Account created. Log in to continue.');return}
 const result=await api('/login',{body:data})
 remember(result)
 const dest=sessionStorage.getItem('return')?.slice(1)
 sessionStorage.removeItem('return')
 if(!signal.aborted)location.replace('#'+(allowed(result.user.role).includes(dest)?dest:'dashboard'))
 })
 }
 return ()=>{form.reset()}
}
