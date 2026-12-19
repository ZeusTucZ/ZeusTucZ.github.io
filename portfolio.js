import { setup } from "./labs.js";
const $ = (s) => document.querySelector(s);
const header = $("header"),
  menu = $("#menu"),
  theme = $("#theme"),
  dialog = $("dialog"),
  detail = $("#detail");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function reveal(element) {
  if (!reduced.matches)
    element.animate(
      [
        { opacity: 0.12, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 360, easing: "cubic-bezier(.15,.7,.32,1)" },
    );
}
function dock() {
  header.classList.toggle("docked", scrollY > 14);
}
dock();
window.addEventListener("scroll", dock, { passive: true });
function expand(open) {
  menu.setAttribute("aria-expanded", open);
  header.classList.toggle("open", open);
}
menu.onclick = () => expand(!header.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) expand(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && header.classList.contains("open")) {
    expand(false);
    menu.focus();
  }
});
theme.setAttribute(
  "aria-pressed",
  document.documentElement.classList.contains("night"),
);
theme.onclick = () => {
  const dark = document.documentElement.classList.toggle("night");
  theme.setAttribute("aria-pressed", dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {}
};
const format = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Monterrey",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});
function clock() {
  $("time").textContent = format.format(new Date());
}
clock();
setInterval(clock, 15000);

const views = document.querySelectorAll("[data-view]");
views.forEach(
  (button) =>
    (button.onclick = () => {
      views.forEach((other) =>
        other.setAttribute("aria-pressed", button === other),
      );
      const all = button.dataset.view === "all";
      $("#work").classList.toggle("show-all", all);
      reveal(all ? $(".index") : $(".features"));
    }),
);
const lazy = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        setup(entry.target);
        lazy.unobserve(entry.target);
      }
  },
  { rootMargin: "400px" },
);
document.querySelectorAll(".feature").forEach((el) => lazy.observe(el));

let cleanup, trigger;
function project() {
  const template = document.getElementById(location.hash.slice(1));
  if (!(template instanceof HTMLTemplateElement)) {
    if (dialog.open) dialog.close();
    return;
  }
  cleanup?.();
  detail.replaceChildren(template.content.cloneNode(true));
  cleanup = setup(detail);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("#close").focus({ preventScroll: true });
  reveal(detail);
}
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#project-"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return;
  event.preventDefault();
  trigger = link;
  history.pushState({ study: true }, "", link.hash);
  project();
});
function close() {
  if (history.state?.study) history.back();
  else {
    history.replaceState(null, "", location.pathname + location.search);
    dialog.close();
  }
}
$("#close").onclick = close;
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
dialog.onclick = (e) => {
  if (e.target === dialog) close();
};
dialog.onclose = () => {
  cleanup?.();
  cleanup = null;
  detail.replaceChildren();
  trigger?.focus({ preventScroll: true });
  trigger = null;
};
window.addEventListener("hashchange", project);
project();
async function copy(text, output) {
  const previous = output.dataset.default ?? output.textContent;
  output.dataset.default = previous;
  try {
    await navigator.clipboard.writeText(text);
    output.textContent = "Copied";
    setTimeout(() => (output.textContent = previous), 1800);
  } catch {
    window.prompt("Copy this text", text);
  }
}
$(".mail button").onclick = () =>
  copy($(".mail a").textContent, $(".mail span"));
$("#share").onclick = () => copy(location.href, $("#share span"));

const craft = $(".craft");
const aircraftCanvas = craft.querySelector("canvas");
function useStills() {
  const img = craft.querySelector("img");
  const toggle = craft.querySelector("[data-explode]");
  craft.classList.remove("active");
  aircraftCanvas.hidden = true;
  // Share the same controls and geometry, without a rendering loop.
  const controls = craft.querySelector(".model-controls");
  controls.replaceChildren(toggle);
  controls.style.visibility = "visible";
  let exploded = false;
  const change = () => {
    toggle.setAttribute("aria-pressed", exploded);
    toggle.querySelector("span").textContent = exploded
      ? "Assemble"
      : "Explode";
    img.src = exploded ? "assets/exploded.webp" : "assets/flight.webp";
    img.alt = exploded
      ? "Separated rotors, cover, flight controller, frame and camera"
      : "Orange concept quadcopter with a suspended camera";
    reveal(img);
  };
  toggle.onclick = () => {
    exploded = !exploded;
    change();
  };
  if (toggle.getAttribute("aria-pressed") === "true") change();
}
if (navigator.connection?.saveData) useStills();
else {
  const load = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    load.disconnect();
    if (
      !aircraftCanvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      })
    ) {
      useStills();
      return;
    }
    aircraftCanvas.addEventListener("webglcontextlost", useStills, {
      once: true,
    });
    import("./aircraft.js?v=flight1")
      .then(({ mount }) => mount(craft))
      .catch(useStills);
  });
  load.observe(craft);
}
