const conversations = [
    {
        id: 1,
        name: "Aarav Sharma",
        avatar: "A",
        color: "#00a884",
        status: "online",
        unread: 0,
        messages: [
            { text: "Hey! How is the ChatRoom project going?", type: "incoming", time: "10:12 AM" },
            { text: "Going great! Just finished the login and register pages.", type: "outgoing", time: "10:14 AM" },
            { text: "Nice! Are you building a WhatsApp-style UI next?", type: "incoming", time: "10:15 AM" },
            { text: "Yep, working on the layout, message box, timestamps, and scroll behavior right now.", type: "outgoing", time: "10:16 AM" },
            { text: "Awesome! Send me a screenshot once it's ready.", type: "incoming", time: "10:17 AM" }
        ]
    },
    {
        id: 2,
        name: "Priya Patel",
        avatar: "P",
        color: "#6b5ce7",
        status: "last seen today at 11:40 AM",
        unread: 2,
        messages: [
            { text: "Did you push the backend controller changes?", type: "incoming", time: "11:20 AM" },
            { text: "Yes, register and login are done!", type: "outgoing", time: "11:25 AM" },
            { text: "Perfect, I'll review it later today.", type: "incoming", time: "11:38 AM" },
            { text: "Also let me know when the UI is ready.", type: "incoming", time: "11:39 AM" }
        ]
    },
    {
        id: 3,
        name: "Rohan Verma",
        avatar: "R",
        color: "#e67e22",
        status: "online",
        unread: 0,
        messages: [
            { text: "Coffee break at 4?", type: "incoming", time: "09:45 AM" },
            { text: "Sounds good, see you then!", type: "outgoing", time: "09:50 AM" }
        ]
    }
];

let activeChatId = 1;
let activeChatType = "personal";
let activeRoom = null;

function getCurrentUserId() {
    return Number(localStorage.getItem("userId")) || 1;
}

function getRoomId(userA, userB) {
    return [userA, userB].sort((a, b) => a - b).join("_");
}

function getActiveChat() {
    return conversations.find(
        (c) => c.id === activeChatId && (c.type || "personal") === activeChatType
    );
}

const chatListEl = document.getElementById("chatList");
const messagesContainerEl = document.getElementById("messagesContainer");
const activeNameEl = document.getElementById("activeName");
const activeAvatarEl = document.getElementById("activeAvatar");
const activeStatusEl = document.getElementById("activeStatus");
const messageFormEl = document.getElementById("messageForm");
const messageInputEl = document.getElementById("messageInput");
const searchInputEl = document.getElementById("searchInput");

function getCurrentTime() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function scrollToBottom() {
    messagesContainerEl.scrollTop = messagesContainerEl.scrollHeight;
}

function renderChatList(filterText = "") {
    chatListEl.innerHTML = "";

    const filtered = conversations.filter((chat) =>
        chat.name.toLowerCase().includes(filterText.toLowerCase())
    );

    filtered.forEach((chat) => {
        const lastMsg = chat.messages[chat.messages.length - 1];
        const chatType = chat.type || "personal";
        const isActive = chat.id === activeChatId && chatType === activeChatType;
        const item = document.createElement("div");
        item.className = `chat-item ${isActive ? "active" : ""}`;

        item.innerHTML = `
            <div class="avatar" style="background-color: ${chat.color}">${chat.avatar}</div>
            <div class="chat-item-body">
                <div class="chat-item-top">
                    <span class="chat-item-name">${chat.name}${chatType === "group" ? `<span class="group-tag">Group</span>` : ""}</span>
                    <span class="chat-item-time">${lastMsg ? lastMsg.time : ""}</span>
                </div>
                <div class="chat-item-bottom">
                    <span class="chat-item-preview">${lastMsg ? lastMsg.text : ""}</span>
                    ${chat.unread > 0 ? `<span class="unread-badge">${chat.unread}</span>` : ""}
                </div>
            </div>
        `;

        item.addEventListener("click", () => {
            activeChatId = chat.id;
            activeChatType = chatType;
            chat.unread = 0;

            if (chatType === "group") {
                activeRoom = `group_${chat.id}`;
                socket.emit("join_group", chat.id);
            } else {
                activeRoom = getRoomId(getCurrentUserId(), activeChatId);
                socket.emit("join_room", activeRoom);
            }

            renderChatList(searchInputEl.value);
            renderMessages();
        });

        chatListEl.appendChild(item);
    });
}

function renderMessages() {
    const chat = getActiveChat();
    if (!chat) return;

    activeNameEl.textContent = chat.name;
    activeAvatarEl.textContent = chat.avatar;
    activeAvatarEl.style.backgroundColor = chat.color;
    activeStatusEl.textContent = chat.status;

    messagesContainerEl.innerHTML = `<div class="date-divider">Today</div>`;

    chat.messages.forEach((msg) => {
        const msgEl = document.createElement("div");
        msgEl.className = `message ${msg.type}`;

        const textEl = document.createElement("div");
        textEl.textContent = msg.text;

        const metaEl = document.createElement("div");
        metaEl.className = "message-meta";
        metaEl.innerHTML =
            msg.type === "outgoing"
                ? `<span>${msg.time}</span><span class="ticks">&#10003;&#10003;</span>`
                : `<span>${msg.time}</span>`;

        msgEl.appendChild(textEl);
        msgEl.appendChild(metaEl);
        messagesContainerEl.appendChild(msgEl);
    });

    scrollToBottom();
}

