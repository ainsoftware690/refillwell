"use client";
import {useEffect,useState} from "react";
import {chatApi,Messages,type Chat} from "../components/SupportChat";
export default function Desk(){
 const [tickets,setTickets]=useState<Pick<Chat,"id"|"name"|"status"|"delivery">[]>([]),[id,setId]=useState(""),[chat,setChat]=useState<Chat|null>(null),[draft,setDraft]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;async function load(){try{
 const [queue,c]=await Promise.all([chatApi<{tickets:typeof tickets}>("/api/chat/desk"),id?chatApi<Chat>("/api/chat/desk?id="+encodeURIComponent(id)):null]);if(active){setTickets(queue.tickets);setChat(c)}
 }catch(e){if(active)setError((e as Error).message)}}if(!busy)load();const timer=setInterval(()=>{if(!busy)load()},4500);return()=>{active=false;clearInterval(timer)}},[id,busy]);
 async function act(action:string){setBusy(true);setError("");try{setChat(await chatApi<Chat>("/api/chat/desk",{id,action,text:draft,key:crypto.randomUUID()}));setDraft("")}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 return <main className="rw-container rw-sub sc-desk"><h1>Support desk</h1><p>Respond to agent requests and review pending transcripts.</p><a target="_top" href="/signin-with-chatgpt?return_to=%2Fsupport-desk%2F">Sign in to the support desk</a>{error&&<p role="alert">{error}</p>}
 <section><h2>Support queue</h2>{tickets.map(t=><button key={t.id} disabled={busy} onClick={()=>{setChat(null);setDraft("");setId(t.id)}}>{t.name} · {t.status} · {t.id}</button>)}{!tickets.length&&!error&&<p>No tickets to display.</p>}</section>
 {chat&&chat.id===id&&<section><h2>{chat.name}</h2><p>{chat.email} · {chat.phone}</p><p>Ticket {id}</p><Messages chat={chat}/>{chat.status==="closed"?<><p>Transcript email · {chat.delivery}</p>{chat.delivery==="pending"&&<button disabled={busy} onClick={()=>act("retry")}>Retry transcript email</button>}</>:<><textarea aria-label="Agent reply" value={draft} maxLength={1200} onChange={e=>setDraft(e.target.value)}/><button disabled={busy||!draft.trim()} onClick={()=>act("message")}>Send reply</button><button disabled={busy} onClick={()=>act("close")}>End chat and email transcript</button></>}</section>}</main>
}
