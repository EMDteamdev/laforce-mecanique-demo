/* Laforce Mécanique — module de réservation (maquette)
   Démo locale : heures et rendez-vous lus dans lf-store.js (gardés dans ce navigateur, voir gestion.html),
   aucune donnée envoyée. À brancher sur le vrai agenda à l'intégration. */
(function(){
  const CFG=window.LF_CONFIG||{};
  const SERVICES=CFG.services||[
    {id:'diag',n:'Diagnostic',d:60},{id:'freins',n:'Freins',d:90},{id:'entretien',n:'Entretien et vidange',d:45},
    {id:'susp',n:'Suspension',d:90},{id:'pneus',n:'Pneus',d:45},{id:'echap',n:'Échappement',d:60},{id:'autre',n:'Autre',d:60}];
  const HOURS=CFG.hours||['8:00','9:00','10:00','11:00','13:00','14:00','15:00','16:00'];
  const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const JOURS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
  const JL=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
  const css=`
.bk{--r:var(--bk-radius,18px);font-family:var(--bk-font,system-ui);color:var(--bk-txt,#eee);background:var(--bk-bg,#111);border:1px solid var(--bk-line,#333);border-radius:var(--r);overflow:hidden;text-align:left}
.bk *{box-sizing:border-box}
.bk-top{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 22px;border-bottom:1px solid var(--bk-line)}
.bk-steps{display:flex;gap:6px;flex-wrap:wrap}
.bk-steps span{font:500 10.5px/1 var(--bk-mono,monospace);letter-spacing:.06em;text-transform:uppercase;padding:7px 10px;border-radius:99px;color:var(--bk-mut);box-shadow:inset 0 0 0 1px var(--bk-line)}
.bk-steps span.on{color:var(--bk-acc-ink);background:var(--bk-acc);box-shadow:none}
.bk-steps span.done{color:var(--bk-acc);box-shadow:inset 0 0 0 1px var(--bk-acc)}
.bk-demo{font:400 10px var(--bk-mono,monospace);color:var(--bk-mut);text-transform:uppercase;letter-spacing:.06em}
.bk-sec{padding:20px 22px;border-bottom:1px solid var(--bk-line)}
.bk-lab{font:500 10.5px var(--bk-mono,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--bk-mut);margin-bottom:12px;display:flex;justify-content:space-between;align-items:center}
.bk-chips{display:flex;flex-wrap:wrap;gap:8px}
.bk-chip{height:40px;padding:0 15px;border-radius:99px;border:0;background:transparent;color:var(--bk-txt);box-shadow:inset 0 0 0 1.5px var(--bk-line);font:500 14px var(--bk-font);cursor:pointer;transition:all .2s}
.bk-chip:hover{box-shadow:inset 0 0 0 1.5px var(--bk-mut)}
.bk-chip.on{background:var(--bk-acc);color:var(--bk-acc-ink);box-shadow:none}
.bk-chip small{opacity:.65;margin-left:6px;font-size:12px}
.bk-grid{display:grid;grid-template-columns:1.15fr 1fr}
.bk-cal{padding:20px 22px;border-right:1px solid var(--bk-line)}
.bk-mh{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.bk-mh b{font:700 22px var(--bk-font);text-transform:capitalize}
.bk-nav{display:flex;gap:6px}
.bk-nav button{width:36px;height:36px;border-radius:50%;border:0;background:transparent;color:var(--bk-txt);box-shadow:inset 0 0 0 1.5px var(--bk-line);cursor:pointer;font-size:15px;transition:all .2s}
.bk-nav button:hover:not(:disabled){box-shadow:inset 0 0 0 1.5px var(--bk-acc);color:var(--bk-acc)}
.bk-nav button:disabled{opacity:.3;cursor:default}
.bk-wd,.bk-days{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.bk-wd span{font:700 13px var(--bk-mono,monospace);text-transform:uppercase;color:var(--bk-txt);opacity:.8;text-align:center;padding:6px 0}
.bk-d{aspect-ratio:1;border:0;border-radius:10px;background:transparent;color:var(--bk-txt);font:700 19px var(--bk-font);cursor:pointer;position:relative;transition:background .2s,box-shadow .2s,transform .2s}
.bk-d.av{background:var(--bk-txt);color:#121110;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}
.bk-d:hover:not(:disabled){background:var(--bk-acc);color:var(--bk-acc-ink);box-shadow:none;transform:translateY(-2px)}
.bk-d:disabled{color:var(--bk-mut);opacity:.55;font-weight:500;font-size:16px;cursor:default}
.bk-d.today:not(.av){box-shadow:inset 0 0 0 1.5px var(--bk-line)}
.bk-d.av.today{box-shadow:inset 0 0 0 3px var(--bk-acc)}
.bk-d.on{background:var(--bk-acc);color:var(--bk-acc-ink);box-shadow:none}
.bk-slots{padding:20px 22px;display:flex;flex-direction:column}
.bk-sl{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.bk-s{height:46px;border-radius:12px;border:0;background:transparent;color:var(--bk-txt);box-shadow:inset 0 0 0 1.5px var(--bk-line);font:600 15px var(--bk-font);cursor:pointer;transition:all .2s}
.bk-s:hover:not(:disabled){box-shadow:inset 0 0 0 1.5px var(--bk-acc);color:var(--bk-acc)}
.bk-s:disabled{text-decoration:line-through;opacity:.35;cursor:default}
.bk-s.on,.bk-s.on:hover:not(:disabled){background:var(--bk-acc);color:var(--bk-acc-ink);box-shadow:none}
.bk-empty{color:var(--bk-txt);opacity:.75;font-size:14.5px;line-height:1.5;padding:10px 0}
.bk-form{display:grid;grid-template-columns:1fr 1fr;gap:16px 12px}
.bk-form label{display:flex;flex-direction:column;gap:7px;font:600 12.5px var(--bk-mono,monospace);letter-spacing:.06em;text-transform:uppercase;color:var(--bk-txt)}
.bk-form .full{grid-column:1/-1;min-height:0;justify-content:flex-start}
.bk-form input{height:50px;border-radius:12px;border:1px solid var(--bk-line);background:var(--bk-field,transparent);color:var(--bk-txt);padding:0 14px;font:400 16px var(--bk-font);outline:none;transition:border-color .2s,box-shadow .2s}
.bk-form input:focus{border-color:var(--bk-acc);box-shadow:0 0 0 4px var(--bk-ring,rgba(255,255,255,.08))}
.bk-form input[aria-invalid=true]{border-color:#e5484d}
.bk-foot{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:18px 22px;flex-wrap:wrap}
.bk-sum{font-size:14px;line-height:1.45;color:var(--bk-mut)}
.bk-sum b{color:var(--bk-txt);font-weight:600}
.bk-go{display:inline-flex;align-items:center;gap:10px;height:54px;padding:0 24px;border-radius:99px;border:0;background:var(--bk-acc);color:var(--bk-acc-ink);font:700 15px var(--bk-font);cursor:pointer;transition:transform .2s,box-shadow .2s,opacity .2s;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}
.bk-go:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 14px 30px -10px var(--bk-acc),inset 0 -3px 0 rgba(0,0,0,.18)}
.bk-go:disabled{opacity:.35;cursor:not-allowed}
.bk-go i{font-style:normal;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--bk-acc-ink);color:var(--bk-acc)}
.bk-legal{font-size:12px;color:var(--bk-mut);line-height:1.5;padding:0 22px 18px}
.bk-legal a{color:inherit;text-decoration:underline}
.bk-ok{padding:44px 28px;text-align:center}
.bk-ok .ck{width:74px;height:74px;border-radius:50%;margin:0 auto 20px;background:var(--bk-acc);color:var(--bk-acc-ink);display:grid;place-items:center;font-size:34px;animation:bkpop .6s cubic-bezier(.3,1.6,.5,1)}
@keyframes bkpop{from{transform:scale(.3);opacity:0}}
.bk-ok h4{font:800 28px var(--bk-font);margin-bottom:10px}
.bk-ok p{color:var(--bk-mut);line-height:1.55;max-width:420px;margin:0 auto 22px}
.bk-ok .rc{display:inline-grid;grid-template-columns:auto auto;gap:6px 18px;text-align:left;padding:16px 20px;border-radius:14px;box-shadow:inset 0 0 0 1px var(--bk-line);margin-bottom:22px;font-size:15px}
.bk-ok .rc span{color:var(--bk-mut)}
.bk-ok .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.bk-ghost{display:inline-flex;align-items:center;height:54px;padding:0 22px;border-radius:99px;border:0;background:transparent;color:var(--bk-txt);box-shadow:inset 0 0 0 1.5px var(--bk-line);font:600 15px var(--bk-font);cursor:pointer}
.bk-ghost:hover{box-shadow:inset 0 0 0 1.5px var(--bk-txt)}
@media(max-width:720px){.bk-grid{grid-template-columns:1fr}.bk-cal{border-right:0;border-bottom:1px solid var(--bk-line);padding:18px 16px}.bk-slots,.bk-sec{padding:18px 16px}.bk-top{padding:14px 16px;flex-direction:column;align-items:flex-start}.bk-form{grid-template-columns:1fr}.bk-foot{padding:16px}.bk-go{width:100%;justify-content:center}.bk-sl{grid-template-columns:repeat(3,1fr)}.bk-legal{padding:0 16px 16px}}
.bk-body{padding:26px 22px 22px;min-height:500px;animation:bkin .4s cubic-bezier(.2,.8,.2,1)}
@keyframes bkin{from{opacity:0;transform:translateY(10px)}}
.bk-q{font:800 clamp(22px,2.2vw,30px)/1.15 var(--bk-font);margin-bottom:20px;letter-spacing:-.01em}
.bk-chips.big{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.bk-chips.big .bk-chip{height:auto;min-height:74px;border-radius:14px;text-align:left;padding:12px 14px 12px 18px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:12px;background:rgba(255,255,255,.025)}
.bk-chips.big .bk-chip b{display:block;font:700 17px/1.2 var(--bk-font)}
.bk-chips.big .bk-chip small{display:block;margin:4px 0 0;font-size:13.5px;line-height:1.3;opacity:.68}
.bk-chips.big .bk-chip i{font-style:normal;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;box-shadow:inset 0 0 0 1.5px var(--bk-line);transition:transform .25s,background .2s,box-shadow .2s}
.bk-chips.big .bk-chip:hover,.bk-chips.big .bk-chip:focus-visible{box-shadow:inset 0 0 0 1.5px var(--bk-acc);background:rgba(232,56,64,.09)}
.bk-chips.big .bk-chip:hover i,.bk-chips.big .bk-chip.on i{background:var(--bk-acc);color:var(--bk-acc-ink);box-shadow:none;transform:translateX(3px)}
.bk-chips.big .bk-chip:active{transform:scale(.985)}
.bk-chips.big .bk-chip.on{background:rgba(232,56,64,.16);color:var(--bk-txt);box-shadow:inset 0 0 0 2px var(--bk-acc)}
.bk-chips.big .bk-chip:last-child:nth-child(odd){grid-column:1/-1}
.bk-calw{max-width:460px}
.bk-sl.wide{grid-template-columns:repeat(4,1fr);max-width:560px}.bk-sl.wide .bk-s{height:58px;font-size:17px}
.bk-steps span[data-st]{cursor:pointer}.bk-steps span[data-st]:hover{color:var(--bk-txt);box-shadow:inset 0 0 0 1px var(--bk-txt)}
.bk-sum{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.bk-back{height:44px;padding:0 16px;border-radius:99px;border:0;background:transparent;color:var(--bk-txt);box-shadow:inset 0 0 0 1.5px var(--bk-line);font:600 14px var(--bk-font);cursor:pointer}
.bk-back:hover{box-shadow:inset 0 0 0 1.5px var(--bk-txt)}
.bk-of{font-size:13px;color:var(--bk-mut)}
@media(max-width:720px){.bk-body{padding:20px 16px;min-height:0}.bk-chips.big{grid-template-columns:1fr}.bk-chips.big{gap:8px}.bk-chips.big .bk-chip{min-height:62px;padding:10px 12px 10px 16px}.bk-chips.big .bk-chip b{font-size:16px}.bk-chips.big .bk-chip small{font-size:13px}.bk-sl.wide{grid-template-columns:repeat(2,1fr)}}
@media(prefers-reduced-motion:reduce){.bk *{animation:none!important;transition:none!important}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  const pad=n=>String(n).padStart(2,'0');
  const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  /* Plages prises et heures d'ouverture : lues dans les données partagées avec l'espace garage (lf-store.js). */
  const taken=(d,h)=>window.LF?LF.taken(d,h):false;
  const hrs=d=>window.LF?LF.slots(d):HOURS;
  const open=d=>window.LF?LF.day(d).o:(d.getDay()>0&&d.getDay()<6);

  function mount(el){
    const today=new Date();today.setHours(0,0,0,0);
    const max=new Date(today);max.setDate(max.getDate()+60);
    const S={svc:null,view:new Date(today.getFullYear(),today.getMonth(),1),day:null,hour:null,done:false};
    function avail(d){if(d<=today||d>max||!open(d))return false;return hrs(d).some(h=>!taken(d,h))}
    function render(){
      if(S.done)return renderOk();
      const reach=!S.svc?1:!S.day?2:!S.hour?3:4;if(!S.step||S.step>reach)S.step=reach;const step=S.step;
      const y=S.view.getFullYear(),m=S.view.getMonth(),first=new Date(y,m,1).getDay(),nd=new Date(y,m+1,0).getDate();
      const sv=SERVICES.find(s=>s.id===S.svc);let body;
      if(step===1)body=`<div class="bk-q">Qu’est-ce qui se passe avec votre auto?</div><div class="bk-chips big">${SERVICES.map(s=>`<button type="button" class="bk-chip${S.svc===s.id?' on':''}" data-s="${s.id}"><span><b>${s.n}</b>${s.t?`<small>${s.t}</small>`:''}</span><i aria-hidden="true">→</i></button>`).join('')}</div>`;
      else if(step===2){let days='';for(let i=0;i<first;i++)days+='<span></span>';
        for(let i=1;i<=nd;i++){const d=new Date(y,m,i),a=avail(d),on=S.day&&key(S.day)===key(d);
          days+=`<button type="button" class="bk-d${a?' av':''}${on?' on':''}${key(d)===key(today)?' today':''}" data-d="${i}" ${a?'':'disabled'} aria-label="${JL[d.getDay()]} ${i} ${MOIS[m]}${a?'':' — indisponible'}">${i}</button>`}
        const canPrev=S.view>new Date(today.getFullYear(),today.getMonth(),1),canNext=new Date(y,m+1,1)<=max;
        body=`<div class="bk-q">Quel jour vous arrange?</div><div class="bk-calw"><div class="bk-mh"><b>${MOIS[m]} ${y}</b><div class="bk-nav"><button type="button" data-nav="-1" ${canPrev?'':'disabled'} aria-label="Mois précédent">←</button><button type="button" data-nav="1" ${canNext?'':'disabled'} aria-label="Mois suivant">→</button></div></div>
          <div class="bk-wd">${['D','L','M','M','J','V','S'].map(x=>`<span>${x}</span>`).join('')}</div><div class="bk-days">${days}</div><p class="bk-empty">Les journées en blanc ont des places.</p></div>`}
      else if(step===3)body=`<div class="bk-q">À quelle heure, ${JL[S.day.getDay()]} ${S.day.getDate()} ${MOIS[S.day.getMonth()]}?</div><div class="bk-sl wide">`+hrs(S.day).map(h=>`<button type="button" class="bk-s${S.hour===h?' on':''}" data-h="${h}" ${taken(S.day,h)?'disabled aria-label="'+h+' — pris"':''}>${h.replace(':',' h ')}</button>`).join('')+'</div>';
      else body=`<div class="bk-q">Comment on vous rejoint?</div><form class="bk-form" novalidate>
          <label>Nom<input name="nom" autocomplete="name" placeholder="Votre nom" required value="${S.fNom||''}"></label>
          <label>Téléphone<input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="450 555-0123" required value="${S.fTel||''}"></label>
          <label class="full">Votre véhicule (année, marque, modèle)<input name="veh" placeholder="Ex. 2018 Honda Civic" required value="${S.fVeh||''}"></label></form>
          <p class="bk-legal" style="padding:14px 0 0">En confirmant, vous acceptez que Laforce Mécanique utilise ces renseignements pour gérer votre rendez-vous. <a href="politique-confidentialite.html">Politique de confidentialité</a></p>`;
      el.innerHTML=`<div class="bk" role="region" aria-label="Réserver un rendez-vous">
        <div class="bk-top"><div class="bk-steps">${['Service','Date','Heure','Coordonnées'].map((t,i)=>`<span class="${i+1===step?'on':i+1<=reach?'done':''}" ${i+1<=reach&&i+1!==step?`data-st="${i+1}" role="button" tabindex="0"`:''}>${i+1} · ${t}</span>`).join('')}</div><span class="bk-demo">${CFG.note||'Démo · horaires à confirmer'}</span></div>
        <div class="bk-body">${body}</div>
        <div class="bk-foot"><div class="bk-sum">${step>1?'<button type="button" class="bk-back" data-back>← Retour</button>':''}<span>${sv?`<b>${sv.n}</b>`:'Étape 1 de 4'}${S.day?` · <b>${JOURS[S.day.getDay()]} ${S.day.getDate()} ${MOIS[S.day.getMonth()]}</b>`:''}${S.hour?` à <b>${S.hour.replace(':',' h ')}</b>`:''}</span></div>
          ${step===4?'<button type="button" class="bk-go" data-go>Confirmer le rendez-vous <i>→</i></button>':(step>1?`<span class="bk-of">Étape ${step} de 4</span>`:'')}</div>
      </div>`;
      const keep=()=>{const f=el.querySelector('.bk-form');if(f){S.fNom=f.elements.nom.value;S.fTel=f.elements.tel.value;S.fVeh=f.elements.veh.value}};
      el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.svc=b.dataset.s;S.step=2;render()});
      el.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{S.view=new Date(y,m+ +b.dataset.nav,1);render()});
      el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{S.day=new Date(y,m,+b.dataset.d);S.hour=null;S.step=3;render()});
      el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{S.hour=b.dataset.h;S.step=4;render();const f=el.querySelector('input[name=nom]');f&&f.focus({preventScroll:true})});
      el.querySelectorAll('[data-st]').forEach(b=>{const g=()=>{keep();S.step=+b.dataset.st;render()};b.onclick=g;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g()}}});
      const bb=el.querySelector('[data-back]');if(bb)bb.onclick=()=>{keep();S.step=step-1;render()};
      const fire=k=>el.dispatchEvent(new CustomEvent('lfstep',{bubbles:true,detail:{step:k}}));
      const fm=el.querySelector('.bk-form'),okF=()=>fm&&fm.elements.nom.value.trim()&&fm.elements.tel.value.replace(/\D/g,'').length>=10&&fm.elements.veh.value.trim().length>=3;
      fire(reach<4?reach-1:(okF()||(S.fNom&&(S.fTel||'').replace(/\D/g,'').length>=10&&(S.fVeh||'').trim().length>=3))?4:3);
      if(fm)fm.addEventListener('input',()=>fire(okF()?4:3));
      const go=el.querySelector('[data-go]');if(go)go.onclick=()=>{
        let ok=true;['nom','tel','veh'].forEach(n=>{const i=fm.elements[n];const bad=n==='tel'?i.value.replace(/\D/g,'').length<10:n==='veh'?i.value.trim().length<3:!i.value.trim();i.setAttribute('aria-invalid',bad);if(bad&&ok){i.focus();ok=false}});
        if(!ok)return;keep();S.nom=fm.elements.nom.value.trim();
        if(window.LF){if(LF.taken(S.day,S.hour)){S.hour=null;S.step=3;render();return}const sv0=SERVICES.find(x=>x.id===S.svc);LF.add({date:LF.key(S.day),h:S.hour,svc:sv0?sv0.n:S.svc,nom:S.nom,tel:S.fTel.trim(),veh:S.fVeh.trim(),source:'site'})}
        S.done=true;render()};
    }
    function renderOk(){
      const sv=SERVICES.find(s=>s.id===S.svc),[hh,mm]=S.hour.split(':').map(Number);
      const st=new Date(S.day);st.setHours(hh,mm);const en=new Date(st.getTime()+sv.d*60000);
      const f=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+pad(d.getHours())+pad(d.getMinutes())+'00';
      const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Laforce Mecanique//Demo//FR','BEGIN:VEVENT','UID:'+Date.now()+'@laforce-demo','DTSTAMP:'+f(new Date()),'DTSTART:'+f(st),'DTEND:'+f(en),'SUMMARY:Laforce Mécanique — '+sv.n,'DESCRIPTION:Rendez-vous au garage (démo).','END:VEVENT','END:VCALENDAR'].join('\r\n');
      const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
      el.innerHTML=`<div class="bk"><div class="bk-ok"><div class="ck">✓</div><h4>C’est noté, ${S.nom.split(' ')[0]}.</h4>
        <p>Mathieu vous confirme le rendez-vous par téléphone. Démo : aucune demande n’a réellement été envoyée.</p>
        <div class="rc"><span>Service</span><b>${sv.n}</b><span>Véhicule</span><b data-veh></b><span>Date</span><b>${JL[S.day.getDay()]} ${S.day.getDate()} ${MOIS[S.day.getMonth()]}</b><span>Heure</span><b>${S.hour.replace(':',' h ')}</b></div>
        <div class="row"><a class="bk-go" href="${url}" download="rendez-vous-laforce.ics">Ajouter à mon calendrier <i>+</i></a><button type="button" class="bk-ghost" data-r>Modifier</button></div></div></div>`;
      el.querySelector('[data-veh]').textContent=(S.fVeh||'').trim();
      el.querySelector('[data-r]').onclick=()=>{S.done=false;S.step=4;render()};
      el.dispatchEvent(new CustomEvent('lfstep',{bubbles:true,detail:{step:5}}));
    }
    el.lfSet=id=>{S.svc=id;S.step=2;S.done=false;render()};
    render();
  }
  window.lfBook={mount,set:(id)=>document.querySelectorAll('[data-lf-book]').forEach(e=>e.lfSet&&e.lfSet(id))};
  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('[data-lf-book]').forEach(mount);
    document.querySelectorAll('[data-book]').forEach(a=>a.addEventListener('click',()=>window.lfBook.set(a.dataset.book)));
  });
})();
