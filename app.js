const $ = id => document.getElementById(id);
const defaults = {
  profile:{name:"Ryodan",handle:"ryodan_demo",bio:"Мой виртуальный профиль в TG Simulator.",avatar:"R"},
  gifts:[
    {name:"Plush Pepe",emoji:"🐸",note:"Коллекционный подарок"},
    {name:"Diamond",emoji:"💎",note:"Редкий предмет"},
    {name:"Eternal Rose",emoji:"🌹",note:"Виртуальная коллекция"}
  ],
  chats:[
    {name:"Алекс",avatar:"А",time:"12:42",preview:"Залетай вечером, обсудим 👀",messages:[["Привет! Как дела?",false],["Всё отлично, ты как?",true],["Залетай вечером, обсудим 👀",false]]},
    {name:"Дизайн / идеи",avatar:"D",time:"11:18",preview:"Новый вариант уже готов",messages:[["Скинул новый вариант оформления.",false],["Выглядит круто!",true]]},
    {name:"Игровой чат",avatar:"🎮",time:"Вчера",preview:"Кто сегодня играет?",messages:[["Кто сегодня играет?",false],["Я буду после школы.",true]]},
    {name:"Избранное",avatar:"★",time:"Пн",preview:"Заметки и сохранённые сообщения",messages:[["Твои заметки будут здесь.",false]]}
  ]
};
let state;
try { state = JSON.parse(localStorage.getItem("tg-sim-state")) || structuredClone(defaults); } catch { state=structuredClone(defaults); }
function save(){localStorage.setItem("tg-sim-state",JSON.stringify(state));}
function renderProfile(){
  $("profileName").textContent=state.profile.name;
  $("profileHandle").textContent="@"+state.profile.handle.replace(/^@/,"");
  $("profileBio").textContent=state.profile.bio;
  $("profileAvatar").textContent=state.profile.avatar||state.profile.name[0]||"T";
  $("giftCount").textContent=state.gifts.length;
  $("giftGrid").innerHTML=state.gifts.map((g,i)=>`<div class="gift"><div class="emoji">${escapeHtml(g.emoji)}</div><b>${escapeHtml(g.name)}</b><small>${escapeHtml(g.note||"Virtual gift")}</small><button class="text-btn remove-gift" data-index="${i}" aria-label="Удалить подарок">Убрать</button></div>`).join("");
  document.querySelectorAll(".remove-gift").forEach(b=>b.onclick=()=>{state.gifts.splice(+b.dataset.index,1);save();renderProfile();});
}
function renderChats(filter=""){
  $("chatList").innerHTML=state.chats.filter(c=>c.name.toLowerCase().includes(filter.toLowerCase())).map((c,i)=>`<button class="chat-row" data-chat="${state.chats.indexOf(c)}"><div class="avatar">${escapeHtml(c.avatar)}</div><div class="chat-meta"><div class="chat-line"><b>${escapeHtml(c.name)}</b><small>${escapeHtml(c.time)}</small></div><div class="chat-preview">${escapeHtml(c.preview)}</div></div></button>`).join("");
  document.querySelectorAll(".chat-row").forEach(b=>b.onclick=()=>openChat(+b.dataset.chat));
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showView(id){
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  $(id).classList.add("active");
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("selected",n.dataset.view===id));
  $("topTitle").textContent=id==="profileView"?"Профиль":"Чаты";
  $("backBtn").style.display=id==="chatView"?"block":"none";
}
function openChat(index){
  const c=state.chats[index]; if(!c)return;
  state.activeChat=index;
  $("chatName").textContent=c.name;$("chatAvatar").textContent=c.avatar;
  $("messages").innerHTML=c.messages.map(m=>`<div class="bubble ${m[1]?"mine":""}">${escapeHtml(m[0])}<small>12:42</small></div>`).join("");
  showView("chatView");$("topTitle").textContent=c.name;
  $("messages").scrollTop=$("messages").scrollHeight;
}
document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>showView(b.dataset.view));
$("chatSearch").addEventListener("input",e=>renderChats(e.target.value));
$("searchBtn").onclick=()=>$("chatSearch").focus();
$("backBtn").onclick=()=>showView("chatsView");
$("menuBtn").onclick=()=>$("drawer").classList.remove("hidden");
$("closeDrawer").onclick=()=>$("drawer").classList.add("hidden");
document.querySelectorAll("[data-drawer]").forEach(b=>b.onclick=()=>{$("drawer").classList.add("hidden");showView(b.dataset.drawer);});
$("editProfileBtn").onclick=()=>{
  $("nameInput").value=state.profile.name;$("handleInput").value=state.profile.handle;
  $("bioInput").value=state.profile.bio;$("avatarInput").value=state.profile.avatar;
  $("editModal").classList.remove("hidden");
};
$("profileForm").onsubmit=e=>{
  e.preventDefault();state.profile={name:$("nameInput").value.trim(),handle:$("handleInput").value.trim().replace(/^@/,""),bio:$("bioInput").value.trim(),avatar:$("avatarInput").value.trim()};
  save();renderProfile();$("editModal").classList.add("hidden");
};
$("addGiftBtn").onclick=()=>$("giftModal").classList.remove("hidden");
$("giftForm").onsubmit=e=>{
  e.preventDefault();state.gifts.push({name:$("giftName").value.trim(),emoji:$("giftEmoji").value.trim()||"🎁",note:$("giftNote").value.trim()||"Виртуальный подарок"});
  save();renderProfile();$("giftForm").reset();$("giftEmoji").value="🎁";$("giftModal").classList.add("hidden");
};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).classList.add("hidden"));
$("messageForm").onsubmit=e=>{
  e.preventDefault();const input=$("messageInput"),value=input.value.trim();if(!value||state.activeChat==null)return;
  const c=state.chats[state.activeChat];c.messages.push([value,true]);c.preview=value;c.time="Сейчас";save();input.value="";
  $("messages").insertAdjacentHTML("beforeend",`<div class="bubble mine">${escapeHtml(value)}<small>сейчас</small></div>`);$("messages").scrollTop=$("messages").scrollHeight;renderChats($("chatSearch").value);
};
renderProfile();renderChats();
if(window.Telegram?.WebApp){Telegram.WebApp.ready();Telegram.WebApp.expand();}
