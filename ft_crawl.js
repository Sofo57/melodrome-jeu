(()=>{const ARTS=__ARTS__;
const W=window.__FT={i:0,done:0,err:0,calls:0,A:{},E:[],seen:new Set(),run:true,log:[]};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let last=0;async function dz(u){for(let k=0;k<4;k++){const now=Date.now();const w=Math.max(0,last+140-now);last=now+w;if(w)await sleep(w);W.calls++;
 try{const r=await fetch(u);const j=await r.json();if(j&&j.error){if(j.error.code===4){await sleep(3000);continue}return null}return j}catch(e){await sleep(1500)}}W.err++;return null}
const FR=/\((?:feat\.?|ft\.?|featuring|avec|with)\s+([^)]*)\)|\[(?:feat\.?|ft\.?)\s+([^\]]*)\]|\s[-–]\s(?:feat\.?|ft\.?)\s+(.*)$/i;
function rec(main,mid,t,y,src,extra){const m=t.match(FR);const g=m?(m[1]||m[2]||m[3]):null;if(!g&&!extra)return;const key=mid+'|'+t.toLowerCase();if(W.seen.has(key))return;W.seen.add(key);W.E.push([main,mid,t,y,src,extra||null])}
async function one(a){const [name,tid,g]=a;const t=await dz('https://api.deezer.com/track/'+tid);if(!t||!t.artist)return;const ai=t.artist.id;W.A[name]=[ai,t.artist.name];
 if((t.contributors||[]).length>1)rec(t.artist.name,ai,t.title,(t.release_date||'').slice(0,4),'trk',t.contributors.map(c=>[c.id,c.name]));
 const top=await dz('https://api.deezer.com/artist/'+ai+'/top?limit=100');for(const x of (top&&top.data)||[]){const cs=(x.contributors||[]);if(cs.length>1||x.artist.id!==ai)rec(x.artist.name,x.artist.id,x.title,'','top',cs.map(c=>[c.id,c.name]));else rec(x.artist.name,x.artist.id,x.title,'','top')}
 let albs=[];for(let off=0;off<600;off+=100){const r=await dz('https://api.deezer.com/artist/'+ai+'/albums?limit=100&index='+off);const d=(r&&r.data)||[];albs=albs.concat(d);if(d.length<100)break}
 const seenT=new Set();albs=albs.filter(x=>{const k=x.title.toLowerCase().replace(/\s*\(.*$/,'');if(seenT.has(k+x.record_type))return false;seenT.add(k+x.record_type);return true});
 for(const al of albs){const y=(al.release_date||'').slice(0,4);const r=await dz('https://api.deezer.com/album/'+al.id+'/tracks?limit=300');for(const x of (r&&r.data)||[]){const ex=x.artist&&x.artist.id!==ai?[[ai,t.artist.name],[x.artist.id,x.artist.name]]:null;rec(x.artist?x.artist.name:'',x.artist?x.artist.id:ai,x.title,y,'alb:'+al.record_type,ex)}}
}
(async()=>{const C=3;async function worker(){while(W.run&&W.i<ARTS.length){const a=ARTS[W.i++];try{await one(a)}catch(e){W.log.push(a[0]+':'+e.message)}W.done++}}await Promise.all(Array.from({length:C},worker));W.fin=true})();
return 'started '+ARTS.length})()
