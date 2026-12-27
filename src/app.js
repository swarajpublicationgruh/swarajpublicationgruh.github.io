{
// स्वराज प्रकाशनगृह: विद्यार्थ्यांसाठी पेपर आणि मालकासाठी प्रश्न टाकण्याची सोय
const $=i=>document.getElementById(i),app=$('app');
const CLS=['पहिली','दुसरी'],L=['अ','ब','क','ड'];
// प्रत्येक पेपरमध्ये विषयवार प्रश्नसंख्या
const EX={kts:{n:'KTS / मिशन आरंभ',s:{mar:['मराठी',20],mat:['गणित',20],eng:['इंग्रजी',10]}},bds:{n:'BDS',s:{mat:['गणित',20],bud:['बुद्धिमत्ता',20],sci:['Science',10]}}};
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
const full=(c,e,p)=>Object.keys(EX[e].s).flatMap(s=>qs(c,e,p,s));
const papers=()=>plist(S.c,S.e);
// साठवलेला क्रमांक काहीही असो, दिसणारा क्रमांक सलग 1, 2, 3...
const no=p=>{const a=papers(),i=a.indexOf(+p);return i<0?a.length+1:i+1};
const tot=e=>Object.values(EX[e].s).reduce((n,x)=>n+x[1],0);
const sub=()=>EX[S.e].s[S.s],where=()=>`${EX[S.e].n}, इयत्ता ${CLS[S.c-1]}, पेपर ${no(S.p)}`;
const im=(id,k,alt)=>/^[\w-]{8,64}$/.test(id||'')?`<img class="${k}" data-i="${id}" ${IMG[id]?`src="${IMG[id]}"`:''} alt="${alt}">`:'';
const okImg=d=>/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d);
const pull=id=>IMG[id]?Promise.resolve():load[id]??=Store.image(id).then(d=>{if(okImg(d))IMG[id]=d},()=>{}).finally(()=>delete load[id]);
const hydrate=()=>app.querySelectorAll('img[data-i]:not([src])').forEach(async e=>{const i=e.dataset.i;await pull(i);if(IMG[i])e.src=IMG[i]});
// पालकांचे कोड: SW-XXXX-XXXX (0 O 1 I L वापरलेले नाहीत)
const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',SITE='https://swarajpublicationgruh.github.io',DEV=2;
const newCode=()=>{let s='';while(s.length<8)for(const b of crypto.getRandomValues(new Uint8Array(16)))if(b<248&&s.length<8)s+=AB[b%31];return s};
const nice=k=>`SW-${k.slice(0,4)}-${k.slice(4)}`;
const clean=t=>{const s=t.toUpperCase().replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d)).replace(/[^A-Z0-9]/g,'');return s.length==10&&s.startsWith('SW')?s.slice(2):s};
const mem={get:()=>{try{return localStorage.getItem('code')||''}catch{return''}},set:v=>{try{localStorage.setItem('code',v)}catch{}}};
let LOCK='',CODES=null,find='';
const isFree=(c,e,p)=>(window.FB?.free||[]).includes(pid(c,e,p));
const locked=()=>!owner&&LOCK==pid();
const note4=x=>`🌹 स्वराज प्रकाशनगृह, कोल्हापूर 🌹\nइयत्ता ${CLS[x.c-1]} सराव पेपर\n\nतुमचा कोड: ${nice(x.k)}\n\n1. ही लिंक उघडा: ${SITE}\n2. इयत्ता, परीक्षा आणि पेपर निवडा\n3. कोड टाका (फक्त एकदाच)\n\nहा कोड ${x.m} मोबाईलवर चालेल. तो इतरांना देऊ नका.`;
const wa=x=>{const m=String(x.n||'').replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d)).replace(/[\s-]/g,'').match(/(?:^|\D)(?:\+?91|0)?([6-9]\d{9})(?!\d)/);return`https://wa.me/${m?'91'+m[1]:''}?text=${encodeURIComponent(note4(x))}`};
const clist=()=>{if(!CODES)return'<p>कोड उघडत आहेत…</p>';const f=find.trim().toLowerCase(),g=clean(find),a=CODES.filter(x=>!f||String(x.n).toLowerCase().includes(f)||g&&x.k.includes(g));return`<h3>दिलेले कोड (${CODES.length})</h3>${a.slice(0,40).map(x=>`<div class="it"><p><b class="code">${nice(x.k)}</b></p><p>${esc(x.n||'नाव नाही')}</p><p class="mut">इयत्ता ${CLS[x.c-1]}, ${x.d.length} / ${x.m} मोबाईल वापरले${x.on?'':', <b>बंद आहे</b>'}</p><div class="row" style="margin-top:8px"><a class="btn go" href="${esc(wa(x))}" target="_blank" rel="noopener">WhatsApp वर पाठवा</a><button data-a="cpy" data-v="${esc(x.k)}">कॉपी करा</button>${x.d.length?`<button data-a="crs" data-v="${esc(x.k)}">मोबाईल मोकळे करा</button>`:''}<button data-a="con" data-v="${esc(x.k)}">${x.on?'कोड बंद करा':'कोड चालू करा'}</button></div></div>`).join('')||`<p class="mut">${f?'असा कोड सापडला नाही.':'अजून कोड दिलेले नाहीत.'}</p>`}${a.length>40?'<p class="mut">बाकीचे पाहण्यासाठी वर नाव शोधा.</p>':''}`};
const cnt=n=>n?n+' पेपर':ready?'पेपर नाहीत':'उघडत आहे…';
const np=(c,e)=>(e?[e]:Object.keys(EX)).reduce((n,e)=>n+plist(c,e).length,0);
const top=(t,back)=>`<div class="row top"><button id="back" data-a="go" data-v="${back}">मागे</button></div><h1 tabindex="-1">${t}</h1>`;
const bar=()=>note?`<div class="pub row sp" role="status"><span>${note}</span><button id="re" data-a="retry">पुन्हा प्रयत्न करा</button></div>`:owner?`<div class="adm row sp"><span>तुम्ही मालक म्हणून लॉगिन आहात</span><span class="row"><button id="cd" data-a="codes">पालकांचे कोड</button><button id="lo" data-a="logout">बाहेर पडा</button></span></div>`:'';
const list=()=>{const a=qs(S.c,S.e,S.p,S.s);return`<h3>टाकलेले प्रश्न (${a.length} / ${sub()[1]})</h3>${a.length?a.map((x,i)=>`<div class="it">${im(x.qi,'qi','प्रश्नाचे चित्र')}<p><b>${i+1}. ${esc(x.q)}</b></p><div class="mut row">उत्तर: ${L[x.a]}) ${esc(x.o[x.a])} ${im(x.oi[x.a],'oi','उत्तराचे चित्र')}</div><div class="row" style="margin-top:8px"><button data-a="ed" data-v="${esc(x.id)}">बदला</button><button data-a="del" data-v="${esc(x.id)}">काढा</button></div></div>`).join(''):'<p class="mut">अजून प्रश्न नाहीत. वर पहिला प्रश्न टाका.</p>'}`};
const pic=(k,id)=>id?`<div class="th">${im(id,'','निवडलेले चित्र')}<button type="button" id="x${k}" data-a="noimg" data-v="${k}">चित्र काढा</button></div>`:'';
const ib=k=>`<button type="button" id="i${k}" data-a="img" data-v="${k}" ${up?'disabled':''} aria-label="${k=='q'?'प्रश्नासाठी चित्र':'पर्याय '+L[k]+' साठी चित्र'}">चित्र</button>`;
/*ART*/
/*FX*/
const brand=()=>S.view=='home'?'':'<div class="brand"><div class="logo"></div>स्वराज प्रकाशनगृह</div>';
const wait=()=>READY.filter(x=>x.c==S.c&&x.e==S.e&&!num(x.c,x.e,x.p));
const ready_=()=>{const w=owner&&ready?wait():[];return w.length?`<div class="sheet row sp"><div><h3>तयार पेपर: ${w.length}</h3><p class="mut">${esc(w[0].n)}${w.length>1?' ते '+esc(w.at(-1).n.split(' ').at(-1)):''}</p></div><button class="go" id="im-all" data-a="imp" ${busy?'disabled':''}>${busy?'टाकत आहे…':w.length>1?'सर्व पेपर टाका':'पेपर टाका'}</button></div>`:''};
const V={
home:()=>`<section class="hero">${TORAN}<div class="sun"><div class="logo" role="img" aria-label="स्वराज प्रकाशनगृह, कोल्हापूर यांचा लोगो"></div></div><h1 tabindex="-1">स्वराज प्रकाशनगृह</h1><p>KTS, मिशन आरंभ आणि BDS परीक्षांचा सराव</p>${FORT}</section><h2 class="pick">तुमची इयत्ता निवडा</h2><div class="cls">${CLS.map((n,i)=>`<button id="c${i+1}" class="k${i+1}" data-a="cls" data-v="${i+1}">${KID[i]}<b>${n}</b><span>${cnt(np(i+1))}</span></button>`).join('')}</div>${owner?'':'<p class="foot"><button id="ow" data-a="go" data-v="login">मालकासाठी लॉगिन</button></p>'}`,
cls:()=>`<div class="hd"><div>${top(`इयत्ता ${CLS[S.c-1]}`,'home')}<p>परीक्षा निवडा.</p></div>${KID[S.c-1]}</div><div class="ex big2">${Object.entries(EX).map(([k,x])=>`<button id="e-${k}" class="x-${k}" data-a="ex" data-v="${k}">${ICON[k]}<b>${x.n}</b><span>${cnt(np(S.c,k))}</span></button>`).join('')}</div>`,
ex(){const a=papers(),nx=(a.at(-1)||0)+1;return top(EX[S.e].n,'cls')+`<p>इयत्ता ${CLS[S.c-1]}. प्रत्येक पेपर ${tot(S.e)} प्रश्नांचा.</p>${!a.length&&!owner?`<div class="sheet"><p>${ready?'अजून पेपर आलेले नाहीत.':'पेपर उघडत आहेत…'}</p></div>`:''}<div class="ex">${a.map(p=>`<button id="p-${p}" data-a="pap" data-v="${p}">पेपर ${no(p)}<span class="mut">${num(S.c,S.e,p)} / ${tot(S.e)} प्रश्न${owner?'':isFree(S.c,S.e,p)?', मोफत':PAP[pid(S.c,S.e,p)]||mem.get()?'':', 🔒 कोड लागेल'}</span></button>`).join('')}${owner?`<button id="p-n" data-a="pap" data-v="${nx}">नवीन पेपर ${no(nx)}<span class="mut">प्रश्न टाकायला सुरुवात करा</span></button>`:''}</div>${ready_()}<p class="msg" id="msg" role="status">${msg}</p>`},
pap(){if(locked())return top(`पेपर ${no(S.p)}`,'ex')+`<form class="sheet" id="cf"><h3>🔒 या पेपरसाठी कोड लागेल</h3><p>पुस्तक घेतल्यावर मिळालेला कोड इथे टाका. तो एकदाच टाकावा लागतो.</p><label for="ck">तुमचा कोड</label><input type="text" id="ck" class="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SW-____-____" value="${esc(mem.get()&&nice(mem.get()))}"><p class="msg" id="msg" role="status"></p><button class="go" id="cg">पेपर उघडा</button><p class="mut" style="margin-top:14px">कोड नसेल तर स्वराज प्रकाशनगृहाशी संपर्क करा.</p></form>`;const m=num(S.c,S.e,S.p),w=!PAP[pid()];return top(`पेपर ${no(S.p)}`,'ex')+`<p>${EX[S.e].n}, इयत्ता ${CLS[S.c-1]}</p><div class="ex three">${Object.entries(EX[S.e].s).map(([k,[n,x]])=>{const c=num(S.c,S.e,S.p,k);return`<div class="win w-${k}"><div class="wt">${ICON[k]}</div><h3>${n}</h3><p class="mut">${c} / ${x} प्रश्न</p><div class="row"><button class="go" id="s-${k}" data-a="solve" data-v="${k}" ${c&&!w?'':'disabled'}>सोडवा</button>${owner?`<button id="a-${k}" data-a="add" data-v="${k}" ${w?'disabled':''}>प्रश्न टाका</button>`:''}</div></div>`}).join('')}</div><div class="sheet row sp"><div><h3>पूर्ण पेपर</h3><p class="mut">तिन्ही विषय एकत्र, ${m} प्रश्न</p></div><button class="go" id="s-all" data-a="solve" data-v="all" ${m&&!w?'':'disabled'}>पूर्ण पेपर सोडवा</button></div>`},
codes:()=>top('पालकांचे कोड','home')+`<form class="sheet" id="nc"><h3>नवीन कोड</h3><p class="mut">एक कोड ${DEV} मोबाईलवर चालतो.</p><label for="cn">पालकाचे नाव आणि मोबाईल नंबर</label><input type="text" id="cn" maxlength="80" autocomplete="off"><label for="cc">इयत्ता</label><select id="cc">${CLS.map((n,i)=>`<option value="${i+1}">${n}</option>`).join('')}</select><p class="msg" id="msg" role="status">${msg}</p><button class="go" id="cb">कोड बनवा</button></form><div class="sheet"><label for="cs">नाव किंवा कोड शोधा</label><input type="text" id="cs" autocomplete="off" value="${esc(find)}"><div id="cl">${clist()}</div></div>`,
login:()=>top('मालकाचे लॉगिन','home')+`<form class="sheet" id="lg"><label for="em">ईमेल</label><input type="email" id="em" autocomplete="username"><label for="pw">पासवर्ड</label><input type="password" id="pw" autocomplete="current-password"><p class="msg" id="msg" role="status"></p><button class="go" id="li">लॉगिन करा</button></form>`,
edit(){const f=S.f,fl=!f.id&&qs(S.c,S.e,S.p,S.s).length>=sub()[1];return top(`${sub()[0]}: प्रश्न टाका`,'pap')+`<p>${where()}</p>${fl?`<div class="sheet"><p><b>या विषयाचे ${sub()[1]} प्रश्न पूर्ण झाले.</b></p></div>`:`<form class="sheet" id="fm"><div class="row sp"><label for="fq">${f.id?'प्रश्न बदला':'नवीन प्रश्न'}</label>${ib('q')}</div><textarea id="fq">${esc(f.q)}</textarea>${pic('q',f.qi)}<p><b>चार पर्याय</b> <span class="mut">बरोबर उत्तराच्या गोलावर टच करा.</span></p>${L.map((l,i)=>`<div class="o"><input type="radio" name="fa" id="r${i}" value="${i}" ${f.a===i?'checked':''} aria-label="पर्याय ${l} बरोबर आहे"><i>${l}</i><input type="text" id="o${i}" aria-label="पर्याय ${l}" autocomplete="off" value="${esc(f.o[i])}">${ib(i)}${pic(i,f.oi[i])}</div>`).join('')}<p class="msg" id="msg" role="status">${msg}</p><div class="row"><button class="go" id="sv" ${up||busy?'disabled':''}>प्रश्न जतन करा</button>${f.id?'<button type="button" id="cx" data-a="cx">बदल रद्द करा</button>':''}</div></form>`}<div class="sheet" id="ql">${list()}</div>`},
quiz(){const z=S.z,x=z.qs[z.i],p=z.an[z.i],d=p!=null,ok=p==x.a,last=z.i==z.qs.length-1;return`<h1 tabindex="-1">${z.n}</h1><p>${where()}</p><div class="sheet quiz"><p class="mut">प्रश्न ${z.i+1} / ${z.qs.length}, ${EX[S.e].s[x.s][0]}</p>${ques(x)}${opts(x,p,d)}${d?'':`<div class="row" style="margin-top:16px"><button id="pv" data-a="mv" data-v="${z.i-1}" ${z.i?'':'disabled'}>मागे</button>${last?'':`<button id="nx" data-a="mv" data-v="${z.i+1}">पुढे</button>`}</div>`}</div><div class="sheet"><p>${z.an.filter(a=>a!=null).length} / ${z.qs.length} उत्तरे दिली</p><div class="pal">${z.qs.map((q,i)=>{const n=z.an[i]!=null,g=z.an[i]==q.a;return`<button id="g${i}" data-a="mv" data-v="${i}" class="${n?g?'pr':'pw':''} ${i==z.i?'cur':''}" aria-label="प्रश्न ${i+1}${n?g?', बरोबर':', चुकले':''}">${i+1}</button>`}).join('')}</div><button id="end" data-a="end">पेपर संपवा</button></div>${d?`<div class="fb ${ok?'yes':'no'}" role="status"><div class="fk">${(ok?KID:SADKID)[S.c-1]}</div><div><b>${ok?'अभिनंदन! '+['शाब्बास!','खूप छान!','एकदम बरोबर!'][z.i%3]:'अरेरे! चुकलं.'}</b><p>${ok?'तुझे उत्तर बरोबर आहे.':`बरोबर उत्तर: ${L[x.a]}) ${esc(x.o[x.a])}`}</p><button class="go" id="nq" data-a="${last?'end':'mv'}" data-v="${z.i+1}">${last?'निकाल पाहा':'पुढचा प्रश्न'}</button></div></div>`:''}`},
res(){const z=S.z,ok=i=>z.an[i]==z.qs[i].a,by={};z.qs.forEach((x,i)=>{const b=by[x.s]??=[0,0];b[1]++;if(ok(i))b[0]++});const n=z.qs.filter((_,i)=>ok(i)).length,k=z.an.filter(a=>a==null).length;
 return top('निकाल','pap')+`<p>${z.n}, ${where()}</p><div class="sheet"><p class="big">${n} / ${z.qs.length}</p><p>${n} बरोबर, ${z.qs.length-n-k} चुकले, ${k} सोडले</p>${Object.keys(by).length>1?Object.entries(by).map(([s,b])=>`<p><b>${EX[S.e].s[s][0]}:</b> ${b[0]} / ${b[1]}</p>`).join(''):''}<button class="go" id="ag" data-a="solve" data-v="${z.k}" style="margin-top:14px">पुन्हा सोडवा</button></div>${z.qs.map((x,i)=>`<div class="sheet"><p class="mut">प्रश्न ${i+1}, ${EX[S.e].s[x.s][0]}${z.an[i]==null?', उत्तर दिले नाही':''}</p>${ques(x)}${opts(x,z.an[i],1)}</div>`).join('')}`}};
