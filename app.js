{
// स्वराज प्रकाशनगृह: विद्यार्थ्यांसाठी पेपर आणि मालकासाठी प्रश्न टाकण्याची सोय
const $=i=>document.getElementById(i),app=$('app');
const CLS=['पहिली','दुसरी','तिसरी','चौथी','पाचवी','सहावी','सातवी'],L=['1','2','3','4'];
// c: ही परीक्षा कोणत्या इयत्तांना आहे. s: प्रत्येक पेपरमध्ये विषयवार प्रश्नसंख्या
const EX={kts:{n:'KTS / मिशन आरंभ',c:[1,2],s:{mar:['मराठी',20],mat:['गणित',20],eng:['इंग्रजी',10]}},bds:{n:'BDS',c:[1,2],s:{mat:['गणित',20],bud:['बुद्धिमत्ता',20],sci:['Science',10]}},
pra:{n:'प्रज्ञाशोध',c:[3,6],s:{mar:['मराठी',25],mat:['गणित',25],eng:['इंग्रजी',25],bud:['बुद्धिमत्ता',25]}},shi:{n:'शिष्यवृत्ती',c:[4],s:{mar:['मराठी',25],mat:['गणित',50],eng:['इंग्रजी',25],bud:['बुद्धिमत्ता',50]}},
jnv:{n:'जवाहर नवोदय विद्यालय',c:[5],s:{man:['मानसिक क्षमता चाचणी',40],mat:['गणित',20],par:['परिसर अभ्यास',20],mar:['मराठी',20]}},sai:{n:'सातारा सैनिक स्कूल',c:[5],s:{mar:['मराठी',25],mat:['गणित',50],eng:['इंग्रजी',25],bud:['बुद्धिमत्ता',25],sci:['सामान्य विज्ञान',25]}},
uch:{n:'उच्च प्राथमिक शिष्यवृत्ती',c:[7],s:{mar:['मराठी',25],mat:['गणित',50],eng:['इंग्रजी',25],bud:['बुद्धिमत्ता',50]}}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const blank=()=>({id:null,q:'',qi:null,o:['','','',''],oi:[null,null,null,null],a:null});
let S={view:'home',c:1,e:'kts',p:1,s:'mar',f:blank()};
let up=0,ask,slot;
let owner=false,ready=false,note='',msg='',busy=false,INDEX={},READY=[];const PAP={},IMG={},load={};
const pid=(c=S.c,e=S.e,p=S.p)=>`${c}_${e}_${p}`,subs=(e=S.e)=>Object.keys(EX[e].s);
const norm=a=>[...a].filter(x=>Array.isArray(x.o)).sort((x,y)=>x.t-y.t||(x.id<y.id?-1:1));
const qs=(c,e,p,s)=>(PAP[pid(c,e,p)]||[]).filter(x=>x.s==s);
const num=(c,e,p,s)=>{const v=INDEX[pid(c,e,p)]||{};return s?v[s]||0:Object.values(v).reduce((a,b)=>a+b,0)};
const plist=(c,e)=>Object.keys(INDEX).map(k=>k.split('_')).filter(([a,b,p])=>a==c&&b==e&&num(a,b,p)).map(x=>+x[2]).sort((a,b)=>a-b);
// प्रत्येक वेळी प्रश्नांचा क्रम वेगळा (विषय एकत्रच राहतात)
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const papers=()=>plist(S.c,S.e);
// साठवलेला क्रमांक काहीही असो, दिसणारा क्रमांक सलग 1, 2, 3...
const no=p=>{const a=papers(),i=a.indexOf(+p);return i<0?a.length+1:i+1};
const tot=e=>Object.values(EX[e].s).reduce((n,x)=>n+x[1],0);
const sub=()=>EX[S.e].s[S.s],where=()=>`${EX[S.e].n}, इयत्ता ${CLS[S.c-1]}, पेपर ${no(S.p)}`;
const im=(id,k,alt)=>/^[\w-]{8,64}$/.test(id||'')?`<img class="${k}" data-i="${id}" ${IMG[id]?`src="${IMG[id]}"`:''} alt="${alt}">`:'';
const okImg=d=>/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d);
// छापील पेपरची चित्रे img/ मध्ये आहेत; मालकाने नंतर टाकलेली Firestore मध्ये
const still=id=>fetch('img/'+id+'.webp').then(r=>r.ok?'img/'+id+'.webp':'',()=>'');
const pull=id=>IMG[id]?Promise.resolve():load[id]??=still(id).then(async u=>{if(u)return void(IMG[id]=u);const d=await Store.image(id);if(okImg(d))IMG[id]=d}).catch(()=>{}).finally(()=>delete load[id]);
const hydrate=()=>app.querySelectorAll('img[data-i]:not([src])').forEach(async e=>{const i=e.dataset.i;await pull(i);if(IMG[i])e.src=IMG[i]});
// नोंदणी, परवानगी आणि निकाल
const SITE='https://swarajpublicationgruh.github.io',dig=t=>String(t).replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d));
let LOCK='',ME=null,USERS=null,REC=[],RES={},find='',cf=1,pend=0;
const FREE=window.FB?.free||[],isFree=k=>!owner&&FREE.includes(k),nfree=()=>FREE.filter(k=>k.startsWith(`${S.c}_${S.e}_`)).length,PH=window.FB?.phone||'';
const free=k=>fetch('papers/'+k.replaceAll('_','-')+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>j.qs);
const WAI='<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M16 2.5A13.3 13.3 0 0 0 4.6 22.6L2.7 29.4l7-1.8A13.3 13.3 0 1 0 16 2.5Z" fill="#fff"/><path d="M16 5a10.9 10.9 0 0 0-9.2 16.7l-1.1 4.1 4.2-1.1A10.9 10.9 0 1 0 16 5Z" fill="#25d366"/><path d="M12 9.8c-.3-.6-.6-.6-.9-.6h-.7c-.3 0-.7.1-1 .5-.4.4-1.4 1.3-1.4 3.2s1.4 3.7 1.6 4c.2.2 2.7 4.3 6.6 5.8 3.3 1.3 3.9 1 4.6 1 .7-.1 2.3-1 2.6-1.9.3-.9.3-1.7.2-1.9-.1-.1-.3-.2-.7-.4l-2.6-1.2c-.3-.2-.6-.2-.9.2l-1.2 1.5c-.2.3-.5.3-.8.1-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8l.6-.7c.2-.2.2-.4.4-.6.1-.3 0-.5 0-.7L12 9.8Z" fill="#fff"/></svg>';
const contact=()=>PH?`<div class="sheet ct"><h3>संपर्क: स्वराज प्रकाशनगृह</h3><p>${ME?'परवानगी लवकर मिळण्यासाठी WhatsApp वर कळवा.':nfree()?`पहिले ${nfree()} पेपर नोंदणी केल्यावर लगेच उघडतात. पुढच्या पेपरसाठी परवानगी लागते. माहितीसाठी संपर्क करा.`:'माहितीसाठी संपर्क करा.'}</p><a class="wab" id="wa" target="_blank" rel="noopener" href="${esc(`https://wa.me/91${PH}?text=${encodeURIComponent(ME?`नमस्कार, ${ME.n} ची सराव पेपरसाठी नोंदणी केली आहे. कृपया परवानगी द्यावी.`:'नमस्कार, मला सराव पेपरबद्दल माहिती हवी आहे.')}`)}">${WAI}<span>${PH}</span></a></div>`:'';
const locked=()=>!owner&&LOCK==pid();
const when=t=>t?new Date(t).toLocaleString('mr-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'';
const rname=r=>{const [c,e,p]=r.p.split('_'),i=plist(c,e).indexOf(+p);return`${EX[e]?.n||e}, पेपर ${i<0?p:i+1}, ${r.k=='all'?'पूर्ण पेपर':EX[e]?.s[r.k]?.[0]||r.k}`};
const rmark=r=>`<b>${r.r} / ${r.m}</b>${r.x?`, ${r.x} सोडले`:''}${r.k=='all'&&r.b?'<br>'+Object.entries(r.b).map(([s,b])=>`${EX[r.p.split('_')[1]]?.s[s]?.[0]||esc(s)} ${+b[0]}/${+b[1]}`).join(', '):''}`;
const wa=x=>`https://wa.me/91${x.mo}?text=${encodeURIComponent(`🌹 स्वराज प्रकाशनगृह, कोल्हापूर 🌹\n\n${x.n} साठी सराव पेपर सुरू केले आहेत.\n\nइथे सोडवा: ${SITE}`)}`;
const ucard=x=>`<div class="it"><p><b>${esc(x.n)}</b>, इयत्ता ${CLS[x.c-1]||''}${x.ok=='stop'?' <b>(थांबवलेली)</b>':''}</p><p class="mut">${esc(x.sc)}, ${esc(x.vi)}<br>मोबाईल: ${esc(x.mo)}<br>नोंदणी: ${when(x.t)}</p><div class="row" style="margin-top:8px">${x.ok===true?`<button data-a="ures" data-v="${esc(x.id)}">${RES[x.id]?'निकाल लपवा':'निकाल पाहा'}</button><a class="btn" href="${esc(wa(x))}" target="_blank" rel="noopener">WhatsApp</a><button data-a="uno" data-v="${esc(x.id)}">परवानगी थांबवा</button>`:`<button class="go" data-a="uok" data-v="${esc(x.id)}">${x.ok?'पुन्हा परवानगी द्या':'परवानगी द्या'}</button>`}<button data-a="udel" data-v="${esc(x.id)}">काढून टाका</button></div>${RES[x.id]?`<div class="rs">${RES[x.id]=='…'?'<p>उघडत आहे…</p>':RES[x.id].map(r=>`<p>${rname(r)}: ${rmark(r)} <span class="mut">${when(r.t)}</span></p>`).join('')||'<p>अजून एकही पेपर पूर्ण केलेला नाही.</p>'}</div>`:''}</div>`;
const ulist=()=>{if(!USERS)return'<div class="sheet"><p>माहिती उघडत आहे…</p></div>';const U=USERS.filter(x=>x.c==cf),f=dig(find).trim().toLowerCase(),m=x=>!f||[x.n,x.sc,x.vi,x.mo].some(v=>dig(v).toLowerCase().includes(f)),w=U.filter(x=>x.ok===false),a=U.filter(x=>x.ok&&m(x)),yes=U.filter(x=>x.ok===true).length,by=Object.fromEntries(USERS.map(x=>[x.id,x])),rc=REC.filter(r=>(by[r.u]?.c||r.p[0])==cf);
 return`<div class="ctab">${CLS.map((n,i)=>{const l=USERS.filter(x=>x.c==i+1),v=l.filter(x=>x.ok===false).length;return`<button id="cf${i+1}" data-a="cpick" data-v="${i+1}" aria-pressed="${cf==i+1}"><b>इयत्ता ${n}</b><span>${l.length} मुले${v?`, ${v} नवीन`:''}</span></button>`}).join('')}</div><div class="sheet"><h3>${CLS[cf-1]}: परवानगीची वाट पाहणारे (${w.length})</h3>${w.length>1?`<button class="go" id="uall" data-a="uall" style="margin:10px 0 14px" ${busy?'disabled':''}>सर्व ${w.length} जणांना परवानगी द्या</button>`:''}${w.slice(0,30).map(ucard).join('')||'<p class="mut">नवीन नोंदणी नाही.</p>'}${w.length>30?`<p class="mut">आणखी ${w.length-30} जण आहेत.</p>`:''}</div><div class="sheet"><h3>${CLS[cf-1]}: अलीकडे सोडवलेले पेपर</h3>${rc.map(r=>`<div class="it"><p><b>${esc(by[r.u]?.n||'नाव सापडले नाही')}</b> <span class="mut">${when(r.t)}</span></p><p>${rname(r)}: ${rmark(r)}</p></div>`).join('')||'<p class="mut">अलीकडे कोणी पेपर पूर्ण केलेला नाही.</p>'}</div><div class="sheet"><h3>${CLS[cf-1]}: परवानगी दिलेले विद्यार्थी (${yes})</h3><label for="us">नाव, शाळा, गाव किंवा मोबाईल शोधा</label><input type="text" id="us" autocomplete="off" value="${esc(find)}"><div id="ua">${alist(a)}</div></div>`};
const alist=a=>(find.trim()?`<p class="mut">${a.length} जण सापडले.</p>`:'')+a.slice(0,50).map(ucard).join('')+(a.length>50?'<p class="mut">बाकीचे पाहण्यासाठी वर शोधा.</p>':'')||'<p class="mut">कोणी सापडले नाही.</p>';
const ad=()=>PH?`<a class="ad" id="ad" target="_blank" rel="noopener" href="${esc(`https://wa.me/91${PH}?text=${encodeURIComponent('नमस्कार, मला 27 सराव पेपर्सचा प्रश्नसंच हवा आहे.')}`)}"><img src="jahirat.webp" width="1200" height="800" alt="स्वराज प्रकाशनगृह, कोल्हापूर: इयत्ता 1ली व 2री साठी मिशन अंकुर, आरंभ, KTS प्रश्नसंच. 27 सराव पेपर्स, किंमत फक्त ₹149. WhatsApp ${PH}"></a>`:'';
const gate=()=>top(`पेपर ${no(S.p)}`,'ex')+(isFree(pid())?'':ad()+contact())+(ME?.ok=='stop'?`<div class="sheet"><h3>परवानगी थांबवली आहे</h3><p>स्वराज प्रकाशनगृहाशी संपर्क करा.</p><p class="msg" id="msg" role="status"></p><button class="go" id="ck" data-a="chk">पुन्हा तपासा</button></div>`:ME?`<div class="sheet"><h3>${esc(ME.n)}, नोंदणी झाली आहे</h3><p>स्वराज प्रकाशनगृहाने परवानगी दिली की सर्व पेपर उघडतील. थोड्या वेळाने पुन्हा तपासा.</p><p class="msg" id="msg" role="status">${msg}</p><div class="row"><button class="go" id="ck" data-a="chk">पुन्हा तपासा</button><button id="fx2" data-a="redo">माहिती बदला</button></div></div>`:`<form class="sheet" id="rg"><h3>पेपर सोडवण्यासाठी नोंदणी करा</h3><p>ही माहिती पालकांनी भरावी. ती एकदाच भरावी लागते.${isFree(pid())?' नोंदणी केली की पेपर लगेच उघडेल.':''}</p>${[['n','मुलाचे पूर्ण नाव','name'],['mo','पालकांचा मोबाईल नंबर','tel'],['sc','शाळेचे नाव','organization'],['vi','गाव / तालुका','off']].map(([k,l,ac])=>`<label for="r-${k}">${l}</label><input type="${k=='mo'?'tel':'text'}" id="r-${k}" maxlength="${k=='mo'?15:80}" autocomplete="${ac}" value="${esc(DR[k])}">`).join('')}<label for="r-c">इयत्ता</label><select id="r-c">${CLS.map((n,i)=>np(i+1)||(DR.c||S.c)==i+1?`<option value="${i+1}" ${(DR.c||S.c)==i+1?'selected':''}>${n}</option>`:'').join('')}</select><label class="agree"><input type="checkbox" id="r-ok"><span>मी पालक आहे. ही माहिती आणि मुलाचे गुण स्वराज प्रकाशनगृहाला दिसतील, हे मला मान्य आहे.</span></label><p class="msg" id="msg" role="status"></p><button class="go" id="rb">नोंदणी करा</button></form>`);
let DR={};
const cnt=n=>n?n+' पेपर':ready?'पेपर नाहीत':'उघडत आहे…';
const np=(c,e)=>(e?[e]:Object.keys(EX)).reduce((n,e)=>n+plist(c,e).length,0);
const top=(t,back)=>`<div class="row top"><button id="back" data-a="go" data-v="${back}">मागे</button></div><h1 tabindex="-1">${t}</h1>`;
const bar=()=>note?`<div class="pub row sp" role="status"><span>${note}</span><button id="re" data-a="retry">पुन्हा प्रयत्न करा</button></div>`:owner?`<div class="adm row sp"><span>तुम्ही मालक म्हणून लॉगिन आहात</span><span class="row"><button id="ub" data-a="users">विद्यार्थी${pend?` (${pend} नवीन)`:''}</button><button id="lo" data-a="logout">बाहेर पडा</button></span></div>`:'';
const list=()=>{const a=qs(S.c,S.e,S.p,S.s);return`<h3>टाकलेले प्रश्न (${a.length} / ${sub()[1]})</h3>${a.length?a.map((x,i)=>`<div class="it">${im(x.qi,'qi','प्रश्नाचे चित्र')}<p><b>${i+1}. ${esc(x.q)}</b></p><div class="mut row">उत्तर: ${L[x.a]}) ${esc(x.o[x.a])} ${im(x.oi[x.a],'oi','उत्तराचे चित्र')}</div><div class="row" style="margin-top:8px"><button data-a="ed" data-v="${esc(x.id)}">बदला</button><button data-a="del" data-v="${esc(x.id)}">काढा</button></div></div>`).join(''):'<p class="mut">अजून प्रश्न नाहीत. वर पहिला प्रश्न टाका.</p>'}`};
const pic=(k,id)=>id?`<div class="th">${im(id,'','निवडलेले चित्र')}<button type="button" id="x${k}" data-a="noimg" data-v="${k}">चित्र काढा</button></div>`:'';
const ib=k=>`<button type="button" id="i${k}" data-a="img" data-v="${k}" ${up?'disabled':''} aria-label="${k=='q'?'प्रश्नासाठी चित्र':'पर्याय '+L[k]+' साठी चित्र'}">चित्र</button>`;
// चित्रे: मुले, तोरण, किल्ला आणि विषयांची चिन्हे
const face=(x,y)=>`<g><circle cx="${x-13}" cy="${y}" r="4.6" fill="#2b1512"/><circle cx="${x+13}" cy="${y}" r="4.6" fill="#2b1512"/><circle cx="${x-11.5}" cy="${y-1.6}" r="1.5" fill="#fff"/><circle cx="${x+14.5}" cy="${y-1.6}" r="1.5" fill="#fff"/><path d="M${x-19} ${y-10}q6-5 12-1M${x+7} ${y-11}q6-4 12 1" stroke="#2b1512" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${x-11} ${y+10}q11 15 22 0z" fill="#8e1b2c"/><path d="M${x-8.5} ${y+11}h17l-2 3h-13z" fill="#fff"/><ellipse cx="${x-23}" cy="${y+9}" rx="6" ry="4" fill="#f0625a" opacity=".45"/><ellipse cx="${x+23}" cy="${y+9}" rx="6" ry="4" fill="#f0625a" opacity=".45"/></g>`;
const book=(x,y,c)=>`<g transform="translate(${x} ${y}) rotate(-7)"><path d="M-27-17L0-11L27-17V19L0 25L-27 19Z" fill="${c}"/><path d="M-23-19L0-13L23-19V14L0 20L-23 14Z" fill="#fff"/><path d="M0-13V20M-18-10L-5-7M-18-2L-5 1M18-10L5-7M18-2L5 1" stroke="${c}" stroke-width="2"/></g>`;
const SKIN='#d9935f',SK2='#c57f4d';
const GIRL=`<svg class="kid" viewBox="0 0 200 200" aria-hidden="true"><g class="fl"><path d="M158 74Q152 100 160 124" stroke="#fff" stroke-width="2.5" fill="none"/><ellipse cx="158" cy="38" rx="31" ry="36" fill="#ffd21f"/><path d="M158 74l-6 8h12z" fill="#e8a800"/><ellipse cx="146" cy="24" rx="7" ry="11" fill="#fff" opacity=".6" transform="rotate(25 146 24)"/><text x="158" y="54" text-anchor="middle" class="num" fill="#b3124f">१</text></g>
<path d="M54 100Q30 116 40 148Q60 146 62 112zM138 100Q152 116 144 140Q132 140 130 112z" fill="#2a1716"/><circle cx="92" cy="82" r="43" fill="#2a1716"/><path d="M80 116h24v24H80z" fill="${SK2}"/>
<path d="M130 148L160 128" stroke="#fff" stroke-width="19" stroke-linecap="round"/><circle cx="161" cy="126" r="10" fill="${SKIN}"/>
<path d="M50 200C48 156 62 134 92 134S136 156 134 200Z" fill="#fff"/><path d="M62 200V154L76 138L92 160L108 138L122 154V200Z" fill="#1d4fc4"/><path d="M76 136L92 158L108 136L100 132H84Z" fill="#fff"/><path d="M92 156l-9 6 9 18 9-18z" fill="#e6262f"/>
<ellipse cx="92" cy="90" rx="36" ry="34" fill="${SKIN}"/><path d="M55 86C54 52 74 42 92 42S130 52 129 86C122 76 112 68 92 62C80 72 64 74 55 86Z" fill="#2a1716"/>
<g fill="#ff2f6d"><path d="M50 98l-16-10v20zM50 98l14-11v20zM136 98l-14-10v20zM136 98l15-11v20z"/><circle cx="50" cy="98" r="5" fill="#c4104b"/><circle cx="136" cy="98" r="5" fill="#c4104b"/></g>${face(92,92)}<circle cx="92" cy="75" r="2.6" fill="#c4104b"/>${book(84,180,'#ff7a1a')}<circle cx="56" cy="182" r="10" fill="${SKIN}"/></svg>`;
const BOY=`<svg class="kid" viewBox="0 0 200 200" aria-hidden="true"><g class="fl"><path d="M44 68Q52 100 40 124" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M44 2L78 36L44 74L10 36Z" fill="#ffd21f"/><path d="M44 2L78 36H10Z" fill="#ff7a1a"/><path d="M44 74l-9 13h18z" fill="#e6262f"/><text x="44" y="55" text-anchor="middle" class="num" fill="#0b3f94">२</text></g>
<path d="M66 144Q60 200 64 200H154Q158 160 148 140Z" fill="#e6262f"/><path d="M96 116h24v24H96z" fill="${SK2}"/>
<path d="M70 150L41 128" stroke="#fff" stroke-width="19" stroke-linecap="round"/><circle cx="40" cy="126" r="10" fill="${SKIN}"/>
<path d="M66 200C64 156 78 134 108 134S152 156 150 200Z" fill="#fff"/><path d="M92 135L108 154L124 135L116 131H100Z" fill="#dfe8ff"/><path d="M108 152l-7 7 7 34 7-34z" fill="#1d4fc4"/><path d="M80 140V200M136 140V200" stroke="#b3151d" stroke-width="9"/>
<circle cx="72" cy="92" r="8" fill="${SK2}"/><circle cx="144" cy="92" r="8" fill="${SK2}"/><ellipse cx="108" cy="90" rx="36" ry="34" fill="${SKIN}"/><path d="M71 84C66 52 86 40 104 44C112 34 122 38 118 44C142 46 150 64 145 84C140 72 134 68 124 66C108 72 84 66 71 84Z" fill="#241513"/>${face(108,92)}${book(116,182,'#12a37a')}<circle cx="146" cy="184" r="10" fill="${SKIN}"/></svg>`;
// तिसरीपासून पुढे त्याच मुलांचे वेगळे रंग
const dye=(s,m)=>s.replace(/#[0-9a-f]{6}|[१२]/g,c=>m[c]||c);
const G3={'१':'३','#b3124f':'#0b6b3a','#1d4fc4':'#0b7a4b','#ff2f6d':'#ff8a00','#ff7a1a':'#1d4fc4'},B4={'२':'४','#ff7a1a':'#e6262f','#e6262f':'#f2a100','#b3151d':'#b87400','#0b3f94':'#5b21b6','#1d4fc4':'#5b21b6','#12a37a':'#e0457b'};
const G5={'१':'५','#b3124f':'#a33c00','#1d4fc4':'#c2410c','#ff2f6d':'#1d9bf0','#c4104b':'#0b5fa8','#ff7a1a':'#0b7a4b'},B6={'२':'६','#ff7a1a':'#12a37a','#e6262f':'#0f8b8d','#b3151d':'#075e60','#0b3f94':'#075e60','#1d4fc4':'#0f6f71','#12a37a':'#ff7a1a'},G7={'१':'७','#b3124f':'#9b1c1c','#1d4fc4':'#9b1c1c','#ff2f6d':'#7a3bd1','#c4104b':'#5b21b6','#ff7a1a':'#12a37a'};
const KID=[GIRL,BOY,dye(GIRL,G3),dye(BOY,B4),dye(GIRL,G5),dye(BOY,B6),dye(GIRL,G7)];
const ic=s=>`<svg class="ic" viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
const ICON={
kts:ic('<path d="M22 20H6c0 24 10 34 26 34M78 20h16c0 24-10 34-26 34" stroke="#e8a800" stroke-width="7" fill="none"/><path d="M20 10H80C80 46 70 62 50 64C30 62 20 46 20 10Z" fill="#ffd21f"/><path d="M58 10H80C80 46 70 62 50 64C60 50 60 30 58 10Z" fill="#f2b400"/><path d="M44 62h12v16H44z" fill="#e8a800"/><path d="M28 78H72V92H28Z" fill="#8c1d2f"/><path d="M50 20l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#fff"/>'),
bds:ic('<path d="M50 8L62 34L90 37L69 56L75 84L50 70L25 84L31 56L10 37L38 34Z" fill="#ffd21f"/><path d="M50 8L62 34L90 37L69 56L75 84L50 70Z" fill="#f2b400"/><circle cx="40" cy="47" r="4" fill="#2b1512"/><circle cx="60" cy="47" r="4" fill="#2b1512"/><path d="M40 56q10 11 20 0z" fill="#8e1b2c"/>'),
pra:ic('<path d="M50 8L94 30L50 52L6 30Z" fill="#5a1220"/><path d="M26 42V62C36 74 64 74 74 62V42L50 54Z" fill="#8c1d2f"/><path d="M88 32V60" stroke="#ffd21f" stroke-width="4"/><circle cx="88" cy="64" r="6" fill="#ffd21f"/><path d="M50 60l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd21f"/>'),
shi:ic('<path d="M32 50L20 94L36 86L46 96L52 58ZM68 50L80 94L64 86L54 96L48 58Z" fill="#e6262f"/><circle cx="50" cy="38" r="33" fill="#ffd21f"/><circle cx="50" cy="38" r="24" fill="#f2b400"/><path d="M50 18l6 13 14 1-11 10 4 14-13-8-13 8 4-14-11-10 14-1z" fill="#fff"/>'),
jnv:ic('<path d="M6 44L50 14L94 44Z" fill="#e6262f"/><path d="M12 44H88V88H12Z" fill="#fff"/><path d="M42 62H58V88H42Z" fill="#8c1d2f"/><path d="M20 54H34V68H20ZM66 54H80V68H66Z" fill="#39b3ff"/><circle cx="50" cy="34" r="7" fill="#ffd21f"/><path d="M4 86H96V94H4Z" fill="#ffd21f"/><path d="M50 16V2" stroke="#fff" stroke-width="3"/><path d="M51 1h16l-5 5 5 5H51z" fill="#ffd21f"/>'),
sai:ic('<path d="M50 5L88 18V48C88 72 70 88 50 96C30 88 12 72 12 48V18Z" fill="#ffd21f"/><path d="M50 14L80 24V48C80 67 66 80 50 87C34 80 20 67 20 48V24Z" fill="#1d4fc4"/><path d="M50 26l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z" fill="#fff"/>'),
man:ic('<path d="M44 8C20 8 10 26 14 44L6 58L15 61V74Q16 82 32 79V94H70V72C88 58 88 8 44 8Z" fill="#0f8b8d"/><circle cx="49" cy="40" r="17" fill="none" stroke="#ffd21f" stroke-width="9" stroke-dasharray="8 5.35"/><circle cx="49" cy="40" r="14" fill="#ffd21f"/><circle cx="49" cy="40" r="6" fill="#0f8b8d"/>'),
par:ic('<circle cx="72" cy="24" r="14" fill="#ffc400"/><path d="M4 90C20 58 44 58 60 74C72 62 86 64 96 74V94H4Z" fill="#2f9e44"/><path d="M34 46H42V82H34Z" fill="#8a4a22"/><circle cx="38" cy="30" r="20" fill="#12803a"/><circle cx="24" cy="42" r="13" fill="#1fa34a"/><circle cx="52" cy="42" r="13" fill="#1fa34a"/><path d="M58 94Q70 80 96 84V94Z" fill="#39b3ff"/>'),
mar:ic('<path d="M10 20L50 28L90 20V80L50 90L10 80Z" fill="#c4104b"/><path d="M15 14L50 23L85 14V74L50 84L15 74Z" fill="#fff"/><path d="M50 23V84" stroke="#c4104b" stroke-width="2.5"/><text x="32" y="60" text-anchor="middle" class="num" style="font-size:28px" fill="#c4104b">अ</text><text x="68" y="60" text-anchor="middle" class="num" style="font-size:24px" fill="#1d4fc4">आ</text>'),
mat:ic('<rect x="8" y="46" width="42" height="42" rx="7" fill="#1d4fc4"/><rect x="52" y="46" width="42" height="42" rx="7" fill="#12a37a"/><rect x="30" y="4" width="42" height="42" rx="7" fill="#ff7a1a"/><g class="num" fill="#fff" text-anchor="middle"><text x="29" y="79">१</text><text x="73" y="79">२</text><text x="51" y="37">३</text></g>'),
eng:ic('<rect x="8" y="46" width="42" height="42" rx="7" fill="#e6262f"/><rect x="52" y="46" width="42" height="42" rx="7" fill="#7a3bd1"/><rect x="30" y="4" width="42" height="42" rx="7" fill="#12a37a"/><g class="num" fill="#fff" text-anchor="middle"><text x="29" y="81">B</text><text x="73" y="81">C</text><text x="51" y="39">A</text></g>'),
bud:ic('<path d="M50 6C28 6 16 22 16 38C16 54 32 58 34 72H66C68 58 84 54 84 38C84 22 72 6 50 6Z" fill="#ffd21f"/><path d="M36 76H64V84H36ZM40 87H60V94H40Z" fill="#6b4048"/><path d="M42 72L38 44L50 52L62 44L58 72" stroke="#e07a00" stroke-width="4" fill="none"/><path d="M28 32q3-12 14-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>'),
sci:ic('<path d="M40 8H60V36L86 82Q90 92 78 93H22Q10 92 14 82L40 36Z" fill="#dff3ff"/><path d="M29 56H71L86 82Q90 92 78 93H22Q10 92 14 82Z" fill="#7a3bd1"/><path d="M36 6H64" stroke="#0b3f94" stroke-width="7" stroke-linecap="round"/><g fill="#fff" opacity=".8"><circle cx="42" cy="72" r="6"/><circle cx="60" cy="80" r="4"/><circle cx="58" cy="64" r="3"/></g><circle cx="50" cy="26" r="4" fill="#7a3bd1"/>')};
// झेंडूचे तोरण
const TORAN=(()=>{let s='';for(let k=0;k<10;k++){const x0=k*160;for(let i=0;i<=11;i++){const t=i/11,x=x0+t*160,y=8+44*4*t*(1-t)*.8;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9.5" fill="${i%2?'#ffc400':'#ff7a00'}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${i%2?'#ff9d00':'#e85d00'}"/>`}s+=`<path d="M${x0} 12Q${x0-13} 38 ${x0} 62Q${x0+13} 38 ${x0} 12Z" fill="#1f8a35"/><path d="M${x0} 14V58" stroke="#8fd66a" stroke-width="1.6"/>`}return`<svg class="toran" viewBox="0 0 1440 66" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${s}</svg>`})();
const teeth=(x,y,n)=>[...Array(n)].map((_,i)=>`<path d="M${x+i*16} ${y}h10v10h-10z"/>`).join('');
const tower=(x,y,w)=>`<path d="M${x} ${y}h${w}l7 130h${-w-14}z"/>${teeth(x-1,y-9,Math.round(w/16))}<path d="M${x+w/2-5} ${y+52}v-14a5 6 0 0 1 10 0v14z" fill="#5a1220"/>`;
const tree=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5-10H5L7 34H-7Z" fill="#8a4a22"/><circle cx="-17" cy="-20" r="19" fill="var(--t1)"/><circle cx="17" cy="-20" r="19" fill="var(--t2)"/><circle cy="-38" r="22" fill="var(--t1)"/></g>`;
const cloud=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff" opacity="var(--cl)"><circle cx="-34" cy="4" r="20"/><circle cx="-6" cy="-10" r="28"/><circle cx="28" cy="0" r="22"/><rect x="-54" y="2" width="104" height="22" rx="11"/></g>`;
const FORT=`<svg class="land" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${cloud(380,70,1)}${cloud(1080,60,1.1)}${cloud(120,90,.9)}${cloud(1330,100,.8)}<path d="M0 190C120 100 210 106 330 170C430 90 520 80 640 150C800 70 930 84 1040 160C1160 94 1300 90 1440 170V300H0Z" fill="var(--m1)"/><path d="M0 250C200 186 380 206 500 188H940C1080 210 1250 180 1440 246V300H0Z" fill="var(--m2)"/><g fill="#c8472f"><path d="M500 122H940V226H500Z"/>${teeth(506,113,27)}${tower(476,96,56)}${tower(908,96,56)}${tower(612,76,58)}${tower(770,76,58)}<path d="M670 88H770V212H670Z" fill="#b03a26"/>${teeth(674,79,6)}</g><path d="M717 80V10h5V80Z" fill="#5a1220"/><path d="M722 12C744 4 756 20 784 12L766 26L784 40C756 46 744 30 722 38Z" fill="#ff7a00"/><path d="M696 212V156a24 30 0 0 1 48 0v56z" fill="#5a1220"/>${tree(420,216,1)}${tree(1010,216,1)}${tree(250,226,.8)}${tree(1190,224,.85)}${tree(80,232,.9)}${tree(1370,236,.9)}<path d="M0 270C240 228 480 238 720 246S1220 228 1440 266V300H0Z" fill="var(--g3)"/></svg>`;
const sad=(x,y)=>`<g><circle cx="${x-13}" cy="${y+1}" r="4.6" fill="#2b1512"/><circle cx="${x+13}" cy="${y+1}" r="4.6" fill="#2b1512"/><circle cx="${x-14}" cy="${y-1}" r="1.5" fill="#fff"/><circle cx="${x+12}" cy="${y-1}" r="1.5" fill="#fff"/><path d="M${x-21} ${y-8}q7-3 12-7M${x+21} ${y-8}q-7-3-12-7" stroke="#2b1512" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M${x-10} ${y+20}q10-11 20 0" stroke="#8e1b2c" stroke-width="3.4" fill="none" stroke-linecap="round"/><path class="tear" d="M${x+15} ${y+8}q7 10 0 13q-7-3 0-13z" fill="#3fb4ff"/></g>`;
const SADKID=[GIRL.replace(face(92,92),sad(92,92)),BOY.replace(face(108,92),sad(108,92))];SADKID.push(dye(SADKID[0],G3),dye(SADKID[1],B4),dye(SADKID[0],G5),dye(SADKID[1],B6),dye(SADKID[0],G7));
ICON.uch=ICON.shi;

