
/*
  <div class="off-canvas-menu">
    <button class="off-canvas-menu__close">&times;</button>
  </div>

  <button class="off-canvas-menu__toggle">toggle menu</button>
*/

(function () {
  let offCanvasMenu = document.querySelector(".off-canvas-menu");
  let toggleOffCanvasMenu = document.querySelector(".off-canvas-menu__toggle");
  let closeOffCanvasMenu = document.querySelector(".off-canvas-menu__close");

  document.body.addEventListener("click", event => {
    if (!event.target.closest(".off-canvas-menu__toggle") && !event.target.closest(".off-canvas-menu")) {
      offCanvasMenu.classList.remove("off-canvas-menu--open");
    }
  });

  closeOffCanvasMenu.addEventListener("click", () => {
    offCanvasMenu.classList.remove("off-canvas-menu--open");
  });

  toggleOffCanvasMenu.addEventListener("click", () => {
    if (offCanvasMenu.classList.contains("off-canvas-menu--open")) {
      offCanvasMenu.classList.remove("off-canvas-menu--open");
    } else {
      offCanvasMenu.classList.add("off-canvas-menu--open");
    }
  });

  offCanvasMenu.classList.add("off-canvas-menu--can-transition");
})();