const ques=x=>(x.q?`<p class="q">${esc(x.q)}</p>`:'')+im(x.qi,'qi','प्रश्नाचे चित्र');
const opts=(x,p,d)=>x.o.map((o,i)=>{const r=d&&i==x.a,w=d&&i==p&&!r;return`<button class="opt ${r?'right':w?'wrong':!d&&i===p?'on':''}" ${d?'disabled':`id="p${i}" data-a="ans" data-v="${i}" aria-pressed="${i===p}"`}><span class="b">${L[i]}</span><span>${esc(o)}${im(x.oi[i],'oi','पर्याय '+L[i])}</span>${r?'<span class="tag">बरोबर</span>':w?'<span class="tag">तुमचे उत्तर</span>':''}</button>`}).join('');
function draw(t){if(S.view=='codes'&&!owner)S.view='home';if(S.view=='edit'&&!owner)S.view='pap';const f=document.activeElement?.id;document.body.className=S.view=="home"?"home":"in k"+S.c+(S.view=="quiz"&&S.z.an[S.z.i]!=null?" fbon":"");app.innerHTML=`<div id="bar">${bar()}</div>`+brand()+V[S.view]();hydrate();
 if(t){scrollTo(0,0);app.querySelector('h1').focus({preventScroll:true})}else{const e=(f&&$(f)&&!$(f).disabled&&$(f))||null;e?.focus({preventScroll:true})}}
