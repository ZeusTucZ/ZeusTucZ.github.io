// All visual examples run locally. The Signal Lab and agent-eval figures below
// come from the linked public reports. Other interactions illustrate workflows.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function choices(root, label, labels, choose) {
  const group = document.createElement("div");
  group.className = "choices";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", label);
  labels.forEach((name, i) => {
    const button = document.createElement("button");
    button.textContent = name;
    button.onclick = () => {
      for (const b of group.children) b.setAttribute("aria-pressed", String(b === button));
      choose(i);
    };
    group.append(button);
  });
  root.append(group);
  group.children[0].click();
}
const cap = (text) => '<div class="cap">' + text + "</div>";
const range = (label, value) =>
  '<label class="range">' + label + ' <input type="range" value="' + value + '" min="0" max="100"></label>';
// Average waits in seconds per arrival. Source: the project's published
// Team submission and Follow-up benchmark tables.
function comparisons(root) {
  const block = document.createElement("div");
  block.className = "bench";
  block.innerHTML =
    '<label>Mean wait per arrival <select><option>All peak hours</option><option>Morning</option><option>Midday</option><option>Afternoon</option></select></label><div aria-live="polite"></div>';
  root.after(block);
  const select = block.querySelector("select");
  const rows = [
    ["Fixed", [103.75, 34.54, 156.19, 113.72]],
    ["Greedy", [41.09, 34.56, 38.33, 49.37]],
    ["Hill climbing", [47.7, 33.95, 37.17, 69.65]],
    ["Lagged greedy", [78.32, 34.62, 105.4, 90.39]],
  ];
  select.onchange = () => {
    block.querySelector("div").innerHTML = rows
      .map(([name, values]) => {
        const v = values[select.selectedIndex];
        return (
          "<div><span>" +
          name +
          "</span><b>" +
          v.toFixed(2) +
          ' s</b><i style="width:' +
          v / 1.6 +
          '%"></i></div>'
        );
      })
      .join("");
  };
  select.onchange();
}
function signal(root) {
  if (root.closest("dialog")) comparisons(root);
  root.innerHTML =
    '<canvas width="1080" height="760" aria-label="Illustrative top-down intersection"></canvas><button class="freeze"></button><div class="metric" aria-live="polite"></div>';
  const canvas = root.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  let policy = 0,
    time = 0,
    paused = reduced.matches,
    inSight = false,
    raf = 0,
    last = 0;
  const control = root.querySelector(".freeze");
  const colors = ["#f2eee5", "#f66025", "#85bffa", "#e6cd85", "#f0f2f3", "#82c9b0"];
  const tile = document.createElement("canvas");
  tile.width = 1080;
  tile.height = 760;
  const bg = tile.getContext("2d");
  function rect(c, x, y, w, h, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function start(c) {
    c.translate(540, 380);
    c.rotate(-0.32);
  }
  bg.fillStyle = "#303c49";
  bg.fillRect(0, 0, 1080, 760);
  start(bg);
  for (let i = 0; i < 4; i++) {
    bg.rotate(Math.PI / 2);
    rect(bg, 139, 139, 620, 620, 52, "#879ca2");
    rect(bg, 149, 149, 620, 620, 44, "#526e6d");
    for (let j = 0; j < 4; j++) {
      let x = 217 + (j % 2) * 226,
        y = 218 + Math.floor(j / 2) * 206;
      rect(bg, x + 15, y + 27, 190, 173, 8, "#213943");
      rect(bg, x, y, 190, 173, 8, "#667c87");
      rect(bg, x + 11, y + 11, 168, 151, 4, "#596e7d");
      for (let k = 0; k < 3; k++) rect(bg, x + 28 + k * 35, y + 28, 26, 50, 2, "#455e70");
      rect(bg, x + 85, y + 103, 70, 28, 4, "#768991");
    }
    for (let j = 0; j < 14; j++) {
      const x = j < 7 ? 181 : 231 + 64 * (j - 7),
        y = j < 7 ? 197 + 65 * j : 183,
        r = 17 + ((j * 17 + i * 7) % 10);
      rect(bg, x - r + 8, y - r + 8, r * 2, r * 2, r, "#294650");
      rect(bg, x - r, y - r, r * 2, r * 2, r, ["#659984", "#7b9d79", "#537e70"][j % 3]);
      rect(bg, x - r + 4, y - r + 3, r * 1.34, r * 1.34, r * 0.67, "#ffffff14");
    }
    rect(bg, -130, -700, 3, 510, 0, "#ced5d4");
    rect(bg, 0, -700, 5, 513, 0, "#f6c577");
    for (let k = 0; k < 10; k++)
      for (const side of [-1, 1]) rect(bg, side * 66, -215 - k * 55, 3, 28, 0, "#c6cdd2");
    for (let k = 0; k < 14; k++) rect(bg, -122 + k * 18, -170, 9, 34, 1, "#e7e8dc");
    rect(bg, -128, -187, 125, 5, 1, "#e7e8dc");
  }
  // The animated junction is a schematic. Policy changes affect the illustrative
  // split only. Reported waits are independent outputs from the Python model.
  let lanes;
  function reset() {
    time = 0;
    lanes = Array.from({ length: 8 }, (_, l) =>
      Array.from({ length: 12 }, (_, j) => ({ y: -224 - j * (83 + (l % 4) * 12), id: j, v: 0 })),
    );
    for (let j = 0; j < 130; j++) advance(1 / 60);
  }
  function greenAt(i) {
    const split = [8, 9.6, 8.9, 8.4][policy];
    const t = time % 16;
    return i % 2 === 0 ? t < split - 2.6 : t >= split && t < 13.4;
  }
  function advance(dt) {
    time += dt;
    for (const [n, lane] of lanes.entries()) {
      const go = greenAt(Math.floor(n / 2));
      let ahead = Infinity;
      for (const car of lane) {
        const line = go || car.y > -224 ? Infinity : -224;
        const target = Math.min(ahead - 80, line);
        car.v = Math.min(193, car.v + dt * 142, Math.max(0, (target - car.y) * 2.6));
        car.y = Math.min(car.y + car.v * dt, target);
        ahead = car.y;
      }
      if (lane[0].y > 720) {
        const car = lane.shift();
        car.y = Math.min(-730, ahead - 104 - 17 * (car.id % 3));
        lane.push(car);
      }
    }
  }
  function paint() {
    ctx.drawImage(tile, 0, 0);
    ctx.save();
    start(ctx);

    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      const green = greenAt(i);
      rect(ctx, -155, -196, 26, 65, 9, "#141d26");
      for (let k = 0; k < 2; k++) {
        ctx.fillStyle = (k === 1) === green ? (green ? "#46ffae" : "#ff5d45") : "#4a5357";
        ctx.beginPath();
        ctx.arc(-142, -178 + 29 * k, 8, 0, 7);
        ctx.fill();
      }
      for (let lane = 0; lane < 2; lane++) {
        for (const { id: j, y } of lanes[2 * i + lane]) {
          if (Math.abs(y) > 740) continue;
          const x = -96 + lane * 63;
          rect(ctx, x - 14, y - 24, 34, 61, 8, "#16222c");
          rect(ctx, x - 17, y - 29, 33, 58, 8, colors[(2 * i + lane + j) % 6]);
          rect(ctx, x - 14, y - 19, 27, 37, 5, "#162530");
          rect(ctx, x - 13, y - 11, 25, 21, 4, colors[(2 * i + lane + j) % 6]);
          rect(ctx, x - 12, y + 24, 7, 4, 1, "#fff");
          rect(ctx, x + 5, y + 24, 7, 4, 1, "#fff");
        }
      }
    }
    ctx.restore();
  }
  function tick(now) {
    raf = 0;
    if (
      !root.isConnected ||
      paused ||
      !inSight ||
      document.hidden ||
      (!root.closest("dialog") && document.querySelector("dialog[open]"))
    )
      return;
    if (now - last > 34) {
      advance(Math.min((now - last) * 0.001, 0.08));
      last = now;
      paint();
    }
    raf = requestAnimationFrame(tick);
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function toggle() {
    control.textContent = paused ? "Play" : "Pause";
    control.setAttribute("aria-label", control.textContent + " traffic animation");
    wake();
  }
  control.onclick = () => {
    paused = !paused;
    toggle();
  };
  toggle();
  choices(root, "Signal policy", ["Fixed", "Greedy", "Hill climb", "Lagged"], (i) => {
    policy = i;
    reset();
    root.querySelector(".metric").innerHTML =
      "<strong>" +
      ["103.75", "41.09", "47.70", "78.32"][i] +
      " s</strong><span>Simulated wait<br>All peak hours</span>";
    paint();
  });
  const observer = new IntersectionObserver(([e]) => {
    inSight = e.isIntersecting;
    wake();
  });
  observer.observe(root);
  const stop = () => {
    paused = reduced.matches;
    toggle();
  };
  reduced.addEventListener("change", stop);
  document.addEventListener("visibilitychange", wake);
  const dialog = document.querySelector("dialog");
  dialog.addEventListener("close", wake);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(raf);
    reduced.removeEventListener("change", stop);
    document.removeEventListener("visibilitychange", wake);
    dialog.removeEventListener("close", wake);
  };
}
function pitch(root) {
  root.innerHTML =
    cap("Illustrative negotiation") +
    '<div class="agents"><div>Finance</div><div>Market</div><div>Technology</div></div><svg class="wires" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M64 0C64 64 200 16 200 80M200 0V80M336 0C336 64 200 16 200 80"/></svg><div class="dialogue" aria-live="polite"></div>';
  choices(root, "Pitch stage", ["Pitch", "Questions", "Offer"], (i) => {
    root.dataset.stage = i;
    if (!reduced.matches)
      root
        .querySelector(".wires path")
        .animate([{ strokeDashoffset: i === 1 ? 0 : 50 }, { strokeDashoffset: i === 1 ? 50 : 0 }], {
          duration: 650,
        });
    root.querySelector(".dialogue").innerHTML = [
      "<b>Founder</b>“We help small shops forecast demand.”",
      "<b>Market judge</b>“How many shops have signed up?”",
      "<b>Finance judge</b>“I’ll offer $50,000 for 10%.”",
    ][i];
  });
}
function donor(root) {
  root.innerHTML =
    cap("Prototype · Fictional records") +
    '<div class="devices"><img loading="lazy" src="assets/directory.webp" alt="Donor directory with fictional payment history"><img loading="lazy" alt="" class="phone"></div>';
  choices(root, "iPhone workflow", ["Call", "Pledge", "Visit"], (i) => {
    const phone = root.querySelector(".phone");
    if (!reduced.matches)
      phone.animate(
        [
          { transform: "translateX(7%)", opacity: 0.4 },
          { transform: "translateX(0)", opacity: 1 },
        ],
        { duration: 260 },
      );
    phone.src = "assets/" + ["call", "pledge", "visit"][i] + ".webp";
    phone.alt = ["Call form", "Pledge amount", "Collection appointment"][i];
  });
}
function drone(root) {
  root.innerHTML =
    cap("Camera alignment · Illustration") +
    '<div class="gate"></div><div class="reticle"></div><output></output>' +
    range("Gate position", 66);
  const input = root.querySelector("input");
  input.oninput = () => {
    const x = Number(input.value) - 50;
    root.querySelector(".gate").style.left = 50 + x * 0.6 + "%";
    root.querySelector("output").textContent =
      (x === 0 ? "Centered" : x > 0 ? "Correct right" : "Correct left") +
      "  /  " +
      Math.abs(Math.round(x * 0.6)) +
      "% of frame width";
  };
  input.oninput();
}
function elyos(root) {
  root.innerHTML =
    cap("Illustrative lap · Simulated readings") +
    '<img loading="lazy" src="assets/elyos.webp" alt="Illustrated electric prototype"><output></output><svg viewBox="0 0 500 65" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#e64d0c" stroke-width="3"/><path stroke="#111" stroke-width="2"/></svg>' +
    range("Lap position", 34);
  const input = root.querySelector("input");
  const speed = Array.from(
    { length: 101 },
    (_, i) => 24 + 8 * Math.sin((i * Math.PI) / 25) + 2 * Math.cos((i * Math.PI) / 10),
  );
  root
    .querySelector("polyline")
    .setAttribute("points", speed.map((v, i) => i * 5 + "," + (94 - v * 2.55)).join(" "));
  // Integrate illustrative power over 100 equal time steps for the lap display.
  const energy = [0];
  for (let j = 1; j <= 100; j++) {
    const v = speed[j] / 3.6,
      previous = speed[j - 1] / 3.6;
    const joules = Math.max(0, 0.5 * 98 * (v * v - previous * previous) + (3 + 0.09 * v * v) * v);
    energy.push(energy[j - 1] + joules / 3600);
  }
  input.oninput = () => {
    const i = Number(input.value),
      v = speed[i];
    root.querySelector("path").setAttribute("d", "M" + i * 5 + " 0v65");
    root.querySelector("output").textContent =
      v.toFixed(1) +
      " km/h  ·  " +
      (i > 0 && speed[i - 1] > v ? "Coasting" : "Accelerating") +
      "  ·  " +
      energy[i].toFixed(2) +
      " Wh used";
  };
  input.oninput();
}
function lux(root) {
  root.innerHTML =
    cap("Local AI · Example meeting") +
    '<div class="wave" aria-hidden="true">' +
    Array.from(
      { length: 60 },
      (_, i) => '<i style="height:' + Math.abs(88 * Math.sin(i * 0.43) * Math.cos(i * 0.12) + 10) + '%"></i>',
    ).join("") +
    '</div><div class="dialogue" aria-live="polite"></div>';
  choices(root, "Local pipeline", ["Transcribe", "Retrieve", "Answer"], (i) => {
    root.querySelector(".dialogue").innerHTML = [
      "<b>Whisper</b>“The tests passed. Maya will ship the update on Friday.”",
      "<b>ChromaDB · Who will ship?</b>“Maya will ship the update on Friday.”",
      "<b>Ollama</b>Maya will ship it this Friday.",
    ][i];
  });
}
function evaluation(root) {
  root.innerHTML =
    cap("Groq · Experiment 5") +
    '<div class="matrix" aria-hidden="true">' +
    "<i></i>".repeat(48) +
    "</div><output></output>";
  choices(root, "Evaluation metric", ["Answers", "Tool choice", "Execution"], (i) => {
    const partial = i === 2;
    root.classList.toggle("partial", partial);
    root.querySelector("output").textContent = [
      "48 of 48 passed",
      "48 of 48 chose the right tool",
      "45 of 48 ran without error",
    ][i];
  });
}
function mirror(root) {
  root.innerHTML =
    cap("Interface concept · No camera access") +
    '<div class="mirror-screen"><svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="#83eddf" stroke-width="2"><path d="M5 30V5h25m40 0h25v25m0 40v25H70m-40 0H5V70"/><ellipse cx="50" cy="48" rx="26" ry="35"/><path d="M38 38v5m24-5v5M40 62q10 12 20 0"/></svg><output></output></div>';
  choices(root, "Mirror view", ["Recognize", "Personalize", "Voice"], (i) => {
    root.querySelector("output").textContent = [
      "Local face match",
      "Good morning, Lorenzo",
      "“Show my calendar”",
    ][i];
  });
}
const labs = { signal, pitch, donor, drone, elyos, lux, eval: evaluation, mirror };
export function setup(parent) {
  const element = parent.querySelector("[data-lab]");
  return labs[element.dataset.lab](element);
}