// आवाज (Web Audio) आणि फुले, फटाके (canvas)
let ac;
function tone(f,t,d,type='triangle',v=.22,to){const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.015);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02)}
function burst(t,d,f,v){const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**3;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(ac.destination);s.start(ac.currentTime+t)}
function sound(ok){try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();
 if(ok){[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.35));[1047,1319,1568].forEach(f=>tone(f,.46,.9,'triangle',.12));tone(300,.1,.45,'sine',.06,1500);[.55,.95,1.3].forEach((t,i)=>burst(t,.5,240+i*120,.9));for(let i=0;i<34;i++)burst(.5+Math.random()*1.5,.05,1200+Math.random()*900,.35)}
 else{tone(392,0,.32,'triangle',.2,370);tone(349,.34,.32,'triangle',.2,330);tone(311,.68,.8,'triangle',.2,220)}}catch{}}
let raf;
function party(){const c=$('fx'),g=c.getContext('2d');if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const W=c.width=innerWidth,H=c.height=innerHeight,C=['#ff2f6d','#ffc400','#ff7a00','#1fa2ff','#22b14c','#a345e8','#fff'],r=(a,b)=>a+Math.random()*(b-a),P=[];
 for(let k=0;k<5;k++){const x=r(.12,.88)*W,y=r(.12,.5)*H,col=C[k%6];for(let i=0;i<34;i++){const a=i/34*6.283,v=r(2.5,6);P.push({k:0,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%3?col:'#fff',w:k*13,l:58,s:r(2.5,4.5)})}}
 for(let i=0;i<46;i++)P.push({k:1,x:r(0,W),y:r(-H*.5,-20),vx:r(-1,1),vy:r(2.6,5),c:C[i%6],w:0,l:190,s:r(8,15),a:r(0,6),va:r(-.08,.08)});
 for(let i=0;i<50;i++)P.push({k:2,x:i%2?0:W,y:H*.75,vx:(i%2?1:-1)*r(3,11),vy:r(-15,-6),c:C[i%7],w:0,l:130,s:r(6,11),a:r(0,6),va:r(-.3,.3)});
 cancelAnimationFrame(raf);let t0=performance.now(),f0=0;
 (function step(now){const f=Math.max(0,(now-t0)/16.7),d=Math.min(3,f-f0);f0=f;g.clearRect(0,0,W,H);let on=0;
  for(const p of P){const e=f-p.w;if(e>=p.l)continue;on=1;if(e<0)continue;p.x+=p.vx*d;p.y+=p.vy*d;if(p.k==0){p.vx*=.96**d;p.vy=p.vy*.96**d+.05*d}if(p.k==2)p.vy+=.3*d;p.a+=(p.va||0)*d;
   g.globalAlpha=Math.min(1,(p.l-e)/22);g.fillStyle=p.c;
   if(p.k==0){g.beginPath();g.arc(p.x,p.y,p.s,0,7);g.fill()}else{g.save();g.translate(p.x,p.y);g.rotate(p.a);if(p.k==1){for(let i=0;i<5;i++){g.rotate(1.2566);g.beginPath();g.ellipse(0,-p.s*.62,p.s*.42,p.s*.62,0,0,7);g.fill()}g.fillStyle=p.c=='#ffc400'?'#ff7a00':'#ffe45c';g.beginPath();g.arc(0,0,p.s*.36,0,7);g.fill()}else g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);g.restore()}}
  g.globalAlpha=1;if(on)raf=requestAnimationFrame(step);else g.clearRect(0,0,W,H)})(t0)}
