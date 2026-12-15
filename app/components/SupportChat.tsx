"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "../icons";
import "./support-chat.css";

export type Chat = {id:string;status:string;delivery:string;messages:{role:string;text:string;at:number}[];name?:string;phone?:string;email?:string};
export async function chatApi<T>(path:string, body?:object):Promise<T>{
 const reply=await fetch(path,{cache:"no-store",...(body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
 const data=await reply.json();if(!reply.ok)throw new Error(data.error||"Chat is temporarily unavailable.");return data;
}
export function Messages({chat}:{chat:Chat}){
 const list=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=list.current;if(el)el.scrollTop=el.scrollHeight},[chat.messages.length]);
 return <div className="sc-messages" ref={list} role="log" aria-label="Conversation">{chat.messages.map((m,i)=><div key={i} className={'sc-bubble sc-'+m.role.toLowerCase()}><b>{m.role}</b><p>{m.text}</p></div>)}</div>
}
export function Delivery({chat}:{chat:Chat}){
 return <p role="status">{chat.delivery==="submitted"?"Chat saved. Email notifications submitted for delivery.":"Transcript saved. Email delivery is pending."}</p>
}
export default function SupportChat(){
 const [open,setOpen]=useState(false),[chat,setChat]=useState<Chat|null>(null),[id,setId]=useState(""),[draft,setDraft]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[loaded,setLoaded]=useState(false);
 const trigger=useRef<HTMLButtonElement>(null),title=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{const ticket=new URLSearchParams(location.search).get("ticket");
 if(ticket && /^CHAT-[a-f0-9-]{36}$/i.test(ticket)){setId(ticket);setOpen(true)}
 else {setId(sessionStorage.getItem("rw-chat-ticket")||"");}setLoaded(true)},[]);
 useEffect(()=>{if(open)title.current?.focus()},[open]);
 useEffect(()=>{if(!open||!id||busy||chat?.status==="closed")return;
 let active=true; const refresh=async()=>{try{const c=await chatApi<Chat>("/api/chat?id="+encodeURIComponent(id));if(active)setChat(c)}catch(e){if(active)setError((e as Error).message)}};
 refresh(); const timer=setInterval(refresh,4000);return()=>{active=false;clearInterval(timer)}},[open,id,busy,chat?.status]);
 function hide(){setOpen(false);trigger.current?.focus()}
 async function action(data:Record<string,string>){
 if(busy)return;setBusy(true);setError("");
 try{const c=await chatApi<Chat>("/api/chat",{...data,id:id||"CHAT-"+crypto.randomUUID()});setChat(c);setId(c.id);sessionStorage.setItem("rw-chat-ticket",c.id);if(data.action==="message")setDraft("")}catch(e){setError((e as Error).message)}finally{setBusy(false)}
 }
 function start(e:FormEvent<HTMLFormElement>){e.preventDefault(); const f=new FormData(e.currentTarget);void action({action:"start",name:String(f.get("name")),email:String(f.get("email")),phone:String(f.get("phone"))})}
 function reset(){setChat(null);setId("");setError("");setDraft("");sessionStorage.removeItem("rw-chat-ticket")}
 return <div className="sc-widget">{open&&<section className="sc-panel" role="dialog" aria-labelledby="sc-title" onKeyDown={e=>{if(e.key==="Escape")hide()}}>
 <header><div><small>REFILLWELL</small><h2 id="sc-title" ref={title} tabIndex={-1}>Chat support</h2></div><button className="sc-close" aria-label="Minimize chat" onClick={hide}>×</button></header>
 {!chat ? <div className="sc-body">{!loaded||id?<><p>Opening your conversation…</p>{error&&<button onClick={reset}>Start another chat</button>}</>:<form onSubmit={start}><h3>How can we help?</h3><p>Ask our catalog assistant or connect to a human agent. Enter your details to start.</p>
 <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={90}/></label>
 <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
 <label>Phone number<input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={30}/></label>
 <p className="sc-note">You and our support team will receive ticket updates by email. Please leave out private medical details.</p>
 <button className="sc-primary" disabled={busy}>Start chat</button></form>}</div>:
 <><div className="sc-ticket">Ticket <strong>{chat.id}</strong></div><Messages chat={chat}/>
 <div className="sc-body">{chat.status==="closed"?<><Delivery chat={chat}/><button onClick={reset}>Start another chat</button></>:<>
 <div className="sc-actions">{chat.status==="assistant"?<button disabled={busy} onClick={()=>action({action:"handoff"})}>Connect to an agent</button>:<strong>{chat.status==="waiting"?"Waiting for an agent":"Chatting with an agent"}</strong>}<button disabled={busy} onClick={()=>action({action:"close"})}>End chat</button></div>
 <form className="sc-compose" onSubmit={e=>{e.preventDefault();if(draft.trim())void action({action:"message",text:draft,key:crypto.randomUUID()})}}><input aria-label="Your message" placeholder="Type your question…" value={draft} maxLength={1200} onChange={e=>setDraft(e.target.value)}/><button className="sc-primary" disabled={busy||!draft.trim()}>Send</button></form></>}</div></>}
 {error&&<p className="sc-error" role="alert">{error}</p>}</section>}
 <button ref={trigger} className="sc-launch" aria-expanded={open} aria-label={open?"Minimize support chat":"Open support chat"} onClick={()=>open?hide():setOpen(true)}><Icon name={open?"x":"chat"} size={21}/>{open?"Close":"Chat"}</button></div>
}