const socket = io("http://localhost:3000", {
    auth: {
        token: localStorage.getItem("token")
    }
});

function joinActiveRoom() {
    activeRoom = getRoomId(getCurrentUserId(), activeChatId);
    socket.emit("join_room", activeRoom);
}

messageFormEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = messageInputEl.value.trim();
    if (!text) return;

    if (activeChatType === "group") {
        socket.emit("group_message", { groupId: activeChatId, message: text });
    } else {
        if (!activeRoom) {
            joinActiveRoom();
        }
        socket.emit("new_message", { room: activeRoom, message: text });
    }

    messageInputEl.value = "";
});

searchInputEl.addEventListener("input", (e) => {
    renderChatList(e.target.value);
});

socket.on("new_message", (msg) => {
    const currentUserId = getCurrentUserId();
    const chat = getActiveChat();
    if (!chat || activeChatType !== "personal") return;

    chat.messages.push({
        text: msg.message,
        userId: msg.userId,
        type: msg.userId === currentUserId ? "outgoing" : "incoming",
        time: new Date(msg.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        })
    });

    renderChatList(searchInputEl.value);
    renderMessages();
});

socket.on("group_message", (msg) => {
    const currentUserId = getCurrentUserId();
    const group = conversations.find((c) => c.type === "group" && c.id === msg.groupId);
    if (!group) return;

    group.messages.push({
        text: msg.message,
        userId: msg.userId,
        type: msg.userId === currentUserId ? "outgoing" : "incoming",
        time: new Date(msg.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        })
    });

    renderChatList(searchInputEl.value);
    if (activeChatType === "group" && activeChatId === msg.groupId) {
        renderMessages();
    }
});

// Group modal & API integration
const newGroupBtnEl = document.getElementById("newGroupBtn");
const groupModalEl = document.getElementById("groupModal");
const closeGroupModalEl = document.getElementById("closeGroupModal");
const createGroupFormEl = document.getElementById("createGroupForm");
const groupNameInputEl = document.getElementById("groupNameInput");
const groupMembersInputEl = document.getElementById("groupMembersInput");

if (newGroupBtnEl) {
    newGroupBtnEl.addEventListener("click", () => {
        groupModalEl.classList.remove("hidden");
    });
}

if (closeGroupModalEl) {
    closeGroupModalEl.addEventListener("click", () => {
        groupModalEl.classList.add("hidden");
    });
}

if (createGroupFormEl) {
    createGroupFormEl.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = groupNameInputEl.value.trim();
        if (!name) return;

        const members = groupMembersInputEl.value
            .split(",")
            .map((id) => Number(id.trim()))
            .filter((id) => !Number.isNaN(id) && id > 0);

        try {
            const res = await fetch("http://localhost:3000/group/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    createdBy: getCurrentUserId(),
                    members
                })
            });
            const result = await res.json();

            if (result.success && result.data) {
                const group = result.data;
                conversations.push({
                    id: group.id,
                    type: "group",
                    name: group.name,
                    avatar: group.name.charAt(0).toUpperCase(),
                    color: "#00a884",
                    status: "Group chat",
                    unread: 0,
                    messages: []
                });
                groupNameInputEl.value = "";
                groupMembersInputEl.value = "";
                groupModalEl.classList.add("hidden");
                renderChatList(searchInputEl.value);
            }
        } catch (error) {
            console.error("Failed to create group:", error);
        }
    });
}

async function loadGroups() {
    try {
        const res = await fetch(`http://localhost:3000/group/${getCurrentUserId()}`);
        const result = await res.json();
        if (!result.success || !Array.isArray(result.data)) return;

        result.data.forEach((group) => {
            if (!conversations.some((c) => c.type === "group" && c.id === group.id)) {
                conversations.push({
                    id: group.id,
                    type: "group",
                    name: group.name,
                    avatar: group.name.charAt(0).toUpperCase(),
                    color: "#00a884",
                    status: "Group chat",
                    unread: 0,
                    messages: []
                });
            }
        });

        renderChatList(searchInputEl.value);
    } catch (error) {
        console.error("Failed to load groups:", error);
    }
}

async function loadMessages() {
    try {
        const res = await fetch("http://localhost:3000/message");
        const result = await res.json();

        if (!result.success || !Array.isArray(result.data)) return;

        const currentUserId = getCurrentUserId();
        const chat = conversations.find((c) => c.id === activeChatId && (c.type || "personal") === "personal");
        if (!chat) return;

        chat.messages = result.data.map((msg) => ({
            text: msg.message,
            userId: msg.userId,
            type: msg.userId === currentUserId ? "outgoing" : "incoming",
            time: new Date(msg.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            })
        }));

        renderChatList(searchInputEl.value);
        renderMessages();
    } catch (error) {
        console.error("Failed to fetch messages:", error);
    }
}

renderChatList();
renderMessages();
joinActiveRoom();
loadMessages();
loadGroups();
