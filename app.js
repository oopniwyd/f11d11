const { playing } = require("./playing");

const scene = document.querySelector(".scene");
const toast = document.querySelector("#toast");
const timeline = document.querySelector("#timeline");
const playButtons = [document.querySelector("#play-toggle"), document.querySelector("#timeline-play")];
let toastTimer;
let muted = true;
let expanded = false;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2200);
}

function updateTimeline(value) {
  const progress = Number(value);
  const seconds = Math.round(progress * 28 / 100);
  const formatted = `00:${String(seconds).padStart(2, "0")}`;
  document.querySelector("#time-current").textContent = formatted;
  timeline.style.background = `linear-gradient(90deg, var(--cyan) 0%, var(--cyan) ${progress}%, #393c46 ${progress}%, #393c46 100%)`;
  document.querySelector(".footer-end").innerHTML = `FRAME ${String(Math.round(progress * 28 / 100)).padStart(3, "0")} / 028 &nbsp; <b>●</b>`;
  const x = 280 + Math.round(progress * 1.7);
  const y = 460 + Math.round(progress * 1.3);
  document.querySelector("#position-x").textContent = String(x);
  document.querySelector("#position-y").textContent = String(y);
  document.querySelector(".coord-one").textContent = `x: ${x}  y: ${y}`;
  document.querySelector(".capture-time").textContent = `00:${String(seconds).padStart(2, "0")}:08`;
  document.querySelector("#confidence").innerHTML = `${(97 + (progress % 13) / 10).toFixed(1)}<span>%</span>`;
}

function setPlaying(nextState) {
  playing = nextState;
  scene.classList.toggle("paused", !playing);
  for (const button of playButtons) {
    button.textContent = playing ? "Ⅱ" : "▶";
    button.setAttribute("aria-label", playing ? "Pause tracking" : "Resume tracking");
  }
  showToast(playing ? "TRACKING RESUMED" : "TRACKING PAUSED");
}

for (const button of playButtons) {
  button.addEventListener("click", () => setPlaying(!playing));
}

timeline.addEventListener("input", () => updateTimeline(timeline.value));
document.querySelector("#sound-toggle").addEventListener("click", (event) => {
  muted = !muted;
  event.currentTarget.textContent = muted ? "◖))" : "◖×";
  event.currentTarget.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
  showToast(muted ? "AUDIO MUTED" : "AUDIO ENABLED");
});

document.querySelector("#expand-preview").addEventListener("click", (event) => {
  expanded = !expanded;
  document.body.classList.toggle("expanded", expanded);
  event.currentTarget.textContent = expanded ? "×" : "⛶";
  event.currentTarget.setAttribute("aria-label", expanded ? "Close expanded preview" : "Expand preview");
});

document.querySelector("#overlay-toggle").addEventListener("click", (event) => {
  const enabled = event.currentTarget.getAttribute("aria-pressed") !== "true";
  event.currentTarget.setAttribute("aria-pressed", String(enabled));
  event.currentTarget.querySelector("b").textContent = enabled ? "ON" : "OFF";
  scene.classList.toggle("tracking-disabled", !enabled);
  showToast(enabled ? "TRACKING OVERLAY ENABLED" : "TRACKING OVERLAY HIDDEN");
});

document.querySelector("#export-data").addEventListener("click", () => {
  const data = {
    capture: "001",
    subject: "OBJ-01",
    frame: Number(timeline.value),
    position: {
      x: Number(document.querySelector("#position-x").textContent),
      y: Number(document.querySelector("#position-y").textContent),
    },
    confidence: document.querySelector("#confidence").textContent,
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "trace-track-data.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("TRACK DATA EXPORTED");
});

document.querySelector("#more-actions").addEventListener("click", () => showToast("CAPTURE OPTIONS"));
document.querySelector("#new-capture").addEventListener("click", () => showToast("NEW CAPTURE READY"));
document.querySelectorAll(".capture").forEach((capture) => {
  capture.addEventListener("click", () => {
    document.querySelector(".capture.active")?.classList.remove("active");
    capture.classList.add("active");
    showToast(`CAPTURE ${capture.querySelector(".capture-number").textContent} SELECTED`);
  });
});
