// Small retrieval model for store navigation. Only approved catalog facts enter replies.
const helpTopics = [
 ["shipping delivery ship arrive tracking address return refund parcel", "See Delivery and returns for the published terms. Ask an agent to confirm availability and timing for your region."],
 ["payment pay price cost charge currency checkout purchase buy order", "Prices are listed in US dollars. Select a pack on its product page to see its price. Submitting a request does not collect payment."],
 ["track status reference request history requests progress", "Open My requests in the navigation and use the same browser you used to submit your request."],
 ["compare comparison pack size options quantity packs", "Open a product to compare pack sizes and listed prices. Choose Add to comparison on two listings to see them side by side."],
 ["search find products categories catalog browse medicine name list", "Search for a product by name in the top search bar, or browse Product A–Z. You can also type its catalog name here."],
 ["agent human person support contact representative helpdesk", "Choose Connect to an agent. Your conversation stays in this ticket so the team can read it and reply."],
 ["ticket transcript email copy end finish conversation", "Choose End chat when you are finished. Your transcript uses the ticket number shown here. Email status appears when the chat closes."],
];
const tokens = s => new Set(s.toLowerCase().match(/[a-z0-9]+/g) || []);
// TF-IDF retrieval over curated support intents; runs locally without sending chat data to a model provider.
const vocabulary = helpTopics.map(([terms])=>tokens(terms));
const intentVectors = helpTopics.map(([,reply], index)=>{
 const weights=new Map([...vocabulary[index]].map(term=>[term, 1+Math.log((1+helpTopics.length)/(1+vocabulary.filter(words=>words.has(term)).length))]));
 return {reply,weights,length:Math.sqrt([...weights.values()].reduce((sum,w)=>sum+w*w,0))};
});
function assistantReply(question, products) {
 if (/\b(dosage|dose|side effect|pregnant|pregnancy|symptom|diagnos\w*|safe|interaction|take|treat|recommend)\b/i.test(question))
   return "For medical advice, please speak with a licensed pharmacist or clinician. I can help with listed prices, packs and using this catalog.";
 const words=tokens(question);
 const ranked=intentVectors.map(({weights,length,reply})=>{
   let similarity=0;
   for(const word of words) similarity+=(weights.get(word)||0)**2;
   return {reply,score:similarity/length};
 }).sort((a,b)=>b.score-a.score);
 const product=products.find(p=>[p.name,p.name.split("(")[0]].some(n=>n.trim().length>=4 && question.toLowerCase().includes(n.trim().toLowerCase())));
 if(product) return product.name + (product.price>0 ? " is listed from $" + product.price.toFixed(2) + "." : " has no confirmed price.") + " Open its product page to check current pack options.";
 return ranked[0].score ? ranked[0].reply : "I can help you find products, compare packs, track a request or check delivery information. What would you like to do?";
}
export async function supportChat({request, env, me, path, products, response, readJson, RequestError, digest}) {
 const db=env.DB, role=Boolean(request.headers.get("oai-authenticated-user-id") && env.CHAT_AGENT_EMAIL && request.headers.get("oai-authenticated-user-email")?.toLowerCase()===env.CHAT_AGENT_EMAIL.toLowerCase());
 const fail=(code,text)=>{throw new RequestError(code,text)};
 const select=async(sql,...args)=>(await db.prepare(sql).bind(...args).all()).results;
 const run=(sql,...args)=>db.prepare(sql).bind(...args).run();
 const desk=path==="/api/chat/desk";
 if(desk && !role) fail(403,"Sign in with an authorized support account.");
 if(request.method==="GET" && desk && !new URL(request.url).searchParams.has("id")) return response({tickets:await select("SELECT id,name,status,delivery,created FROM support_chats WHERE status IN ('waiting','agent') OR (status='closed' AND delivery='pending') ORDER BY created DESC LIMIT 100")});
 const body=request.method==="POST" ? await readJson(request) : {};
 const id=body.id || new URL(request.url).searchParams.get("id");
 const get=async()=> (await select("SELECT * FROM support_chats WHERE id=? AND (owner=? OR ?=1)",id,me.owner,desk?1:0))[0];
 const view=r=>response({id:r.id,status:r.status,messages:JSON.parse(r.messages),delivery:r.delivery,...(desk?{name:r.name,email:r.email,phone:r.phone}:{})},200,me.cookie);
 if(body.action==="start" && !desk) {
   const name=String(body.name||"").trim(),email=String(body.email||"").trim().toLowerCase(),phone=String(body.phone||"").trim();
   if(name.length<2 || name.length>90 || /[\r\n]/.test(name) || email.length>254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) || !/^[+\d ().-]{7,30}$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,""))) fail(400,"Enter your full name, a valid email and phone number.");
   if(!/^CHAT-[0-9a-f-]{36}$/.test(id||"")) fail(400,"Invalid ticket.");
   const source=await digest(request.headers.get("cf-connecting-ip") || me.owner);
   const initial=[{role:"Assistant",text:"Welcome! Ask a catalog question or choose Connect to an agent.",at:Date.now()}];
   await run("INSERT OR IGNORE INTO support_chats(id,owner,origin_key,email,name,phone,status,messages,created) SELECT ?,?,?,?,?,?,'assistant',?,? WHERE (SELECT COUNT(*) FROM support_chats WHERE (email=? OR owner=? OR origin_key=?) AND created>?)<8",id,me.owner,source,email,name,phone,JSON.stringify(initial),Date.now(),email,me.owner,source,Date.now()-86400000);
   const row=await get(); if(!row) fail(429,"Unable to start another ticket. Please try later."); return view(row);
 }
 if(!id) fail(400,"Choose a ticket.");
 let row=await get(); if(!row) fail(404,"Ticket unavailable.");
 if(request.method==="GET") return view(row);
 if(request.method!=="POST") fail(405,"Unsupported method.");
 const action=body.action;
 if(action==="close" || (desk && action==="retry")) {
   if(action==="retry" && row.status!=="closed") fail(409,"Close this chat first.");
   await run("UPDATE support_chats SET status='closed',revision=revision+1 WHERE id=? AND status!='closed'",id);
   row=await get();
   if(row.delivery==="pending" && env.RESEND_API_KEY && env.CHAT_FROM_EMAIL && env.CHAT_CONTACT_EMAIL){
     const transcript=JSON.parse(row.messages).map(m=>new Date(m.at).toISOString()+"  "+m.role+": "+m.text).join("\n\n");
     try {
       const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":"transcript/"+id},body:JSON.stringify({from:env.CHAT_FROM_EMAIL,to:[row.email],...(row.email!==env.CHAT_CONTACT_EMAIL.toLowerCase()?{bcc:[env.CHAT_CONTACT_EMAIL]}:{}),subject:"Refillwell chat transcript · "+id,text:"Ticket "+id+"\n\n"+transcript})});
       if(sent.ok) await run("UPDATE support_chats SET delivery='submitted' WHERE id=?",id);
     } catch { /* Pending transcripts remain available for retry in the desk. */ }
   }
   return view(await get());
 }
 if(row.status==="closed") fail(409,"This chat is closed.");
 const messages=JSON.parse(row.messages);
 let status=row.status;
 if(action==="handoff" && !desk) {
   if(status!=="assistant") return view(row);
   status="waiting";messages.push({role:"System",text:"Agent requested. You can leave a message here while waiting for a reply.",at:Date.now()});
 } else if(action==="message") {
   const text=typeof body.text==="string"?body.text.trim():"";
   if(!text || text.length>1200 || messages.length>=160) fail(400,"Use 1–1200 characters, or close this ticket and start another.");
   if(desk && status==="assistant") fail(409,"The visitor has not requested an agent.");
   if(!body.key || !/^[a-f0-9-]{36}$/.test(body.key)) fail(400,"Message reference required.");
   if(messages.some(m=>m.key===body.key)) return view(row);
   messages.push({role:desk?"Agent":"Customer",text,at:Date.now(),key:body.key});
   if(desk) status="agent";
   if(status==="assistant") messages.push({role:"Assistant",text:assistantReply(text,products),at:Date.now()});
 } else fail(400,"Unknown chat action.");
 const result=await run("UPDATE support_chats SET status=?,messages=?,revision=revision+1 WHERE id=? AND revision=?",status,JSON.stringify(messages),id,row.revision);
 if(!result.meta.changes) fail(409,"The chat changed. Please try again.");
 return view(await get());
}
