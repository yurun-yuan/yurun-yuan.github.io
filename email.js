// Keep the address out of the initial page. The CV is the no-script fallback.
const compose = document.querySelector("#compose-email");
const reveal = document.querySelector("#show-email");

function enableEmail(event) {
  if (!event.isTrusted || event.currentTarget === reveal) event.preventDefault();
  if (!event.isTrusted) return;

  const address = ["yurun_yuan", "cs.wisc.edu"].join("@");
  reveal.textContent = address;
  for (const link of [compose, reveal]) {
    link.href = "mailto:" + address;
    link.removeEventListener("click", enableEmail);
  }
}

compose.addEventListener("click", enableEmail);
reveal.addEventListener("click", enableEmail);