const go=v=>{S.view=v;msg='';history.pushState({view:v,c:S.c,e:S.e,p:S.p,s:S.s},'');draw(1)};
onpopstate=e=>{calm();if($('dlg').open)$('dlg').close();const h=e.state||{view:'home'};if(h.view=='edit'||h.view=='quiz'||h.view=='res')h.view='pap';S={...S,...h};msg='';draw(1);if(S.view=='pap')open()};
const fail=()=>{note='पेपर उघडता आले नाहीत. इंटरनेट तपासा.';if($('bar'))$('bar').innerHTML=bar()};
// फॉर्म किंवा चालू चाचणी न बिघडवता यादी ताजी करा
function fresh(){if(['quiz','res','edit','login','codes'].includes(S.view)||S.view=='pap'&&locked())$('bar').innerHTML=bar();else draw()}
async function open(){const k=pid();if(PAP[k]&&!owner)return;try{PAP[k]=norm(await Store.paper(k));if(LOCK==k)LOCK='';if(S.view=='pap'&&pid()==k)draw()}catch(x){if(x?.code=='permission-denied'){LOCK=k;if(S.view=='pap'&&pid()==k)draw()}else fail()}}
async function refresh(){try{INDEX=await Store.index();ready=true;note='';fresh();if(S.view=='pap')open()}catch{fail()}}
const mark=l=>{PAP[pid()]=norm(l);INDEX[pid()]=Object.fromEntries(subs().map(s=>[s,l.filter(x=>x.s==s).length]))};
const used=id=>PAP[pid()].some(x=>x.qi==id||x.oi.includes(id));
const tidy=ids=>ids.filter(i=>i&&!used(i)).forEach(i=>Store.delImage(i).catch(()=>{}));
const say=m=>{msg=m;if($('msg'))$('msg').textContent=m};
const A={
go,cls(v){S.c=+v;go('cls')},ex(v){S.e=v;go('ex')},pap(v){S.p=+v;S.f=blank();go('pap');open()},
codes(){CODES=null;find='';go('codes');loadCodes()},
async cpy(k){const x=CODES.find(x=>x.k==k);try{await navigator.clipboard.writeText(note4(x));say('मेसेज कॉपी झाला: '+nice(k))}catch{say('कॉपी झाले नाही. कोड: '+nice(k))}},
crs(k){conf('मोबाईल मोकळे करायचे का?','आधीच्या मोबाईलवर पेपर बंद होतील. पालकांनी हाच कोड पुन्हा टाकावा.','मोकळे करा',()=>cset(k,{d:[]},'मोबाईल मोकळे केले: '))},
con(k){const x=CODES.find(x=>x.k==k);if(!x.on)return cset(k,{on:true},'कोड चालू केला: ');conf('हा कोड बंद करायचा का?',nice(k)+' ने पेपर उघडणार नाहीत. नंतर पुन्हा चालू करता येईल.','बंद करा',()=>cset(k,{on:false},'कोड बंद केला: '))},
retry(){note='';refresh()},async logout(){await Store.logout()},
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
solve(v){const q=v=='all'?full(S.c,S.e,S.p):qs(S.c,S.e,S.p,v);if(!q.length)return;S.z={k:v,n:v=='all'?'पूर्ण पेपर':EX[S.e].s[v][0],qs:q,i:0,an:q.map(()=>null)};go('quiz')},
ans(v){const z=S.z;if(z.an[z.i]!=null)return;z.an[z.i]=+v;const ok=z.an[z.i]==z.qs[z.i].a;draw();$('nq').focus({preventScroll:true});app.querySelector('.fb').classList.add('new');sound(ok);if(ok)party()},
mv(v){calm();S.z.i=+v;draw();app.querySelector('.quiz').scrollIntoView({block:'start'})},
end(){calm();const k=S.z.an.filter(a=>a==null).length;if(!k)return go('res');conf('पेपर संपवायचा का?',`${k} प्रश्नांची उत्तरे दिलेली नाहीत.`,'संपवा',()=>go('res'))},
ed(v){const x=PAP[pid()]?.find(x=>x.id==v);if(x){S.f={...x,o:[...x.o],oi:[...x.oi]};go('edit');$('fq').focus()}},
cx(){S.f=blank();go('edit')},
del(v){const x=PAP[pid()]?.find(x=>x.id==v);if(!x)return;conf('हा प्रश्न काढायचा का?',x.q,'काढा',async()=>{try{mark(await Store.remove(pid(),subs(),v));tidy([x.qi,...x.oi]);if(S.f.id==v)S.f=blank();msg='प्रश्न काढला.';draw()}catch{say('प्रश्न काढता आला नाही. पुन्हा प्रयत्न करा.')}})}};
async function loadCodes(){try{CODES=(await Store.codes()).sort((a,b)=>b.t-a.t);if($('cl'))$('cl').innerHTML=clist()}catch(x){say(x?.code=='permission-denied'?'या खात्याला परवानगी नाही.':'कोड उघडता आले नाहीत. इंटरनेट तपासा.')}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.view=='codes'&&!busy)loadCodes()});
async function cset(k,v,m){try{await Store.setCode(k,v);Object.assign(CODES.find(x=>x.k==k),v);if($('cl'))$('cl').innerHTML=clist();say(m+nice(k))}catch{say('बदल झाला नाही. पुन्हा प्रयत्न करा.')}}
function conf(t,p,y,fn){$('dt').textContent=t;$('dp').textContent=p;$('dy').textContent=y;ask=fn;$('dlg').showModal()}
$('dy').onclick=()=>{$('dlg').close();ask()};$('dn').onclick=()=>$('dlg').close();
// मोबाईलचे मोठे फोटो पाठवण्याआधी लहान केले जातात
async function shrink(file){const u=URL.createObjectURL(file);try{const i=new Image;i.src=u;await i.decode();const k=Math.min(1,1000/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,i.naturalWidth*k);c.height=Math.max(1,i.naturalHeight*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.85)}finally{URL.revokeObjectURL(u)}}
$('file').onchange=async()=>{const file=$('file').files[0],f=S.f,k=slot;if(!file||up)return;up=1;msg='चित्र टाकत आहे…';draw();
 try{const b=await shrink(file).catch(()=>{throw{code:'bad'}}),id=await Store.putImage(b);IMG[id]=b;if(k=='q')f.qi=id;else f.oi[k]=id;msg='चित्र टाकले.'}
 catch(x){msg=x?.code=='bad'?'हे चित्र उघडता आले नाही. JPG किंवा PNG निवडा.':'चित्र टाकता आले नाही. पुन्हा प्रयत्न करा.'}
 up=0;if(S.view=='edit')draw()};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset.v)});