function calm(){cancelAnimationFrame(raf);const c=$('fx');c.width=c.width}
// अभिनंदनाचे पोस्टर: मुलाचे नाव आणि गुण असलेले चित्र (1080 x 1460)
const pic_=u=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=u});
async function poster({name,r,m,sub,c}){
 const W=1080,H=1460,U=110,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),B='"Baloo 2",Mukta,"Noto Sans Devanagari",sans-serif',M='Mukta,"Noto Sans Devanagari",sans-serif';
 const word=name+' अभिनंदन गुण 0123456789';await Promise.all([document.fonts.load('800 90px "Baloo 2"',word),document.fonts.load('800 40px Mukta',word),document.fonts.load('600 40px Mukta',word)]).catch(()=>{});
 const kid=KID[c-1].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" ').replace('class="num"','font-size="40" font-weight="800" font-family="sans-serif"');
 const [logo,boy]=await Promise.all([pic_('logo.png').catch(()=>null),pic_('data:image/svg+xml,'+encodeURIComponent(kid)).catch(()=>null)]);
 const p=r/m,[A,D,X]=[['#ff5f9e','#b3124f','#8c0d3c'],['#39b3ff','#1257b8','#0b3f94'],['#35c67a','#0b7a4b','#07502f'],['#a878ff','#5b21b6','#3f1482'],['#ff9a4a','#c2410c','#8a2c06'],['#3cc9c4','#0f6f71','#084a4c'],['#ff7b6b','#9b1c1c','#6b1010']][c-1];
 let q=g.createRadialGradient(W/2,560,80,W/2,560,980);q.addColorStop(0,A);q.addColorStop(1,D);g.fillStyle=q;g.fillRect(0,0,W,H);
 g.fillStyle='#ffffff1c';for(let i=0;i<20;i++){const a=i*Math.PI/10;g.beginPath();g.moveTo(W/2,560);g.arc(W/2,560,1300,a,a+Math.PI/20);g.fill()}
 const C=['#ffd21f','#fff','#ff7a00','#7ee081','#8fd8ff'];for(let i=0;i<70;i++){const x=(i*397)%W,y=130+(i*613)%(H-260);g.save();g.translate(x,y);g.rotate(i);g.fillStyle=C[i%5];g.globalAlpha=.75;i%3?g.fillRect(-9,-5,18,10):(g.beginPath(),g.arc(0,0,8,0,7),g.fill());g.restore()}
 for(let k=0;k<5;k++)for(let i=0;i<=14;i++){const t=i/14,x=k*216+t*216,y=16+4*t*(1-t)*52;for(const [z,f] of [[17,i%2?'#ffc400':'#ff7a00'],[7,i%2?'#ff9d00':'#e85d00']]){g.fillStyle=f;g.beginPath();g.arc(x,y,z,0,7);g.fill()}}
 const txt=(s,x,y,z,f,o={})=>{let n=z;const F=o.f||B;do g.font=`800 ${n}px ${F}`;while(g.measureText(s).width>(o.w||980)&&(n-=2)>24);g.textAlign='center';g.textBaseline='middle';if(o.k){g.lineJoin='round';g.strokeStyle=o.k;g.lineWidth=o.l;g.strokeText(s,x,y)}g.fillStyle=f;g.fillText(s,x,y)};
 const disc=(x,y,z,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,z,0,7);g.fill()};
 disc(W/2,240,152,'#ffd21f');disc(W/2,240,141,'#fff');if(logo)g.drawImage(logo,W/2-136,104,272,272);g.translate(0,U);
 txt('स्वराज प्रकाशनगृह, कोल्हापूर',W/2,322,48,'#fff',{f:M});
 txt('अभिनंदन!',W/2,474,136,'#ffd21f',{k:X,l:22});
 g.fillStyle='#ffd21f';g.beginPath();g.roundRect(60,570,960,150,34);g.fill();g.fillStyle='#fff';g.beginPath();g.roundRect(70,580,940,130,28);g.fill();
 txt(name,W/2,650,84,'#0a7d38',{w:880});
 if(boy)g.drawImage(boy,14,735,500,500);
 const star=(x,y,z,f)=>{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,k=i%2?z*.45:z;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.closePath();g.fillStyle=f;g.fill();g.strokeStyle=X;g.lineWidth=5;g.lineJoin='round';g.stroke()};
 const st=p>=.8?3:p>=.5?2:1;[[620,812,50],[770,782,64],[920,812,50]].forEach(([x,y,z],i)=>star(x,y,z,i<st?'#ffd21f':'#ffffff55'));
 g.fillStyle='#fff';g.beginPath();g.roundRect(540,870,470,215,40);g.fill();txt('मिळालेले गुण',775,915,38,'#5a1220',{f:M});txt(`${r} / ${m}`,775,1008,122,X,{w:430});
 txt(p>=.9?'अप्रतिम कामगिरी!':p>=.75?'खूप छान!':p>=.5?'छान प्रयत्न!':'सराव सुरू ठेव!',775,1142,58,'#fff',{w:480});
 g.fillStyle=X;g.fillRect(0,1225,W,H-U-1225);txt(sub,W/2,1262,38,'#fff',{f:M,w:1000});txt(new Date().toLocaleDateString('mr-IN',{day:'numeric',month:'long',year:'numeric'}),W/2,1313,32,'#ffd21f',{f:M});
 return new Promise((y,n)=>cv.toBlob(b=>b?y(b):n(),'image/jpeg',.9))}

