/* Eased wheel scrolling and gentle reveals. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* reveal headings and blocks as they arrive */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  [].forEach.call(document.querySelectorAll("main h2:not(.board h2):not(.slide h2):not(.stack h2), .three>div, .list details, form.big, .roof-line, .loop, .filters"), function (el) {
    if (el.closest(".board, .slide, .stack")) return;
    el.classList.add("rise"); io.observe(el);
  });

  /* inertia for mouse wheels and trackpads; touch devices keep their native scrolling */
  if (!matchMedia("(pointer: fine)").matches) return;
  var root = document.documentElement, target = scrollY, current = scrollY, running = false;
  root.style.scrollBehavior = "auto";
  function step() {
    current += (target - current) * .14;
    if (Math.abs(target - current) < .6) { current = target; running = false; }
    scrollTo(0, current);
    if (running) requestAnimationFrame(step);
  }
  addEventListener("wheel", function (e) {
    if (e.ctrlKey || e.defaultPrevented || root.style.overflow === "hidden" || e.target.closest("textarea, select, .lightbox")) return;
    e.preventDefault();
    if (!running) target = current = scrollY;
    var delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    target = Math.max(0, Math.min(root.scrollHeight - innerHeight, target + delta));
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: false });
  /* scrollbar drags, keys and anchor links take over straight away */
  ["keydown", "pointerdown"].forEach(function (n) { addEventListener(n, function () { running = false; target = current = scrollY; }); });
})();
