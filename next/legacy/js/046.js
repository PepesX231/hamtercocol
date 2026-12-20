// owner 30 พ.ย.: at the bottom of any page, a square button takes you back to the top
(function () {
  var b = document.createElement("button");
  b.type = "button"; b.className = "hh-top"; b.setAttribute("aria-label", "กลับขึ้นบนสุด");
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>';
  b.addEventListener("click", function () {
    var r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: r ? "auto" : "smooth" });
  });
  document.body.appendChild(b);
  var tick = function () {
    var d = document.documentElement, near = window.scrollY + window.innerHeight > d.scrollHeight - Math.max(240, window.innerHeight * 0.5);
    b.toggleAttribute("data-on", near && window.scrollY > window.innerHeight);
  };
  window.addEventListener("scroll", tick, { passive: true });
  window.addEventListener("resize", tick);
  tick();
})();
