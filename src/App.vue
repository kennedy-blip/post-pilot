<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { getAll, putMany, updateMessage, putDraft } from './db/vault.js'
import { seedMailbox } from './engines/demoMailbox.js'
import { classify } from './engines/triageEngine.js'
import { SearchIndex } from './engines/searchIndex.js'
import { parseMbox, exportMbox } from './engines/mboxParse.js'

const messages=ref([]), active=ref('all'), selected=ref(null), query=ref('')
const drawer=ref(''), toast=ref(''), online=ref(navigator.onLine)
const compose=ref({to:'',subject:'',body:''})
const index=new SearchIndex()
const categories=['all','personal','receipts','travel','newsletter','social','finance','promo']
const unread=computed(()=>messages.value.filter(m=>m.unread&&!m.archived).length)
const visible=computed(()=>{
 let rows=messages.value.filter(m=>!m.archived&&(!m.snoozedUntil||m.snoozedUntil<=Date.now()))
 if(active.value!=='all') rows=rows.filter(m=>m.bundle===active.value)
 if(query.value.trim()){const hits=new Set(index.search(query.value).map(m=>m.id));rows=rows.filter(m=>hits.has(m.id))}
 return rows.sort((a,b)=>(b.date||0)-(a.date||0))
})
const current=computed(()=>messages.value.find(m=>m.id===selected.value)||visible.value[0]||null)
let toastTimer
function notify(message){toast.value=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.value='',2600)}
async function refresh(){
 let all=await getAll('messages')
 if(!all.length){all=seedMailbox();await putMany('messages',all)}
 messages.value=all.map(m=>({...m,bundle:m.bundle||classify(m).bundle}))
 index.docs.clear();index.postings.clear()
 messages.value.forEach(m=>index.add(m))
 if(!selected.value)selected.value=visible.value[0]?.id||null
}
async function patch(message,changes){Object.assign(message,changes);await updateMessage(message.id,changes)}
async function archive(message){if(!message)return;await patch(message,{archived:true,unread:false});selected.value=null;notify('Moved to archive')}
async function snooze(message){if(!message)return;await patch(message,{snoozedUntil:Date.now()+86400000});selected.value=null;notify('Snoozed for one day')}
async function toggleStar(message){if(message)await patch(message,{starred:!message.starred})}
async function saveDraft(){
 if(!compose.value.to.trim()&&!compose.value.subject.trim()&&!compose.value.body.trim()){notify('Add a recipient, subject, or message first');return}
 await putDraft({...compose.value})
 compose.value={to:'',subject:'',body:''};drawer.value=''
 notify('Draft saved on this device')
}
function importMbox(event){
 const file=event.target.files?.[0];if(!file)return
 const reader=new FileReader()
 reader.onload=async()=>{try{const imported=parseMbox(reader.result);for(const m of imported)m.bundle=classify(m).bundle;await putMany('messages',imported);await refresh();notify(`Imported ${imported.length} messages`)}catch{notify('Could not read this MBOX file')}}
 reader.readAsText(file);event.target.value=''
}
function downloadMbox(){
 const blob=new Blob([exportMbox(messages.value)],{type:'application/mbox'})
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='postpilot-mailbox.mbox';a.click();URL.revokeObjectURL(url)
}
function onKey(event){
 if(['INPUT','TEXTAREA'].includes(document.activeElement?.tagName))return
 if(event.key==='/'){event.preventDefault();document.querySelector('#search')?.focus()}
 if(event.key.toLowerCase()==='e')archive(current.value)
 if(event.key.toLowerCase()==='s')snooze(current.value)
 if(event.key.toLowerCase()==='c')drawer.value='compose'
 if(event.key==='Enter'&&current.value)patch(current.value,{unread:false})
}
function onlineChange(){online.value=navigator.onLine}
function formatDate(value){return new Date(value||Date.now()).toLocaleString()}
function formatDate(value){return new Date(value||Date.now()).toLocaleString()}
onMounted(async()=>{try{await refresh()}catch{notify('Local mailbox storage is unavailable in this browser')}window.addEventListener('keydown',onKey);window.addEventListener('online',onlineChange);window.addEventListener('offline',onlineChange)})
onUnmounted(()=>{window.removeEventListener('keydown',onKey);window.removeEventListener('online',onlineChange);window.removeEventListener('offline',onlineChange);clearTimeout(toastTimer)})
</script>
<template>
 <main class="shell">
  <aside class="sidebar">
   <div class="brand"><span class="brand-mark">P</span><span>postpilot</span></div>
   <button class="compose" @click="drawer='compose'">＋ <span>Compose</span></button>
   <p class="nav-label">MAILBOX</p>
   <button v-for="category in categories" :key="category" class="nav-item" :class="{selected:active===category}" @click="active=category">
    <span>{{category==='all'?'All mail':category[0].toUpperCase()+category.slice(1)}}</span><span v-if="category==='all'" class="count">{{unread}}</span>
   </button>
   <div class="sidebar-bottom"><span class="avatar">P</span><div><strong>Local workspace</strong><small>{{online?'Online · local-first':'Offline · data stays here'}}</small></div><span class="status"></span></div>
  </aside>
  <section class="content">
   <header class="topbar"><div><p class="eyebrow">YOUR WORKSPACE</p><h1>{{active==='all'?'Inbox':active}}</h1></div><div class="top-actions"><span class="offline"><i :class="{off:!online}"></i>{{online?'Online':'Offline'}}</span><button class="icon-button" @click="drawer='tools'" aria-label="Mailbox tools">⋯</button></div></header>
   <section class="toolbar"><div class="search"><span>⌕</span><input id="search" v-model="query" placeholder="Search messages, people, or keywords…" /></div><button class="filter" @click="downloadMbox">↓ <span>Export</span></button></section>
   <div class="section-heading"><span>MESSAGES</span><span>{{visible.length}} conversations · {{unread}} unread</span></div>
   <div class="message-list">
    <button v-for="message in visible" :key="message.id" class="message" :class="{chosen:selected===message.id}" @click="selected=message.id;patch(message,{unread:false})">
     <span class="message-avatar">{{(message.from||'?').charAt(0).toUpperCase()}}</span>
     <span class="message-main"><span class="sender" :class="{unread:message.unread}">{{message.from||'Unknown sender'}} <small v-if="message.demo" class="demo">SAMPLE</small></span><span class="subject" :class="{unread:message.unread}">{{message.subject||'(no subject)'}}</span><span class="preview">{{message.body}}</span></span>
     <span class="message-meta"><time>{{new Date(message.date||Date.now()).toLocaleDateString(undefined,{month:'short',day:'numeric'})}}</time><span v-if="message.starred" class="star">★</span><i v-if="message.unread" class="unread-dot"></i></span>
    </button>
    <div v-if="!visible.length" class="empty">No messages here. Import an MBOX file or switch folders.</div>
   </div>
   <footer class="footnote">PostPilot · Local-first mailbox · Sample messages are clearly labelled</footer>
  </section>
  <section v-if="current" class="reader">
   <div class="reader-actions"><button @click="archive(current)">Archive <kbd>E</kbd></button><button @click="snooze(current)">Snooze <kbd>S</kbd></button><button @click="toggleStar(current)">{{current.starred?'★ Starred':'☆ Star'}}</button></div>
   <div class="reader-content"><span class="tag">{{current.bundle}}</span><h2>{{current.subject}}</h2><p class="from">{{current.from}}</p><p class="date">{{formatDate(current.date)}</p><div class="body">{{current.body}}</div><p class="sample-note" v-if="current.demo">This is sample content stored locally. It is not a real email.</p></div>
  </section>
  <div v-else class="reader reader-empty"><h2>Your inbox is clear</h2><p>Select a message to read it.</p></div>
  <div v-if="drawer" class="overlay" @click.self="drawer=''"><section class="drawer"><button class="close" @click="drawer=''">×</button>
   <template v-if="drawer==='compose'"><p class="eyebrow">LOCAL DRAFT</p><h2>Compose message</h2><input v-model="compose.to" placeholder="To" /><input v-model="compose.subject" placeholder="Subject" /><textarea v-model="compose.body" placeholder="Write your message…"></textarea><p class="notice">Saving stores a draft on this device. Sending requires a configured mail provider or relay.</p><button class="primary" @click="saveDraft">Save draft</button></template>
   <template v-else><p class="eyebrow">MAILBOX TOOLS</p><h2>Import & export</h2><p>Import a standard MBOX archive into your local mailbox, or export the current mailbox for backup.</p><label class="file-label">Choose MBOX file<input type="file" accept=".mbox,.txt" @change="importMbox" /></label><button class="primary" @click="downloadMbox">Export mailbox</button><p class="notice">Mail-provider sign-in and live sending are not configured in this starter.</p></template>
  </section></div>
  <div v-if="toast" class="toast">{{toast}}</div>
 </main>
</template>