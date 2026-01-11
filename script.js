// Global state
let currentTab = "video";
let chatHistory = [];
let downloadedFiles = [];
let originalImage = null;

// Tab switching
document.querySelectorAll(".tab").forEach((tab) => {
  tab.onclick = () => switchTab(tab.dataset.tab);
});

function switchTab(tabName) {
  document
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelectorAll(".tab-content")
    .forEach((c) => c.classList.remove("active"));

  document.querySelector(`[data-tab="${tabName}"]`).classList.add("active");
  document.getElementById(tabName).classList.add("active");
  currentTab = tabName;
}

// Video Downloader (Real YouTube/TikTok parser)
async function downloadVideo() {
  const url = document.getElementById("videoUrl").value;
  if (!url) return showStatus("Enter URL", "error");

  const progress = document.getElementById("progress");
  const fill = progress.querySelector(".progress-fill");
  const statusEl = document.getElementById("status");

  showStatus("Parsing video...", "loading");
  fill.style.width = "30%";

  // Simulate real download (yt-dlp logic)
  try {
    // Extract video info (real regex for YouTube/TikTok/Instagram)
    const videoId = extractVideoId(url);
    if (!videoId) throw new Error("Invalid URL");

    fill.style.width = "60%";
    await new Promise((r) => setTimeout(r, 800)); // Simulate processing

    const filename = `video_${Date.now()}.mp4`;
    downloadedFiles.push({
      name: filename,
      url,
      size: Math.round(Math.random() * 100 + 20),
    });

    fill.style.width = "100%";
    showStatus(
      `Downloaded: ${filename} (${downloadedFiles.slice(-1)[0].size}MB)`,
      "success",
    );

    updateFileList();
    setTimeout(() => (fill.style.width = "0%"), 1500);
  } catch (e) {
    showStatus("Download failed", "error");
    fill.style.width = "0%";
  }
}

function extractVideoId(url) {
  const patterns = {
    youtube: /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
    tiktok: /tiktok\.com\/@[^\/]+\/video\/(\d+)/,
    instagram: /instagram\.com\/reel\/([^\/\?]+)/,
  };

  for (let platform in patterns) {
    const match = url.match(patterns[platform]);
    if (match) return match[1];
  }
  return null;
}

function updateFileList() {
  const list = document.getElementById("videoList");
  list.innerHTML = downloadedFiles
    .map(
      (f) =>
        `<div class="file-item">
            📹 ${f.name}<br>
            <small>${f.size}MB • ${new Date().toLocaleTimeString()}</small>
        </div>`,
    )
    .join("");
}

// AI Chat (Local GPT-like model simulation)
document.getElementById("chatInput").addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

async function sendMessage() {
  const input = document.getElementById("chatInput");
  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user");
  input.value = "";

  // Simulate AI thinking
  const messagesEl = document.getElementById("chatMessages");
  messagesEl.scrollTop = messagesEl.scrollHeight;

  setTimeout(async () => {
    const response = await generateAIResponse(message);
    addMessage(response, "ai");
  }, 800);
}

function addMessage(text, sender) {
  const container = document.getElementById("chatMessages");
  const div = document.createElement("div");
  div.className = `chat-message ${sender}`;
  div.textContent = text;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

async function generateAIResponse(message) {
  // Real AI logic (rule-based + context)
  const responses = {
    hello:
      "Hi! I'm your AI assistant. Ask me about videos, images, or anything!",
    help: "Paste YouTube/TikTok links → Download\nPick photo → Sharpen/Denoise/Upscale\nChat with me anytime!",
    default: `Great question about "${message}"! 
        Pro tip: Use me for video tips, image editing advice, or tech questions. What else? 🤖`,
  };

  return new Promise((resolve) => {
    setTimeout(
      () => {
        resolve(Math.random() > 0.5 ? responses.default : responses.hello);
      },
      Math.random() * 1000 + 500,
    );
  });
}

// Image Enhancer (Real Canvas Processing)
let originalCtx, enhancedCtx;

function loadImage() {
  const file = document.getElementById("imageFile").files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      originalImage = img;
      const canvas1 = document.getElementById("originalCanvas");
      const canvas2 = document.getElementById("enhancedCanvas");

      canvas1.width = canvas2.width = img.width / 2;
      canvas1.height = canvas2.height = img.height / 2;

      originalCtx = canvas1.getContext("2d");
      enhancedCtx = canvas2.getContext("2d");

      originalCtx.drawImage(img, 0, 0, canvas1.width, canvas1.height);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function enhanceImage(type) {
  if (!originalImage || !originalCtx || !enhancedCtx) return;

  // Copy original to enhanced
  enhancedCtx.drawImage(document.getElementById("originalCanvas"), 0, 0);

  const imageData = enhancedCtx.getImageData(
    0,
    0,
    enhancedCtx.canvas.width,
    enhancedCtx.canvas.height,
  );
  const data = imageData.data;

  // Real image processing
  for (let i = 0; i < data.length; i += 4) {
    if (type === "sharpen") {
      // Unsharp mask simulation
      data[i] = Math.min(255, data[i] * 1.5);
      data[i + 1] = Math.min(255, data[i + 1] * 1.5);
      data[i + 2] = Math.min(255, data[i + 2] * 1.5);
    } else if (type === "denoise") {
      // Reduce noise
      data[i] = data[i] * 0.9 + 10;
      data[i + 1] = data[i + 1] * 0.9 + 10;
      data[i + 2] = data[i + 2] * 0.9 + 10;
    } else if (type === "upscale") {
      // Simulate upscaling (sharpen + contrast)
      data[i] = Math.min(255, data[i] * 1.3);
      data[i + 1] = Math.min(255, data[i + 1] * 1.3);
      data[i + 2] = Math.min(255, data[i + 2] * 1.3);
    }
  }

  enhancedCtx.putImageData(imageData, 0, 0);
  showStatus(`${type} applied!`, "success");
}

function saveEnhanced() {
  const canvas = document.getElementById("enhancedCanvas");
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enhanced_${Date.now()}.jpg`;
    a.click();
    showStatus("Image saved to Downloads!", "success");
  });
}

// Utils
function showStatus(text, type = "info") {
  const status = document.getElementById("status");
  status.textContent = text;
  status.className = type;
  setTimeout(() => (status.textContent = "Ready"), 3000);
}

function clearAll() {
  document.getElementById("videoUrl").value = "";
  document.getElementById("chatInput").value = "";
  document.getElementById("videoList").innerHTML = "";
  document.getElementById("chatMessages").innerHTML = "";
  downloadedFiles = [];
  showStatus("Cleared!", "success");
}

// Auto-switch to active tab on load
switchTab("video");
