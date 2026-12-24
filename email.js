// Client-side obfuscation only. The browser has the key, so this deters
// basic address harvesting without requiring a third-party CAPTCHA.
(() => {
  const compose = document.querySelector("#compose-email");
  const reveal = document.querySelector("#show-email");
  if (!window.crypto?.subtle) return; // The HTML links fall back to the CV.

  const bytes = (text) => Uint8Array.from(atob(text), c => c.charCodeAt(0));

  async function readAddress() {
    const key = await crypto.subtle.importKey(
      "raw", bytes("+sms152GchZ2sRkrRf3QkZee/FywLx+i8bbygspycjI="),
      "AES-GCM", false, ["decrypt"]
    );
    const data = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes("wCbyy5siHTK3HL3T") },
      key,
      bytes("bQT8y1FDgciF46oebOV0IxN+2OY64J5Wnn8vTPGrAjms2CbI7I4=")
    );
    return new TextDecoder().decode(data);
  }

  async function activate(event) {
    event.preventDefault();
    if (!event.isTrusted) return;
    const link = event.currentTarget;
    try {
      const address = await readAddress();
      const mail = "mailto:" + address;
      for (const item of [compose, reveal]) {
        item.href = mail;
        item.removeEventListener("click", activate);
      }
      reveal.textContent = address;
      if (link === compose) window.location.href = mail;
    } catch {
      window.location.href = link.href;
    }
  }

  for (const link of [compose, reveal]) link.addEventListener("click", activate);
})();
