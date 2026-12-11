<script setup>
import { computed, ref } from 'vue'

const active = ref('All mail')
const query = ref('')
const messages = ref([
  { id: 1, sender: 'Maya Chen', email: 'maya@example.test', subject: 'Project direction for next week', preview: 'I pulled together the latest notes and a few decisions for us to review.', time: '9:42 AM', tag: 'Priority', unread: true },
  { id: 2, sender: 'Field Notes', email: 'hello@example.test', subject: 'Your weekly reading list', preview: 'A few thoughtful links selected for your Friday reading.', time: '8:16 AM', tag: 'Updates', unread: true },
  { id: 3, sender: 'Daniel Okafor', email: 'daniel@example.test', subject: 'Re: Design review', preview: 'The revised screens are ready whenever you have a moment.', time: 'Yesterday', tag: 'Personal', unread: false },
  { id: 4, sender: 'PostPilot', email: 'welcome@example.test', subject: 'Welcome to your calmer inbox', preview: 'Your local workspace is ready. Connect a mail provider when integrations are configured.', time: 'Yesterday', tag: 'Updates', unread: false }
])
const folders = ['All mail', 'Priority', 'Drafts', 'Scheduled', 'Archive']
const visible = computed(() => messages.value.filter(m => {
  const matchesFolder = active.value === 'All mail' || m.tag === active.value
  const term = query.value.toLowerCase()
  return matchesFolder && [m.sender, m.subject, m.preview].join(' ').toLowerCase().includes(term)
}))
const unreadCount = computed(() => messages.value.filter(m => m.unread).length)
function markRead(message) { message.unread = false }
</script>

<template>
  <main class="shell">
    <aside class="sidebar">
      <div class="brand"><span class="brand-mark">P</span><span>postpilot</span></div>
      <button class="compose" @click="active = 'Drafts'">＋ <span>Compose</span></button>
      <p class="nav-label">WORKSPACE</p>
      <button v-for="folder in folders" :key="folder" class="nav-item" :class="{ selected: active === folder }" @click="active = folder">
        <span>{{ folder }}</span><span v-if="folder === 'All mail'" class="count">{{ unreadCount }}</span>
      </button>
      <div class="sidebar-bottom"><span class="avatar">P</span><div><strong>Local workspace</strong><small>Offline mode ready</small></div><span class="status"></span></div>
    </aside>
    <section class="content">
      <header class="topbar"><div><p class="eyebrow">YOUR WORKSPACE</p><h1>{{ active }}</h1></div><div class="top-actions"><span class="offline"><i></i> Local mode</span><button class="icon-button" aria-label="Settings">⚙</button></div></header>
      <section class="toolbar"><div class="search"><span>⌕</span><input v-model="query" placeholder="Search messages, people, or keywords…" /></div><button class="filter">☷ <span>Filter</span></button></section>
      <div class="section-heading"><span>MESSAGES</span><span>{{ visible.length }} conversations</span></div>
      <div class="message-list">
        <button v-for="message in visible" :key="message.id" class="message" @click="markRead(message)">
          <span class="message-avatar">{{ message.sender.charAt(0) }}</span>
          <span class="message-main"><span class="sender" :class="{ unread: message.unread }">{{ message.sender }}</span><span class="subject" :class="{ unread: message.unread }">{{ message.subject }}</span><span class="preview">{{ message.preview }}</span></span>
          <span class="message-meta"><time>{{ message.time }}</time><span class="tag">{{ message.tag }}</span><i v-if="message.unread" class="unread-dot"></i></span>
        </button>
        <div v-if="!visible.length" class="empty">No messages match this view.</div>
      </div>
      <footer class="footnote">PostPilot foundation · Sample messages are local demo content</footer>
    </section>
  </main>
</template>