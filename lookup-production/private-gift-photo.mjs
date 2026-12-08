/* Staging module for the existing lookupgift Cloudflare Worker.
   Do not deploy before applying and testing the SQL migration.
   POST /api/gift/photo must use the same private recipient token as /api/gift.
   No signed/public URLs, third-party trackers, caching or client-side service credentials. */
const headers={"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"};
const reject=(status)=>new Response(null,{status,headers});
export async function privateGiftPhoto(request,env){
 if(request.method!=="POST")return reject(405);
 const origin=request.headers.get("Origin");if(origin&&origin!==new URL(request.url).origin)return reject(403);
 const body=await request.text();if(body.length>512)return reject(413);
 let token;try{token=JSON.parse(body).token;}catch{return reject(400);}
 if(typeof token!=="string"||!/^[0-9a-f]{64}$/i.test(token))return reject(400);
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
 const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 const base=env.SUPABASE_URL.replace(/\/$/,""),key=env.SUPABASE_SECRET_KEY;
 const auth={apikey:key,Authorization:"Bearer "+key};
 const db=await fetch(base+"/rest/v1/rpc/get_private_gift_memory",{method:"POST",headers:{...auth,"Content-Type":"application/json"},body:JSON.stringify({p_token_hash:hash})});
 if(!db.ok)return reject(503);
 const rows=await db.json(),record=rows[0];if(!record)return reject(404);
 if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(record.object_key))return reject(503);
 if(!["image/jpeg","image/png","image/webp"].includes(record.mime_type))return reject(503);
 const res=await fetch(base+"/storage/v1/object/authenticated/lookup-gift-memories/"+record.object_key.split("/").map(encodeURIComponent).join("/"),{headers:auth});
 if(!res.ok)return reject(404);
 const length=Number(res.headers.get("Content-Length")||0);if(length>5242880)return reject(503);
 return new Response(res.body,{headers:{...headers,"Content-Type":record.mime_type}});
}
