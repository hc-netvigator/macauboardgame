(() => {
  "use strict";
  const RECONNECT_KEY = "macau-property-room-session-v1";
  const PLAYER_KEY = "macau-property-player-key-v1";
  const REQUIRED_CHAT_PROTOCOL = 73;
  const REQUIRED_GAME_PROTOCOL = 76;
  const CHARACTER_ICONS = { egret: "🐦", lion: "🦁", panda: "🐼", tart: "🥧", captain: "⛵", racer: "🏎️", fisher: "🎣", lotus: "🪷" };
  const session = { socket: null, clientId: null, roomCode: null, hostId: null, participants: [], chat: [], chatGameAdjusted: false, started: false, ended: false, revision: 0, syncInFlight: false, pendingSnapshot: null, rollRequest: null, reconnectTimer: null, connecting: null, connectionGeneration: 0, roomActionId: 0, serverProtocol: 0, chatTimer: null };
  const $ = id => document.getElementById(id);

  function setStatus(text, tone = "") {
    $("onlineStatus").textContent = text;
    $("onlineStatus").className = `online-status ${tone}`;
  }
  function setChatStatus(text, tone = "") {
    $("chatStatus").textContent = text;
    $("chatStatus").className = `chat-status ${tone}`;
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
  }
  function endpoint() {
    const scheme = location.protocol === "https:" ? "wss" : "ws";
    return `${scheme}://${location.hostname || "localhost"}:8765`;
  }
  function savedSession() {
    try { return JSON.parse(localStorage.getItem(RECONNECT_KEY) || "null"); } catch (_) { return null; }
  }
  function rememberSession() {
    if (!session.roomCode || !session.clientId) return;
    try { localStorage.setItem(RECONNECT_KEY, JSON.stringify({ code: session.roomCode, clientId: session.clientId })); } catch (_) {}
  }
  function forgetSession() { try { localStorage.removeItem(RECONNECT_KEY); } catch (_) {} }
  function playerKey() {
    try {
      let key = localStorage.getItem(PLAYER_KEY);
      if (!key) {
        key = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
        localStorage.setItem(PLAYER_KEY, key);
      }
      return key;
    } catch (_) { return ""; }
  }
  function clearRoomSession(message, tone = "") {
    forgetSession();
    session.roomCode = null; session.hostId = null; session.participants = []; session.chat = [];
    session.chatGameAdjusted = false; session.started = false; session.ended = false; session.revision = 0;
    session.syncInFlight = false; session.pendingSnapshot = null;
    $("roomLobby").classList.add("hidden");
    updateCharacterAvailability([]);
    renderChat();
    setStatus(message, tone);
  }

  function connect(tryRestore = true) {
    if (session.socket?.readyState === WebSocket.OPEN) return Promise.resolve();
    if (session.connecting) return session.connecting;
    const generation = session.connectionGeneration;
    session.connecting = new Promise((resolve, reject) => {
      const socket = new WebSocket(endpoint());
      session.socket = socket;
      socket.addEventListener("open", () => {
        if (generation !== session.connectionGeneration) { socket.close(); reject(new Error("connection superseded")); return; }
        session.connecting = null;
        setStatus("已連接房間伺服器", "success");
        const saved = tryRestore ? savedSession() : null;
        if (saved?.code && saved?.clientId) {
          setStatus(`正在重新連接房間 ${saved.code}……`, "");
          socket.send(JSON.stringify({ type: "reconnect", code: saved.code, clientId: saved.clientId, playerKey: playerKey() }));
        }
        resolve();
      }, { once: true });
      socket.addEventListener("error", () => {
        if (generation !== session.connectionGeneration) { reject(new Error("connection superseded")); return; }
        session.connecting = null;
        setStatus("未能連接房間伺服器，請先啟動 multiplayer_server.py", "error");
        reject(new Error("connection failed"));
      }, { once: true });
      socket.addEventListener("close", () => {
        if (generation !== session.connectionGeneration) { reject(new Error("connection superseded")); return; }
        session.connecting = null;
        if (session.socket === socket) session.socket = null;
        setStatus(session.roomCode ? "連線中斷，正在自動重連……" : "連線已中斷", "error");
        if (session.roomCode) {
          clearTimeout(session.reconnectTimer);
          session.reconnectTimer = setTimeout(() => connect(true).catch(() => {}), 1500);
        }
      });
      socket.addEventListener("message", event => { if (generation === session.connectionGeneration) handleMessage(event); });
    });
    return session.connecting;
  }

  function handleMessage(event) {
    const data = JSON.parse(event.data);
    if (data.type === "welcome") { session.clientId ||= data.clientId; session.serverProtocol = Number(data.protocolVersion) || 0; }
    else if (data.type === "reconnected") { session.clientId = data.clientId; session.syncInFlight = false; session.pendingSnapshot = null; setStatus(data.restored ? "已從伺服器存檔恢復原有房間" : "已重新連接原有房間", "success"); }
    else if (data.type === "reconnect_failed") clearRoomSession(data.message, "error");
    else if (data.type === "room_preview") {
      if ($("roomCodeInput").value.trim().toUpperCase() !== data.code) return;
      updateCharacterAvailability(data.takenCharacters || []);
      if (!data.found) setStatus("找不到這個房間。", "error");
      else if (data.started) setStatus("這個房間的遊戲已經開始。", "error");
      else setStatus("已更新可選角色；灰色角色已被選用。", "success");
    }
    else if (data.type === "kicked") {
      clearRoomSession(data.message || "你已被移出房間。", "error");
    }
    else if (data.type === "room_cancelled") {
      clearRoomSession(data.message || "房間已取消。", data.cancelledByHost ? "error" : "success");
      document.dispatchEvent(new CustomEvent("multiplayer:room-closed", { detail: { message: data.message || "房間已取消。" } }));
    }
    else if (data.type === "left") {
      clearRoomSession(data.message || "你已離開房間。", "success");
      document.dispatchEvent(new CustomEvent("multiplayer:room-closed", { detail: { message: data.message || "你已離開房間。" } }));
    }
    else if (data.type === "membership_conflict") setStatus(data.message || `你仍在房間 ${data.code || ""}，請先返回原房間。`, "error");
    else if (data.type === "error") setStatus(data.message, "error");
    else if (data.type === "room") {
      session.roomCode = data.code; session.hostId = data.hostId; session.participants = data.participants; session.started = data.started; session.ended = Boolean(data.ended); session.revision = Number(data.revision) || 0;
      rememberSession(); renderRoom(); renderChat(); document.dispatchEvent(new CustomEvent("multiplayer:room", { detail: { ...session } }));
    } else if (data.type === "chat_history") {
      session.chat = Array.isArray(data.messages) ? data.messages.slice(-50) : [];
      renderChat();
    } else if (data.type === "chat" && data.message) {
      if (!session.chat.some(message => message.id === data.message.id)) session.chat.push(data.message);
      session.chat = session.chat.slice(-50);
      if (data.message.clientId === session.clientId) {
        clearTimeout(session.chatTimer); session.chatTimer = null;
        setChatStatus("訊息已傳送。", "success");
      }
      renderChat();
    } else if (data.type === "chat_rejected") {
      clearTimeout(session.chatTimer); session.chatTimer = null;
      setChatStatus(data.message || "訊息未能傳送。", "error");
    } else if (data.type === "snapshot" && data.snapshot) {
      session.revision = Number(data.revision) || session.revision;
      if (data.sourceClientId === session.clientId) {
        session.syncInFlight = false;
        const pending = session.pendingSnapshot;
        session.pendingSnapshot = null;
        if (pending) queueSnapshot(pending);
      } else {
        document.dispatchEvent(new CustomEvent("multiplayer:snapshot", { detail: data.snapshot }));
      }
    } else if (data.type === "sync_rejected" && data.snapshot) {
      session.revision = Number(data.revision) || session.revision;
      session.syncInFlight = false;
      session.pendingSnapshot = null;
      document.dispatchEvent(new CustomEvent("multiplayer:snapshot", { detail: data.snapshot }));
      document.dispatchEvent(new CustomEvent("multiplayer:sync-conflict", { detail: { message: data.message, reason: data.reason } }));
    } else if (data.type === "roll_result") {
      if (session.rollRequest) {
        clearTimeout(session.rollRequest.timer);
        session.rollRequest.resolve(data);
        session.rollRequest = null;
      }
      document.dispatchEvent(new CustomEvent("multiplayer:roll-result", { detail: data }));
    } else if (data.type === "roll_rejected") {
      if (data.snapshot) {
        session.revision = Number(data.revision) || session.revision;
        document.dispatchEvent(new CustomEvent("multiplayer:snapshot", { detail: data.snapshot }));
      }
      if (session.rollRequest) {
        clearTimeout(session.rollRequest.timer);
        session.rollRequest.resolve(null);
        session.rollRequest = null;
      }
      document.dispatchEvent(new CustomEvent("multiplayer:sync-conflict", { detail: { message: data.message, reason: "roll" } }));
    }
  }
  function profile() {
    return { name: ($("onlineName").value.trim() || "玩家").slice(0, 16), character: $("onlineCharacter").value, playerKey: playerKey() };
  }
  function activeRoomBlocksChange() {
    if (!session.roomCode || session.ended) return false;
    const action = session.clientId === session.hostId ? "取消房間" : session.started ? "等待遊戲結束" : "離開房間";
    setStatus(`你仍在房間 ${session.roomCode}；請先${action}，不能同時進入另一間房。`, "error");
    return true;
  }
  async function createRoom() {
    if (activeRoomBlocksChange()) return;
    const roomProfile = profile(), actionId = ++session.roomActionId;
    setStatus("正在建立房間……", "");
    try {
      await connect(false);
      if (actionId !== session.roomActionId) return;
      session.socket.send(JSON.stringify({ type: "create", ...roomProfile }));
    } catch (_) {}
  }
  async function joinRoom() {
    const code = $("roomCodeInput").value.trim().toUpperCase();
    if (!code) { setStatus("請輸入房間碼。", "error"); return; }
    if (activeRoomBlocksChange()) return;
    const roomProfile = profile(), actionId = ++session.roomActionId;
    setStatus(`正在加入房間 ${code}……`, "");
    try {
      await connect(false);
      if (actionId !== session.roomActionId) return;
      session.socket.send(JSON.stringify({ type: "join", code, ...roomProfile }));
    } catch (_) {}
  }
  function updateCharacterAvailability(takenCharacters = [], ownCharacter = null) {
    const select = $("onlineCharacter"), taken = new Set(takenCharacters);
    [...select.options].forEach(option => { option.disabled = taken.has(option.value) && option.value !== ownCharacter; });
    if (select.selectedOptions[0]?.disabled) {
      const available = [...select.options].find(option => !option.disabled);
      if (available) select.value = available.value;
    }
  }
  async function previewRoom() {
    const code = $("roomCodeInput").value.trim().toUpperCase();
    if (code.length !== 5 || session.roomCode) {
      if (!session.roomCode) updateCharacterAvailability([]);
      return;
    }
    try {
      await connect(false);
      session.socket.send(JSON.stringify({ type: "preview", code }));
    } catch (_) {}
  }
  function renderRoom() {
    $("roomLobby").classList.remove("hidden");
    $("roomCodeDisplay").textContent = session.roomCode || "-----";
    const isHost = session.clientId === session.hostId;
    const ownCharacter = session.participants.find(p => p.clientId === session.clientId)?.character || null;
    updateCharacterAvailability(session.participants.map(p => p.character), ownCharacter);
    $("roomPlayers").innerHTML = session.participants.map((p, index) => `<li class="${p.connected ? "" : "offline"}"><span>${CHARACTER_ICONS[p.character] || index + 1}</span><b>${escapeHtml(p.name)}</b><small>${p.isAI ? (p.type === "ai-smart" ? "智能 AI" : "簡單 AI") : p.isHost ? "房主" : p.connected ? "已加入" : "離線"}</small>${isHost && !p.isHost && !session.started ? `<button type="button" class="kick-player-btn" data-kick-player="${p.clientId}" aria-label="踢走${escapeHtml(p.name)}">${p.isAI ? "移除" : "踢走"}</button>` : ""}</li>`).join("");
    $("aiLobbyControls").classList.toggle("hidden", !isHost || session.started || session.participants.length >= 4);
    const cancelButton = $("cancelRoomBtn");
    cancelButton.textContent = isHost ? "取消房間" : "離開房間";
    cancelButton.disabled = !isHost && session.started && !session.ended;
    cancelButton.title = cancelButton.disabled ? "遊戲進行中，只有房主可以取消整個房間" : "";
    $("resumeRoomBtn").classList.toggle("hidden", !session.started || session.ended);
    const offline = session.participants.filter(p => !p.connected).length;
    if (session.serverProtocol < REQUIRED_GAME_PROTOCOL) setStatus("多人伺服器仍是舊版本，請關閉舊 Terminal 並重新啟動 v84。", "error");
    else setStatus(`房間 ${session.roomCode}・${session.participants.length}/4 位玩家${offline ? `・${offline} 位離線` : ""}`, offline ? "" : "success");
  }
  function renderChat() {
    const visible = Boolean(session.roomCode) && $("gameMode").value === "online";
    $("onlineChat").classList.toggle("hidden", !visible);
    if (!visible) return;
    const gameActive = !$("gameScreen").classList.contains("hidden");
    if (gameActive && !session.chatGameAdjusted) {
      setChatCollapsed(true);
      session.chatGameAdjusted = true;
    }
    $("chatRoomLabel").textContent = `房間 ${session.roomCode}`;
    $("chatMessages").innerHTML = session.chat.length ? session.chat.map(message => {
      const mine = message.clientId === session.clientId;
      const time = new Date(Number(message.sentAt) || Date.now()).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" });
      return `<article class="chat-message ${mine ? "mine" : ""}"><div><b>${CHARACTER_ICONS[message.character] || "🎲"} ${escapeHtml(message.name)}</b><time>${time}</time></div><p>${escapeHtml(message.text)}</p></article>`;
    }).join("") : '<p class="chat-empty">傳送第一個訊息吧！</p>';
    $("chatMessages").scrollTop = $("chatMessages").scrollHeight;
  }
  function setChatCollapsed(collapsed) {
    $("onlineChat").classList.toggle("collapsed", collapsed);
    $("chatToggle").setAttribute("aria-expanded", String(!collapsed));
    $("chatToggle").querySelector("i").textContent = collapsed ? "+" : "−";
  }
  function send(type, snapshot = null, extra = {}) {
    if (session.socket?.readyState !== WebSocket.OPEN || !session.roomCode) return false;
    session.socket.send(JSON.stringify({ type, ...(snapshot ? { snapshot } : {}), ...extra }));
    return true;
  }
  function queueSnapshot(snapshot) {
    if (session.syncInFlight) { session.pendingSnapshot = snapshot; return; }
    if (send("sync", snapshot, { expectedRevision: session.revision })) session.syncInFlight = true;
  }
  async function ensureRoomConnection() {
    if (session.socket?.readyState === WebSocket.OPEN && session.roomCode) return true;
    try { await connect(true); } catch (_) { return false; }
    return session.socket?.readyState === WebSocket.OPEN && Boolean(session.roomCode);
  }
  async function requestRoll() {
    if (session.rollRequest) return session.rollRequest.promise;
    if (!await ensureRoomConnection()) return null;
    let resolver;
    const promise = new Promise(resolve => { resolver = resolve; });
    const timer = setTimeout(() => {
      if (session.rollRequest?.promise === promise) session.rollRequest = null;
      resolver(null);
    }, 12000);
    session.rollRequest = { promise, resolve: resolver, timer };
    if (!send("roll", null, { expectedRevision: session.revision })) {
      clearTimeout(timer); session.rollRequest = null; resolver(null);
    }
    return promise;
  }
  function tryReconnect() { if (savedSession() && !session.roomCode) connect(true).catch(() => {}); }
  function cancelCurrentRoom(skipConfirm = false) {
    if (!session.roomCode) return;
    const isHost = session.clientId === session.hostId;
    if (!isHost && session.started && !session.ended) {
      setStatus("遊戲進行中不能離開；只有房主可以取消整個房間。", "error");
      return;
    }
    const prompt = isHost
      ? `確定取消房間 ${session.roomCode}？所有玩家會被移出，${session.started && !session.ended ? "進行中的遊戲亦會結束。" : "此操作不能復原。"}`
      : `確定離開房間 ${session.roomCode}？`;
    if (skipConfirm || confirm(prompt)) return send(isHost ? "cancel_room" : "leave");
    return false;
  }

  window.Multiplayer = {
    session,
    broadcast: queueSnapshot,
    start: snapshot => send("start", snapshot),
    requestRoll,
    tryReconnect,
    refreshChat: renderChat,
    cancelRoom: () => cancelCurrentRoom(true),
    isOnline: () => Boolean(session.roomCode),
    isHost: () => session.clientId === session.hostId
  };
  $("createRoomBtn").addEventListener("click", createRoom);
  $("joinRoomBtn").addEventListener("click", joinRoom);
  $("cancelRoomBtn").addEventListener("click", () => cancelCurrentRoom());
  $("addEasyAiBtn").addEventListener("click", () => send("add_ai", null, { aiType: "ai-easy" }));
  $("addSmartAiBtn").addEventListener("click", () => send("add_ai", null, { aiType: "ai-smart" }));
  $("roomPlayers").addEventListener("click", event => {
    const button = event.target.closest("button[data-kick-player]");
    if (button) {
      const playerName = session.participants.find(player => player.clientId === button.dataset.kickPlayer)?.name || "這位玩家";
      if (confirm(`確定由房間踢走${playerName}？`)) send("kick", null, { clientId: button.dataset.kickPlayer });
    }
  });
  let previewTimer = null;
  $("roomCodeInput").addEventListener("input", () => {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(previewRoom, 250);
  });
  $("chatForm").addEventListener("submit", event => {
    event.preventDefault();
    const text = $("chatInput").value.trim();
    if (!text) return;
    if (session.serverProtocol < REQUIRED_CHAT_PROTOCOL) {
      setChatStatus("多人伺服器仍是舊版本，請關閉舊 Terminal 並重新啟動 v84。", "error");
      return;
    }
    if (!send("chat", null, { text })) {
      setChatStatus("連線中斷，訊息未能傳送。", "error");
      return;
    }
    $("chatInput").value = "";
    setChatStatus("正在傳送……");
    clearTimeout(session.chatTimer);
    session.chatTimer = setTimeout(() => {
      session.chatTimer = null;
      setChatStatus("伺服器沒有確認訊息，請檢查連線或重新啟動伺服器。", "error");
    }, 3000);
  });
  $("chatToggle").addEventListener("click", () => {
    const collapsed = $("onlineChat").classList.toggle("collapsed");
    setChatCollapsed(collapsed);
  });
  $("gameMode").addEventListener("change", renderChat);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && savedSession() && session.socket?.readyState !== WebSocket.OPEN) connect(true).catch(() => {});
  });
  window.addEventListener("online", () => { if (savedSession()) connect(true).catch(() => {}); });
  setInterval(() => {
    if (session.socket?.readyState === WebSocket.OPEN && session.roomCode) session.socket.send(JSON.stringify({ type: "ping" }));
  }, 15000);
})();
