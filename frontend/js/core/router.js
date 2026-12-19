export const pages={
 dashboard:['Dashboard','home'],attendance:['Attendance','tasks'],timetable:['Timetable','calendar'],notes:['Notes','folder'],assignments:['Assignments','file'],announcements:['Announcements','broadcast'],ai:['Study assistant','spark'],profile:['Profile','user'],people:['People','user'],academics:['Academics','book'],reports:['Reports','chart'],audit:['Audit log','list'],settings:['Settings','settings']
}
const routes={student:'dashboard attendance timetable notes assignments announcements ai profile',lecturer:'dashboard attendance notes assignments announcements timetable profile',admin:'dashboard people academics timetable reports announcements audit settings profile'}
/** Allow-list the current role's destinations. */
export function allowed(role){return routes[role].split(' ')}
/** Resolve the route, retaining a protected hash across login. */
export function resolve(user){
 const id=location.hash.slice(1)
 if(!user){
 if(Object.hasOwn(pages,id))sessionStorage.setItem('return',location.hash)
 return id==='register'?'register':'login'
 }
 return allowed(user.role).includes(id)?id:'dashboard'
}
