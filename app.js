
const SUPABASE_URL = "https://yzgtdfsvxezrabgqtnck.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_AlsR9NECm-vBYjNfuhQZuw_JdmOlUoo";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

const el = id => document.getElementById(id);

async function login() {
  const email = el("email").value.trim();
  const password = el("password").value;

  const {data,error} = await db.auth.signInWithPassword({
    email,password
  });

  if(error) return notify(error.message);

  start(data.user);
}

async function register() {
  const email = el("email").value.trim();
  const password = el("password").value;

  const {data,error} = await db.auth.signUp({
    email,password
  });

  if(error) return notify(error.message);

  if(data.session) {
    start(data.user);
  } else {
    notify("Check your email to confirm your account.");
  }
}

function start(user) {
  el("auth").hidden = true;
  el("dashboard").hidden = false;
  el("accountName").textContent = user.email;
  loadTikTokStatus();
}

function notify(message) {
  const box = el("notice");
  box.textContent = message;
  box.style.display = "block";

  setTimeout(() => {
    box.style.display = "none";
  },3500);
}

function serviceInfo(name) {
  notify(name + ": This feature needs a supported API integration.");
}

function showPage(page) {
  el("videos").hidden = page !== "videos";
  document.querySelector(".services").hidden = page === "videos";
  document.querySelector(".welcome").hidden = page === "videos";
  if(page === "videos") loadVideos();
}

async function getToken() {
  const {data} = await db.auth.getSession();
  return data.session?.access_token;
}

async function loadTikTokStatus() {
  const token = await getToken();
  if(!token) return;

  try {
    const response = await fetch("/api/tiktok/status",{
      headers:{Authorization:"Bearer "+token}
    });

    const result = await response.json();

    if(result.connected) {
      notify("TikTok account connected!");
    }
  } catch(error) {
    console.error(error);
  }
}

async function loadVideos() {
  const token = await getToken();
  if(!token) return;

  el("videoList").textContent = "Loading videos...";

  try {
    const response = await fetch("/api/tiktok/videos",{
      headers:{Authorization:"Bearer "+token}
    });

    const result = await response.json();

    if(!response.ok) throw Error(result.error);

    el("videoList").innerHTML = "";

    result.videos.forEach(video => {
      const card = document.createElement("div");
      card.className = "service";

      const title = document.createElement("h3");
      title.textContent = video.title || video.video_description || "TikTok video";

      card.appendChild(title);
      el("videoList").appendChild(card);
    });

    if(!result.videos.length) {
      el("videoList").textContent = "No videos found.";
    }

  } catch(error) {
    el("videoList").textContent = error.message;
  }
}

async function logout() {
  await db.auth.signOut();
  location.reload();
}

db.auth.getSession().then(({data}) => {
  if(data.session) start(data.session.user);
});
