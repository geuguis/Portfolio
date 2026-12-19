(function () {
  try {
    var temaGuardado = localStorage.getItem("theme-v2");
    if (temaGuardado === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  } catch (e) {}
})();
