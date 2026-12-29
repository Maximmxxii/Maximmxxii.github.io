// app.js - side menu and slow, eased scrolling between sections. Used by index.html.

const menu = document.getElementById("nav");
const menuButton = document.querySelector(".nav-bar");

function setMenu(open) {
  menu.classList.toggle("abierto", open);
  menuButton.setAttribute("aria-expanded", String(open));
}

// Called from the button's onclick attribute in index.html.
function mostrarOcultarMenu() {
  setMenu(!menu.classList.contains("abierto"));
}

// Starts slow, speeds up, and brakes gently before arriving.
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let frame = 0;
const stopScroll = () => cancelAnimationFrame(frame);

// WHY not CSS scroll-behavior: the browser picks its speed (fast) and we cannot slow it down.
function scrollToSection(target) {
  stopScroll();
  const from = window.scrollY;
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  const to = Math.max(0, Math.min(limit, from + target.getBoundingClientRect().top));
  // Longer trips take longer, within limits, so near and far sections feel alike.
  const duration = Math.min(1900, 1000 + Math.abs(to - from) * 0.25);
  let start;
  const step = (now) => {
    start ??= now;
    const t = Math.min(1, (now - start) / duration);
    window.scrollTo({ top: from + (to - from) * ease(t), behavior: "instant" });
    if (t < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

// If the visitor scrolls by hand, let them take over instead of fighting them.
["wheel", "touchstart", "keydown"].forEach((type) =>
  window.addEventListener(type, stopScroll, { passive: true })
);

menu.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    setMenu(false);
    history.pushState(null, "", link.getAttribute("href"));
    // People who ask their system for less motion get a direct jump.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.scrollIntoView({ behavior: "instant" });
    } else {
      scrollToSection(target);
    }
  });
});
