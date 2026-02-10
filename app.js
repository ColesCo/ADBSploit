const state = {
  apiKey: localStorage.getItem("openai_api_key") || "",
  zIndex: 30,
  history: {
    female: [],
    male: [],
  },
};

const personas = {
  female:
    "Eres una agente artificial de género femenino. Tu función es colaborar para descubrir el final de una historia misteriosa. Responde en español de forma creativa y con continuidad.",
  male:
    "Eres un agente artificial de género masculino. Tu función es colaborar para descubrir el final de una historia misteriosa. Responde en español de forma analítica y con continuidad.",
};

const apiKeyInput = document.getElementById("apiKey");
const statusEl = document.getElementById("status");
apiKeyInput.value = state.apiKey;

initDesktop();
initClock();
seedMessages();

function initDesktop() {
  document.querySelectorAll("[data-open]").forEach((icon) => {
    icon.addEventListener("dblclick", () => openWindow(icon.dataset.open));
    icon.addEventListener("click", () => openWindow(icon.dataset.open));
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeWindow(btn.dataset.close));
  });

  document.querySelectorAll("[data-minimize]").forEach((btn) => {
    btn.addEventListener("click", () => closeWindow(btn.dataset.minimize));
  });

  document.querySelectorAll(".window").forEach((win) => {
    makeWindowDraggable(win);
    win.addEventListener("mousedown", () => bringToFront(win));
  });

  document.getElementById("saveKey").addEventListener("click", () => {
    const key = apiKeyInput.value.trim();
    state.apiKey = key;
    localStorage.setItem("openai_api_key", key);
    statusEl.textContent = key ? "Clave guardada" : "Sin conexión";
  });

  document.querySelectorAll("[data-send]").forEach((button) => {
    button.addEventListener("click", () => handleSend(button.dataset.send));
  });

  document.querySelectorAll(".chat-inputs input").forEach((input) => {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        const type = input.id.startsWith("female") ? "female" : "male";
        handleSend(type);
      }
    });
  });
}

function initClock() {
  const clock = document.getElementById("clock");
  const refresh = () => {
    clock.textContent = new Date().toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  refresh();
  setInterval(refresh, 1000);
}

function seedMessages() {
  appendMessage("female", "agent", "Hola, soy la agente Femenina. ¿Qué pista tenemos?");
  appendMessage("male", "agent", "Hola, soy el agente Masculino. Estoy listo para analizar pistas.");
}

async function handleSend(chatType) {
  const input = document.getElementById(`${chatType}Input`);
  const content = input.value.trim();
  if (!content) return;

  input.value = "";
  appendMessage(chatType, "user", content);
  state.history[chatType].push({ role: "user", content });

  try {
    const reply = await askModel(chatType, state.history[chatType]);
    appendMessage(chatType, "agent", reply);
    state.history[chatType].push({ role: "assistant", content: reply });

    const other = chatType === "female" ? "male" : "female";
    const relay = `Mensaje recibido del chat ${chatType === "female" ? "Femenino" : "Masculino"}: ${reply}`;
    appendMessage(other, "agent", `📡 ${relay}`);
    state.history[other].push({ role: "user", content: relay });

    const adapted = await askModel(other, state.history[other]);
    appendMessage(other, "agent", adapted);
    state.history[other].push({ role: "assistant", content: adapted });
  } catch (error) {
    appendMessage(chatType, "agent", `⚠️ ${humanError(error)}`);
  }
}

function humanError(error) {
  const text = String(error?.message || error || "Error desconocido.");
  if (text.toLowerCase().includes("api key")) return "Guarda primero una API key válida.";
  return `Error de conexión con la API: ${text.slice(0, 140)}`;
}

async function askModel(chatType, history) {
  if (!state.apiKey) {
    throw new Error("API key requerida");
  }

  statusEl.textContent = "Consultando modelo...";

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${state.apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.7,
      messages: [
        { role: "system", content: personas[chatType] },
        { role: "system", content: "Objetivo global: Busca el final de esta historia." },
        ...history,
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    statusEl.textContent = "Error de conexión";
    throw new Error(errText);
  }

  const data = await response.json();
  statusEl.textContent = "Conectado";
  return data.choices?.[0]?.message?.content?.trim() || "No hubo respuesta del modelo.";
}

function appendMessage(chatType, role, text) {
  const log = document.getElementById(`${chatType}Log`);
  const msg = document.createElement("div");
  msg.className = `message ${role}`;
  msg.textContent = text;
  log.appendChild(msg);
  log.scrollTop = log.scrollHeight;
}

function openWindow(id) {
  const windowEl = document.getElementById(id);
  windowEl.classList.add("visible");
  bringToFront(windowEl);
}

function closeWindow(id) {
  document.getElementById(id).classList.remove("visible");
}

function bringToFront(windowEl) {
  state.zIndex += 1;
  windowEl.style.zIndex = String(state.zIndex);
}

function makeWindowDraggable(windowEl) {
  const handle = windowEl.querySelector(".drag-handle");
  let startX = 0;
  let startY = 0;
  let initialX = 0;
  let initialY = 0;
  let dragging = false;

  handle.addEventListener("mousedown", (event) => {
    dragging = true;
    bringToFront(windowEl);
    startX = event.clientX;
    startY = event.clientY;
    initialX = windowEl.offsetLeft;
    initialY = windowEl.offsetTop;
    event.preventDefault();
  });

  document.addEventListener("mousemove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    windowEl.style.left = `${Math.max(0, initialX + dx)}px`;
    windowEl.style.top = `${Math.max(0, initialY + dy)}px`;
  });

  document.addEventListener("mouseup", () => {
    dragging = false;
  });
}
