const $ = (id) => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)");
const svg = (tag, attrs) => {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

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
  if (!sky.classList.contains("twinkly")) continue;
  // Brighter four pointed stars that twinkle, between the dots, as in the app.
  for (let i = 0; i < 16; i++) {
    const spot = svg("svg", {
      x: (((i * 61 + 37) % 103) / 103) * 100 + "%",
      y: (((i * 29 + 53) % 89) / 89) * 70 + "%",
      overflow: "visible",
    });
    const r = 4 + (i % 3) * 1.5;
    const t = r * 0.28;
    const twinkle = svg("path", {
      class: "tw",
      d: `M0 ${-r}Q${t} ${-t} ${r} 0Q${t} ${t} 0 ${r}Q${-t} ${t} ${-r} 0Q${-t} ${-t} 0 ${-r}Z`,
    });
    twinkle.style.animationDuration = (2.4 + (i % 5) * 0.7).toFixed(1) + "s";
    twinkle.style.animationDelay = -((i * 0.9) % 5).toFixed(1) + "s";
    spot.append(twinkle);
    sky.append(spot);
  }
}

// A shooting star every 9 seconds, and one whenever the sky is tapped.
const lanes = [[0.15, 0.06], [0.55, 0.04], [0.35, 0.12]];
let lane = 0;
function shoot(x, y) {
  if (still.matches) return;
  const sky = $("tonight").getBoundingClientRect();
  const [lx, ly] = lanes[lane++ % lanes.length];
  const star = $("shoot");
  star.style.setProperty("--x", (x ?? sky.width * lx) + "px");
  star.style.setProperty("--y", (y ?? sky.height * ly) + "px");
  star.classList.remove("go");
  void star.offsetWidth;
  star.classList.add("go");
}
setInterval(() => { if (!document.hidden) shoot(); }, 9000);
setTimeout(shoot, 1500);
$("tonight").addEventListener("click", (e) => {
  if (e.target.closest("button, a")) return;
  const sky = $("tonight").getBoundingClientRect();
  shoot(e.clientX - sky.left - 140, e.clientY - sky.top - 60);
});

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
  if ($("count").textContent !== String(left)) {
    $("count").textContent = left;
    $("count").classList.remove("roll");
    void $("count").offsetWidth;
    $("count").classList.add("roll");
  }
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
  // On the last night before a swap, the little car drives once to tomorrow's home.
  if (left === 1) setTimeout(drive, 550);
  else { clearTimeout(parkTimer); $("car").hidden = true; }
}

// The swap car: tomorrow's colour, from tonight's house to just in front of tomorrow's.
const car = $("car");
let trip, parkTimer;
function spots() {
  const box = car.parentElement.getBoundingClientRect();
  const from = $(at(night) ? "h1" : "h0").getBoundingClientRect();
  const to = $(at(night) ? "h0" : "h1").getBoundingClientRect();
  const w = car.offsetWidth;
  const centre = (r) => r.left + r.width / 2 - box.left - w / 2;
  const goingLeft = to.left < from.left;
  return { start: centre(from), end: centre(to) + (goingLeft ? 0.3 : -0.3) * to.width, goingLeft };
}
function park() {
  if (car.hidden) return;
  car.style.left = spots().end + "px";
}
function drive() {
  if (stay().left !== 1) return;
  car.hidden = false;
  car.style.setProperty("--car", at(night + 1) ? "#2ea1a5" : "#9d7bf0");
  const { start, end, goingLeft } = spots();
  car.classList.toggle("left", goingLeft);
  car.style.left = end + "px";
  trip?.cancel();
  clearTimeout(parkTimer);
  if (still.matches) return;
  car.classList.add("driving");
  trip = car.animate([
    { transform: `translateX(${start - end}px)`, opacity: 0 },
    { transform: `translateX(${(start - end) * 0.97}px)`, opacity: 1, offset: 0.1 },
    { transform: "translateX(0)", opacity: 1 },
  ], { duration: 4500, easing: "ease-in-out" });
  parkTimer = setTimeout(() => car.classList.remove("driving"), 4500);
}
car.addEventListener("click", () => { if (!car.classList.contains("driving")) drive(); });
addEventListener("resize", park);
document.addEventListener("visibilitychange", () => { if (!document.hidden) drive(); });

$("moon").addEventListener("click", () => {
  night++;
  draw();
  const moon = $("moon");
  moon.classList.remove("wobble");
  void moon.offsetWidth;
  moon.classList.add("wobble");
});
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

// The child's choice of background: plain colours with star dots, the same as the app.
const backgrounds = {
  Night: ["#121238", "#6b45c2"],
  Red: ["#540a17", "#d13338"],
  Orange: ["#611f08", "#e8731f"],
  Yellow: ["#664205", "#dba31a"],
  Green: ["#083d1f", "#33994d"],
  Blue: ["#0a2166", "#2e80e6"],
  Pink: ["#610f47", "#eb66a8"],
};
function show(name) {
  const [top, bottom] = backgrounds[name];
  $("phone").style.setProperty("--a", top);
  $("phone").style.setProperty("--b", bottom);
}
for (const [name, [top, bottom]] of Object.entries(backgrounds)) {
  const label = document.createElement("label");
  const input = Object.assign(document.createElement("input"), { type: "radio", name: "background", checked: name === "Night" });
  const text = document.createElement("span");
  text.textContent = name;
  label.style.setProperty("--a", top);
  label.style.setProperty("--b", bottom);
  input.addEventListener("change", () => show(name));
  label.append(input, text);
  $("pick").lastElementChild.append(label);
}
show("Night");
