(() => {
  const header = document.getElementById("siteHeader");
  let lastScroll = window.scrollY;

  window.addEventListener("scroll", () => {
    const current = window.scrollY;
    const goingDown = current > lastScroll;

    if (current < 20 || !goingDown) {
      header.classList.remove("hidden");
    } else if (current > 120 && goingDown) {
      header.classList.add("hidden");
    }

    lastScroll = current;
  }, { passive: true });
})();
