// Shared client. With placeholder config it runs a local DEMO mode (browser localStorage only, no real accounts).
(function(){
const demo = !window.SUPABASE_URL || window.SUPABASE_URL.startsWith("YOUR_") || !window.supabase;
window.DEMO = demo;
function mock(){
  const L=k=>JSON.parse(localStorage.getItem(k)||"null"),S=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  return {
    auth:{
      async signUp({email,password,options}){const u=L("d_users")||[];if(u.find(x=>x.email==email))return{error:{message:"User already registered"}};
        const user={id:"u"+Date.now(),email,password,meta:(options||{}).data||{}};u.push(user);S("d_users",u);S("d_sess",{user:{id:user.id,email,user_metadata:user.meta}});return{data:{},error:null}},
      async signInWithPassword({email,password}){const u=(L("d_users")||[]).find(x=>x.email==email&&x.password==password);
        if(!u)return{error:{message:"Invalid login credentials"}};S("d_sess",{user:{id:u.id,email,user_metadata:u.meta}});return{data:{},error:null}},
      async signOut(){localStorage.removeItem("d_sess");return{error:null}},
      async getSession(){return{data:{session:L("d_sess")}}}},
    from(){return{
      async insert(row){const s=L("d_sess");if(!s)return{error:{message:"Not logged in"}};const b=L("d_book")||[];b.push({...row,id:Date.now(),user_id:s.user.id,created_at:new Date().toISOString()});S("d_book",b);return{error:null}},
      select(){return{order(){const s=L("d_sess");return Promise.resolve({data:(L("d_book")||[]).filter(x=>s&&x.user_id==s.user.id).reverse(),error:null})}}}}}};
}
window.db = demo ? mock() : window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
window.getUser = async()=>{const {data}=await db.auth.getSession();return data.session?data.session.user:null};
if(demo){addEventListener("DOMContentLoaded",()=>{const b=document.createElement("div");b.textContent="DEMO MODE: data stays in this browser only";
  b.style.cssText="position:fixed;bottom:0;left:0;right:0;background:#222;color:#fff;font:12px system-ui;text-align:center;padding:4px;z-index:9";document.body.appendChild(b)})}
})();
