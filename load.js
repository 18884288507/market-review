(async()=>{
const gate=document.getElementById('gate'),notice=document.getElementById('gateMsg'),file=document.getElementById('file'),app=document.getElementById('app');
const valid=(p)=>p&&/^data\/quote-[0-9]{8}-[0-9a-f]{12}\.json$/.test(p.url)&&/^[0-9a-f]{64}$/.test(p.sha256);
async function digest(str){
 const arr=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str)));
 return Array.from(arr,b=>b.toString(16).padStart(2,'0')).join('');
}
async function show(s,hash){
 if(!hash||await digest(s)!==hash)throw Error('数据文件与本次校验记录不一致');
 let pack=JSON.parse(s);
 if(!pack.data||pack.data.length!==2||pack.codes.join('/')!=='688036.SH/002248.SZ')throw Error('数据范围不匹配');
 document.getElementById('data').textContent=JSON.stringify(pack.data);
 const prices=pack.data[0].prices;
 document.querySelector('.kicker span').firstChild.nodeValue=prices[0].d+' 至 '+pack.asof+'　'+prices.length+' 个交易日 ';
 document.querySelector('footer').textContent='行情截至 '+pack.asof+' 收盘。Wind 与同花顺 iFinD，财报和公告按披露更新。';
 gate.hidden=true;app.hidden=false;document.getElementById('sourceNote').textContent='数据截至 '+pack.asof;
 document.getElementById('sourceNote').hidden=false;
 try{window.startReview(pack.data)}catch(e){app.hidden=true;gate.hidden=false;throw e}
}
let manifest=null;
file.onchange=async()=>{
 if(!file.files.length)return;
 try{const text=await file.files[0].text();const hash=await digest(text);
 if(!["3647f4dbb3b94f80627c194534ab1bfe1223b77c1ac3e3477ed32a1dda94b5de",manifest?.current?.sha256,manifest?.previous?.sha256].includes(hash))throw Error('文件和核验版本不一致，请使用配套数据包。');
 await show(text,hash)}catch(err){notice.textContent='读取失败。'+err.message;file.value=''}
};
try{
 if(location.protocol==='file:')throw Error('本地模式');
 let resp=await fetch('./data/latest.json',{cache:'no-store'});if(!resp.ok)throw Error('未找到发布清单');manifest=await resp.json();
 if(!valid(manifest.current)){notice.textContent='页面已正常加载。可在本机选取已核验的数据文件，不会上传。';return}
 for(const ver of [manifest.current,manifest.previous]){
  if(!valid(ver))continue;
  try{
   let res=await fetch('./'+ver.url,{cache:'no-store'});if(!res.ok)continue;
   await show(await res.text(),ver.sha256);
   if(ver===manifest.previous)document.getElementById('sourceNote').textContent+='　最新数据校验失败，显示上一版。';
   return
  }catch(e){}
 }
 notice.textContent='暂无通过校验的在线版本。可选取本地数据文件。'
}catch(e){notice.textContent='正在使用本地阅览模式。请选择配套数据文件。'}
})();