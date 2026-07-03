const terminalLines = [
  "> whoami",
  "",
  "Minmax",
  "",
  "Developer",
  "Minecraft Server Owner",
  "AI Explorer",
  "",
  "Status:",
  "Listening to music...",
  "Building something after midnight..."
];

const terminal = document.querySelector("#terminalText");
const clockTime = document.querySelector("#clockTime");
const clockDate = document.querySelector("#clockDate");
const cursorGlow = document.querySelector(".cursor-glow");
const playToggle = document.querySelector("#playToggle");
const muteToggle = document.querySelector("#muteToggle");
const musicAudio = document.querySelector("#musicAudio");
const musicNote = document.querySelector("#musicNote");
const musicProgress = document.querySelector("#musicProgress");
const currentTimeLabel = document.querySelector("#currentTime");
const durationTimeLabel = document.querySelector("#durationTime");
const volumeControl = document.querySelector("#volumeControl");
const discordStatus = document.querySelector("#discordStatus");
const discordStatusText = document.querySelector("#discordStatusText");
const particlesCanvas = document.querySelector("#particles");
const ctx = particlesCanvas.getContext("2d");
const discordUserId = "678193028401463307";
const discordStatusLabels = {
  online: "Online",
  idle: "Idle",
  dnd: "Do Not Disturb",
  offline: "Offline"
};

let isPlaying = false;
let particles = [];
let lastVolume = Number.parseFloat(localStorage.getItem("minmaxMusicVolume") || "0.55");

if (!Number.isFinite(lastVolume)) {
  lastVolume = 0.55;
}

function updateClock() {
  const now = new Date();
  clockTime.textContent = new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(now);

  clockDate.textContent = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(now);
}

async function typeTerminal() {
  const fullText = terminalLines.join("\n");
  terminal.textContent = "";

  for (let index = 0; index <= fullText.length; index += 1) {
    terminal.textContent = `${fullText.slice(0, index)}_`;
    await new Promise((resolve) => window.setTimeout(resolve, index < 12 ? 70 : 28));
  }

  terminal.textContent = fullText;
}

function moveCursorGlow(event) {
  cursorGlow.style.opacity = "1";
  cursorGlow.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;
}

function hideCursorGlow() {
  cursorGlow.style.opacity = "0";
}

function setDiscordStatus(status, label) {
  discordStatus.classList.remove("is-loading", "is-online", "is-idle", "is-dnd", "is-offline");
  discordStatus.classList.add(`is-${status}`);
  discordStatusText.textContent = label || discordStatusLabels[status] || "Offline";
}