const brand=()=>S.view=='home'?'':'<div class="brand"><div class="logo"></div>स्वराज प्रकाशनगृह</div>';
const wait=()=>READY.filter(x=>x.c==S.c&&x.e==S.e&&!num(x.c,x.e,x.p));
const ready_=()=>{const w=owner&&ready?wait():[];return w.length?`<div class="sheet row sp"><div><h3>तयार पेपर: ${w.length}</h3><p class="mut">${esc(w[0].n)}${w.length>1?' ते '+esc(w.at(-1).n.split(' ').at(-1)):''}</p></div><button class="go" id="im-all" data-a="imp" ${busy?'disabled':''}>${busy?'टाकत आहे…':w.length>1?'सर्व पेपर टाका':'पेपर टाका'}</button></div>`:''};
const V={
home:()=>`<section class="hero">${TORAN}<div class="sun"><div class="logo" role="img" aria-label="स्वराज प्रकाशनगृह, कोल्हापूर यांचा लोगो"></div></div><h1 tabindex="-1">स्वराज प्रकाशनगृह</h1><p>KTS, मिशन आरंभ, BDS, प्रज्ञाशोध, शिष्यवृत्ती, नवोदय आणि सैनिक स्कूल परीक्षांचा सराव</p>${FORT}</section><h2 class="pick">तुमची इयत्ता निवडा</h2><div class="cls">${CLS.map((n,i)=>`<button id="c${i+1}" class="k${i+1}" data-a="cls" data-v="${i+1}">${KID[i]}<b>${n}</b><span>${cnt(np(i+1))}</span></button>`).join('')}</div>${owner?'':'<p class="foot"><button id="ow" data-a="go" data-v="login">मालकासाठी लॉगिन</button></p>'}`,
cls:()=>`<div class="hd"><div>${top(`इयत्ता ${CLS[S.c-1]}`,'home')}<p>परीक्षा निवडा.</p></div>${KID[S.c-1]}</div><div class="ex big2">${Object.entries(EX).filter(([,x])=>x.c.includes(S.c)).map(([k,x])=>`<button id="e-${k}" class="x-${k}" data-a="ex" data-v="${k}">${ICON[k]}<b>${x.n}</b><span>${cnt(np(S.c,k))}</span></button>`).join('')}</div>`,
ex(){const a=papers(),nx=(a.at(-1)||0)+1;return top(EX[S.e].n,'cls')+`<p>इयत्ता ${CLS[S.c-1]}. प्रत्येक पेपर ${tot(S.e)} प्रश्नांचा.</p>${!a.length&&!owner?`<div class="sheet"><p>${ready?'अजून पेपर आलेले नाहीत.':'पेपर उघडत आहेत…'}</p></div>`:''}<div class="ex">${a.map(p=>`<button id="p-${p}" data-a="pap" data-v="${p}">पेपर ${no(p)}<span class="mut">${num(S.c,S.e,p)} / ${tot(S.e)} प्रश्न${isFree(pid(S.c,S.e,p))?', मोफत':''}</span></button>`).join('')}${owner?`<button id="p-n" data-a="pap" data-v="${nx}">नवीन पेपर ${no(nx)}<span class="mut">प्रश्न टाकायला सुरुवात करा</span></button>`:''}</div>${ready_()}<p class="msg" id="msg" role="status">${msg}</p>`},
pap(){if(locked())return gate();const m=num(S.c,S.e,S.p),w=!PAP[pid()];return top(`पेपर ${no(S.p)}`,'ex')+`<p>${EX[S.e].n}, इयत्ता ${CLS[S.c-1]}</p><div class="ex ${subs().length>3?'four':'three'}">${Object.entries(EX[S.e].s).map(([k,[n,x]])=>{const c=num(S.c,S.e,S.p,k);return`<div class="win w-${k}"><div class="wt">${ICON[k]}</div><h3>${n}</h3><p class="mut">${c} / ${x} प्रश्न</p><div class="row"><button class="go" id="s-${k}" data-a="solve" data-v="${k}" ${c&&!w?'':'disabled'}>सोडवा</button>${owner?`<button id="a-${k}" data-a="add" data-v="${k}" ${w?'disabled':''}>प्रश्न टाका</button>`:''}</div></div>`}).join('')}</div><div class="sheet row sp"><div><h3>पूर्ण पेपर</h3><p class="mut">${{4:'चारही',5:'पाचही'}[subs().length]||'तिन्ही'} विषय एकत्र, ${m} प्रश्न</p></div><button class="go" id="s-all" data-a="solve" data-v="all" ${m&&!w?'':'disabled'}>पूर्ण पेपर सोडवा</button></div>`},
users:()=>top('विद्यार्थी आणि निकाल','home')+`<p class="msg" id="msg" role="status">${msg}</p><div id="ul">${ulist()}</div>`,
login:()=>top('मालकाचे लॉगिन','home')+`<form class="sheet" id="lg"><label for="em">ईमेल</label><input type="email" id="em" autocomplete="username"><label for="pw">पासवर्ड</label><input type="password" id="pw" autocomplete="current-password"><p class="msg" id="msg" role="status"></p><button class="go" id="li">लॉगिन करा</button></form>`,
edit(){const f=S.f,fl=!f.id&&qs(S.c,S.e,S.p,S.s).length>=sub()[1];return top(`${sub()[0]}: प्रश्न टाका`,'pap')+`<p>${where()}</p>${fl?`<div class="sheet"><p><b>या विषयाचे ${sub()[1]} प्रश्न पूर्ण झाले.</b></p></div>`:`<form class="sheet" id="fm"><div class="row sp"><label for="fq">${f.id?'प्रश्न बदला':'नवीन प्रश्न'}</label>${ib('q')}</div><textarea id="fq">${esc(f.q)}</textarea>${pic('q',f.qi)}<p><b>चार पर्याय</b> <span class="mut">बरोबर उत्तराच्या गोलावर टच करा.</span></p>${L.map((l,i)=>`<div class="o"><input type="radio" name="fa" id="r${i}" value="${i}" ${f.a===i?'checked':''} aria-label="पर्याय ${l} बरोबर आहे"><i>${l}</i><input type="text" id="o${i}" aria-label="पर्याय ${l}" autocomplete="off" value="${esc(f.o[i])}">${ib(i)}${pic(i,f.oi[i])}</div>`).join('')}<p class="msg" id="msg" role="status">${msg}</p><div class="row"><button class="go" id="sv" ${up||busy?'disabled':''}>प्रश्न जतन करा</button>${f.id?'<button type="button" id="cx" data-a="cx">बदल रद्द करा</button>':''}</div></form>`}<div class="sheet" id="ql">${list()}</div>`},
quiz(){const z=S.z,x=z.qs[z.i],p=z.an[z.i],d=p!=null,ok=p==x.a,last=z.i==z.qs.length-1;return`<h1 tabindex="-1">${z.n}</h1><p>${where()}</p><div class="sheet quiz"><p class="mut">प्रश्न ${z.i+1} / ${z.qs.length}, ${EX[S.e].s[x.s][0]}</p>${ques(x)}${opts(x,p,d)}${d?'':`<div class="row" style="margin-top:16px"><button id="pv" data-a="mv" data-v="${z.i-1}" ${z.i?'':'disabled'}>मागे</button>${last?'':`<button id="nx" data-a="mv" data-v="${z.i+1}">पुढे</button>`}</div>`}</div><div class="sheet"><p>${z.an.filter(a=>a!=null).length} / ${z.qs.length} उत्तरे दिली</p><div class="pal">${z.qs.map((q,i)=>{const n=z.an[i]!=null,g=z.an[i]==q.a;return`<button id="g${i}" data-a="mv" data-v="${i}" class="${n?g?'pr':'pw':''} ${i==z.i?'cur':''}" aria-label="प्रश्न ${i+1}${n?g?', बरोबर':', चुकले':''}">${i+1}</button>`}).join('')}</div><button id="end" data-a="end">पेपर संपवा</button></div>${d?`<div class="fb ${ok?'yes':'no'}" role="status"><div class="fk">${(ok?KID:SADKID)[S.c-1]}</div><div><b>${ok?'अभिनंदन! '+['शाब्बास!','खूप छान!','एकदम बरोबर!'][z.i%3]:'अरेरे! चुकलं.'}</b><p>${ok?'तुझे उत्तर बरोबर आहे.':`बरोबर उत्तर: ${L[x.a]}) ${esc(x.o[x.a])}`}</p><button class="go" id="nq" data-a="${last?'end':'mv'}" data-v="${z.i+1}">${last?'निकाल पाहा':'पुढचा प्रश्न'}</button></div></div>`:''}`},
res(){const z=S.z,ok=i=>z.an[i]==z.qs[i].a,by={};z.qs.forEach((x,i)=>{const b=by[x.s]??=[0,0];b[1]++;if(ok(i))b[0]++});const n=z.qs.filter((_,i)=>ok(i)).length,k=z.an.filter(a=>a==null).length;
 return top('निकाल','pap')+`<p>${z.n}, ${where()}</p>${pview()}<div class="sheet"><p class="big">${n} / ${z.qs.length}</p><p>${n} बरोबर, ${z.qs.length-n-k} चुकले, ${k} सोडले</p>${Object.keys(by).length>1?Object.entries(by).map(([s,b])=>`<p><b>${EX[S.e].s[s][0]}:</b> ${b[0]} / ${b[1]}</p>`).join(''):''}<button class="go" id="ag" data-a="solve" data-v="${z.k}" style="margin-top:14px">पुन्हा सोडवा</button></div>${z.qs.map((x,i)=>`<div class="sheet"><p class="mut">प्रश्न ${i+1}, ${EX[S.e].s[x.s][0]}${z.an[i]==null?', उत्तर दिले नाही':''}</p>${ques(x)}${opts(x,z.an[i],1)}</div>`).join('')}`}};
