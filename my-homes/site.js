const $ = (id) => document.getElementById(id);

// Stars, in the same places as the app draws them.
for (const sky of document.querySelectorAll(".stars")) {
  for (let i = 0; i < 40; i++) {
    const star = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    star.setAttribute("cx", (((i * 73 + 19) % 101) / 101) * 100 + "%");
    star.setAttribute("cy", (((i * 47 + 11) % 97) / 97) * 78 + "%");
    star.setAttribute("r", (i % 3) * 0.5 + 0.8);
    star.setAttribute("fill", "#ffffffb0");
    sky.append(star);
  }
}

// The moon: a real 3, 2, 2 schedule. 0 is Mum's and 1 is Dad's.
const nights = [0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1];
const homes = [{ name: "Mum's", emoji: "🦊" }, { name: "Dad's", emoji: "🐻" }];
const days = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];
let night = 0;
const at = (n) => nights[n % nights.length];

function stay() {
  let left = 1;
  while (at(night + left) === at(night)) left++;
  return { left, here: homes[at(night)], next: homes[1 - at(night)] };
}

function draw() {
  const { left, here, next } = stay();
  $("count").textContent = left;
  $("sleeps").textContent = (left === 1 ? "sleep at " : "sleeps at ") + here.name;
  $("then").textContent = (left === 1 ? "Tomorrow: " : "Then ") + next.name;
  $("tonight").style.setProperty("--home", at(night) ? "var(--dad)" : "var(--mum)");
  $("h0").classList.toggle("on", at(night) === 0);
  $("h1").classList.toggle("on", at(night) === 1);
  $("week").replaceChildren(...days.map((_, i) => {
    const li = document.createElement("li");
    const home = at(night + i);
    li.className = home ? "d" : "";
    li.append(days[(night + i) % 7]);
    const face = document.createElement("span");
    face.textContent = homes[home].emoji;
    face.setAttribute("role", "img");
    face.setAttribute("aria-label", homes[home].name);
    li.append(face);
    return li;
  }));
}
$("moon").addEventListener("click", () => { night++; draw(); });
draw();

// Only voices built into the visitor's own device are used, so nothing is sent anywhere.
if ("speechSynthesis" in window) {
  const localVoice = () => {
    const voices = speechSynthesis.getVoices().filter((v) => v.localService && v.lang.startsWith("en"));
    return voices.find((v) => v.lang === "en-GB") || voices[0];
  };
  const showButton = () => { $("hear").hidden = !localVoice(); };
  showButton();
  speechSynthesis.addEventListener?.("voiceschanged", showButton);
  $("hear").addEventListener("click", () => {
    const { left, here, next } = stay();
    const words = new SpeechSynthesisUtterance(left === 1
      ? `Last sleep at ${here.name} tonight. Tomorrow, ${next.name}.`
      : `${left} more sleeps at ${here.name}, then ${next.name}.`);
    words.voice = localVoice();
    words.lang = words.voice.lang;
    words.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(words);
  });
}

// The child's choice of picture.
const pictures = {
  Stars: ["#121238", "#6b45c2", []],
  Space: ["#0d0521", "#4d1f6b", ["🪐", "🚀", "🛸", "☄️", "👩‍🚀"]],
  Sea: ["#052452", "#006b8c", ["🐠", "🐙", "🐡", "🐬", "🐚"]],
  Forest: ["#0a2929", "#1a6642", ["🦉", "🍃", "🦋", "🌲", "🍄"]],
  Snow: ["#1f3366", "#5478a6", ["❄️", "☁️", "❄️", "⛄️", "🐧"]],
  Sunset: ["#401a59", "#c24f3d", ["☁️", "🎈", "🐦", "🎈", "☁️"]],
};
const spots = [[13, 15], [87, 21], [11, 36], [89, 58], [12, 60]];
function show(name) {
  const [top, bottom, faces] = pictures[name];
  $("phone").style.setProperty("--a", top);
  $("phone").style.setProperty("--b", bottom);
  $("deco").replaceChildren(...faces.map((face, i) => {
    const el = document.createElement("span");
    el.textContent = face;
    el.style.left = spots[i][0] + "%";
    el.style.top = spots[i][1] + "%";
    return el;
  }));
}
for (const name of Object.keys(pictures)) {
  const label = document.createElement("label");
  const input = Object.assign(document.createElement("input"), { type: "radio", name: "picture", checked: name === "Sea" });
  const text = document.createElement("span");
  text.textContent = name;
  input.addEventListener("change", () => show(name));
  label.append(input, text);
  $("pick").lastElementChild.append(label);
}
show("Sea");
