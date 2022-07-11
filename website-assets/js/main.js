let params = (new URL(document.location)).searchParams;
let promo = params && params.get("promo");

if (promo) {
  let buyPolitePopButtons = document.querySelectorAll(".buy-polite-pop-button");
  buyPolitePopButtons.forEach(el => {
    el.href = el.href.replace("?promo=LAUNCHDEAL", "?promo=" + promo);
  });

  if (promo.toUpperCase() === "POLITEST") {
    document.querySelector(".polite-deal-price").innerText = "$25 early adopter special";
    document.querySelector(".purchase-please__launch-price").innerText = "$25";
    document.querySelector(".purchase-please__launch-deal").innerText = "for early adopters";
  }
}



let utmSource = params && params.get("utm_source");

if (utmSource && utmSource === "densediscovery") {
  document.querySelectorAll(".show-if-dense-discovery").forEach(el => el.style.display = "inline");
}