const ques=x=>(x.q?`<p class="q">${esc(x.q)}</p>`:'')+im(x.qi,'qi','प्रश्नाचे चित्र');
const opts=(x,p,d)=>x.o.map((o,i)=>{const r=d&&i==x.a,w=d&&i==p&&!r;return`<button class="opt ${r?'right':w?'wrong':!d&&i===p?'on':''}" ${d?'disabled':`id="p${i}" data-a="ans" data-v="${i}" aria-pressed="${i===p}"`}><span class="b">${L[i]}</span><span>${esc(o)}${im(x.oi[i],'oi','पर्याय '+L[i])}</span>${r?'<span class="tag">बरोबर</span>':w?'<span class="tag">तुमचे उत्तर</span>':''}</button>`}).join('');
function draw(t){if(S.view=='users'&&!owner)S.view='home';if(S.view=='edit'&&!owner)S.view='pap';const f=document.activeElement?.id;document.body.className=S.view=="home"?"home":"in k"+S.c+(S.view=="quiz"&&S.z.an[S.z.i]!=null?" fbon":"");app.innerHTML=`<div id="bar">${bar()}</div>`+brand()+V[S.view]();hydrate();
 if(t){scrollTo(0,0);app.querySelector('h1').focus({preventScroll:true})}else{const e=(f&&$(f)&&!$(f).disabled&&$(f))||null;e?.focus({preventScroll:true})}}
