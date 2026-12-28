{
// स्वराज प्रकाशनगृह: विद्यार्थ्यांसाठी पेपर आणि मालकासाठी प्रश्न टाकण्याची सोय
const $=i=>document.getElementById(i),app=$('app');
const CLS=['पहिली','दुसरी','तिसरी','चौथी','पाचवी','सहावी','सातवी'],L=['1','2','3','4'];
// c: ही परीक्षा कोणत्या इयत्तांना आहे. s: प्रत्येक पेपरमध्ये विषयवार प्रश्नसंख्या
const EX={kts:{n:'KTS / मिशन आरंभ',c:[1,2],s:{mar:['मराठी',20],mat:['गणित',20],eng:['इंग्रजी',10]}},bds:{n:'BDS',c:[1,2],s:{mat:['गणित',20],bud:['बुद्धिमत्ता',20],sci:['Science',10]}},
pra:{n:'प्रज्ञाशोध',c:[3,6],s:{mar:['मराठी',25],mat:['गणित',25],eng:['इंग्रजी',25],bud:['बुद्धिमत्ता',25]}},shi:{n:'शिष्यवृत्ती',c:[4],s:{mar:['मराठी',25],mat:['गणित',50],eng:['इंग्रजी',25],bud:['बुद्धिमत्ता',50]}},
jnv:{n:'जवाहर नवोदय विद्यालय',c:[5],s:{man:['मानसिक क्षमता चाचणी',40],mat:['गणित',20],par:['परिसर अभ्यास',20],mar:['मराठी',20]}},sai:{n:'सातारा सैनिक स्कूल',c:[5],s:{mar:['मराठी',25],mat:['गणित',50],eng:['इंग्रजी',25],bud:['बुद्धिमत्ता',25],sci:['सामान्य विज्ञान',25]}},
uch:{n:'उच्च प्राथमिक शिष्यवृत्ती',c:[7],s:{mar:['मराठी',25],mat:['गणित',50],eng:['इंग्रजी',25],bud:['बुद्धिमत्ता',50]}},
itr:{n:'इतर परीक्षा',c:[3,4,5,6,7],s:{mar:['मराठी',25],mat:['गणित',25],eng:['इंग्रजी',25],bud:['बुद्धिमत्ता',25]}}};
// अभ्यास साहित्य: papers/{इयत्ता}_lib_1 = {qs:[{id,s,n: नाव,u: लिंक,t}]}
const LIB={pdf:['PDF','उघडा'],aud:['ऑडिओ','ऐका'],vid:['व्हिडिओ','पाहा']};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const blank=()=>({id:null,q:'',qi:null,o:['','','',''],oi:[null,null,null,null],a:null});
let S={view:'home',c:1,e:'kts',p:1,s:'mar',f:blank()};
let up=0,ask,slot;
let owner=false,ready=false,note='',msg='',busy=false,INDEX={},READY=[];const PAP={},IMG={},load={};
const pid=(c=S.c,e=S.e,p=S.p)=>`${c}_${e}_${p}`,subs=(e=S.e)=>Object.keys(e=='lib'?LIB:EX[e].s);
const norm=a=>[...a].filter(x=>Array.isArray(x.o)||x.u).sort((x,y)=>x.t-y.t||(x.id<y.id?-1:1));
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
const locked=()=>!owner&&LOCK==pid(),inP=()=>S.view=='pap'||S.view=='lis';
const when=t=>t?new Date(t).toLocaleString('mr-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'';
const rname=r=>{const [c,e,p]=r.p.split('_'),i=plist(c,e).indexOf(+p);return`${EX[e]?.n||e}, पेपर ${i<0?p:i+1}, ${r.k=='all'?'पूर्ण पेपर':EX[e]?.s[r.k]?.[0]||r.k}`};
const rmark=r=>`<b>${r.r} / ${r.m}</b>${r.x?`, ${r.x} सोडले`:''}${r.k=='all'&&r.b?'<br>'+Object.entries(r.b).map(([s,b])=>`${EX[r.p.split('_')[1]]?.s[s]?.[0]||esc(s)} ${+b[0]}/${+b[1]}`).join(', '):''}`;
const wa=x=>`https://wa.me/91${x.mo}?text=${encodeURIComponent(`🌹 स्वराज प्रकाशनगृह, कोल्हापूर 🌹\n\n${x.n} साठी सराव पेपर सुरू केले आहेत.\n\nइथे सोडवा: ${SITE}`)}`;
const ucard=x=>`<div class="it"><p><b>${esc(x.n)}</b>, इयत्ता ${CLS[x.c-1]||''}${x.ok=='stop'?' <b>(थांबवलेली)</b>':''}</p><p class="mut">${esc(x.sc)}, ${esc(x.vi)}<br>मोबाईल: ${esc(x.mo)}<br>नोंदणी: ${when(x.t)}</p><div class="row" style="margin-top:8px">${x.ok===true?`<button data-a="ures" data-v="${esc(x.id)}">${RES[x.id]?'निकाल लपवा':'निकाल पाहा'}</button><a class="btn" href="${esc(wa(x))}" target="_blank" rel="noopener">WhatsApp</a><button data-a="uno" data-v="${esc(x.id)}">परवानगी थांबवा</button>`:`<button class="go" data-a="uok" data-v="${esc(x.id)}">${x.ok?'पुन्हा परवानगी द्या':'परवानगी द्या'}</button>`}<button data-a="udel" data-v="${esc(x.id)}">काढून टाका</button></div>${RES[x.id]?`<div class="rs">${RES[x.id]=='…'?'<p>उघडत आहे…</p>':RES[x.id].map(r=>`<p>${rname(r)}: ${rmark(r)} <span class="mut">${when(r.t)}</span></p>`).join('')||'<p>अजून एकही पेपर पूर्ण केलेला नाही.</p>'}</div>`:''}</div>`;
const ulist=()=>{if(!USERS)return'<div class="sheet"><p>माहिती उघडत आहे…</p></div>';const U=USERS.filter(x=>x.c==cf),f=dig(find).trim().toLowerCase(),m=x=>!f||[x.n,x.sc,x.vi,x.mo].some(v=>dig(v).toLowerCase().includes(f)),w=U.filter(x=>x.ok===false),a=U.filter(x=>x.ok&&m(x)),yes=U.filter(x=>x.ok===true).length,by=Object.fromEntries(USERS.map(x=>[x.id,x])),rc=REC.filter(r=>(by[r.u]?.c||r.p[0])==cf);
 return`<div class="ctab">${CLS.map((n,i)=>{const l=USERS.filter(x=>x.c==i+1),v=l.filter(x=>x.ok===false).length;return`<button id="cf${i+1}" data-a="cpick" data-v="${i+1}" aria-pressed="${cf==i+1}"><b>इयत्ता ${n}</b><span>${l.length} मुले${v?`, ${v} नवीन`:''}</span></button>`}).join('')}</div><div class="sheet"><h3>${CLS[cf-1]}: परवानगीची वाट पाहणारे (${w.length})</h3>${w.length>1?`<button class="go" id="uall" data-a="uall" style="margin:10px 0 14px" ${busy?'disabled':''}>सर्व ${w.length} जणांना परवानगी द्या</button>`:''}${w.slice(0,30).map(ucard).join('')||'<p class="mut">नवीन नोंदणी नाही.</p>'}${w.length>30?`<p class="mut">आणखी ${w.length-30} जण आहेत.</p>`:''}</div><div class="sheet"><h3>${CLS[cf-1]}: अलीकडे सोडवलेले पेपर</h3>${rc.map(r=>`<div class="it"><p><b>${esc(by[r.u]?.n||'नाव सापडले नाही')}</b> <span class="mut">${when(r.t)}</span></p><p>${rname(r)}: ${rmark(r)}</p></div>`).join('')||'<p class="mut">अलीकडे कोणी पेपर पूर्ण केलेला नाही.</p>'}</div><div class="sheet"><h3>${CLS[cf-1]}: परवानगी दिलेले विद्यार्थी (${yes})</h3><label for="us">नाव, शाळा, गाव किंवा मोबाईल शोधा</label><input type="text" id="us" autocomplete="off" value="${esc(find)}"><div id="ua">${alist(a)}</div></div>`};
const alist=a=>(find.trim()?`<p class="mut">${a.length} जण सापडले.</p>`:'')+a.slice(0,50).map(ucard).join('')+(a.length>50?'<p class="mut">बाकीचे पाहण्यासाठी वर शोधा.</p>':'')||'<p class="mut">कोणी सापडले नाही.</p>';
const AD={
kts:['jahirat.webp',1200,800,'नमस्कार, मला 27 सराव पेपर्सचा प्रश्नसंच हवा आहे.','इयत्ता 1ली व 2री साठी मिशन अंकुर, आरंभ, KTS प्रश्नसंच. 27 सराव पेपर्स, किंमत फक्त ₹149'],
shi4:['jahirat-4.webp',1080,1500,'नमस्कार, मला इयत्ता 4थी शिष्यवृत्तीच्या 42 सराव प्रश्नपत्रिकांची टेस्ट सिरीज हवी आहे.','इयत्ता 4थी प्राथमिक शिष्यवृत्ती परीक्षा टेस्ट सिरीज. 42 सराव प्रश्नपत्रिका, 3150 प्रश्न, किंमत फक्त ₹300']};
const ad=()=>{if(!PH)return'';const [f,w,h,m,t]=AD[S.c==4&&S.e=='shi'?'shi4':'kts'];return`<a class="ad" id="ad" target="_blank" rel="noopener" href="${esc(`https://wa.me/91${PH}?text=${encodeURIComponent(m)}`)}"><img src="${f}" width="${w}" height="${h}" alt="स्वराज प्रकाशनगृह, कोल्हापूर: ${t}. WhatsApp ${PH}"></a>`};
const gate=()=>(S.e=='lib'?top(LIB[S.s][0],'lib'):top(`पेपर ${no(S.p)}`,'ex'))+(isFree(pid())?'':ad()+contact())+(ME?.ok=='stop'?`<div class="sheet"><h3>परवानगी थांबवली आहे</h3><p>स्वराज प्रकाशनगृहाशी संपर्क करा.</p><p class="msg" id="msg" role="status"></p><button class="go" id="ck" data-a="chk">पुन्हा तपासा</button></div>`:ME?`<div class="sheet"><h3>${esc(ME.n)}, नोंदणी झाली आहे</h3><p>स्वराज प्रकाशनगृहाने परवानगी दिली की सर्व पेपर आणि अभ्यास साहित्य उघडेल. थोड्या वेळाने पुन्हा तपासा.</p><p class="msg" id="msg" role="status">${msg}</p><div class="row"><button class="go" id="ck" data-a="chk">पुन्हा तपासा</button><button id="fx2" data-a="redo">माहिती बदला</button></div></div>`:`<form class="sheet" id="rg"><h3>${S.e=='lib'?'अभ्यास साहित्य पाहण्यासाठी':'पेपर सोडवण्यासाठी'} नोंदणी करा</h3><p>ही माहिती पालकांनी भरावी. ती एकदाच भरावी लागते.${isFree(pid())?' नोंदणी केली की पेपर लगेच उघडेल.':''}</p>${[['n','मुलाचे पूर्ण नाव','name'],['mo','पालकांचा मोबाईल नंबर','tel'],['sc','शाळेचे नाव','organization'],['vi','गाव / तालुका','off']].map(([k,l,ac])=>`<label for="r-${k}">${l}</label><input type="${k=='mo'?'tel':'text'}" id="r-${k}" maxlength="${k=='mo'?15:80}" autocomplete="${ac}" value="${esc(DR[k])}">`).join('')}<label for="r-c">इयत्ता</label><select id="r-c">${CLS.map((n,i)=>np(i+1)||(DR.c||S.c)==i+1?`<option value="${i+1}" ${(DR.c||S.c)==i+1?'selected':''}>${n}</option>`:'').join('')}</select><label class="agree"><input type="checkbox" id="r-ok"><span>मी पालक आहे. ही माहिती आणि मुलाचे गुण स्वराज प्रकाशनगृहाला दिसतील, हे मला मान्य आहे.</span></label><p class="msg" id="msg" role="status"></p><button class="go" id="rb">नोंदणी करा</button></form>`);
let DR={},LD={};
const cnt=n=>n?n+' पेपर':ready?'पेपर नाहीत':'उघडत आहे…';
const np=(c,e)=>(e?[e]:Object.keys(EX)).reduce((n,e)=>n+plist(c,e).length,0);
const top=(t,back)=>`<div class="row top"><button id="back" data-a="go" data-v="${back}">मागे</button></div><h1 tabindex="-1">${t}</h1>`;
const bar=()=>note?`<div class="pub row sp" role="status"><span>${note}</span><button id="re" data-a="retry">पुन्हा प्रयत्न करा</button></div>`:owner?`<div class="adm row sp"><span>तुम्ही मालक म्हणून लॉगिन आहात</span><span class="row"><button id="ub" data-a="users">विद्यार्थी${pend?` (${pend} नवीन)`:''}</button><button id="lo" data-a="logout">बाहेर पडा</button></span></div>`:'';
const list=()=>{const a=qs(S.c,S.e,S.p,S.s);return`<h3>टाकलेले प्रश्न (${a.length} / ${sub()[1]})</h3>${a.length?a.map((x,i)=>`<div class="it">${im(x.qi,'qi','प्रश्नाचे चित्र')}<p><b>${i+1}. ${esc(x.q)}</b></p><div class="mut row">उत्तर: ${L[x.a]}) ${esc(x.o[x.a])} ${im(x.oi[x.a],'oi','उत्तराचे चित्र')}</div><div class="row" style="margin-top:8px"><button data-a="ed" data-v="${esc(x.id)}">बदला</button><button data-a="del" data-v="${esc(x.id)}">काढा</button></div></div>`).join(''):'<p class="mut">अजून प्रश्न नाहीत. वर पहिला प्रश्न टाका.</p>'}`};
const pic=(k,id)=>id?`<div class="th">${im(id,'','निवडलेले चित्र')}<button type="button" id="x${k}" data-a="noimg" data-v="${k}">चित्र काढा</button></div>`:'';
const ib=k=>`<button type="button" id="i${k}" data-a="img" data-v="${k}" ${up?'disabled':''} aria-label="${k=='q'?'प्रश्नासाठी चित्र':'पर्याय '+L[k]+' साठी चित्र'}">चित्र</button>`;
/*ART*/
/*FX*/
const brand=()=>S.view=='home'?'':'<div class="brand"><div class="logo"></div>स्वराज प्रकाशनगृह</div>';
// add: आधीच टाकलेल्या पेपरमध्ये भर घालायचे प्रश्न (t: भर घातल्यावरची संख्या)
const wait=()=>READY.filter(x=>x.c==S.c&&x.e==S.e&&(x.add?num(x.c,x.e,x.p)&&num(x.c,x.e,x.p)<x.t:!num(x.c,x.e,x.p)));
const ready_=()=>{const w=owner&&ready?wait():[],q=w.reduce((n,x)=>n+(x.add||0),0);return q?`<div class="sheet row sp"><div><h3>तयार प्रश्न: ${q}</h3><p class="mut">${w.length} पेपरमध्ये भर</p></div><button class="go" id="im-all" data-a="imp" ${busy?'disabled':''}>${busy?'टाकत आहे…':q+' प्रश्न टाका'}</button></div>`:w.length?`<div class="sheet row sp"><div><h3>तयार पेपर: ${w.length}</h3><p class="mut">${esc(w[0].n)}${w.length>1?' ते '+esc(w.at(-1).n.split(' ').at(-1)):''}</p></div><button class="go" id="im-all" data-a="imp" ${busy?'disabled':''}>${busy?'टाकत आहे…':w.length>1?'सर्व पेपर टाका':'पेपर टाका'}</button></div>`:''};
const V={
home:()=>`<section class="hero">${TORAN}<div class="sun"><div class="logo" role="img" aria-label="स्वराज प्रकाशनगृह, कोल्हापूर यांचा लोगो"></div></div><h1 tabindex="-1">स्वराज प्रकाशनगृह</h1><p>KTS, मिशन आरंभ, BDS, प्रज्ञाशोध, शिष्यवृत्ती, नवोदय आणि सैनिक स्कूल परीक्षांचा सराव</p>${FORT}</section><h2 class="pick">तुमची इयत्ता निवडा</h2><div class="cls">${CLS.map((n,i)=>`<button id="c${i+1}" class="k${i+1}" data-a="cls" data-v="${i+1}"><i class="rd">${KID[i]}</i><b>${n}</b><span>${cnt(np(i+1))}</span></button>`).join('')}</div>${owner?'':'<p class="foot"><button id="ow" data-a="go" data-v="login">मालकासाठी लॉगिन</button></p>'}`,
cls:()=>`<div class="hd"><div>${top(`इयत्ता ${CLS[S.c-1]}`,'home')}<p>परीक्षा किंवा अभ्यास साहित्य निवडा.</p></div>${KID[S.c-1]}</div><div class="ex big2">${Object.entries(EX).filter(([,x])=>x.c.includes(S.c)).map(([k,x])=>`<button id="e-${k}" class="x-${k}" data-a="ex" data-v="${k}">${ICON[k]}<b>${x.n}</b><span>${cnt(np(S.c,k))}</span></button>`).join('')}<button id="e-lib" class="x-lib" data-a="lib" data-v="lib">${ICON.lib}<b>अभ्यास साहित्य</b><span>PDF, ऑडिओ, व्हिडिओ</span></button></div>`,
lib:()=>top('अभ्यास साहित्य','cls')+`<p>इयत्ता ${CLS[S.c-1]}</p><div class="ex big2 l3">${Object.entries(LIB).map(([k,[n]])=>{const c=num(S.c,'lib',1,k);return`<button id="l-${k}" class="x-${k}" data-a="lis" data-v="${k}">${ICON[k]}<b>${n}</b><span>${c||(ready?'लवकरच येईल':'उघडत आहे…')}</span></button>`}).join('')}</div>`,
lis(){if(locked())return gate();const [n,go]=LIB[S.s],w=!PAP[pid()],c=num(S.c,'lib',1,S.s),a=qs(S.c,'lib',1,S.s);return top(n,'lib')+`<p>अभ्यास साहित्य, इयत्ता ${CLS[S.c-1]}</p>${owner?`<form class="sheet" id="lf"><h3>नवीन ${n} टाका</h3><label for="ln">नाव</label><input type="text" id="ln" maxlength="120" autocomplete="off" value="${esc(LD.ln)}"><label for="lu">लिंक</label><input type="text" id="lu" inputmode="url" autocomplete="off" value="${esc(LD.lu)}"><p class="mut">${S.s=='vid'?'YouTube किंवा Google Drive ची लिंक पेस्ट करा.':'Google Drive ची लिंक पेस्ट करा.'} Drive मध्ये "Anyone with the link" निवडलेले हवे.</p><p class="msg" id="msg" role="status">${msg}</p><button class="go" id="lb" ${w||busy?'disabled':''}>जतन करा</button></form>`:''}<div class="sheet">${w&&(c||!ready)?'<p>उघडत आहे…</p>':a.map(x=>{const m=S.s!='pdf'&&embed(x.u),on=m&&S.pl==x.id;return`<div class="it"><p><b>${esc(x.n)}</b></p>${on?`<iframe class="pl ${S.s}" src="${esc(m)}" title="${esc(x.n)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`:''}<div class="row" style="margin-top:8px">${m&&!on?`<button class="go" data-a="play" data-v="${esc(x.id)}">${go}</button>`:`<a class="btn" target="_blank" rel="noopener" href="${esc(link(x.u))}">${m?'वेगळ्या पानावर उघडा':go}</a>`}${owner?`<button data-a="ldel" data-v="${esc(x.id)}">काढा</button>`:''}</div></div>`}).join('')||`<p>${owner?'अजून काही टाकलेले नाही.':'लवकरच येईल.'}</p>`}</div>`},
ex(){const a=papers(),nx=(a.at(-1)||0)+1;return top(EX[S.e].n,'cls')+`<p>इयत्ता ${CLS[S.c-1]}.${a.every(p=>num(S.c,S.e,p)==tot(S.e))?` प्रत्येक पेपर ${tot(S.e)} प्रश्नांचा.`:''}</p>${!a.length&&!owner?`<div class="sheet"><p>${ready?'अजून पेपर आलेले नाहीत.':'पेपर उघडत आहेत…'}</p></div>`:''}<div class="ex">${a.map(p=>`<button id="p-${p}" data-a="pap" data-v="${p}">पेपर ${no(p)}<span class="mut">${num(S.c,S.e,p)}${owner?` / ${tot(S.e)}`:''} प्रश्न${isFree(pid(S.c,S.e,p))?', मोफत':''}</span></button>`).join('')}${owner?`<button id="p-n" data-a="pap" data-v="${nx}">नवीन पेपर ${no(nx)}<span class="mut">प्रश्न टाकायला सुरुवात करा</span></button>`:''}</div>${ready_()}<p class="msg" id="msg" role="status">${msg}</p>`},
pap(){if(locked())return gate();const m=num(S.c,S.e,S.p),w=!PAP[pid()];return top(`पेपर ${no(S.p)}`,'ex')+`<p>${EX[S.e].n}, इयत्ता ${CLS[S.c-1]}</p><div class="ex ${subs().length>3?'four':'three'}">${Object.entries(EX[S.e].s).map(([k,[n,x]])=>{const c=num(S.c,S.e,S.p,k);return`<div class="win w-${k}"><div class="wt">${ICON[k]}</div><h3>${n}</h3><p class="mut">${c}${owner?` / ${x}`:''} प्रश्न</p><div class="row"><button class="go" id="s-${k}" data-a="solve" data-v="${k}" ${c&&!w?'':'disabled'}>सोडवा</button>${owner?`<button id="a-${k}" data-a="add" data-v="${k}" ${w?'disabled':''}>प्रश्न टाका</button>`:''}</div></div>`}).join('')}</div><div class="sheet row sp"><div><h3>पूर्ण पेपर</h3><p class="mut">${{4:'चारही',5:'पाचही'}[subs().length]||'तिन्ही'} विषय एकत्र, ${m} प्रश्न</p></div><button class="go" id="s-all" data-a="solve" data-v="all" ${m&&!w?'':'disabled'}>पूर्ण पेपर सोडवा</button></div>`},
users:()=>top('विद्यार्थी आणि निकाल','home')+`<p class="msg" id="msg" role="status">${msg}</p><div id="ul">${ulist()}</div>`,
login:()=>top('मालकाचे लॉगिन','home')+`<form class="sheet" id="lg"><label for="em">ईमेल</label><input type="email" id="em" autocomplete="username"><label for="pw">पासवर्ड</label><input type="password" id="pw" autocomplete="current-password"><p class="msg" id="msg" role="status"></p><button class="go" id="li">लॉगिन करा</button></form>`,
edit(){const f=S.f,fl=!f.id&&qs(S.c,S.e,S.p,S.s).length>=sub()[1];return top(`${sub()[0]}: प्रश्न टाका`,'pap')+`<p>${where()}</p>${fl?`<div class="sheet"><p><b>या विषयाचे ${sub()[1]} प्रश्न पूर्ण झाले.</b></p></div>`:`<form class="sheet" id="fm"><div class="row sp"><label for="fq">${f.id?'प्रश्न बदला':'नवीन प्रश्न'}</label>${ib('q')}</div><textarea id="fq">${esc(f.q)}</textarea>${pic('q',f.qi)}<p><b>चार पर्याय</b> <span class="mut">बरोबर उत्तराच्या गोलावर टच करा.</span></p>${L.map((l,i)=>`<div class="o"><input type="radio" name="fa" id="r${i}" value="${i}" ${f.a===i?'checked':''} aria-label="पर्याय ${l} बरोबर आहे"><i>${l}</i><input type="text" id="o${i}" aria-label="पर्याय ${l}" autocomplete="off" value="${esc(f.o[i])}">${ib(i)}${pic(i,f.oi[i])}</div>`).join('')}<p class="msg" id="msg" role="status">${msg}</p><div class="row"><button class="go" id="sv" ${up||busy?'disabled':''}>प्रश्न जतन करा</button>${f.id?'<button type="button" id="cx" data-a="cx">बदल रद्द करा</button>':''}</div></form>`}<div class="sheet" id="ql">${list()}</div>`},
quiz(){const z=S.z,x=z.qs[z.i],p=z.an[z.i],d=p!=null,ok=p==x.a,last=z.i==z.qs.length-1;return`<h1 tabindex="-1">${z.n}</h1><p>${where()}</p><div class="sheet quiz"><p class="mut">प्रश्न ${z.i+1} / ${z.qs.length}, ${EX[S.e].s[x.s][0]}</p>${ques(x)}${opts(x,p,d)}${d?'':`<div class="row" style="margin-top:16px"><button id="pv" data-a="mv" data-v="${z.i-1}" ${z.i?'':'disabled'}>मागे</button>${last?'':`<button id="nx" data-a="mv" data-v="${z.i+1}">पुढे</button>`}</div>`}</div><div class="sheet"><p>${z.an.filter(a=>a!=null).length} / ${z.qs.length} उत्तरे दिली</p><div class="pal">${z.qs.map((q,i)=>{const n=z.an[i]!=null,g=z.an[i]==q.a;return`<button id="g${i}" data-a="mv" data-v="${i}" class="${n?g?'pr':'pw':''} ${i==z.i?'cur':''}" aria-label="प्रश्न ${i+1}${n?g?', बरोबर':', चुकले':''}">${i+1}</button>`}).join('')}</div><button id="end" data-a="end">पेपर संपवा</button></div>${d?`<div class="fb ${ok?'yes':'no'}" role="status"><div class="fk">${(ok?KID:SADKID)[S.c-1]}</div><div><b>${ok?'अभिनंदन! '+['शाब्बास!','खूप छान!','एकदम बरोबर!'][z.i%3]:'अरेरे! चुकलं.'}</b><p>${ok?'तुझे उत्तर बरोबर आहे.':`बरोबर उत्तर: ${L[x.a]}) ${esc(x.o[x.a])}`}</p><button class="go" id="nq" data-a="${last?'end':'mv'}" data-v="${z.i+1}">${last?'निकाल पाहा':'पुढचा प्रश्न'}</button></div></div>`:''}`},
res(){const z=S.z,ok=i=>z.an[i]==z.qs[i].a,by={};z.qs.forEach((x,i)=>{const b=by[x.s]??=[0,0];b[1]++;if(ok(i))b[0]++});const n=z.qs.filter((_,i)=>ok(i)).length,k=z.an.filter(a=>a==null).length;
 return top('निकाल','pap')+`<p>${z.n}, ${where()}</p>${pview()}<div class="sheet"><p class="big">${n} / ${z.qs.length}</p><p>${n} बरोबर, ${z.qs.length-n-k} चुकले, ${k} सोडले</p>${Object.keys(by).length>1?Object.entries(by).map(([s,b])=>`<p><b>${EX[S.e].s[s][0]}:</b> ${b[0]} / ${b[1]}</p>`).join(''):''}<button class="go" id="ag" data-a="solve" data-v="${z.k}" style="margin-top:14px">पुन्हा सोडवा</button></div>${z.qs.map((x,i)=>`<div class="sheet"><p class="mut">प्रश्न ${i+1}, ${EX[S.e].s[x.s][0]}${z.an[i]==null?', उत्तर दिले नाही':''}</p>${ques(x)}${opts(x,z.an[i],1)}</div>`).join('')}`}};
const link=t=>{try{const u=new URL(String(t).match(/https:\/\/\S+/)[0]);return u.href}catch{return''}};
// YouTube आणि Drive ची लिंक पानातच चालवण्यासाठी
const embed=t=>{const u=link(t);if(!u)return'';const {hostname:h,pathname:p,searchParams:q}=new URL(u);let i;
 if(/^(www\.|m\.)?youtube\.com$|^youtu\.be$/.test(h)){i=h=='youtu.be'?p.slice(1):q.get('v')||p.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];return/^[\w-]{11}$/.test(i||'')?'https://www.youtube-nocookie.com/embed/'+i+'?playsinline=1&rel=0':''}
 if(h=='drive.google.com'){i=p.match(/^\/file\/(?:u\/\d+\/)?d\/([\w-]+)/)?.[1]||(/^\/(open|uc)$/.test(p)&&q.get('id'));const r=q.get('resourcekey');return/^[\w-]{10,}$/.test(i||'')?`https://drive.google.com/file/d/${i}/preview`+(r?'?resourcekey='+encodeURIComponent(r):''):''}
 return''};
const ques=x=>(x.q?`<p class="q">${esc(x.q)}</p>`:'')+im(x.qi,'qi','प्रश्नाचे चित्र');
const opts=(x,p,d)=>x.o.map((o,i)=>{const r=d&&i==x.a,w=d&&i==p&&!r;return`<button class="opt ${r?'right':w?'wrong':!d&&i===p?'on':''}" ${d?'disabled':`id="p${i}" data-a="ans" data-v="${i}" aria-pressed="${i===p}"`}><span class="b">${L[i]}</span><span>${esc(o)}${im(x.oi[i],'oi','पर्याय '+L[i])}</span>${r?'<span class="tag">बरोबर</span>':w?'<span class="tag">तुमचे उत्तर</span>':''}</button>`}).join('');
function draw(t){if(S.view=='users'&&!owner)S.view='home';if(S.view=='edit'&&!owner)S.view='pap';const f=document.activeElement?.id;document.body.className=S.view=="home"?"home":"in k"+S.c+(S.view=="quiz"&&S.z.an[S.z.i]!=null?" fbon":"");app.innerHTML=`<div id="bar">${bar()}</div>`+brand()+V[S.view]();hydrate();
 if(t){scrollTo(0,0);app.querySelector('h1').focus({preventScroll:true})}else{const e=(f&&$(f)&&!$(f).disabled&&$(f))||null;e?.focus({preventScroll:true})}}
const go=v=>{calm();S.view=v;msg='';history.pushState({view:v,c:S.c,e:S.e,p:S.p,s:S.s},'');draw(1)};
onpopstate=e=>{calm();if($('dlg').open)$('dlg').close();const h=e.state||{view:'home'};if(h.view=='edit'||h.view=='quiz'||h.view=='res')h.view='pap';S={...S,...h};msg='';draw(1);if(inP())open()};
const fail=()=>{note='पेपर उघडता आले नाहीत. इंटरनेट तपासा.';if($('bar'))$('bar').innerHTML=bar()};
// फॉर्म किंवा चालू चाचणी न बिघडवता यादी ताजी करा
function fresh(){if(['quiz','res','edit','login','users'].includes(S.view)||S.view=='lis'&&owner||inP()&&locked())$('bar').innerHTML=bar();else draw()}
async function open(){const k=pid();if(PAP[k]&&!owner||S.e=='lib'&&!owner&&!num(S.c,'lib',1))return;try{if(isFree(k)&&!ME){ME=await Store.me();if(!ME){LOCK=k;if(inP()&&pid()==k)draw();return}}PAP[k]=norm(await(isFree(k)?free(k):Store.paper(k)));if(LOCK==k)LOCK='';if(!isFree(k))flush();if(inP()&&pid()==k)draw()}catch(x){if(x?.code=='permission-denied'&&!owner){try{ME=await Store.me()}catch{return fail()}LOCK=k;if(inP()&&pid()==k)draw()}else fail()}}
async function refresh(){try{INDEX=await Store.index();ready=true;note='';fresh();if(inP())open()}catch{fail()}}
const mark=l=>{PAP[pid()]=norm(l);INDEX[pid()]=Object.fromEntries(subs().map(s=>[s,l.filter(x=>x.s==s).length]))};
const used=id=>PAP[pid()].some(x=>x.qi==id||x.oi.includes(id));
const tidy=ids=>ids.filter(i=>i&&!used(i)).forEach(i=>Store.delImage(i).catch(()=>{}));
const say=m=>{msg=m;if($('msg'))$('msg').textContent=m};
const A={
go,cls(v){S.c=+v;go('cls')},ex(v){S.e=v;go('ex')},pap(v){S.p=+v;S.f=blank();go('pap');open()},
lib(){S.e='lib';S.p=1;go('lib')},lis(v){S.s=v;S.pl='';LD={};go('lis');open()},play(v){S.pl=v;draw()},
ldel(v){const x=PAP[pid()]?.find(x=>x.id==v);if(!x)return;conf('हे काढायचे का?',x.n,'काढा',async()=>{try{mark(await Store.remove(pid(),subs(),v));msg='काढले: '+esc(x.n);draw()}catch{say('काढता आले नाही. पुन्हा प्रयत्न करा.')}})},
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
  try{const r=await fetch('papers/'+x.f);if(!r.ok)throw 0;const j=await r.json(),k=pid(c,e,x.p),l=await(x.add?Store.addTo:Store.importPaper)(k,subs(e),j);PAP[k]=norm(l);INDEX[k]=Object.fromEntries(subs(e).map(s=>[s,l.filter(q=>q.s==s).length]));Object.assign(IMG,j.img);n++;
   // जुनी आवृत्ती (जुन्या क्रमांकाखाली) बदललेली नसेल तरच काढा
   if(j.rep){const ok=pid(c,e,j.rep.p),old=await Store.paper(ok),t=q=>JSON.stringify([q.q,q.o,q.a]),m=new Map(j.qs.map(q=>[q.id.split('-')[1],t(q)]));
    if(old.length==j.qs.length&&old.every(q=>q.id.startsWith(j.rep.ids)&&m.get(q.id.split('-')[1])==t(q))){await Store.dropPaper(ok);delete PAP[ok];delete INDEX[ok]}}}
  catch(er){if(er?.code!='exists'){busy=false;show(`${n} पेपर टाकले. ${x.n} टाकता आला नाही. इंटरनेट तपासून पुन्हा बटण दाबा.`+(er?.code=='permission-denied'?' या खात्याला परवानगी नाही.':''));return}}}
 const q=w.reduce((n,x)=>n+(x.add||0),0);busy=false;show(q?q+' प्रश्न टाकले.':n+' पेपर टाकले.');refresh()},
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
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(S.view=='users')loadUsers();else if(inP()&&locked()&&ME)open()});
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
app.addEventListener('input',e=>{const i=e.target.id,f=S.f;if(i=='us'){find=e.target.value;const q=document.createElement('div');q.innerHTML=ulist();$('ua').innerHTML=q.querySelector('#ua').innerHTML}else if(i=='ln'||i=='lu')LD[i]=e.target.value;else if(i=='fq')f.q=e.target.value;else if(/^o\d$/.test(i))f.o[i[1]]=e.target.value;else if(/^r\d$/.test(i))f.a=+i[1]});
app.addEventListener('submit',async e=>{e.preventDefault();
 if(e.target.id=='nf'){const n=$('nm').value.trim();if(!n)return $('nm').focus();try{localStorage.setItem('nm',n)}catch{}$('nb').disabled=true;URL.revokeObjectURL(S.z.ps);$('ps').scrollIntoView({block:'start'});return S.z.mk(n)}
 if(e.target.id=='lf'){if(busy)return;const n=$('ln').value.trim(),u=link($('lu').value);if(!n){say('नाव लिहा.');return $('ln').focus()}if(!u){say('https:// ने सुरू होणारी लिंक पेस्ट करा.');return $('lu').focus()}
  busy=true;$('lb').disabled=true;say('जतन करत आहे…');const k=pid();
  try{const l=await Store.save(k,subs('lib'),{id:Store.newId(),s:S.s,n,u,t:Date.now()},300);busy=false;if(pid()==k&&S.view=='lis'){mark(l);LD={};msg='जतन झाले: '+esc(n);draw()}else delete PAP[k]}
  catch(x){busy=false;if($('lb'))$('lb').disabled=false;say(x?.code=='full'?'या विभागात 300 पेक्षा जास्त टाकता येत नाहीत.':x?.code=='permission-denied'?'या खात्याला परवानगी नाही.':'जतन झाले नाही. पुन्हा प्रयत्न करा.')}return}
 if(e.target.id=='rg'){const v=Object.fromEntries(['n','sc','vi'].map(k=>[k,$('r-'+k).value.trim()]));v.c=+$('r-c').value;v.mo=dig($('r-mo').value).replace(/\D/g,'').replace(/^(91|0)(?=\d{10}$)/,'');
  for(const [k,m] of [['n','मुलाचे नाव लिहा.'],['mo',''],['sc','शाळेचे नाव लिहा.'],['vi','गाव किंवा तालुका लिहा.']])if(k=='mo'?!/^[6-9]\d{9}$/.test(v.mo):!v[k]){say(m||'10 अंकी मोबाईल नंबर लिहा.');return $('r-'+k).focus()}
  if(!$('r-ok').checked)return say('खालच्या चौकटीवर टच करून मान्यता द्या.');
  $('rb').disabled=true;say('नोंदणी करत आहे…');
  try{await Store.register(v);ME=v;DR={};msg='';if(inP())isFree(pid())?open():draw(1)}catch(x){if($('rb'))$('rb').disabled=false;const z=x?.code||'';if(z=='permission-denied'){say('माहिती तपासत आहे…');return open()}say(/operation/.test(z)?'नोंदणीची सोय अजून सुरू झालेली नाही.':'नोंदणी झाली नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा.')}return}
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
