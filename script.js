const fishField = document.getElementById("fishField");
const bubbleField = document.getElementById("bubbleField");
const clock = document.getElementById("clock");
const visits = document.getElementById("visits");
const discordButton = document.getElementById("discordButton");
const toast = document.getElementById("toast");

const fish = [
  { src: "assets/fish-silver.png", size: 132, top: "9%", duration: 34, delay: -6, reverse: false },
  { src: "assets/fish-orange.png", size: 92, top: "24%", duration: 41, delay: -19, reverse: true },
  { src: "assets/fish-blue.png", size: 116, top: "58%", duration: 38, delay: -12, reverse: false },
  { src: "assets/fish-silver.png", size: 76, top: "76%", duration: 47, delay: -31, reverse: true },
  { src: "assets/fish-orange.png", size: 68, top: "89%", duration: 44, delay: -24, reverse: false }
];

fish.forEach((item) => {
  const wrapper = document.createElement("div");
  wrapper.className = "fish";
  wrapper.style.setProperty("--size", `${item.size}px`);
  wrapper.style.setProperty("--top", item.top);
  wrapper.style.setProperty("--duration", `${item.duration}s`);
  wrapper.style.setProperty("--delay", `${item.delay}s`);
  wrapper.style.setProperty("--flip", item.reverse ? "-1" : "1");
  if (item.reverse) {
    wrapper.style.animationDirection = "reverse";
  }

  const image = document.createElement("img");
  image.src = item.src;
  image.alt = "";
  image.loading = "lazy";
  wrapper.appendChild(image);
  fishField.appendChild(wrapper);
});

const bubbles = [
  { left: "4%", size: 58, duration: 18, delay: -2, drift: "34px", opacity: 0.55 },
  { left: "12%", size: 28, duration: 22, delay: -11, drift: "-28px", opacity: 0.42 },
  { left: "19%", size: 82, duration: 26, delay: -7, drift: "46px", opacity: 0.5 },
  { left: "27%", size: 36, duration: 15, delay: -5, drift: "18px", opacity: 0.38 },
  { left: "34%", size: 66, duration: 24, delay: -16, drift: "-38px", opacity: 0.46 },
  { left: "43%", size: 24, duration: 13, delay: -3, drift: "22px", opacity: 0.34 },
  { left: "51%", size: 74, duration: 29, delay: -21, drift: "40px", opacity: 0.5 },
  { left: "59%", size: 32, duration: 17, delay: -9, drift: "-24px", opacity: 0.42 },
  { left: "67%", size: 92, duration: 31, delay: -14, drift: "52px", opacity: 0.52 },
  { left: "76%", size: 30, duration: 14, delay: -6, drift: "16px", opacity: 0.36 },
  { left: "83%", size: 62, duration: 21, delay: -18, drift: "-42px", opacity: 0.48 },
  { left: "91%", size: 44, duration: 25, delay: -4, drift: "30px", opacity: 0.44 },
  { left: "96%", size: 78, duration: 28, delay: -23, drift: "-36px", opacity: 0.5 }
];

bubbles.forEach((bubble) => {
  const element = document.createElement("div");
  element.className = "bubble";
  element.style.setProperty("--left", bubble.left);
  element.style.setProperty("--size", `${bubble.size}px`);
  element.style.setProperty("--duration", `${bubble.duration}s`);
  element.style.setProperty("--delay", `${bubble.delay}s`);
  element.style.setProperty("--drift", bubble.drift);
  element.style.setProperty("--opacity", bubble.opacity);
  bubbleField.appendChild(element);
});

function tick() {
  clock.textContent = new Date().toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

tick();
setInterval(tick, 1000);

const counterBase = "https://countapi.mileshilliard.com/api/v1";
const totalKey = "webrch-visits-2026-d41f";
const seenPrefix = "webrch-seen-2026-d41f-";

function hashIp(ip) {
  let hash = 2166136261;
  for (let i = 0; i < ip.length; i += 1) {
    hash ^= ip.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

async function getVisitorIp() {
  const response = await fetch("https://ipwho.is/", { cache: "no-store" });
  const data = await response.json();
  if (!data.success || !data.ip) {
    throw new Error("IP unavailable");
  }
  return data.ip;
}

async function updateVisits(action) {
  try {
    const response = await fetch(`${counterBase}/${action}/${totalKey}`, { cache: "no-store" });
    const data = await response.json();
    visits.textContent = new Intl.NumberFormat("ru-RU").format(Number(data.value));
  } catch (error) {
    const local = Number(localStorage.getItem("webrch-visits") || 0);
    visits.textContent = new Intl.NumberFormat("ru-RU").format(local);
  }
}

async function countVisit() {
  try {
    const ip = await getVisitorIp();
    const seenKey = `${seenPrefix}${hashIp(ip)}`;
    const seenResponse = await fetch(`${counterBase}/get/${seenKey}`, { cache: "no-store" });
    if (seenResponse.status === 404) {
      await fetch(`${counterBase}/hit/${seenKey}`, { cache: "no-store" });
      await updateVisits("hit");
    } else {
      await updateVisits("get");
    }
  } catch (error) {
    if (localStorage.getItem("webrch-seen") === "1") {
      await updateVisits("get");
    } else {
      localStorage.setItem("webrch-seen", "1");
      await updateVisits("hit");
    }
  }
}

countVisit();

let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

async function copyDiscord() {
  const value = discordButton.dataset.copy;

  try {
    await navigator.clipboard.writeText(value);
    showToast(`${value} скопирован`);
  } catch (error) {
    const input = document.createElement("textarea");
    input.value = value;
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    input.remove();
    showToast(`${value} скопирован`);
  }
}

discordButton.addEventListener("click", copyDiscord);
