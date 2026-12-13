const weddingDate = new Date("2027-10-16T16:00:00+06:30");
const countdownCaption = document.querySelector("#countdown-caption");

function toMyanmarDigits(value) {
  return String(value).replace(/[0-9]/g, (digit) => "၀၁၂၃၄၅၆၇၈၉"[digit]);
}

function updateCountdown() {
  const difference = weddingDate.getTime() - Date.now();
  if (difference <= 0) {
    ["days", "hours", "minutes", "seconds"].forEach((id) => {
      document.querySelector(`#${id}`).textContent = "၀";
    });
    countdownCaption.textContent = "ယနေ့ မင်္ဂလာနေ့လေး — ပျော်ရွှင်စွာ ဆင်နွှဲကြပါစို့။";
    return;
  }

  const values = {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference % 86400000) / 3600000),
    minutes: Math.floor((difference % 3600000) / 60000),
    seconds: Math.floor((difference % 60000) / 1000),
  };

  Object.entries(values).forEach(([id, value]) => {
    document.querySelector(`#${id}`).textContent = toMyanmarDigits(String(value).padStart(2, "0"));
  });
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "လမ်းညွှန်မီနူး ပိတ်ရန်" : "လမ်းညွှန်မီနူး ဖွင့်ရန်");
  mainNav.classList.toggle("is-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

const rsvpForm = document.querySelector("#rsvp-form");
const guestCount = document.querySelector("#guest-count");
const formMessage = document.querySelector("#form-message");

rsvpForm.elements.attendance.forEach((choice) => {
  choice.addEventListener("change", () => {
    const attending = rsvpForm.elements.attendance.value === "yes";
    guestCount.disabled = !attending;
    if (!attending) guestCount.value = "1";
    formMessage.hidden = true;
  });
});

rsvpForm.addEventListener("input", () => {
  formMessage.hidden = true;
});

rsvpForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = rsvpForm.querySelector('button[type="submit"]');
  const formData = new FormData(rsvpForm);
  const name = formData.get("name").trim();
  const attendance = formData.get("attendance");
  formData.set("name", name);
  formData.set("email", formData.get("email").trim());
  formData.set("guests", attendance === "yes" ? guestCount.value : "0");
  formData.set("dietary", formData.get("dietary").trim());

  submitButton.disabled = true;
  formMessage.textContent = "ပြန်ကြားချက် ပေးပို့နေပါသည်။";
  formMessage.hidden = false;
  try {
    const response = await fetch(rsvpForm.action, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("RSVP submission failed");
    formMessage.textContent = attendance === "yes"
      ? `ကျေးဇူးတင်ပါသည်၊ ${name}။ ဧည့်သည် ${toMyanmarDigits(guestCount.value)} ဦး ကြွရောက်မည့် ပြန်ကြားချက်ကို ပေးပို့ပြီးပါပြီ။`
      : `အသိပေးသည့်အတွက် ကျေးဇူးတင်ပါသည်၊ ${name}။ ပြန်ကြားချက်ကို ပေးပို့ပြီးပါပြီ။`;
    rsvpForm.reset();
    guestCount.disabled = true;
  } catch {
    formMessage.textContent = "ပြန်ကြားချက် ပေးပို့၍ မရပါ။ အင်တာနက်ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံကြိုးစားပေးပါ။";
  } finally {
    submitButton.disabled = false;
  }
});