const go=v=>{calm();S.view=v;msg='';history.pushState({view:v,c:S.c,e:S.e,p:S.p,s:S.s},'');draw(1)};
onpopstate=e=>{calm();if($('dlg').open)$('dlg').close();const h=e.state||{view:'home'};if(h.view=='edit'||h.view=='quiz'||h.view=='res')h.view='pap';S={...S,...h};msg='';draw(1);if(S.view=='pap')open()};
const fail=()=>{note='पेपर उघडता आले नाहीत. इंटरनेट तपासा.';if($('bar'))$('bar').innerHTML=bar()};
// फॉर्म किंवा चालू चाचणी न बिघडवता यादी ताजी करा
function fresh(){if(['quiz','res','edit','login','users'].includes(S.view)||S.view=='pap'&&locked())$('bar').innerHTML=bar();else draw()}
async function open(){const k=pid();if(PAP[k]&&!owner)return;try{if(isFree(k)&&!ME){ME=await Store.me();if(!ME){LOCK=k;if(S.view=='pap'&&pid()==k)draw();return}}PAP[k]=norm(await(isFree(k)?free(k):Store.paper(k)));if(LOCK==k)LOCK='';if(!isFree(k))flush();if(S.view=='pap'&&pid()==k)draw()}catch(x){if(x?.code=='permission-denied'&&!owner){try{ME=await Store.me()}catch{return fail()}LOCK=k;if(S.view=='pap'&&pid()==k)draw()}else fail()}}
async function refresh(){try{INDEX=await Store.index();ready=true;note='';fresh();if(S.view=='pap')open()}catch{fail()}}
const mark=l=>{PAP[pid()]=norm(l);INDEX[pid()]=Object.fromEntries(subs().map(s=>[s,l.filter(x=>x.s==s).length]))};
const used=id=>PAP[pid()].some(x=>x.qi==id||x.oi.includes(id));
const tidy=ids=>ids.filter(i=>i&&!used(i)).forEach(i=>Store.delImage(i).catch(()=>{}));
const say=m=>{msg=m;if($('msg'))$('msg').textContent=m};
const A={
go,cls(v){S.c=+v;go('cls')},ex(v){S.e=v;go('ex')},pap(v){S.p=+v;S.f=blank();go('pap');open()},
users(){USERS=null;RES={};find='';go('users');loadUsers()},
async uok(u){await uset(u,true,'परवानगी दिली. आता WhatsApp वर कळवू शकता: ')},
uno(u){conf('परवानगी थांबवायची का?',USERS.find(x=>x.id==u).n+' ला पेपर उघडता येणार नाहीत. नंतर पुन्हा परवानगी देता येईल.','थांबवा',()=>uset(u,'stop','परवानगी थांबवली: '))},
udel(u){const x=USERS.find(x=>x.id==u);conf('नोंदणी काढून टाकायची का?',x.n+' ची माहिती आणि सर्व निकाल कायमचे जातील.','काढून टाका',async()=>{try{await Store.delUser(u);USERS=USERS.filter(y=>y!=x);keep();REC=REC.filter(r=>r.u!=u);say('नोंदणी काढली: '+x.n);uview()}catch{say('काढता आले नाही. पुन्हा प्रयत्न करा.')}})},
cpick(v){cf=+v;find='';uview();$('cf'+v).focus()},
uall(){const w=USERS.filter(x=>x.ok===false&&x.c==cf),n=w.length;conf(`${n} जणांना परवानगी द्यायची का?`,`इयत्ता ${CLS[cf-1]}. `+'या सर्वांना सर्व पेपर उघडता येतील.','परवानगी द्या',async()=>{if(busy)return;busy=true;let d=0;say('परवानगी देत आहे…');uview();
 try{await Store.allowAll(w.map(x=>x.id),p=>{const s=new Set(p);USERS.forEach(x=>{if(s.has(x.id))x.ok=true});d+=p.length;say(`परवानगी देत आहे: ${d} / ${n}. पान बंद करू नका.`)});say(`${d} जणांना परवानगी दिली.`)}catch{say(`${d} जणांना परवानगी दिली. बाकीच्यांसाठी पुन्हा बटण दाबा.`)}
 busy=false;keep();uview()})},
async ures(u){if(RES[u]){delete RES[u];return uview()}RES[u]='…';uview();try{RES[u]=await Store.resultsOf(u)}catch{delete RES[u];say('निकाल उघडता आले नाहीत. इंटरनेट तपासा.')}uview()},
async chk(){$('ck').disabled=true;say('तपासत आहे…');await open();if(locked()&&$('ck'))say('अजून परवानगी मिळालेली नाही.')},
redo(){DR={...ME};ME=null;draw()},
async share(){try{await navigator.share({files:[S.z.file]})}catch{}},
retry(){note='';refresh()},async logout(){try{localStorage.removeItem('ul')}catch{}await Store.logout()},
async imp(){if(busy)return;busy=true;const {c,e}=S,w=wait();let n=0;const show=m=>{msg=m;if(S.view=='ex')draw()};
 for(const x of w){show(`पेपर टाकत आहे: ${n+1} / ${w.length}. पान बंद करू नका.`);
  try{const r=await fetch('papers/'+x.f);if(!r.ok)throw 0;const j=await r.json(),k=pid(c,e,x.p),l=await Store.importPaper(k,subs(e),j);PAP[k]=norm(l);INDEX[k]=Object.fromEntries(subs(e).map(s=>[s,l.filter(q=>q.s==s).length]));Object.assign(IMG,j.img);n++;
   // जुनी आवृत्ती (जुन्या क्रमांकाखाली) बदललेली नसेल तरच काढा
   if(j.rep){const ok=pid(c,e,j.rep.p),old=await Store.paper(ok),t=q=>JSON.stringify([q.q,q.o,q.a]),m=new Map(j.qs.map(q=>[q.id.split('-')[1],t(q)]));
    if(old.length==j.qs.length&&old.every(q=>q.id.startsWith(j.rep.ids)&&m.get(q.id.split('-')[1])==t(q))){await Store.dropPaper(ok);delete PAP[ok];delete INDEX[ok]}}}
  catch(er){if(er?.code!='exists'){busy=false;show(`${n} पेपर टाकले. ${x.n} टाकता आला नाही. इंटरनेट तपासून पुन्हा बटण दाबा.`+(er?.code=='permission-denied'?' या खात्याला परवानगी नाही.':''));return}}}
 busy=false;show(n+' पेपर टाकले.');refresh()},
img(v){slot=v;$('file').value='';$('file').click()},
noimg(v){if(v=='q')S.f.qi=null;else S.f.oi[v]=null;draw()},
add(v){if(S.s!=v||S.f.id)S.f=blank();S.s=v;go('edit')},
solve(v){calm();if(S.z?.ps?.startsWith('blob:'))URL.revokeObjectURL(S.z.ps);const q=(v=='all'?subs():[v]).flatMap(k=>mix(qs(S.c,S.e,S.p,k)));if(!q.length)return;S.z={k:v,n:v=='all'?'पूर्ण पेपर':EX[S.e].s[v][0],qs:q,i:0,an:q.map(()=>null)};go('quiz')},
ans(v){const z=S.z;if(z.an[z.i]!=null)return;z.an[z.i]=+v;const ok=z.an[z.i]==z.qs[z.i].a;draw();$('nq').focus({preventScroll:true});app.querySelector('.fb').classList.add('new');sound(ok);if(ok)party()},
mv(v){calm();S.z.i=+v;draw();app.querySelector('.quiz').scrollIntoView({block:'start'})},
end(){calm();const k=S.z.an.filter(a=>a==null).length;if(!k)return finish();conf('पेपर संपवायचा का?',`${k} प्रश्नांची उत्तरे दिलेली नाहीत.`,'संपवा',finish)},
ed(v){const x=PAP[pid()]?.find(x=>x.id==v);if(x){S.f={...x,o:[...x.o],oi:[...x.oi]};go('edit');$('fq').focus()}},
cx(){S.f=blank();go('edit')},
del(v){const x=PAP[pid()]?.find(x=>x.id==v);if(!x)return;conf('हा प्रश्न काढायचा का?',x.q,'काढा',async()=>{try{mark(await Store.remove(pid(),subs(),v));tidy([x.qi,...x.oi]);if(S.f.id==v)S.f=blank();msg='प्रश्न काढला.';draw()}catch{say('प्रश्न काढता आला नाही. पुन्हा प्रयत्न करा.')}})}};
const uview=()=>{if($('ul'))$('ul').innerHTML=ulist();pend=USERS.filter(x=>x.ok===false).length;if($('bar'))$('bar').innerHTML=bar()};
// यादी मालकाच्या मोबाईलवर साठवतो, म्हणजे 5000 नोंदणी प्रत्येक वेळी वाचाव्या लागत नाहीत. बाहेर पडल्यावर ती पुसली जाते.
const keep=()=>{try{localStorage.setItem('ul',JSON.stringify(USERS))}catch{try{localStorage.removeItem('ul')}catch{}}};
async function sync(){let old=[];try{old=JSON.parse(localStorage.getItem('ul'))||[]}catch{}
 const cb=n=>{if(n>=500)say(`यादी उघडत आहे: ${n}…`)},get=async o=>[...new Map([...o,...await Store.usersSince(o.reduce((m,x)=>Math.max(m,x.t),0),cb)].map(x=>[x.id,x])).values()];
 let u=await get(old);if(old.length){const c=await Promise.all([false,true,'stop'].map(Store.count));if([false,true,'stop'].some((k,i)=>u.filter(x=>x.ok===k).length!=c[i]))u=await get([])}
 return u.sort((a,b)=>b.t-a.t)}
