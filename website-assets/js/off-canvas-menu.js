
/*
  <div class="off-canvas-menu">
    <button class="off-canvas-menu__close">&times;</button>
  </div>

  <button class="off-canvas-menu__toggle">toggle menu</button>
*/

(function () {
  let offCanvasMenu = document.querySelector(".off-canvas-menu");
  let toggleOffCanvasMenuButtons = document.querySelectorAll(".off-canvas-menu__toggle");
  let closeOffCanvasMenu = document.querySelector(".off-canvas-menu__close");

  document.body.addEventListener("click", event => {
    if (!event.target.closest(".off-canvas-menu__toggle") && !event.target.closest(".off-canvas-menu")) {
      document.body.classList.remove("off-canvas-menu-is-open");
    }
  });

  closeOffCanvasMenu.addEventListener("click", () => {
    document.body.classList.remove("off-canvas-menu-is-open");
  });

  toggleOffCanvasMenuButtons.forEach(el => {
    el.addEventListener("click", () => {
      if (document.body.classList.contains("off-canvas-menu-is-open")) {
        document.body.classList.remove("off-canvas-menu-is-open");
      } else {
        document.body.classList.add("off-canvas-menu-is-open");
      }
    });
  });

  offCanvasMenu.classList.add("off-canvas-menu--can-transition");
})();