async function updateDiscordStatus() {
  if (!discordUserId) {
    setDiscordStatus("offline", "Set Discord ID");
    discordStatus.title = "Add your Discord user ID in script.js";
    return;
  }

  try {
    const response = await fetch(`https://api.lanyard.rest/v1/users/${discordUserId}`, {
      cache: "no-store"
    });

    if (response.status === 404) {
      setDiscordStatus("offline", "Link Discord");
      discordStatus.title = "Join https://discord.gg/lanyard to sync live Discord status";
      return;
    }

    if (!response.ok) {
      throw new Error("Discord status request failed");
    }

    const payload = await response.json();
    const status = payload?.data?.discord_status || "offline";
    const safeStatus = Object.hasOwn(discordStatusLabels, status) ? status : "offline";

    setDiscordStatus(safeStatus, discordStatusLabels[safeStatus]);
    discordStatus.title = `Discord status: ${discordStatusLabels[safeStatus]}`;
  } catch {
    setDiscordStatus("offline", "Offline");
    discordStatus.title = "Could not load Discord status";
  }
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function updatePlayerUi() {
  isPlaying = !musicAudio.paused;
  playToggle.classList.toggle("is-playing", isPlaying);
  playToggle.setAttribute("aria-label", isPlaying ? "Pause MP3 music" : "Play MP3 music");
  playToggle.innerHTML = isPlaying ? '<i data-lucide="pause"></i>' : '<i data-lucide="play"></i>';

  const muted = musicAudio.muted || musicAudio.volume === 0;
  muteToggle.classList.toggle("is-muted", muted);
  muteToggle.setAttribute("aria-label", muted ? "Unmute music" : "Mute music");
  muteToggle.innerHTML = muted ? '<i data-lucide="volume-x"></i>' : '<i data-lucide="volume-2"></i>';

  window.lucide?.createIcons();
}

async function playAudio() {
  try {
    await musicAudio.play();
    musicNote.textContent = "MP3 is playing. Use volume to tune the mood.";
    updatePlayerUi();
  } catch {
    musicNote.textContent = "Browser blocked autoplay. Click play once to turn music on.";
    updatePlayerUi();
  }
}

function pauseAudio() {
  musicAudio.pause();
  musicNote.textContent = "Music is off. Click play to turn it back on.";
  updatePlayerUi();
}

function toggleAudio() {
  if (musicAudio.paused) {
    playAudio();
    return;
  }

  pauseAudio();
}

function toggleMute() {
  if (musicAudio.muted || musicAudio.volume === 0) {
    musicAudio.muted = false;
    musicAudio.volume = lastVolume || 0.55;
    volumeControl.value = Math.round(musicAudio.volume * 100);
  } else {
    musicAudio.muted = true;
  }

  updatePlayerUi();
}

function updateVolume() {
  const nextVolume = Number(volumeControl.value) / 100;
  musicAudio.volume = nextVolume;
  musicAudio.muted = nextVolume === 0;

  if (nextVolume > 0) {
    lastVolume = nextVolume;
    localStorage.setItem("minmaxMusicVolume", String(nextVolume));
  }

  updatePlayerUi();
}

function updateProgress() {
  const duration = musicAudio.duration || 0;
  const currentTime = musicAudio.currentTime || 0;
  const progress = duration ? Math.min((currentTime / duration) * 100, 100) : 0;

  musicProgress.style.width = `${progress}%`;
  currentTimeLabel.textContent = formatTime(currentTime);
  durationTimeLabel.textContent = formatTime(duration);
}

function unlockAudioOnce(event) {
  if (event.target.closest(".player-controls")) {
    return;
  }

  if (musicAudio.paused) {
    playAudio();
  }

  window.removeEventListener("pointerdown", unlockAudioOnce);
}

function resizeParticles() {
  const ratio = window.devicePixelRatio || 1;
  particlesCanvas.width = window.innerWidth * ratio;
  particlesCanvas.height = window.innerHeight * ratio;
  particlesCanvas.style.width = `${window.innerWidth}px`;
  particlesCanvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.max(36, Math.floor(window.innerWidth / 24));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: Math.random() * 2.2 + 0.7,
    speed: Math.random() * 0.34 + 0.08,
    alpha: Math.random() * 0.48 + 0.18
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles.forEach((particle) => {
    particle.y -= particle.speed;
    particle.x += Math.sin(particle.y * 0.01) * 0.08;

    if (particle.y < -10) {
      particle.y = window.innerHeight + 10;
      particle.x = Math.random() * window.innerWidth;
    }

    ctx.beginPath();
    ctx.fillStyle = `rgba(167, 139, 250, ${particle.alpha})`;
    ctx.shadowColor = "rgba(96, 165, 250, 0.8)";
    ctx.shadowBlur = 12;
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });

  requestAnimationFrame(drawParticles);
}

updateClock();
setInterval(updateClock, 1000);
updateDiscordStatus();
setInterval(updateDiscordStatus, 30000);
typeTerminal();
resizeParticles();
drawParticles();
musicAudio.volume = Math.min(Math.max(lastVolume, 0), 1);
volumeControl.value = Math.round(musicAudio.volume * 100);
updatePlayerUi();
playAudio();

window.addEventListener("mousemove", moveCursorGlow);
window.addEventListener("mouseleave", hideCursorGlow);
window.addEventListener("resize", resizeParticles);
window.addEventListener("pointerdown", unlockAudioOnce);
playToggle.addEventListener("click", toggleAudio);
muteToggle.addEventListener("click", toggleMute);
volumeControl.addEventListener("input", updateVolume);
musicAudio.addEventListener("loadedmetadata", updateProgress);
musicAudio.addEventListener("timeupdate", updateProgress);
musicAudio.addEventListener("play", updatePlayerUi);
musicAudio.addEventListener("pause", updatePlayerUi);
window.lucide?.createIcons();