let syncing=0;
async function loadUsers(){if(syncing||busy)return;syncing=1;try{const r=await Promise.all([sync(),Store.recent()]);if(!owner)return;[USERS,REC]=r;keep();if($('msg')?.textContent.startsWith('यादी उघडत'))say('');uview()}catch(x){say(x?.code=='permission-denied'?'या खात्याला परवानगी नाही.':'माहिती उघडता आली नाही. इंटरनेट तपासा.')}finally{syncing=0}}
async function uset(u,ok,m){const x=USERS.find(x=>x.id==u);try{await Store.allow(u,ok);x.ok=ok;keep();uview();say(m+x.n)}catch{say('बदल झाला नाही. पुन्हा प्रयत्न करा.')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(S.view=='users')loadUsers();else if(S.view=='pap'&&locked()&&ME)open()});
// निकाल पाठवणे. इंटरनेट नसेल तर मोबाईलवर ठेवून नंतर पाठवतो.
const qget=()=>{try{return JSON.parse(localStorage.getItem('rq'))||[]}catch{return[]}},qset=q=>{try{localStorage.setItem('rq',JSON.stringify(q.slice(-50)))}catch{}};
let sending=0;
async function flush(){if(sending||owner)return;sending=1;try{for(let q=qget();q.length;q=qget()){try{await Store.addResult(q[0].id,q[0].v)}catch(x){if(!['permission-denied','nouser'].includes(x?.code))break;/* परवानगीची वाट पाहत असेल तर निकाल मोबाईलवर ठेवतो */if(x.code=='permission-denied'&&(await Store.me())?.ok===false)break}qset(qget().filter(y=>y.id!=q[0].id))}}finally{sending=0}}
addEventListener('online',flush);
function record(){const z=S.z,b={};let r=0,x=0;if(z.sent||owner)return;z.sent=1;z.qs.forEach((q,i)=>{const y=b[q.s]??=[0,0];y[1]++;if(z.an[i]==null)x++;else if(z.an[i]==q.a){y[0]++;r++}});if(x==z.qs.length)return;qset([...qget(),{id:Store.newId(),v:{p:pid(),k:z.k,r,m:z.qs.length,x,b}}]);flush()}
const kidName=async()=>{if(owner)return'विद्यार्थ्याचे नाव';if(ME?.n)return ME.n;try{ME=await Store.me()}catch{}if(ME?.n)return ME.n;try{return localStorage.getItem('nm')||''}catch{return''}};
async function finish(){record();const z=S.z,right=z.qs.filter((q,i)=>z.an[i]==q.a).length,any=z.an.some(a=>a!=null),sub=`${EX[S.e].n}, पेपर ${no(S.p)}, ${z.n}`,c=S.c;z.ps=any?'…':'';go('res');if(!any)return;
 z.mk=async nm=>{z.nn=!nm;try{z.file=new File([await poster({name:nm||'शाब्बास!',r:right,m:z.qs.length,sub,c})],'abhinandan.jpg',{type:'image/jpeg'});z.ps=URL.createObjectURL(z.file)}catch{z.ps=''}
 if(S.view=='res'&&S.z==z){$('ps').outerHTML=pview();if(z.ps){sound(true);party()}}};
 z.mk(await kidName())}
