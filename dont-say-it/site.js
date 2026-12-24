const $ = (id) => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

// The garage: the same steps as the app, with three players.
const pictures = [
  ["pizza", "pizza"], ["giraffe", "giraffe"], ["rocket", "rocket"], ["dinosaur", "dinosaur"],
  ["ice-cream", "ice cream"], ["penguin", "penguin"], ["tractor", "tractor"], ["rainbow", "rainbow"],
  ["unicorn", "unicorn"], ["snowman", "snowman"],
];
const players = [
  { name: "Fox", pic: "avatar-fox", colour: "#6b45c2", roof: "#9d7bf0" },
  { name: "Panda", pic: "avatar-panda", colour: "#007378", roof: "#2ea1a5" },
  { name: "Unicorn", pic: "avatar-unicorn", colour: "#2161c7", roof: "#5a8ff0" },
];
let turn = 0, step = "ready", picture = -1;
const door = $("door"), scene = $("top");

function show(index) {
  picture = index;
  $("pic").src = `pics/${pictures[index][0]}.svg`;
  $("word").textContent = pictures[index][1];
}

function surprise() {
  let next;
  do { next = Math.floor(Math.random() * pictures.length); } while (next === picture);
  show(next);
  go("looking");
}

function go(next) {
  step = next;
  const p = players[turn];
  scene.style.setProperty("--player", p.colour);
  document.querySelector(".roof").style.setProperty("--roof", p.roof);
  document.querySelector(".window img").src = `pics/${p.pic}.svg`;
  door.classList.toggle("up", step === "looking" || step === "shown");
  door.classList.remove("peek");
  $("sign").textContent = step === "hidden" ? "shh" : "?";
  $("sign").classList.toggle("small", step === "hidden");
  const words = {
    ready: `${p.name}'s turn!`,
    looking: `Only ${p.name} looks!`,
    hidden: "Describe it. Don't say it!",
    shown: `Got it! It's ${pictures[picture]?.[1]}.`,
  };
  $("say").textContent = words[step];
  $("seen").textContent = step === "looking" || step === "shown" ? `The picture is ${pictures[picture][1]}` : "";
  const b = $("buttons");
  b.replaceChildren();
  const add = (label, main, action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    if (main) button.className = "main";
    if (action) button.addEventListener("click", action);
    b.append(button);
    return button;
  };
  if (step === "ready") { add("Pick", false, surprise); add("Surprise!", true, surprise); }
  if (step === "looking") { add("Change", false, surprise); add("Hide!", true, () => go("hidden")); }
  if (step === "hidden") { peekButton(add("Peek", false)); add("Got it!", true, () => { go("shown"); celebrate(); }); }
  if (step === "shown") add("Next!", true, () => { turn = (turn + 1) % players.length; go("ready"); });
}

// Hold to lift the door. It shuts when the finger lets go or slides off.
function peekButton(button) {
  const up = () => { door.classList.add("peek"); button.classList.add("held"); };
  const down = () => { door.classList.remove("peek"); button.classList.remove("held"); };
  button.addEventListener("pointerdown", (e) => { button.setPointerCapture(e.pointerId); up(); });
  button.addEventListener("pointermove", (e) => {
    const r = button.getBoundingClientRect();
    const inside = e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12;
    if (button.hasPointerCapture(e.pointerId)) inside ? up() : down();
  });
  for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(end, down);
  button.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); up(); } });
  button.addEventListener("keyup", down);
  button.addEventListener("blur", down);
}

// Stars and confetti, as in the app.
function celebrate() {
  if (still) return;
  const canvas = $("confetti"), ctx = canvas.getContext("2d");
  const scale = devicePixelRatio || 1;
  canvas.width = canvas.offsetWidth * scale;
  canvas.height = canvas.offsetHeight * scale;
  const colours = ["#ffe89e", "#ffffff", "#6b45c2", "#2ea1a5", "#c22e73", "#3a9b5c", "#ffd159"];
  const start = performance.now();
  function star(x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2, d = i % 2 ? r * 0.48 : r;
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.fill();
  }
  function frame(now) {
    const t = (now - start) / 1000;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (t > 2.2) return;
    ctx.globalAlpha = Math.max(0, 1 - t / 2.2);
    for (let i = 0; i < 60; i++) {
      const angle = ((i * 137.5) % 360) * (Math.PI / 180);
      const speed = 180 + ((i * 53) % 180);
      const x = canvas.offsetWidth / 2 + Math.cos(angle) * speed * t;
      const y = canvas.offsetHeight * 0.4 + Math.sin(angle) * speed * t * 0.8 + 420 * t * t;
      ctx.fillStyle = colours[i % colours.length];
      if (i % 3 === 0) star(x, y, 9);
      else ctx.fillRect(x - 5, y - 3, 10, 6);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// The door shuts if the page is hidden, as the app does.
document.addEventListener("visibilitychange", () => door.classList.remove("peek"));

show(0);
go("ready");

// The 12 animals, each on a player colour.
const animalColours = ["#6b45c2", "#007378", "#2161c7", "#c22e73", "#21783d", "#bf382b"];
const animals = ["fox", "bear", "panda", "rabbit", "lion", "tiger", "dog", "cat", "frog", "penguin", "unicorn", "koala"];
document.querySelector(".animals").replaceChildren(...animals.map((name, i) => {
  const li = document.createElement("li");
  li.style.background = animalColours[i % animalColours.length];
  const img = document.createElement("img");
  img.src = `pics/avatar-${name}.svg`;
  img.alt = "";
  li.append(img);
  return li;
}));

// A few pictures from each level.
const rows = {
  easy: ["pizza", "giraffe", "rocket", "ice-cream", "penguin", "tractor"],
  tricky: ["telescope", "volcano", "jellyfish", "parachute", "boomerang", "flamingo"],
};
for (const [level, names] of Object.entries(rows)) {
  $(level).replaceChildren(...names.map((name) => {
    const span = document.createElement("span");
    const img = document.createElement("img");
    img.src = `pics/${name}.svg`;
    img.alt = name;
    span.append(img);
    return span;
  }));
}
