window.startReview = function(D){
'use strict';

const names=['传音控股','华东数控','双股对照'],codes=['688036.SH','002248.SZ'],short=['传音','华东'],firm=['#185bdf','#7546cf','#175fcb'],tint=['#eef5ff','#f5efff','#f0f8ff'];
const H=D[0].prices, END=H.length-1,dates=H.map(z=>z.d),indexDay=md=>dates.indexOf('2026-'+md),$=id=>document.getElementById(id),
ico=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>',
sf=(v,n=2)=>v==null||!Number.isFinite(v)?'—':v.toLocaleString('zh-CN',{minimumFractionDigits:n,maximumFractionDigits:n}),
pct=(v,n=2)=>v==null?'—':sf(v,n)+'%',sg=(v,n=2)=>v==null?'—':(v>0?'+':'')+sf(v,n),
tone=v=>!v?'flat':v>0?'up':'down',
sign=(v,n=2)=>v==null?'<span class="flat">未满观察期</span>':'<span class="'+tone(v)+'">'+sg(v,n)+'%</span>',
val=(v,unit='',n=2)=>v==null?'<span class="flat">—</span>':'<span class="'+tone(v)+'">'+sf(v,n)+unit+'</span>',
color=(v,n=2)=>'<span class="'+(v>0?'positive':v<0?'negative':'flat')+'">'+sg(v,n)+'%</span>',
src=(i,k,label,attr='')=>k>=0?'<a '+attr+' href="'+D[i].sources[k][1].replace(/&/g,'&amp;')+'" target="_blank" rel="noopener noreferrer">'+(label||D[i].sources[k][0])+'</a>':'',
list=(from,to)=>dates.slice(from,to+1).map((d,j)=>'<option value="'+(j+from)+'">'+d+'</option>').join(''),
kv=rows=>'<div class="kv">'+rows.map(([t,x])=>'<span>'+t+'</span><b>'+x+'</b>').join('')+'</div>',
legend=(c,s,k='')=>'<span class="lg"><i class="sample '+k+'" style="'+(k==='dash'?'border-color:':'background:')+c+'"></i>'+s+'</span>',
bar=(p,col)=>'<i class="barcell"><i style="width:'+Math.max(0,Math.min(100,p))+'%;background:'+col+'"></i></i>',
S=(i)=>names[i], P=(i)=>D[i].prices,Q=i=>D[i].reports,at=(i,j)=>P(i)[j],
ff=(v,n=2)=>Number(v.toFixed(n)),clamp=(num,a,b)=>Math.max(a,Math.min(b,num)),
cn=c=>'<span style="--brand:'+firm[c]+'" class="swatch"></span>',
stockTitle=(i,suffix='')=>'<h3 class="hstock" style="--brand:'+firm[i]+'">'+cn(i)+names[i]+' <small>'+codes[i]+'</small>'+suffix+'</h3>';
const C={r:'#e3344c',g:'#009469',f:'#8597ad',blue:'#215ee5',amber:'#db7904',purple:'#7846cf',teal:'#00868e',sky:'#0892c8',pink:'#c84390',grey:'#597395',navy:'#1b3f75'};
const dtcolor=x=>x>0?C.r:x<0?C.g:C.f;
let mode=0,day=END,bench='sse',range='all',left=0,right=END,group='all',horizon=5;
const indices=()=>mode===2?[0,1]:[mode], brief=()=>bench==='sse'?'上证指数':'沪深 300',
bkey=()=>bench==='sse'?'sr':'hr',bpre=()=>bench==='sse'?'b':'hsf',
refPrice=()=>bench==='sse'?3968.84:4629.94,
prev=(i,k)=>k===0?[66.16,11.53][i]:at(i,k-1).c,
windowBase=()=>['summer','aug','dec','all','last'].includes(range)?left-1:left,
rel=(v,b)=>100*(v/b-1);
const eventData=D.flatMap((q,i)=>q.events.map(([dt,title,body,id])=>({i,dt,title,body,id,j:indexDay(dt),kind:/业绩|一季报|半年报|三季报|季度末|年报/.test(title)?'report':/涨停|跌停|换手|放量|高点|低点|带宽|收窄|研究截止|价格处于|背离|反弹|复市|股价上涨/.test(title)?'trade':id>=0?'business':'trade'}))).sort((a,b)=>a.j-b.j||a.i-b.i);
const headings={trade:'交易异动',report:'业绩与财报',business:'行业与公告'};
const filteredEvents=()=>eventData.filter(e=>mode===2||e.i===mode);
const fwd=(i,n,j=day)=>at(i,j)['f'+n],idxFwd=(j,n=horizon)=>H[j][bpre()+n],labels=['全部样本','70% 成本带较前日收窄','70% 成本带较 20 日前收窄','90% 成本带较 20 日前收窄','收盘位置在前 120 日下方 30%','成交量高于前 5 日均量','收盘高于估算成本中位数','低位且 70% 成本带较 20 日前收窄','Wind 复算 70% 成本带较 20 日前收窄'];
function spark(i){
 const a=P(i).map(x=>x.c),lo=Math.min(...a),hi=Math.max(...a),x=j=>2+156*j/END,y=p=>4+39*(hi-p)/(hi-lo),d=a.map((v,j)=>(j?'L':'M')+ff(x(j))+' '+ff(y(v))).join(' '),color=firm[i];
 return '<svg viewBox="0 0 160 49" aria-hidden="true"><defs><linearGradient id="sp'+i+'" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".21"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs><path d="'+d+' L158 48H2Z" fill="url(#sp'+i+')"/><path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="1.25" stroke-linejoin="round"/><circle id="spdot'+i+'" cx="'+x(day)+'" cy="'+y(a[day])+'" fill="'+color+'" stroke="white" stroke-width="1.5" r="3.5"/></svg>'
}
function drawHeader(){
 $('stockbar').innerHTML=[0,1].map(i=>'<button data-stock="'+i+'" class="stock" aria-pressed="'+(mode===i)+'" style="--brand:'+firm[i]+';--wash:'+tint[i]+'"><span><span class="stocktop">'+cn(i)+names[i]+'<span class="code">'+codes[i]+'</span></span><span class="quote" id="q'+i+'"></span></span><span data-spark title="全年收盘价，圆点为当前所选日期">'+spark(i)+'</span></button>').join('')+'<button class="stock compare" data-stock="2" aria-pressed="'+(mode===2)+'" style="--brand:#1e68d7"><span class="symbol">'+ico('compare')+'</span><span><b>双股对照</b><small>同日对齐 · 同屏查看</small></span></button>';
 $('switch').value=mode;
 $('insight').textContent='选择交易日核对当日行情与最近披露数据。';
 $('jump').innerHTML='<option value="">定位关键事件</option>'+filteredEvents().map(e=>'<option value="'+e.i+'-'+e.j+'">'+e.dt+'　'+(mode===2?short[e.i]+' · ':'')+e.title+'</option>').join('');
}
function quote(){
 for(let i=0;i<2;i++){
  const z=at(i,day);
  $('q'+i).innerHTML='<strong class="'+tone(z.ret)+'">'+sf(z.c)+'</strong><span class="'+tone(z.ret)+'">'+sg(z.c-prev(i,day))+'</span>'+sign(z.ret);
  const all=P(i).map(t=>t.c),lo=Math.min(...all),hi=Math.max(...all),dot=$('spdot'+i);
  dot.setAttribute('cx',2+156*day/END);dot.setAttribute('cy',4+39*(hi-z.c)/(hi-lo));
 }
 $('badge').textContent='所选 '+dates[day].slice(5).replace('-','/')+' 收盘';$('date').value=day;$('slider').value=day;$('prev').disabled=day===left;$('next').disabled=day===right;
 let e=filteredEvents().find(x=>x.j===day);
 $('jump').value=e?e.i+'-'+e.j:'';
 $('asOf').textContent='所选日期　'+dates[day];
 const bi=windowBase(),ret=i=>rel(at(i,right).c,bi<0?prev(i,0):at(i,bi).c),br=rel(H[right][bench],bi<0?refPrice():H[bi][bench]);
 $('summary').innerHTML='<b>'+ (bi===-1?'2025-12-31':dates[bi])+' 至 '+dates[right]+'</b>'+indices().map(i=>'<span>'+names[i]+'　'+sign(ret(i))+'</span>').join('')+'<span>'+brief()+'　'+sign(br)+'</span>'+(mode===2?'':'<span>相差 <b class="'+tone(ret(mode)-br)+'">'+sg(ret(mode)-br)+' 个百分点</b></span>');
 document.querySelectorAll('[data-report]').forEach(r=>{const [i,j]=r.dataset.report.split('-').map(Number);r.classList.toggle('focus',at(i,day).q===j)});
}
const section=(name,c,content)=>'<div class="detailsection"><h3 style="--accent:'+c+'">'+name+'</h3>'+content+'</div>';
function lastNote(i){
 const e=eventData.filter(e=>e.i===i&&e.j<=day).slice(-1)[0];
 if(!e)return '<p class="note">所选日期前暂无本页列出的事件。</p>';
 return '<div class="note"><b>'+(mode===2?short[i]+' · ':'')+e.dt+'　'+e.title+'</b> '+(e.id>=0?src(i,e.id,'来源'):'')+'</div><p class="alert">'+eventText(e)+'</p>';
}
function eventText(e){return e.body}
function renderDetails(){
 let t=H[day],bm=t[bench],chg=t[bkey()],bname=brief();
 const market=kv([[bname+'收盘',sf(bm)+' 点'],['指数日涨跌',sign(chg)]]);
 if(mode!==2){
  let i=mode,q=at(i,day),u=Q(i)[q.q],details='<div class="detailsection"><div class="detailtop"><strong>'+names[i]+'</strong><span>'+q.d+'</span></div><div class="detailprice '+tone(q.ret)+'"><b>'+sf(q.c)+'</b>'+sign(q.ret)+'</div>'+kv([
  ['开盘 / 最高 / 最低',[q.o,q.h,q.l].map(v=>'<span class="'+tone(v-prev(i,day))+'">'+sf(v)+'</span>').join(' / ')],
  ['成交额',sf(q.amt)+' 亿元'],['成交量',sf(q.vol)+' 万股'],['相对前 5 日均量',sf(q.v5)+' 倍'],['换手率',pct(q.turn)],['前 120 日区间',sf(q.lo)+' 至 '+sf(q.hi)+' 元'],['收盘位置',pct(q.pos)],['低位上限',sf(q.floor)+' 元']])+market+kv([['20 日涨跌相关系数',qcor(i)],['年初至今（收盘价）',sign(i===0?q.rawy:q.ytd)]])+'</div>';
  details+=section('筹码成本分布',C.purple,kv([
   ['70% 成本区间',sf(q.l70)+' 至 '+sf(q.h70)+' 元'],['90% 成本区间',sf(q.l90)+' 至 '+sf(q.h90)+' 元'],
   ['70% / 90% 带宽','<span class="positive">'+pct(q.u,3)+'</span> / <span class="negative">'+pct(q.v,3)+'</span>'],
   ['70% 较前日收窄',color(q.sh)],['70% 较 20 日前收窄',color(q.sh20)],['90% 较 20 日前收窄',color(q.sh90)],['Wind 估算中位成本',sf(q.p50now??q.p50)+' 元'],['Wind 估算 70% / 90%',pct(q.w70)+' / '+pct(q.w90)]
  ])+'<p class="note">带宽越小，估算成本越集中。收窄率为负表示成本带扩大。</p>');
  details+=section('价格与后续表现',C.teal,kv([['前复权收盘',sf(q.adj??q.c)+' 元'],['年初至今（前复权）',sign(q.ytd)],...([1,5,10,20].map(n=>['后 '+n+' 日',sign(q['f'+n])])),[bname+'后 5 日',sign(idxFwd(day,5))]])+'<p class="note">个股后续涨跌按前复权收盘价计算，指数用收盘点位。</p>');
  details+=section('当时可见的股东与业绩',C.amber,'<div class="note">'+src(i,q.q)+'　统计日 '+u.end+'<br>公告日 '+u.pub+'，自 '+u.known+' 起使用。</div>'+kv([...(i===0?[['社保 111 和 113',pct(u.sp,3)]]:[]),['筛选口径机构占比',pct(u.ip,3)],['前十大流通股东',pct(u.tp)],['股东总户数',sf(u.hh,0)+' 户'],['户均流通股',sf(u.avg,0)+' 股'],['累计营收同比',sign(u.rg)],['累计归母同比',sign(u.ng)],['累计扣非同比',sign(u.cg)],['经营净现金流 / 万元',val(u.ocf)]])+'<p class="note">筛选口径计入 '+Object.entries(u.accounts).map(([nm,num])=>nm+' '+sf(num/10000)+' 万股').join('、')+'。</p>');
  $('details').innerHTML=details+section('所选日及此前最近事件',C.blue,lastNote(i));
 }else{
  const pair=(lines)=>'<div class="pairtable"><span></span>'+[0,1].map(i=>'<b class="accent" style="color:'+firm[i]+'">'+names[i]+'</b>').join('')+lines.map(([nm,fn])=>'<span>'+nm+'</span>'+[0,1].map(i=>'<b>'+fn(at(i,day),i,Q(i)[at(i,day).q])+'</b>').join('')).join('')+'</div>';
  $('details').innerHTML=section('同日对照　'+dates[day],C.blue,pair([['收盘 / 元',z=>sf(z.c)],['当日涨跌',z=>sign(z.ret)],['至当日涨跌',(z,i)=>sign(windowRet(i,day))],['成交额 / 亿',z=>sf(z.amt)],['成交量 / 万股',z=>sf(z.vol)],['放量倍数',z=>sf(z.v5)+' 倍'],['换手率',z=>pct(z.turn)],['收盘位置',z=>pct(z.pos)],['20 日相关',(z,i)=>qcor(i)]])+'<div class="tip" style="margin-top:12px">'+market+'</div>')+
  section('筹码分布',C.purple,pair([['70% 带宽',z=>pct(z.u,3)],['90% 带宽',z=>pct(z.v,3)],['70% 下限',z=>sf(z.l70)],['70% 上限',z=>sf(z.h70)],['中位成本',z=>sf(z.p50now??z.p50)],['单日收窄',z=>color(z.sh)],['20 日收窄',z=>color(z.sh20)],['Wind 70%',z=>pct(z.w70)]]))+
  section('当时可见的定期报告',C.amber,pair([['股东统计日',(z,i,q)=>q.end.slice(2)],['自此日可用',(z,i,q)=>q.known.slice(2)],['机构占比',(z,i,q)=>pct(q.ip,3)],['前十占比',(z,i,q)=>pct(q.tp)],['股东户数',(z,i,q)=>sf(q.hh,0)],['户均流通股',(z,i,q)=>sf(q.avg,0)],['营收同比',(z,i,q)=>sign(q.rg)],['归母同比',(z,i,q)=>sign(q.ng)],['扣非同比',(z,i,q)=>sign(q.cg)]]))+
  section('后续表现',C.teal,pair([1,5,10,20].map(n=>['后 '+n+' 日',z=>sign(z['f'+n])])))+section('所选日及此前最近事件',C.blue,lastNote(0)+lastNote(1));
 }
}
function windowRet(i,j){const b=windowBase();return rel(at(i,j).c,b<0?prev(i,0):at(i,b).c)}
function qcor(i){
 if(day<19)return '不足 20 日';
 let x=0,y=0,xx=0,yy=0,xy=0;
 for(let j=day-19;j<=day;j++){let l=at(i,j).ret,r=H[j][bkey()];x+=l;y+=r;xx+=l*l;yy+=r*r;xy+=l*r}
 let den=(20*xx-x*x)*(20*yy-y*y);
 return den>0?sf((20*xy-x*y)/Math.sqrt(den),3):'—'
}

let geo=null;
function renderPlot(){if(isPhone){mDraw();return}
 const div=$('plot'),w=Math.max(240,Math.floor(div.getBoundingClientRect().width));
 if(div.clientWidth<5)return;
 const mob=w<600,L=mob?83:138,R=w-(mob?9:16),n=right-left+1,dx=(R-L)/n,ids=indices(),dual=mode===2,solo=dual?0:mode,
 x=j=>L+dx*(j-left+.5),wide=range==='all',is=j=>j>=left&&j<=right,b=windowBase(),
 mret=j=>rel(H[j][bench],b<0?refPrice():H[b][bench]),
 sgList=ids.map(i=>[firm[i],names[i]]),
 bands=mode===0?[['07-01','08-31'],['10-08','11-17']]:mode===1?[['08-10','08-20'],['12-10','12-21']]:[['08-10','08-20'],['10-08','11-17']],
 daily=(i,j)=>at(i,j),dq=(i,j)=>Q(i)[at(i,j).q];
 let y=45,svg='',markers=[],positions=[],Epoints=[],gridlabel=[];
 const text=(u,v,t,col='#56708b',size=mob?10:11,weight=450,anchor='start')=>'<text x="'+ff(u)+'" y="'+ff(v)+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+col+'" text-anchor="'+anchor+'">'+t+'</text>';
 const path=(d,c,wt=1,dash='',fill='none')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+wt+'" stroke-linejoin="round" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const rule=(a,h,b,j,c='#dae4ef',wt=.7,dash='')=>path('M'+ff(a)+' '+ff(h)+'L'+ff(b)+' '+ff(j),c,wt,dash);
 const rec=(x,y,w,h,c,r=0,edge='none',sw=1)=>'<rect x="'+ff(x)+'" y="'+ff(y)+'" width="'+ff(w)+'" height="'+ff(h)+'" fill="'+c+'" rx="'+r+'" stroke="'+edge+'" stroke-width="'+sw+'"/>';
 const dot=(x,y,c,r=3,fill='white')=>'<circle cx="'+ff(x)+'" cy="'+ff(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="1.6"/>';
 const J=Array.from({length:n},(_,i)=>i+left),X=J.map(x);
 const scale=(values,{zero=false,margin=.08}={})=>{
   let lo=Math.min(...values),hi=Math.max(...values);
   if(hi-lo<.0001){let q=Math.max(.2,Math.abs(hi)*.07);hi+=q;lo-=q}
   const s=hi-lo,exp=10**Math.floor(Math.log10(s/4)),g=[1,2,2.5,5,10].map(n=>n*exp).find(z=>z>=s/5)||exp*10;
   let a=Math.floor((lo-margin*s)/g)*g,b=Math.ceil((hi+margin*s)/g)*g;
   if(zero)a=0;if(b<=a)b=a+g;
   return [a,b]
 };
 const values=(fn)=>ids.flatMap(i=>J.map(j=>fn(i,j)));
 const degrees=wide?J.filter(j=>j===left||dates[j-1].slice(5,7)!==dates[j].slice(5,7)):J.filter((j,i)=>i%Math.ceil(n*(mob?47:62)/(R-L))===0);
 const dateLabels=()=>{let prev=-80;for(let j of degrees){let a=x(j)-dx/2;if(a>R-17||a-prev<(wide?32:52))continue;prev=a;svg+=text(a+1,y-10,wide?Number(dates[j].slice(5,7))+'月':dates[j].slice(5).replace('-','/'),'#5c7091',mob?10:11,600)}};
 function track(nm,unit,h,ab,read,ticks=null){
   const t=y,[lo,hi]=ab,Y=v=>t+h-h*(v-lo)/(hi-lo),wLabel=mob?11:13;
   let shape=(!ticks?(h<90?[hi,(hi+lo)/2,lo]:[hi,(hi*3+lo)/4,(lo+hi)/2,(hi+lo*3)/4,lo]):ticks);
   const center=t+h/2;
   if(t===35)dateLabels();
   if(wide)for(let [sa,sb]of bands){let i=indexDay(sa),j=indexDay(sb);svg+=rec(x(i)-dx/2,t,dx*(j-i+1),h,'#f1f6fe')}
   for(const j of degrees)svg+=rule(x(j)-dx/2,t,x(j)-dx/2,t+h,'#e2eaf3',.7);
   shape.forEach(val=>{
    const a=Y(val);svg+=rule(L,a,R,a,Math.abs(val)<1e-6?'#b8cbe0':'#dfe8f3',Math.abs(val)<1e-6?1:.7);
    let label=hi-lo<2?+val.toFixed(2):+val.toFixed(1);if(Math.abs(label)>=10000&&unit!=='万股')label=sf(label/1e4,1)+'万';
    svg+=text(L-7,a+3,label,'#617893',mob?9.5:10.6,440,'end')
   });
   const sy=mob?center-14:center-14;
   svg+=text(2,sy,nm,'#213955',wLabel,670)+text(2,sy+16,unit,'#586e8a',mob?9.3:11.3,440);
   positions.push({y:sy+33,read,nm});
   y+=h+22;
   return Y;
 }
 function curve(Y,fn,col,stroke=1.6,dash='',step=false){
   let d=J.map((j,i)=>{let u=x(j),v=Y(fn(j));return !i?'M'+ff(u)+' '+ff(v):step?'H'+ff(u)+'V'+ff(v):'L'+ff(u)+' '+ff(v)}).join('');
   svg+=path(d,col,stroke,dash);markers.push({Y,fn,col})
 }
 const ribbon=(Y,lo,hi,fill)=>{let list=J.map(j=>[x(j),Y(at(solo,j)[hi])]).concat([...J].reverse().map(j=>[x(j),Y(at(solo,j)[lo])]));
  svg+=path(list.map(([a,b],i)=>(i?'L':'M')+ff(a)+' '+ff(b)).join('')+'Z','none',0,'',fill)};
 function valuePair(fn,unit='',n=2,asSign=false){
   return j=>ids.map(i=>[asSign?sg(fn(i,j),n)+unit:sf(fn(i,j),n)+unit,dual?firm[i]:asSign?dtcolor(fn(i,j)):C.navy])
 }
 const same=(label,unit,fx,hu,range,color,decimal=2,suffix='',step=false,grid=null)=>{
   let Y=track(label,unit,hu,range,valuePair(fx,suffix,decimal),grid);
   ids.forEach(i=>curve(Y,j=>fx(i,j),dual?firm[i]:color,step?1.75:1.5,dual&&i===1?'6 2.5':'',step));return Y
 };
 function bars(Y,fn,baseline,cfn){
  J.forEach((j,i)=>{const q=fn(j),w=Math.min(15,dx*.73),u=x(j);svg+=rec(u-w/2,Math.min(Y(q),Y(baseline)),w,Math.max(.7,Math.abs(Y(q)-Y(baseline))),cfn(j),w>6?.7:0)})
 }
 if(!dual){
  const moves=j=>at(solo,j),bounds=scale([...values((i,j)=>at(i,j).h),...values((i,j)=>at(i,j).l)],{margin:.015});
  const Y=track('日 K 线','收盘 · 元',mob?169:219,bounds,j=>[[sf(moves(j).c),dtcolor(moves(j).ret)]]);
  const bw=clamp(dx*.67,.85,16);
  for(const j of J){let z=moves(j),c=dtcolor(z.c-z.o);svg+=rule(x(j),Y(z.h),x(j),Y(z.l),c,dx<2?.83:1.05);
    if(z.o===z.c)svg+=rule(x(j)-bw/2,Y(z.c),x(j)+bw/2,Y(z.c),c,1.5);
    else svg+=rec(x(j)-bw/2,Math.min(Y(z.o),Y(z.c)),bw,Math.max(.7,Math.abs(Y(z.o)-Y(z.c))),z.c>z.o&&bw>1.85?'#fff':c,0,c,dx<2?.4:1.01)}
  markers.push({Y,fn:j=>moves(j).c,col:firm[solo]});
 }
 const ab=scale([0,...values(windowRet),...J.map(mret)],{margin:.02}),RY=track('区间涨跌','累计 %',dual?(mob?182:216):96,ab,valuePair(windowRet,'%',2,true));
 svg+=rule(L,RY(0),R,RY(0),'#9cacc6',.85,'4 3');curve(RY,mret,C.amber,1.65,'4 3');ids.forEach(i=>curve(RY,j=>windowRet(i,j),firm[i],dual?2.1:1.8,dual&&i===1?'6 2':''));
 if(group==='market'||group==='all'){

  let a= Math.ceil(Math.max(...values((i,j)=>Math.abs(at(i,j).ret)))*1.02);
  let Y=track('日涨跌幅','较前收 %',78,[-a,a],valuePair((i,j)=>at(i,j).ret,'%',2,true),[-a,0,a]);
  if(dual)ids.forEach(i=>curve(Y,j=>at(i,j).ret,firm[i],1.45,i?'4 2':''));else bars(Y,j=>at(solo,j).ret,0,j=>dtcolor(at(solo,j).ret));
  const vmax=scale(values((i,j)=>at(i,j).vol),{zero:true,margin:.01});
  Y=track('成交量','万股',76,vmax,valuePair((i,j)=>at(i,j).vol,'',0));
  if(dual)ids.forEach(i=>curve(Y,j=>at(i,j).vol,firm[i],1.5,i?'4 2':''));else bars(Y,j=>at(solo,j).vol,0,j=>dtcolor(at(solo,j).c-at(solo,j).o));
  const rat=same('放量倍数','前 5 日均量',(i,j)=>at(i,j).v5,69,[0,5.4],C.purple,2,'×',false,[0,2.5,5]);
  svg+=rule(L,rat(5),R,rat(5),'#d78b2e',1,'4 3');
  same('换手率','%',(i,j)=>at(i,j).turn,78,scale(values((i,j)=>at(i,j).turn),{zero:true}),C.teal,2,'%');
 }

 if(group!=='holders'){
  const Y=same('收盘位置','低位 ≤ 30%',(i,j)=>at(i,j).pos,88,[-20,120],C.sky,1,'%',false,[0,30,100]);
  svg+=rule(L,Y(30),R,Y(30),'#af701b',1.05,'5 3');
 }
 if(group==='cost'||group==='all'){
   let ab=scale([...values((i,j)=>at(i,j).u),...values((i,j)=>at(i,j).v)],{zero:true});
   if(!dual){
    const Y=track('成本带宽','70% / 90%',105,ab,j=>[[sf(at(solo,j).u)+' / '+sf(at(solo,j).v),C.navy]]);
    curve(Y,j=>at(solo,j).v,C.purple,1.55,'5 2.5');curve(Y,j=>at(solo,j).u,C.blue,1.8)
   }else{for(const [key,title] of [['u','70% 带宽'],['v','90% 带宽']])same(title,'越小越集中',(i,j)=>at(i,j)[key],88,ab,C.blue,2,'%')}
   let s20=scale([0,...values((i,j)=>at(i,j).sh20)]);same('20 日收窄','70% 带宽',(i,j)=>at(i,j).sh20,72,s20,C.teal,1,'%');
   if(!dual){
    let bandscale=scale(J.flatMap(j=>{let z=at(solo,j);return [z.l90,z.h90,z.c,z.p50now??z.p50]}),{margin:.02});
    const Y=track('成本区间','估算中位 / 元',146,bandscale,j=>[[sf(at(solo,j).p50now??at(solo,j).p50),C.amber]]);
    ribbon(Y,'l90','h90','#e6e6ff');ribbon(Y,'l70','h70','#b5d6ff');
    curve(Y,j=>at(solo,j).p50now??at(solo,j).p50,C.amber,1.65,'4 3');curve(Y,j=>at(solo,j).c,firm[solo],1.9);
   }else{
    same('偏离中位','收盘相对成本',(i,j)=>100*(at(i,j).c/(at(i,j).p50now??at(i,j).p50)-1),80,scale([0,...values((i,j)=>100*(at(i,j).c/(at(i,j).p50now??at(i,j).p50)-1))]),C.blue,1,'%')
   }
 }
 if(group==='holders'||group==='all'){
  const fields=[['ip','机构占比','筛选口径 %',3,C.blue],...(mode===0?[['sp','社保组合','111 和 113',3,C.teal]]:[]),['tp','流通前十','占流通股 %',2,C.purple],['hh','股东户数','万户',2,C.amber],['avg','户均持股','股',0,C.sky],['rg','营收同比','累计 %',2,C.blue],['ng','归母同比','累计 %',2,C.pink],['cg','扣非同比','累计 %',2,C.teal]];
  for(const [key,nm,unit,prec,col] of fields){
    let fun=(i,j)=>dq(i,j)[key]/(key==='hh'?10000:1),domain=scale(values(fun),{margin:.07});
    same(nm,unit,fun,66,domain,col,prec,['hh','avg'].includes(key)?'':'%',true,[domain[0],domain[1]])
  }
 }
 let ey=y+12;
 svg+=text(1,ey+4,'事件','#233954',mob?11:13,660);
 svg+=rule(L,ey,R,ey,'#a8b9d4');
 for(let e of filteredEvents().filter(e=>is(e.j))){
  let col=dual?firm[e.i]:({trade:C.blue,report:C.purple,business:C.amber})[e.kind],yy=dual?ey+(e.i?6:-6):ey;
  svg+='<g data-event="'+e.j+'"><title>'+e.dt+' '+names[e.i]+' '+e.title+'</title>'+dot(x(e.j),yy,'white',4.4,col)+'</g>';
  Epoints.push([e.j,x(e.j),yy])
 }
 y+=41;dateLabels();y+=1;
 let h=y;
 div.innerHTML='<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-label="股价、成交与筹码时间轴"><g>'+svg+'</g><g id="overlay"></g></svg>';
 geo={w,L,R,dx,x,h,ey,Epoints,positions,markers,text,rule,dot,rec};moveMarker()
}
function moveMarker(){if(isPhone){mDraw();return}
 if(!geo||!$('overlay'))return;
 let {w,L,R,dx,x,h,ey,positions,markers,text,rule,dot,rec}=geo,xx=x(day),mb=w<600;
 let out=rule(xx,23,xx,h-28,'#335c9e',1,'4 3'), tx=clamp(xx,L+27,R-22);
 out+=rec(tx-26,1,52,20,'#1f55b2',5)+text(tx,15,dates[day].slice(5).replace('-','/'),'white',11.5,650,'middle');
 for(let r of positions){
  let pts=r.read(day);
  pts.forEach(([msg,col],i)=>{out+=text(2,r.y+i*13,msg,col,mb?(String(msg).length>9?8.4:9.6):11.25,650)})
 }
 for(let m of markers)out+=dot(xx,m.Y(m.fn(day)),m.col,mb?2.9:3.6);
 if(filteredEvents().some(e=>e.j===day))out+=dot(xx,ey,'#124397',4,'#fff');
 $('overlay').innerHTML=out
}

function table(heads,rows,attrs=()=>'',wrap=false){
 return '<div class="scroll" tabindex="0"><table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((line,j)=>'<tr '+attrs(j)+'>'+line.map((v,k)=>'<td'+(wrap&&k===line.length-1?' class="wrap"':'')+'>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
const tests=[z=>true,z=>z.sh>0,z=>z.sh20>0,z=>z.sh90>0,z=>z.pos<=30,z=>z.v5>1,z=>(z.adj??z.c)>z.p50,z=>z.pos<=30&&z.sh20>0,z=>z.w20>0];
function renderStats(){
 $('statsNote').textContent='按 '+horizon+' 个交易日对照个股与'+brief()+'的后续涨跌。横条长度对应各组比例。';
 document.querySelectorAll('[data-h]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.h===horizon)));
 $('results').innerHTML=indices().map(i=>{
   let m=D[i],t=horizon,f='f'+t,all=m.results[0].outcomes[t][0],
   sample=P(i).map((z,j)=>[z,j]).filter(([z,j])=>z[f]!=null&&idxFwd(j,t)!=null),
   win=row=>row.filter(([z,j])=>z[f]>idxFwd(j,t)).length,totalW=win(sample);
   let h=stockTitle(i,'　'+all[0]+' 个观察日')+'<div class="tip">上涨 <b>'+all[1]+' 次（'+pct(all[2],1)+'）</b>，跑赢'+brief()+' <b>'+totalW+' 次（'+pct(100*totalW/sample.length,1)+'）</b>。</div><div style="height:12px"></div>';
   let rows=m.results.slice(1).map((res,j)=>{
     let [p,q]=res.outcomes[t],yes=sample.filter(([z])=>tests[j+1](z)),non=sample.length-yes.length,nw=win(yes),wp=100*nw/yes.length;
     if(yes.length!==p[0]||non!==q[0])throw Error('统计口径不一致 '+i+' '+j+' '+t);
     return [labels[j+1],sf(p[0],0),p[1]+' 次　<b>'+pct(p[2],1)+'</b>'+bar(p[2],firm[i]),pct(q[2],1)+ ' <small>('+q[1]+'/'+q[0]+')</small>',nw+' 次　<b>'+pct(wp,1)+'</b>'+bar(wp,'#159a9a'),pct(100*(totalW-nw)/non,1),sign(p[3]),sign(q[3])]
   });
   return h+table(['条件','符合天数','随后上涨','对照组上涨','跑赢'+brief(),'对照组跑赢','涨跌中位数','对照组中位数'],rows)
 }).join('')
}
function periodCell(v,p,valfn,tail=''){
 let q=valfn(v);if(p==null)return q;let amount=v-p;let x=tail?sg(amount,Math.abs(amount)<.1?3:2)+' '+tail:p>0?sg(100*amount/p,2)+'%':'';
 return q+'<small class="diff '+(amount===0?'flat':amount>0?'positive':'negative')+'">'+(amount===0?'持平':x)+'</small>'
}
function renderReports(){
 $('reportBody').innerHTML=indices().map(i=>{
 let qs=Q(i), attr=j=>'data-report="'+i+'-'+j+'"',base=H;
 let ht=table(['统计日','公告日期','首个可用交易日','股东总户数','户均持股 / 股','流通前十占比',...(i===0?['社保两组合']:[]),'筛选机构占比','筛选口径在榜机构（万股）'],qs.map((q,j)=>{
  const prev=qs[j-1],counts=key=>periodCell(q[key],prev?.[key],v=>sf(v,0)),points=(key,n)=>periodCell(q[key],prev?.[key],v=>pct(v,n),'百分点');
  return [src(i,j,q.end),q.pub,q.known,counts('hh'),counts('avg'),points('tp',2),...(i===0?[points('sp',3)]:[]),points('ip',3),Object.entries(q.accounts).map(([n,v])=>n+' '+sf(v/1e4)).join('、')]
 }),attr,true);
 let money=table(['定期报告','累计营收 / 万元','营收同比','归母同比','扣非同比','经营现金流 / 万元','首日涨跌','5 日累计',...(i===0?['上证 5 日']:[])],qs.slice(1).map((q,j)=>[src(i,j+1),sf(q.rev),sign(q.rg),sign(q.ng),sign(q.cg),val(q.ocf),sign(q.dayret),sign(q.r5),...(i===0?[sign(q.base5)]:[])]),j=>attr(j+1));
 return stockTitle(i)+'<small class="freqhelp">横向滑动表格可查看完整列。</small><div class="reportunit">前十大流通股东与持股变化</div>'+ht+
 '<p class="caption">下方小字为较上一期的变化，蓝色表示增加，紫色表示减少。户数和户均按相对变化率计算，占比按百分点计算。'+'持股占比只统计名册内符合口径的金融账户。</p>'+
 '<div class="reportunit">经营业绩与公告后表现</div>'+money+'<p class="caption">同比为年初至期末累计值。首日为公告标注日或其后的首个交易日，5 日累计以首日前收盘为起点，至含首日的第 5 个交易日收盘计算。'+(i===1?'2025 年报和 2026 年一季报同日公布，共用一个行情窗口。':'表中上证 5 日固定采用上证指数，与原表口径一致。')+'</p>'
 }).join('');
}
function renderEvents(){
 const matches=filteredEvents().filter(e=>$('type').value==='all'||e.kind===$('type').value);if($('order').value==='desc')matches.reverse();
 $('events').innerHTML='<div class="eventlist">'+matches.map(e=>{
 const {i,j,dt,title,id,kind}=e,z=at(i,j);
 return '<article><div class="evhead"><button class="datebutton" data-eventdate="'+j+'" aria-label="查看'+names[i]+dt+'行情">'+dt+'</button>'+(mode===2?'<b style="color:'+firm[i]+'">'+short[i]+'</b>':'')+'<strong>'+title+'</strong><span class="tag '+kind+'">'+headings[kind]+'</span>'+src(i,id,'原文'+ico('go'),'class="source"')+'</div>'+
 '<p>'+eventText(e)+'</p><div class="foot"><span>当日 '+sign(z.ret)+'</span><span>'+brief()+' '+sign(H[j][bkey()])+'</span><span>个股后 5 日 '+sign(z.f5)+'</span></div></article>'
 }).join('')+'</div>';
}
function renderNotes(){
 $('notes').innerHTML='<p><b>行情颜色</b>　日 K 线与量柱按收盘和开盘比较，红色为阳线、绿色为阴线、灰色为平盘。日涨跌幅和报价按前一日收盘计算，正值为红、负值为绿。两种颜色可能不同。蓝色和紫色在双股图中分别表示传音和华东。</p>'+
 '<p><b>价格与大盘</b>　保留原网页的股价数据。传音行情采用实际收盘价，华东采用截至 12 月 21 日的前复权价。传音 5 月 22 日和 8 月 31 日分别每股除息 0.90 元和 0.80 元。区间涨跌按所标时间从起点收盘计算，大盘采用传音原页的同日上证指数与沪深 300 点位。20 日相关性按当日及此前 19 个交易日的日涨跌幅计算。</p>'+
 '<p><b>量价条件</b>　放量倍数＝当天成交股数÷前 5 个交易日均量。收盘位置＝（前复权收盘价－此前 120 日最低价）÷同期高低价差。低于前期低点可小于 0%，突破高点可超过 100%。虚线标出 5 倍放量和 30% 低位上限。</p>'+
 '<p><b>成本带</b>　同花顺 iFinD 提供的 70% 和 90% 成本区间对应中间 70% 和 90% 的估算筹码。带宽＝（上限－下限）÷（上限＋下限）。收窄率＝1－当日带宽÷对比日带宽。用 Wind 的最低价、成交均价和最高价建立三角分布，按换手率衰减旧成本，独立估算中位成本等分位数。传音从 2021 年、华东从 2024 年起纳入历史。成交成本分布无法识别实际持有人。</p>'+
 '<p><b>股东与财报</b>　只从各期报告的首个可用交易日起沿用期末数据，不把后来披露的名册提前用于此前交易日。筛选口径以可识别金融账户持股除以当期流通 A 股本，排除控制人、员工平台、客户资金、代持和被动指数基金等。股东人数包括机构及个人。事件与股价同时变化不足以证明因果。</p>';
 $('sources').innerHTML='<div class="srcgrid">'+indices().map(i=>'<div>'+stockTitle(i,'原始资料')+'<div class="slinks">'+D[i].sources.map((v,r)=>src(i,r)).join('')+'</div></div>').join('')+'</div>'
}
function download(){
 const heads=['代码','简称','交易日','开盘元','最高元','最低元','收盘元','日涨跌%','前复权收盘元','成交额亿元','成交量万股','换手率%','前5日均量倍数','120日位置%','低位上限元','70%下限元','70%上限元','70%带宽%','90%下限元','90%上限元','90%带宽%','70%单日收窄率%','70%相对20日收窄率%','90%相对20日收窄率%','Wind估算中位成本元','Wind估算70%带宽%','Wind估算90%带宽%','上证指数','上证日涨跌%','沪深300','沪深300日涨跌%','后1日涨跌%','后5日涨跌%','后10日涨跌%','后20日涨跌%','上证后5日%','沪深300后5日%','股东统计日','公告日','首个可用日','股东总户数','户均流通股','流通前十占比%','社保两组合占比%','筛选机构占比%','累计营业收入万元','营收同比%','归母同比%','扣非同比%','经营净现金流万元','与上证20日相关','与沪深300的20日相关'];
 const csv=[heads];H.forEach((h,j)=>indices().forEach(i=>{let z=at(i,j),q=Q(i)[z.q];
 const row=[codes[i],names[i],z.d,z.o,z.h,z.l,z.c,z.ret,z.adj??z.c,z.amt,z.vol,z.turn,z.v5,z.pos,z.floor,z.l70,z.h70,z.u,z.l90,z.h90,z.v,z.sh,z.sh20,z.sh90,z.p50now??z.p50,z.w70,z.w90,h.sse,h.sr,h.hs,h.hr,z.f1,z.f5,z.f10,z.f20,h.b5,h.hsf5,q.end,q.pub,q.known,q.hh,q.avg,q.tp,q.sp,q.ip,q.rev,q.rg,q.ng,q.cg,q.ocf,z.corr,z.corrh];
 if(row.length!==heads.length)throw Error('导出列数不一致');
 csv.push(row)
 }));
 const b=new Blob(['\ufeff'+csv.map(row=>row.map(v=>v??'').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 let url=URL.createObjectURL(b),el=document.createElement('a');el.href=url;el.download=(mode===2?'传音控股与华东数控':names[mode])+'_逐日研究_'+dates[END].replace(/-/g,'')+'.csv';document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),1800)
}

function move(dayNo,full=false){
 if(dayNo<0||dayNo>END||!Number.isInteger(dayNo))return;
 if(dayNo<left||dayNo>right){left=0;right=END;range='all';full=true}
 day=dayNo;
 if(full){
  document.querySelectorAll('[data-range]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.range===range)));
  document.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===group)));
  $('slider').min=left;$('slider').max=right;$('startText').textContent=dates[left].slice(5);$('endText').textContent=dates[right].slice(5);
  $('legend').innerHTML=indices().map(i=>legend(firm[i],names[i],mode===2&&i===1?'dash':'')).join('')+legend(C.amber,brief(),'dash')+
  (mode===2?'':legend(C.r,'阳线 / 上涨','blockfill')+legend(C.g,'阴线 / 下跌','blockfill'))+
  (mode!==2&&['cost','all'].includes(group)?legend('#b5d6ff','70% 成本区间','blockfill')+legend('#ded8fc','90% 成本区间','blockfill'):'');
  $('chartfoot').textContent=mode===2?'涨跌幅按同一基准日比较。蓝线为传音控股，紫线为华东数控，金色虚线为大盘。季末持股只在各自可用日期更新。点击事件圆点查看对应资料。':'阳线红色、阴线绿色。日涨跌按昨收计算。成本带宽实线为 70%，紫色虚线为 90%。成本区间内，金色虚线为估算中位成本。事件圆点可定位交易日。';
  renderPlot()
 }else moveMarker();
 quote();renderDetails()
}
function chooseStock(i){
 mode=i;
 drawHeader();configureMobile();renderReports();renderEvents();renderStats();renderNotes();move(day,true)
}
function rangeTo(v){
 range=v;
 let t=day;
 if(v==='all'){left=0;right=END}
 if(v==='summer'){left=indexDay('07-01');right=indexDay('08-31');t=mode===1?indexDay('08-18'):right}
 if(v==='aug'){left=indexDay('07-20');right=indexDay('08-31');t=indexDay('08-18')}
 if(v==='autumn'){left=indexDay('10-08');right=indexDay('11-17');t=right}
 if(v==='dec'){left=indexDay('11-19');right=END;t=END}
 if(v==='last'){left=END-19;right=END;t=END}
 if(v==='local'){left=clamp(day-15,0,END-30);right=left+30}
 move(t,true)
}
const scrollTopView=()=>{const top=$('overview').getBoundingClientRect().top+scrollY-$('nav').closest('header').offsetHeight;window.scrollTo(0,Math.max(0,top))};
$('stockbar').onclick=e=>{let b=e.target.closest('[data-stock]');if(b)chooseStock(+b.dataset.stock)};
$('switch').onchange=e=>{let id=document.querySelector('nav .active').dataset.area;chooseStock(+e.target.value);if(id==='overview')scrollTopView();else $(id).scrollIntoView()};
$('presets').onclick=e=>{if(e.target.dataset.range)rangeTo(e.target.dataset.range)};
$('groups').onclick=e=>{if(e.target.dataset.group){group=e.target.dataset.group;move(day,true)}};
$('prev').onclick=()=>move(Math.max(left,day-1));$('next').onclick=()=>move(Math.min(right,day+1));
$('date').innerHTML=list(0,END);$('date').onchange=e=>move(+e.target.value);
$('slider').oninput=e=>move(+e.target.value);
$('reset').onclick=()=>move(END);
$('bench').onchange=e=>{bench=e.target.value;renderEvents();renderStats();move(day,true)};
$('jump').onchange=e=>{if(e.target.value){const j=+e.target.value.split('-')[1];move(j);scrollTopView()}};
$('type').onchange=renderEvents;$('order').onchange=renderEvents;
$('horizons').onclick=e=>{if(e.target.dataset.h){horizon=+e.target.dataset.h;renderStats()}};
$('events').onclick=e=>{const el=e.target.closest('[data-eventdate]');if(el){group='all';if(isPhone){mSelect(+el.dataset.eventdate);$('palm').scrollIntoView({block:'start'})}else{move(+el.dataset.eventdate,true);scrollTopView()}}};
$('export').onclick=download;
const plot=$('plot');
function locate(event,dragging=false){
 const b=plot.getBoundingClientRect(),x=event.clientX-b.left,y=event.clientY-b.top;
 if(x<geo.L-5)return;
 if(!dragging&&Math.abs(y-geo.ey)<18){
  const hit=geo.Epoints.map(([j,a,c])=>[j,Math.hypot(x-a,y-c)]).sort((a,b)=>a[1]-b[1])[0];
  if(hit&&hit[1]<13){move(hit[0]);$('details').lastElementChild.scrollIntoView({block:'center'});return}
 }
 let j=clamp(left+Math.floor((x-geo.L)/geo.dx),left,right);if(j!==day)move(j);
}
let dragging=false;
plot.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){dragging=true;plot.setPointerCapture(e.pointerId);locate(e,true)}});
plot.addEventListener('pointermove',e=>{if(dragging)locate(e,true)});
plot.onlostpointercapture=plot.onpointercancel=plot.onpointerup=()=>dragging=false;
plot.onclick=e=>locate(e);
plot.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(clamp(day+(e.key==='ArrowRight'?1:-1),left,right))}};
function nav(){
 const links=[...document.querySelectorAll('nav a')];let id='overview';
 for(const el of links)if($(el.dataset.area).getBoundingClientRect().top<document.querySelector('header').offsetHeight+42)id=el.dataset.area;
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)id='methods';
 for(let el of links)el.classList.toggle('active',el.dataset.area===id)
}
window.addEventListener('scroll',nav,{passive:true});
let frame=null;window.addEventListener('resize',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{renderPlot();nav()})});
$('jumpDetails').onclick=()=>{ $('details').scrollIntoView({block:'start'}) };
$('jumpCost').onclick=()=>{ group='cost';move(day,true); document.querySelector('.charthead').scrollIntoView({block:'start'}) };
$('jumpStats').onclick=()=>{ $('reports').scrollIntoView({block:'start'}) };
$('backChart').onclick=()=>document.querySelector('.tools').scrollIntoView({block:'start'});
const n=END+1;
const mediaPhone=window.matchMedia('(max-width:1020px),(pointer:coarse) and (max-width:1280px)');
let isPhone=mediaPhone.matches, metric='price',expanded=false,oldScroll=0,phoneGeo=null,selectedRange='last',avoidClick=0;
function mobileFallback(){return mode===2?'performance':'price'}
const defs={
price:['日 K 线','元',z=>z.c,2],
performance:['区间涨跌','%',z=>z.c,2],ret:['每日涨跌','%',z=>z.ret,2],vol:['成交量','万股',z=>z.vol,0],amt:['成交额','亿元',z=>z.amt,2],v5:['放量倍数','倍',z=>z.v5,2],turn:['换手率','%',z=>z.turn,2],pos:['收盘位置','%',z=>z.pos,2],
u:['70% 成本带宽','%',z=>z.u,3],v:['90% 成本带宽','%',z=>z.v,3],cost:['成本区间','元',z=>z.c,2],sh:['单日收窄率','%',z=>z.sh,2],sh20:['20 日收窄率','%',z=>z.sh20,2],sh90:['90% 带收窄率','%',z=>z.sh90,2],
delta:['偏离中位成本','%',z=>100*(z.c/(z.p50now??z.p50)-1),2],
ip:['机构占比','%',(z,q)=>q.ip,3],sp:['社保组合占比','%',(z,q)=>q.sp,3],tp:['前十持股占比','%',(z,q)=>q.tp,2],hh:['股东户数','户',(z,q)=>q.hh,0],avg:['户均持股','股',(z,q)=>q.avg,0],rg:['营收同比','%',(z,q)=>q.rg,2],ng:['归母同比','%',(z,q)=>q.ng,2],cg:['扣非同比','%',(z,q)=>q.cg,2],ocf:['经营净现金流','亿元',(z,q)=>q.ocf/1e4,2]
};
const holderKeys=['ip','sp','tp','hh','avg','rg','ng','cg','ocf'];
const metricOptions=()=>Object.keys(defs).filter(t=>!(mode===2&&['price','cost'].includes(t))&&!(mode!==0&&t==='sp'));
function configureMobile(){
 if(!isPhone)return;
 if(!metricOptions().includes(metric))metric=mobileFallback();
 $('pMetric').innerHTML=metricOptions().map(t=>'<option value="'+t+'">'+defs[t][0]+'</option>').join('');
 $('pMetric').value=metric;
 $('pDate').innerHTML=dates.map((d,i)=>'<option value="'+i+'">'+d.slice(5).replace('-',' / ')+'</option>').join('');
 $('pJump').innerHTML=$('jump').innerHTML;
 $('pC').textContent=mode===2?'成本带宽':'筹码区间'
}
function mRange(v){
 let a=day,b=day,t=day;
 switch(v){
 case 'all':a=0;b=END;break;
 case 'summer':a=indexDay('07-01');b=indexDay('08-31');t=indexDay('08-18');break;
 case 'aug':a=indexDay('07-20');b=indexDay('08-31');t=indexDay('08-18');break;
 case 'autumn':a=indexDay('10-08');b=indexDay('11-17');t=b;break;
 case 'dec':a=indexDay('11-19');b=END;t=b;break;
 case 'local':a=clamp(day-15,0,END-30);b=a+30;break;
 default: b=t=END;a=b-(v==='last'?20:Number(v))+1
 }
 range=selectedRange=v;left=a;right=b;move(clamp(t,left,right),true)
}
function mSelect(t){
 t=clamp(t,0,END);
 if(t<left||t>right){
 const len=right-left+1;
 let newL=clamp(t-Math.floor(len/2),0,n-len);
 if(t===right+1)newL=clamp(left+1,0,n-len);
 if(t===left-1)newL=clamp(left-1,0,n-len);
 left=newL;right=left+len-1;range=selectedRange='manual'
 }
 move(t,true)
}
function mZoom(count,focus=day,portion=(day-left)/Math.max(1,right-left)){
 const len=clamp(Math.round(count),5,n);
 left=clamp(Math.round(focus-portion*(len-1)),0,n-len);
 right=left+len-1;range=selectedRange=len===n?'all':(right===END&&len===20?'last':'manual');
 move(clamp(day,left,right),true)
}
function panView(l,offset,len){
 let a=clamp(l,0,n-len);
 if(left===a&&len===right-left+1)return;
 left=a;right=a+len-1;range=selectedRange='manual';move(clamp(left+offset,left,right),true)
}
function mExpand(value){
 if(!expanded&&value)oldScroll=scrollY;
 expanded=value;document.body.classList.toggle('bigg',value);
 $('pExpand').textContent=value?'退出大图':'放大看图';$('pExpand').setAttribute('aria-pressed',String(value));
 $('palm').scrollTop=0;
 if(!value)window.scrollTo(0,oldScroll);
 requestAnimationFrame(()=>{if(isPhone)mDraw()});
}
function mDraw(){
 const node=$('touchGraph'),w=node.clientWidth,h=node.clientHeight;
 if(!isPhone||!w||!h)return;
 if(!metricOptions().includes(metric))metric=mobileFallback();
 const base=windowBase(),[nm,unit,fn,pre]=defs[metric],comparison=mode===2,more=metric==='performance',cost=metric==='cost',bars=['ret','vol','amt'].includes(metric),candle=metric==='price',stepped=holderKeys.includes(metric);
 const N=right-left+1,js=Array.from({length:N},(_,i)=>i+left),bp=j=>rel(H[j][bench],base<0?refPrice():H[base][bench]),valAt=(i,j)=>more?windowRet(i,j):fn(at(i,j),Q(i)[at(i,j).q]);
 const stocks=indices(),flags=['ret','performance','delta','sh','sh20','sh90','cg','rg','ng','ocf'].includes(metric);
 let lines=stocks.map(i=>({i,label:names[i],get:j=>valAt(i,j),color:firm[i]}));
 if(more)lines.push({label:brief(),get:bp,color:'#b86600',dash:'6 4'});
 if(cost)lines.push({label:'中位成本',get:j=>at(mode,j).p50now??at(mode,j).p50,color:'#b26503',dash:'6 4'});
 if(!comparison&&!cost&&!more&&stepped)lines[0].color=metric==='ip'||metric==='sp'?C.teal:metric==='tp'?C.purple:C.blue;
 let vals=lines.flatMap(q=>js.map(q.get));
 if(cost)vals.push(...js.flatMap(j=>[at(mode,j).h90,at(mode,j).l90]));
 if(candle)vals.push(...js.flatMap(j=>[at(mode,j).h,at(mode,j).l]));
 if(bars||more||metric==='delta')vals.push(0);
 if(metric==='pos')vals.push(30);
 let mn=Math.min(...vals),mx=Math.max(...vals),span=mx-mn;
 if(span<.00001){span=Math.max(1,Math.abs(mx)*.15);mx+=span*.50;mn-=span*.50}
 const digits=span<=.05?4:span<=.5?3:span<=4?2:span<=35?1:0;
 const hi=mx+span*.12,lo=bars&&mn===0?0:mn-span*.09;
 const fmtAxis=x=>Math.abs(x)>=10000?sf(x/1e4,2)+'万':sf(x,digits);
 const ticks=[0,1,2,3,4].map(i=>hi-(hi-lo)*i/4),L=Math.max(40,Math.max(...ticks.map(t=>fmtAxis(t).length))*7.25+8),R=w-12,T=34,B=h-32,dx=(R-L)/N,
 X=j=>L+(j-left+.5)*dx,Y=v=>T+(hi-v)/(hi-lo)*(B-T);
 let s='',marks=[];
 function tx(x,y,t,col,anchor='start',size=12.2,wt=450){s+='<text x="'+ff(x)+'" y="'+ff(y)+'" text-anchor="'+anchor+'" font-weight="'+wt+'" fill="'+col+'" font-size="'+size+'">'+t+'</text>'}
 function path(d,c,sw=1,dash='',fill='none'){s+='<path d="'+d+'" stroke="'+c+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+sw+'" stroke-dasharray="'+dash+'"/>'}
 function line(a,b,x,y,col,sw=1,ds=''){path('M'+ff(a)+' '+ff(b)+' L'+ff(x)+' '+ff(y),col,sw,ds)}
 function rect(x,y,width,height,c,sc='none',rr=0,sw=1){s+='<rect x="'+ff(x)+'" y="'+ff(y)+'" width="'+ff(width)+'" height="'+ff(height)+'" rx="'+rr+'" stroke="'+sc+'" stroke-width="'+sw+'" fill="'+c+'"/>'}
 function dot(x,y,c,r=3.6){s+='<circle cx="'+ff(x)+'" cy="'+ff(y)+'" r="'+r+'" stroke="'+c+'" stroke-width="2.1" fill="#fff"/>'}
 function band(lo,hi,col){
 let pts=js.map(j=>[X(j),Y(at(mode,j)[lo])]).concat(js.slice().reverse().map(j=>[X(j),Y(at(mode,j)[hi])]));
 path(pts.map((v,i)=>(i?'L':'M')+ff(v[0])+' '+ff(v[1])).join('')+' Z','none',0,'',col)
 }
 for(let v of ticks){let p=Y(v);line(L,p,R,p,'#dfe8f1',.8);tx(L-7,p+4,fmtAxis(v),'#3d5675','end')}
 const parts=w<409?3:w<640?4:6;
 for(let j=0;j<=parts;j++){
  let id=left+Math.round(j*(N-1)/parts);
  if(j>0&&id===left+Math.round((j-1)*(N-1)/parts))continue;
  let x=X(id);line(x,T,x,B,'#edf1f7',.7);tx(x,B+21,dates[id].slice(5).replace('-','/'),'#455d78',j===0?'start':j===parts?'end':'middle',12.5)
 }
 if(hi>0&&lo<0)line(L,Y(0),R,Y(0),'#9baec2',1);
 const threshold=metric==='pos'?30:metric==='v5'?5:null;
 if(threshold!=null&&hi>threshold&&lo<threshold)line(L,Y(threshold),R,Y(threshold),'#b66b00',1.1,'4 4');
 let dense=N>(R-L)/4;
 if(cost){band('l90','h90','#e8e5ff');band('l70','h70','#bedaff')}
 if(candle&&!dense){
 const bw=clamp(dx*.61,2,18);
 for(let j of js){let a=at(mode,j),c=dtcolor(a.c-a.o),x=X(j);line(x,Y(a.l),x,Y(a.h),c,1.25);
 if(a.c===a.o)line(x-bw/2,Y(a.o),x+bw/2,Y(a.o),c,1.65);
 else rect(x-bw/2,Math.min(Y(a.c),Y(a.o)),bw,Math.max(.9,Math.abs(Y(a.c)-Y(a.o))),a.c>a.o?'white':c,c,.4,1.24)}
 }else if(bars&&!dense){
  for(let j of js)for(let i of stocks){
   const z=at(i,j),v=valAt(i,j),bw=Math.min(18,dx*(comparison?.34:.64));
   rect(X(j)-bw/2+(comparison?(i===0?-.57:.57)*bw:0),Math.min(Y(v),Y(0)),bw,Math.max(1,Math.abs(Y(v)-Y(0))),comparison?firm[i]:dtcolor(metric==='ret'?z.ret:z.c-z.o),'none',.8)
  }
 }else{
 for(let q of lines){
 let d=js.map((j,i)=>{let x=ff(X(j)),y=ff(Y(q.get(j)));return i?(stepped?'H'+x+'V'+y:'L'+x+' '+y):'M'+x+' '+y}).join('');
 path(d,q.color,dense?1.4:2.25,q.dash||'');
 }
 }
 const x=X(day);line(x,23,x,B,'#576e9c',1.05,'3 4');
 const cx=clamp(x,L+40,R-40);rect(cx-42,1,84,24,'#204f9d','none',5);tx(cx,18,dates[day].slice(5).replace('-','/'),'white','middle',14,650);
 for(const q of lines){let u=x;if(bars&&!dense&&comparison)u+=(q.i===0?-.57:.57)*Math.min(18,dx*.34);dot(u,Y(q.get(day)),candle&&!dense?dtcolor(at(mode,day).c-at(mode,day).o):q.color)}
 node.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-label="'+nm+'，所选日期 '+dates[day]+'">'+s+'</svg>';
 phoneGeo={L,R,dx,w,left,right,X};
 $('pMode').textContent=names[mode]+' · '+dates[day].slice(0,4);
 $('pRange').value=selectedRange;$('pMetric').value=metric;$('pDate').value=String(day);$('pBench').value=bench;
 const ev=filteredEvents().find(x=>x.j===day);$('pJump').value=ev?ev.i+'-'+ev.j:'';
 $('pDays').textContent=dates[left].slice(5).replace('-','/')+' 至 '+dates[right].slice(5).replace('-','/')+' · '+N+' 日';
 $('pIn').disabled=N<=5;$('pOut').disabled=N===n;$('pNext').disabled=day>=END;$('pPrev').disabled=!day;
 let extra=cost?legend('#bedaff','70% 带','blockfill')+legend('#ded8fc','90% 带','blockfill'):'';
 $('pLabels').innerHTML=((candle||bars)&&!comparison&&!dense?legend(C.r,'阳线 / 涨','blockfill')+legend(C.g,'阴线 / 跌','blockfill'):lines.map(v=>legend(v.color,v.label,v.dash?'dash':'')).join(''))+extra+'<span>'+unit+'</span>';
 const rows=lines.map(q=>{let v=q.get(day),clr=flags?dtcolor(v):candle?dtcolor(at(mode,day).ret):q.color;
 return '<div class="rval"><span>'+q.label+'</span><b style="color:'+clr+'">'+(flags?sg(v,pre):sf(v,pre))+' '+unit+(candle?'　'+sign(at(mode,day).ret):'')+'</b></div>'});
 if(cost){const z=at(mode,day);rows.push('<div class="rval"><span>70% 区间</span><b>'+sf(z.l70)+' – '+sf(z.h70)+' 元</b></div>')}
 $('pValues').innerHTML=rows.join('');
 let info='';
 if(more)info='按 '+(base<0?'2025-12-31':dates[base])+' 收盘起算。';
 if(candle){const z=at(mode,day);info='开 '+sf(z.o)+'　高 '+sf(z.h)+'　低 '+sf(z.l)+'　换手 '+pct(z.turn)}
 if(stepped)info=stocks.map(i=>names[i]+'采用 '+Q(i)[at(i,day).q].end+' 期末数据').join('。');
 if((candle||bars)&&dense)info='长区间显示逐日折线，点「＋」放大可看'+(candle?'日 K 线。':'柱图。')+info;
 if(['u','v'].includes(metric))info='数值越小，估算成本越集中。';
 if(metric==='pos')info='低位上限为 30%。超出前 120 日高低点时可高于 100% 或低于 0%。';
 if(metric==='v5')info='按此前五个交易日的日均成交量计算，门槛为 5 倍。';
 $('pRead').textContent=info;
}
function initPhone(){
 const node=$('touchGraph');let drag=null,two=null,block=0;
 
 function pick(x){
  if(!phoneGeo)return;const b=node.getBoundingClientRect(),g=phoneGeo;
  mSelect(clamp(g.left+Math.floor((x-b.left-g.L)/g.dx),g.left,g.right))
 }
 function change(d){
  const size=right-left+1;
  mZoom(d>0?Math.max(5,Math.floor(size*.6)):Math.min(n,Math.ceil(size*1.7)))
 }
 $('pPrev').onclick=()=>mSelect(day-1);$('pNext').onclick=()=>mSelect(day+1);
 $('pDate').onchange=e=>mSelect(+e.target.value);
 $('pRange').onchange=e=>mRange(e.target.value);
 $('pMetric').onchange=e=>{metric=e.target.value;mDraw()};
 $('pBench').onchange=e=>{$('bench').value=e.target.value;$('bench').onchange({target:e.target})};
 $('pJump').onchange=e=>{if(e.target.value){const j=+e.target.value.split('-')[1];mSelect(j);$('pRead').textContent=filteredEvents().filter(e=>e.j===j).map(e=>names[e.i]+' · '+e.title+'　'+eventText(e)).join(' ')}};
 $('pIn').onclick=()=>change(1);$('pOut').onclick=()=>change(-1);$('pLast').onclick=()=>mRange('last');
 $('pC').onclick=()=>{metric=mode===2?'u':'cost';mDraw();$('palm').scrollIntoView({block:'start'})};
 $('pF').onclick=()=>$('reports').scrollIntoView({block:'start'});
 $('pMore').onclick=()=>$('details').scrollIntoView({block:'start'});
 $('pExpand').onclick=()=>mExpand(!expanded);
 $('backChart').onclick=()=>$(isPhone?'palm':'plot')?.scrollIntoView({block:'start'});
 node.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();mSelect(day+(e.key==='ArrowRight'?1:-1))}};
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded)mExpand(false)});
 node.onclick=e=>{if(Date.now()>block)pick(e.clientX)};
 const gap=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 const zoomed=()=>window.visualViewport&&window.visualViewport.scale>1.025;
 node.addEventListener('touchstart',e=>{
  if(!phoneGeo||zoomed())return;
  if(e.touches.length===1){
    drag={x:e.touches[0].clientX,y:e.touches[0].clientY,start:left,count:right-left+1,offset:day-left,px:phoneGeo.dx,axis:''};
  }else if(e.touches.length===2){
   drag=null;block=Date.now()+650;
   const mid=(e.touches[0].clientX+e.touches[1].clientX)/2-node.getBoundingClientRect().left;
   let r=clamp((mid-phoneGeo.L)/(phoneGeo.R-phoneGeo.L),0,1);
   two={gap:gap(e.touches),count:right-left+1,r,focus:left+r*(right-left),dist:1}
  }
 },{passive:true});
 node.addEventListener('touchmove',e=>{
   if(zoomed()){drag=null;two=null;return}
   if(two&&e.touches.length===2){
     two.dist=gap(e.touches)/Math.max(10,two.gap);block=Date.now()+600;return;
   }
   if(!drag||e.touches.length!==1)return;
   let x=e.touches[0].clientX-drag.x,dy=e.touches[0].clientY-drag.y;
   if(!drag.axis&&Math.max(Math.abs(x),Math.abs(dy))>8)drag.axis=Math.abs(x)>Math.abs(dy)*1.25?'x':'y';
   if(drag.axis==='x'){block=Date.now()+450;panView(drag.start-Math.round(x/drag.px),drag.offset,drag.count)}
 },{passive:true});
 node.addEventListener('touchend',e=>{
  if(two&&e.touches.length<2){
   const t=two;two=null;block=Date.now()+480;
   if(!zoomed()&&Math.abs(t.dist-1)>.09)mZoom(t.count/t.dist,t.focus,t.r)
  }
  if(e.touches.length===0)drag=null
 },{passive:true});
 node.addEventListener('touchcancel',()=>{drag=null;two=null;block=Date.now()+400},{passive:true});
 if(typeof ResizeObserver!=='undefined'){let w=0,h=0;const ro=new ResizeObserver(()=>{if(!isPhone)return;if(node.clientWidth!==w||node.clientHeight!==h){w=node.clientWidth;h=node.clientHeight;requestAnimationFrame(mDraw)}});ro.observe(node)}
 function onSize(){const old=isPhone;isPhone=mediaPhone.matches;if(!isPhone&&expanded)mExpand(false);if(isPhone&&!old){configureMobile();mRange('last')}else if(!isPhone&&old)rangeTo('all')}
 if(mediaPhone.addEventListener)mediaPhone.addEventListener('change',onSize);else mediaPhone.addListener(onSize);
 if(isPhone){range=selectedRange='last';left=END-19;right=day=END}
}
initPhone();

chooseStock(0);nav();if(location.hash&&$(location.hash.slice(1)))requestAnimationFrame(()=>$(location.hash.slice(1)).scrollIntoView());

};