const canSend=f=>{try{return!!navigator.canShare?.({files:[f]})}catch{return false}};
const pview=()=>{const z=S.z;return`<div id="ps">${z.ps=='…'?'<div class="sheet"><p>तुमचे पोस्टर तयार होत आहे…</p></div>':z.ps?`<img class="poster" src="${z.ps}" alt="अभिनंदन पोस्टर"><div class="row pb">${canSend(z.file)?'<button class="go" id="sh" data-a="share">पोस्टर शेअर करा</button>':''}<a class="btn" id="dl" href="${z.ps}" download="abhinandan.jpg">फोटो सेव्ह करा</a></div>${z.nn?'<form class="sheet" id="nf"><label for="nm">पोस्टरवर मुलाचे नाव टाका</label><input type="text" id="nm" maxlength="60" autocomplete="name"><button class="go" id="nb">नावाचे पोस्टर बनवा</button></form>':''}`:''}</div>`};
function conf(t,p,y,fn){$('dt').textContent=t;$('dp').textContent=p;$('dy').textContent=y;ask=fn;$('dlg').showModal()}
$('dy').onclick=()=>{$('dlg').close();ask()};$('dn').onclick=()=>$('dlg').close();
// मोबाईलचे मोठे फोटो पाठवण्याआधी लहान केले जातात
async function shrink(file){const u=URL.createObjectURL(file);try{const i=new Image;i.src=u;await i.decode();const k=Math.min(1,1000/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,i.naturalWidth*k);c.height=Math.max(1,i.naturalHeight*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.85)}finally{URL.revokeObjectURL(u)}}
$('file').onchange=async()=>{const file=$('file').files[0],f=S.f,k=slot;if(!file||up)return;up=1;msg='चित्र टाकत आहे…';draw();
 try{const b=await shrink(file).catch(()=>{throw{code:'bad'}}),id=await Store.putImage(b);IMG[id]=b;if(k=='q')f.qi=id;else f.oi[k]=id;msg='चित्र टाकले.'}
 catch(x){msg=x?.code=='bad'?'हे चित्र उघडता आले नाही. JPG किंवा PNG निवडा.':'चित्र टाकता आले नाही. पुन्हा प्रयत्न करा.'}
 up=0;if(S.view=='edit')draw()};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset.v)});
app.addEventListener('input',e=>{const i=e.target.id,f=S.f;if(i=='us'){find=e.target.value;const q=document.createElement('div');q.innerHTML=ulist();$('ua').innerHTML=q.querySelector('#ua').innerHTML}else if(i=='fq')f.q=e.target.value;else if(/^o\d$/.test(i))f.o[i[1]]=e.target.value;else if(/^r\d$/.test(i))f.a=+i[1]});
app.addEventListener('submit',async e=>{e.preventDefault();
 if(e.target.id=='nf'){const n=$('nm').value.trim();if(!n)return $('nm').focus();try{localStorage.setItem('nm',n)}catch{}$('nb').disabled=true;URL.revokeObjectURL(S.z.ps);$('ps').scrollIntoView({block:'start'});return S.z.mk(n)}
 if(e.target.id=='rg'){const v=Object.fromEntries(['n','sc','vi'].map(k=>[k,$('r-'+k).value.trim()]));v.c=+$('r-c').value;v.mo=dig($('r-mo').value).replace(/\D/g,'').replace(/^(91|0)(?=\d{10}$)/,'');
  for(const [k,m] of [['n','मुलाचे नाव लिहा.'],['mo',''],['sc','शाळेचे नाव लिहा.'],['vi','गाव किंवा तालुका लिहा.']])if(k=='mo'?!/^[6-9]\d{9}$/.test(v.mo):!v[k]){say(m||'10 अंकी मोबाईल नंबर लिहा.');return $('r-'+k).focus()}
  if(!$('r-ok').checked)return say('खालच्या चौकटीवर टच करून मान्यता द्या.');
  $('rb').disabled=true;say('नोंदणी करत आहे…');
  try{await Store.register(v);ME=v;DR={};msg='';if(S.view=='pap')isFree(pid())?open():draw(1)}catch(x){if($('rb'))$('rb').disabled=false;const z=x?.code||'';if(z=='permission-denied'){say('माहिती तपासत आहे…');return open()}say(/operation/.test(z)?'नोंदणीची सोय अजून सुरू झालेली नाही.':'नोंदणी झाली नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा.')}return}
 if(e.target.id=='lg'){const m=$('em').value.trim(),p=$('pw').value;if(!m||!p)return say('ईमेल आणि पासवर्ड लिहा.');$('li').disabled=true;say('लॉगिन करत आहे…');try{await Store.login(m,p)}catch(x){if($('li'))$('li').disabled=false;say(x?.code=='auth/network-request-failed'?'इंटरनेट तपासा.':x?.code=='auth/too-many-requests'?'खूप वेळा चुकले. थोड्या वेळाने प्रयत्न करा.':/invalid-(credential|email|login)|wrong-password|user-not-found/.test(x?.code||'')?'ईमेल किंवा पासवर्ड चुकला.':'लॉगिन सुरू झाले नाही. पान पुन्हा उघडा. ('+esc(x?.code||'जुने पान')+')')}return}if(busy||up)return;const f=S.f,q=f.q.trim(),o=f.o.map(x=>x.trim());
 if(!q&&!f.qi){say('प्रश्न लिहा किंवा चित्र टाका.');return $('fq').focus()}
 const m=o.findIndex((x,i)=>!x&&!f.oi[i]);if(m>=0){say(`पर्याय ${L[m]} लिहा किंवा चित्र टाका.`);return $('o'+m).focus()}
 if(!f.id&&qs(S.c,S.e,S.p,S.s).length>=sub()[1])return draw();
 if(new Set(o.map((x,i)=>x+'|'+(f.oi[i]||''))).size<4)return say('दोन पर्याय सारखे आहेत.');
 if(f.a==null)return say('बरोबर उत्तराच्या गोलावर टच करा.');
 busy=true;$('sv').disabled=true;say('जतन करत आहे…');
 try{const old=f.id&&PAP[pid()].find(x=>x.id==f.id);mark(await Store.save(pid(),subs(),{id:f.id||Store.newId(),s:S.s,q,qi:f.qi,o,oi:[...f.oi],a:f.a,t:f.t??Date.now()},sub()[1]));if(old)tidy([old.qi,...old.oi]);busy=false;S.f=blank();msg='प्रश्न जतन झाला. पुढचा प्रश्न टाका.';if(S.view=='edit'){draw();$('fq')?.focus()}}
 catch(x){busy=false;if($('sv'))$('sv').disabled=false;say(x?.code=='full'?'या विषयाचे प्रश्न पूर्ण झाले आहेत.':x?.code=='permission-denied'?'या खात्याला प्रश्न टाकण्याची परवानगी नाही.':'जतन झाले नाही. पुन्हा प्रयत्न करा.')}});
history.replaceState({view:'home'},'');draw();
if(!window.FB?.apiKey){note='';ready=true}else{Store.init(window.FB);refresh();
 Store.onUser(u=>{const was=owner;owner=u;if(u!=was)FREE.forEach(k=>delete PAP[k]);if(!u)flush();if(u&&!was){Store.count(false).then(n=>{pend=n;if($('bar'))$('bar').innerHTML=bar()},()=>{});fetch('papers/list.json').then(r=>r.json()).then(j=>{READY=j;if(S.view=='ex')draw()}).catch(()=>{});if(S.view=='login')go('home');else if(S.view!='quiz')draw()}else if(was&&!u)go('home')})}
}
