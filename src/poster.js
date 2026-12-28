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
