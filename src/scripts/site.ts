// Small page behaviour: header state, mobile menu, active anchor, region chips, franchise tabs.
// Every block works as plain content without this script.

const header = document.querySelector<HTMLElement>("[data-header]");
const burger = document.querySelector<HTMLButtonElement>("[data-burger]");
const burgerLabel = document.querySelector<HTMLElement>("[data-burger-label]");
const navEl = document.querySelector<HTMLElement>("[data-nav]");

/* header line after scroll */
const onScroll = () => header?.toggleAttribute("data-scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* mobile menu */
const setMenu = (open: boolean) => {
  if (!header || !burger) return;
  header.toggleAttribute("data-open", open);
  burger.setAttribute("aria-expanded", String(open));
  if (burgerLabel) burgerLabel.textContent = open ? "Закрити меню" : "Відкрити меню";
  document.documentElement.style.overflow = open ? "hidden" : "";
};
burger?.addEventListener("click", () => setMenu(!header?.hasAttribute("data-open")));
navEl?.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  if (t.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && header?.hasAttribute("data-open")) { setMenu(false); burger?.focus(); }
});
window.matchMedia("(min-width: 1200px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });

/* active menu item while scrolling */
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-navlink]"));
const targets = links
  .map((a) => document.querySelector<HTMLElement>(a.getAttribute("href") || ""))
  .filter((el): el is HTMLElement => Boolean(el));
if ("IntersectionObserver" in window && targets.length) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const id = `#${en.target.id}`;
      links.forEach((a) => {
        if (a.getAttribute("href") === id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  targets.forEach((t) => io.observe(t));
  // colour of the current format chapter on the "Заклади" item
  const chapters = document.querySelectorAll<HTMLElement>("[data-chapter]");
  const cio = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) header?.style.setProperty("--nav-current", `var(--color-${(en.target as HTMLElement).dataset.chapter})`);
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  chapters.forEach((c) => cio.observe(c));
  const top = document.getElementById("marshrut");
  if (top) new IntersectionObserver((en) => { if (!en[0].isIntersecting) header?.style.removeProperty("--nav-current"); }, { rootMargin: "-45% 0px -50% 0px" }).observe(top);
}

/* "Де ми є": choose a region, get a sentence and the right number */
const chipLists = document.querySelectorAll<HTMLElement>("[data-regions]");
const answer = document.querySelector<HTMLElement>("[data-region-answer]");
const answerText = document.querySelector<HTMLElement>("[data-region-text]");
const vynnyky = document.querySelector<HTMLElement>("[data-region-vynnyky]");
chipLists.forEach((list) => list.addEventListener("click", (e) => {
  const chip = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-region]");
  if (!chip || !answer || !answerText) return;
  document.querySelectorAll("button[data-region]").forEach((b) => b.setAttribute("aria-pressed", String(b === chip)));
  answerText.textContent = chip.dataset.sentence || "";
  if (vynnyky) vynnyky.hidden = chip.dataset.region !== "Львівська";
  answer.classList.remove("is-new");
  void answer.offsetWidth;
  answer.classList.add("is-new");
}));

/* franchise: one format at a time on phones */
const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-ftab]"));
const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-fpanel]"));
const select = (i: number, focus = false) => {
  tabs.forEach((t, j) => {
    t.setAttribute("aria-selected", String(i === j));
    t.tabIndex = i === j ? 0 : -1;
  });
  panels.forEach((p, j) => { p.hidden = i !== j; });
  if (focus) tabs[i]?.focus();
};
if (tabs.length) {
  document.querySelector("[data-ftabs]")?.removeAttribute("hidden");
  select(0);
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") select((i + 1) % tabs.length, true);
      if (e.key === "ArrowLeft") select((i - 1 + tabs.length) % tabs.length, true);
      if (e.key === "Home") select(0, true);
      if (e.key === "End") select(tabs.length - 1, true);
    });
  });
}
