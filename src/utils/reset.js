export default function reset () {
  localStorage.removeItem("POLITE_POP_LAST_SEEN_DATE");
  window.location.reload();
}