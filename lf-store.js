/* Laforce Mécanique — données partagées entre le site et l'espace garage (DÉMO).
   Tout est gardé dans ce navigateur (localStorage) : rien n'est envoyé à un serveur.
   À l'intégration, ces fonctions seront branchées sur une vraie base de données avec connexion. */
(function(){
  const KH='lf_heures_v1',KR='lf_rdv_v1';
  const DEF={0:{o:false,a:'07:30',f:'17:30'},1:{o:true,a:'07:30',f:'17:30'},2:{o:true,a:'07:30',f:'17:30'},3:{o:true,a:'07:30',f:'17:30'},
             4:{o:true,a:'07:30',f:'17:30'},5:{o:true,a:'07:30',f:'17:30'},6:{o:false,a:'07:30',f:'17:30'}};
  const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
  const min=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
  const pad=n=>String(n).padStart(2,'0');
  const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const fmt=t=>{const[h,m]=t.split(':').map(Number);return h+' h'+(m?' '+pad(m):'')};

  function hours(){const h=read(KH,null),o={};for(let i=0;i<7;i++)o[i]=Object.assign({},DEF[i],h&&h[i]);return o}
  function setHours(h){return write(KH,h)}
  function day(d){return hours()[d.getDay()]}
  /* Plages offertes pour une journée : aux heures à partir de l'ouverture, pause de midi, dernière plage 1 h 30 avant la fermeture. */
  function slots(d){const j=day(d);if(!j.o)return[];const a=min(j.a),f=min(j.f),out=[];
    for(let t=a;t+60<=Math.min(720,f);t+=60)out.push(t);
    for(let t=Math.max(780,a);t+90<=f;t+=60)out.push(t);
    return out.map(t=>Math.floor(t/60)+':'+pad(t%60))}
  function rdv(){return read(KR,[])}
  function save(l){return write(KR,l)}
  function add(r){const l=rdv();r.id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);r.statut=r.statut||'nouveau';r.cree=new Date().toISOString();l.push(r);return save(l)?r:null}
  function update(id,p){const l=rdv(),r=l.find(x=>x.id===id);if(!r)return null;Object.assign(r,p);return save(l)?r:null}
  function remove(id){return save(rdv().filter(x=>x.id!==id))}
  function taken(d,h){const k=key(d);return rdv().some(r=>r.date===k&&r.h===h&&r.statut!=='annule')}
  window.LF={hours,setHours,day,slots,rdv,add,update,remove,taken,key,fmt,min,DEF};
})();
