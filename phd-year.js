const startYear = 2023;
const startMonth = 9; // Academic years start September 1 in Madison.
const madisonDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "numeric",
});
const ordinals = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
];

function updatePhdYear() {
  const parts = madisonDate.formatToParts(new Date());
  const year = Number(parts.find((part) => part.type === "year").value);
  const month = Number(parts.find((part) => part.type === "month").value);
  const academicYear = month >= startMonth ? year : year - 1;
  const ordinal = ordinals[academicYear - startYear];
  const article = ordinal === "eighth" ? "an" : "a";
  document.getElementById("phd-year").textContent = ordinal ? `${article} ${ordinal}-year` : "a";
}

updatePhdYear();
window.addEventListener("pageshow", updatePhdYear);
document.addEventListener("visibilitychange", updatePhdYear);