app.addEventListener('input',e=>{const i=e.target.id,f=S.f;if(i=='cs'){find=e.target.value;$('cl').innerHTML=clist()}else if(i=='fq')f.q=e.target.value;else if(/^o\d$/.test(i))f.o[i[1]]=e.target.value;else if(/^r\d$/.test(i))f.a=+i[1]});
app.addEventListener('submit',async e=>{e.preventDefault();
 if(e.target.id=='cf'){const k=clean($('ck').value),g=S.c;if(k.length!=8)return say('कोड पूर्ण टाका. उदा. SW-7K4P-29XM');$('cg').disabled=true;say('कोड तपासत आहे…');
  try{const c=await Store.useCode(k);if(c!=g){if($('cg'))$('cg').disabled=false;return say(`हा कोड इयत्ता ${CLS[c-1]} साठी आहे.`)}mem.set(k);LOCK='';if(S.view=='pap'){draw(1);open()}}
  catch(x){if($('cg'))$('cg').disabled=false;const z=x?.code||'';say(z=='nocode'?'हा कोड बरोबर नाही. नीट पाहून पुन्हा टाका.':z=='off'?'हा कोड बंद केलेला आहे.':z=='devices'?'हा कोड आधीच ठरलेल्या मोबाईलवर वापरला आहे. स्वराज प्रकाशनगृहाशी संपर्क करा.':/operation/.test(z)?'कोडची सोय अजून सुरू झालेली नाही.':'कोड तपासता आला नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा.')}return}
 if(e.target.id=='nc'){if(busy||!CODES)return;const x={c:+$('cc').value,n:$('cn').value.trim(),t:Date.now(),m:DEV,on:true,d:[]},k=newCode();busy=true;$('cb').disabled=true;say('कोड बनवत आहे…');
  try{await Store.addCode(k,x);CODES.unshift({k,...x});find='';busy=false;msg='कोड तयार: '+nice(k)+'. खाली "WhatsApp वर पाठवा" दाबा.';if(S.view=='codes')draw()}
  catch(z){busy=false;if($('cb'))$('cb').disabled=false;say(z?.code=='permission-denied'?'या खात्याला परवानगी नाही.':'कोड बनला नाही. पुन्हा प्रयत्न करा.')}return}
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
 Store.onUser(u=>{const was=owner;owner=u;if(u&&!was){fetch('papers/list.json').then(r=>r.json()).then(j=>{READY=j;if(S.view=='ex')draw()}).catch(()=>{});if(S.view=='login')go('home');else if(S.view!='quiz')draw()}else if(was&&!u)go('home')})}
}
