/* LOOK UP! photographic asset resolver. No personal information is sent. */
(function(){
 const endpoint="https://commons.wikimedia.org/w/api.php",category="Category:Images of constellations by NOIRLab";
 const normal=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 async function api(q){
  const p=new URLSearchParams({action:"query",format:"json",formatversion:"2",origin:"*",...q});
  const res=await fetch(endpoint+"?"+p,{credentials:"omit",referrerPolicy:"no-referrer",signal:typeof AbortSignal.timeout==="function"?AbortSignal.timeout(16000):undefined});
  if(!res.ok)throw Error("Commons request failed: "+res.status);const data=await res.json();if(data.error)throw Error(data.error.code);return data;
 }
 let indexPromise;
 function index(){if(!indexPromise)indexPromise=(async()=>{let next={},titles=[];do{const d=await api({list:"categorymembers",cmtitle:category,cmtype:"file",cmlimit:"500",...next});titles.push(...(d.query?.categorymembers||[]).map(x=>x.title));next=d.continue;}while(next);return titles;})().catch(e=>{indexPromise=null;throw e;});return indexPromise;}
 function candidates(g,code,titles){
  const names=[g.name,...(g.photo.aliases||[]).filter(x=>!x.includes(".jpg"))];
  if(code==="CrA")names.push("Corona Australis");
  if(code==="Ser")names.splice(0,names.length,"Serpens Cauda");
  const keys=names.map(normal),aliasFiles=(g.photo.aliases||[]).filter(x=>x.includes(".jpg")).map(x=>normal(x));
  const scored=titles.map(title=>{
   const f=title.replace(/^File:/,""),plain=f.match(/^Photo of the constellation (.+?) produced by NOIRLab/i),annotated=f.match(/^(.+?) \(Annotated\)/i);
   const special=aliasFiles.includes(normal(f));
   const match=(plain&&keys.includes(normal(plain[1])))||(annotated&&keys.includes(normal(annotated[1])))||special;
   const score=match?(/\.jpg$/i.test(f)?100:/\.tiff?$/i.test(f)?40:0)+(plain?20:0)+(special?10:0):0;
   return {title,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  return Array.from(new Set([...scored.map(x=>x.title),g.photo.candidateTitle].filter(Boolean))).slice(0,5);
 }
 async function resolve(g,code){
  const titles=await index(),possible=candidates(g,code,titles);
  if(!possible.length)throw Error("No matching photograph");
  const d=await api({titles:possible.join("|"),prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"960"});
  const pages=d.query?.pages||[];
  for(const title of possible){
   const page=pages.find(p=>normal(p.title)===normal(title)),info=page?.imageinfo?.[0],meta=info?.extmetadata;
   if(!info?.thumburl||!info.descriptionurl||!/^CC BY 4\.0$/i.test(meta?.LicenseShortName?.value||""))continue;
   if(!info.thumburl.startsWith("https://upload.wikimedia.org/")||!info.descriptionurl.startsWith("https://commons.wikimedia.org/"))continue;
   const strip=s=>new DOMParser().parseFromString(s||"","text/html").body.textContent.trim();
   const credit=strip(meta.Attribution?.value)||strip(meta.Artist?.value)||"E. Slawik/NOIRLab/NSF/AURA/M. Zamani";
   return {url:info.thumburl,source:info.descriptionurl,credit:credit.slice(0,500),licence:"CC BY 4.0",title:page.title,annotated:/\(Annotated\)/i.test(page.title)};
  }
  throw Error("No matching CC BY 4.0 photograph verified");
 }
 window.LOOKUP_PHOTOS={resolve,index};
})();