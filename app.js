const voteClosesAt = Date.parse("2026-11-29T11:31:10.000Z");
const closedMessage = "مهلت رأی‌گیری به پایان رسید.";
let votingClosed = Date.now() >= voteClosesAt;

const plans = [
  {
    id: "republic",
    title: "کافه بردگیم ریپابلیک",
    short: "ریپابلیک",
    tag: "۴ ساعت بازی + شام",
    photo: "republic-alt.webp",
    source: "https://iranitop.org/restaurant/کافه-گیم-ریپابلیک/",
    sourceText: "گالری کافه",
    description: "چهار ساعت بردگیم در کافه ریپابلیکِ سعادت‌آباد و بعدش شام.",
    costs: [["بازی", "۳۰۰ هزار تومان"], ["بودجهٔ شام", "۹۰۰ هزار تومان"], ["جمع تقریبی هر نفر", "۱ میلیون و ۲۰۰ هزار تومان"]],
    pros: ["بازی‌های همکاری‌محور فرصتی برای تعامل بین همکارها می‌دهند.", "برای چند دور بازی و عوض‌کردن ترکیب گروه‌ها وقت داریم.", "بیشترین بودجهٔ شام را بین دو گزینهٔ داخل شهر دارد."],
    cons: ["چهار ساعت بازی نشسته ممکن است برای بعضی‌ها طولانی باشد.", "یاد گرفتن قواعد بازی‌های تازه بخشی از زمان را می‌گیرد.", "برای جمع بزرگ باید چند میز هماهنگ شود و ممکن است گروه پراکنده شود."]
  },
  {
    id: "opal",
    title: "گیم‌کلاب اپال",
    short: "گیم‌کلاب اپال",
    tag: "۲ ساعت بازی + فودکورت",
    photo: "opal.webp",
    source: "https://opalshoppingcenter.com/entertainment",
    sourceText: "سرگرمی‌های اپال",
    description: "دو ساعت برای بولینگ، بیلیارد، آرکید و بازی‌های دیگر، بعد هم شام در فودکورت اپال.",
    costs: [["بازی", "۵۵۰ هزار تومان"], ["بودجهٔ شام", "۶۵۰ هزار تومان"], ["جمع تقریبی هر نفر", "۱ میلیون و ۲۰۰ هزار تومان"]],
    pros: ["هر کس می‌تواند از بین چند فعالیت متفاوت بازی دلخواهش را پیدا کند.", "بازی و شام در یک ساختمان برگزار می‌شوند.", "هر نفر می‌تواند غذای خودش را از فودکورت انتخاب کند."],
    cons: ["در ساعت شلوغ ممکن است بخشی از دو ساعت صرف انتظار شود.", "پخش شدن افراد بین بازی‌ها از زمان دورهمی کل تیم کم می‌کند.", "بودجهٔ شام هر نفر ۲۵۰ هزار تومان کمتر از گزینهٔ ریپابلیک است."]
  },
  {
    id: "villa",
    title: "دورهمی در ویلا",
    short: "دورهمی در ویلا",
    tag: "لواسان یا غرب تهران",
    photo: "villa.jpg",
    source: "https://www.tripadvisor.com/Hotel_Review-g187905-d12921726-Reviews-Tenuta_San_Masseo-Assisi_Province_of_Perugia_Umbria.html",
    sourceText: "عکس نمونهٔ دورهمی",
    description: "یک ویلای دربست در محدودهٔ لواسان یا غرب تهران، با بازی‌های گروهی و شام جوجه، کتف و بال. محل دقیق هنوز انتخاب نشده.",
    costs: [["اجارهٔ ویلا", "۱۵ تا ۲۰ میلیون تومان"], ["شام", "۸ تا ۱۱ میلیون تومان"], ["تنقلات و وسایل", "۳ تا ۵ میلیون تومان"], ["جمع تقریبی گروه", "۲۶ تا ۳۶ میلیون تومان"]],
    note: "ممکنه هر نفر ۱۵۰ تا ۳۰۰ هزار تومان از بودجهٔ شخصی اضافه کنه.",
    pros: ["کل فضا در اختیار تیم است و می‌شود راحت گفت‌وگو کرد.", "فعالیت‌ها و ترکیب تیم‌ها را می‌توانیم برای جمع خودمان بچینیم.", "ترتیب بازی، شام و استراحت انعطاف بیشتری دارد."],
    cons: ["مسیر رفت‌وبرگشت ممکن است طولانی‌تر باشد و به هماهنگی ماشین نیاز دارد.", "تهیهٔ شام، خرید و اجرای بازی‌ها هماهنگی بیشتری می‌خواهد.", "هزینهٔ نهایی به محل و تعداد نفرات بستگی دارد و احتمال سهم شخصی هست."]
  }
];

const tabList = document.querySelector(".choices");
const detail = document.querySelector("#plan-detail");
const dialog = document.querySelector("#vote-dialog");
const form = document.querySelector("#vote-form");
const voter = form.elements.voter;
const submit = form.querySelector(".submit");
const status = form.querySelector(".form-status");
const voteKey = "management-azar11-vote";
const recorded = new Set(readRecordedVotes());
let active = 0;
let previousVoter = "";

function readRecordedVotes() {
  try {
    const stored = localStorage.getItem(voteKey);
    if (!stored) return [];
    // Older versions stored a single option ID instead of a list.
    const ids = stored.startsWith("[") ? JSON.parse(stored) : [stored];
    return ids.filter(id => plans.some(plan => plan.id === id));
  } catch {
    return [];
  }
}

function rememberVote(id) {
  for (const storedId of readRecordedVotes()) recorded.add(storedId);
  recorded.add(id);
  try {
    localStorage.setItem(voteKey, JSON.stringify([...recorded]));
  } catch {
    // Keep the current page usable when browser storage is unavailable.
  }
}

tabList.innerHTML = plans.map(({ id, short, tag, photo }, index) => `
  <button class="choice" role="tab" id="tab-${id}" aria-controls="plan-detail"
    aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}" type="button">
    <img src="./assets/${photo}" alt="">
    <span><strong>${short}</strong><small>${tag}</small></span>
    <span class="vote-mark" hidden>رأی ثبت شد</span>
  </button>
`).join("");
const tabs = [...tabList.querySelectorAll("button")];

function showPlan(index) {
  active = index;
  const plan = plans[index];
  tabs.forEach((tab, position) => {
    tab.setAttribute("aria-selected", String(position === index));
    tab.tabIndex = position === index ? 0 : -1;
    tab.querySelector(".vote-mark").hidden = !recorded.has(plans[position].id);
  });
  detail.setAttribute("aria-labelledby", tabs[index].id);
  detail.innerHTML = `
    <div class="detail-inner">
      <div class="detail-head">
        <div><h3>${plan.title}</h3><p>${plan.description}</p></div>
        <a class="detail-photo-link" href="${plan.source}" target="_blank" rel="noopener noreferrer">${plan.sourceText}</a>
      </div>
      <dl class="cost">${plan.costs.map(([label, value], position) => `
        <div class="${position === plan.costs.length - 1 ? "total" : ""}"><dt>${label}</dt><dd>${value}</dd></div>
      `).join("")}</dl>
      ${plan.note ? `<p class="cost-note">${plan.note}</p>` : ""}
      <div class="trades">
        <section><h4>مزایا</h4><ul>${plan.pros.map(text => `<li>${text}</li>`).join("")}</ul></section>
        <section><h4>معایب</h4><ul>${plan.cons.map(text => `<li>${text}</li>`).join("")}</ul></section>
      </div>
      <div class="detail-actions">
        ${votingClosed ? `<p role="status">${closedMessage}</p>` : recorded.has(plan.id)
          ? '<p>رأی‌ات برای این گزینه ثبت شد.</p>'
          : '<button class="button primary" data-vote type="button">به این گزینه رأی می‌دم</button>'}
      </div>
    </div>
  `;
  detail.querySelector("[data-vote]")?.addEventListener("click", () => {
    if (Date.now() >= voteClosesAt) {
      refreshVotingDeadline();
      return;
    }
    form.reset();
    voter.disabled = false;
    voter.setCustomValidity("");
    voter.value = previousVoter;
    status.textContent = "";
    status.classList.remove("success");
    submit.disabled = false;
    submit.textContent = "تأیید و ارسال رأی";
    dialog.querySelector(".chosen").textContent = plan.title;
    dialog.showModal();
  });
}

function refreshVotingDeadline() {
  if (Date.now() < voteClosesAt) return;
  if (!votingClosed) {
    votingClosed = true;
    showPlan(active);
  }
  if (dialog.open && !voter.disabled) {
    voter.disabled = true;
    submit.disabled = true;
    status.classList.remove("success");
    status.textContent = closedMessage;
  }
}

tabs.forEach((tab, index) => tab.addEventListener("click", () => showPlan(index)));
tabList.addEventListener("keydown", event => {
  const destinations = {
    ArrowLeft: (active + 1) % tabs.length,
    ArrowRight: (active + tabs.length - 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  const index = destinations[event.key];
  showPlan(index);
  tabs[index].focus();
});

const close = form.querySelector(".close");
close.addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  if (voter.disabled) tabs[active].focus();
});
dialog.addEventListener("cancel", event => {
  if (close.disabled) event.preventDefault();
});
voter.addEventListener("input", () => voter.setCustomValidity(""));

async function sendVote(name, plan) {
  if (Date.now() >= voteClosesAt) return "closed";
  const formId = "0c0ad508bab8da69343356689d8264f3";
  const relay = await fetch(`https://formsubmit.co/ajax/${formId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({
      "نام همکار": name,
      "گزینه": plan.title,
      "_subject": "رأی جدید تیم‌بیلدینگ | ۱۱ آذر",
      "_url": new URL("./", location.href).href,
      "_template": "table",
      "_captcha": "false"
    }),
    signal: AbortSignal.timeout(14000)
  });
  const delivered = await relay.json();
  if (relay.ok && (delivered.success === true || delivered.success === "true")) return "sent";
  return /needs activation/i.test(delivered.message || "") ? "setup" : "delivery";
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (Date.now() >= voteClosesAt) {
    refreshVotingDeadline();
    return;
  }
  if (submit.disabled) return;
  const name = voter.value.trim();
  if (name.length < 2) {
    voter.setCustomValidity("لطفاً نام و نام خانوادگی‌ات را وارد کن.");
    voter.reportValidity();
    return;
  }
  const plan = plans[active];
  submit.disabled = true;
  close.disabled = true;
  submit.textContent = "در حال ارسال…";
  status.textContent = "";
  let sent = false;
  try {
    const result = await sendVote(name, plan);
    if (result === "closed") {
      refreshVotingDeadline();
      status.textContent = closedMessage;
      return;
    }
    if (result !== "sent") {
      status.textContent = result === "setup"
        ? "دریافت رأی هنوز فعال نشده. بعداً دوباره امتحان کن."
        : "رأی ارسال نشد. لطفاً دوباره امتحان کن.";
      return;
    }
    sent = true;
    rememberVote(plan.id);
    previousVoter = name;
    status.classList.add("success");
    status.textContent = recorded.size < plans.length
      ? "رأی‌ات ارسال شد. می‌تونی به برنامه‌های دیگه هم رأی بدی."
      : "رأی‌ات ارسال شد. ممنون!";
    voter.disabled = true;
    submit.textContent = "رأی ارسال شد";
    showPlan(active);
  } catch {
    status.textContent = "ارتباط برقرار نشد. لطفاً دوباره امتحان کن.";
  } finally {
    close.disabled = false;
    if (sent) {
      close.focus();
    } else if (!votingClosed) {
      submit.disabled = false;
      submit.textContent = "تأیید و ارسال رأی";
    }
  }
});

showPlan(0);
if (!votingClosed) {
  setTimeout(refreshVotingDeadline, Math.max(0, voteClosesAt - Date.now()));
  document.addEventListener("visibilitychange", refreshVotingDeadline);
}

const gallery = document.querySelector(".hero-photo");
const slides = [...gallery.querySelectorAll(".hero-slide")];
const controls = gallery.querySelector(".hero-controls");
const picks = [...controls.querySelectorAll(".hero-picks button")];
const rotation = controls.querySelector(".hero-rotation");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let coverIndex = 0;
let rotating = !reducedMotion.matches;
let hovered = false;
let rotationTimer;

function updateRotation() {
  clearTimeout(rotationTimer);
  rotation.textContent = rotating ? "توقف پخش" : "پخش خودکار";
  if (rotating && !hovered && !gallery.matches(":focus-within") && !document.hidden) {
    rotationTimer = setTimeout(() => {
      showCover((coverIndex + 1) % slides.length);
      updateRotation();
    }, 5500);
  }
}

function showCover(index) {
  coverIndex = index;
  slides.forEach((slide, position) => {
    const selected = position === index;
    slide.classList.toggle("is-active", selected);
    slide.inert = !selected;
    picks[position].setAttribute("aria-pressed", String(selected));
  });
}

controls.hidden = false;
picks.forEach((pick, index) => pick.addEventListener("click", () => {
  rotating = false;
  showCover(index);
  updateRotation();
}));
slides.forEach((slide, index) => slide.addEventListener("click", () => showPlan(index)));
rotation.addEventListener("click", () => {
  rotating = !rotating;
  updateRotation();
});
gallery.addEventListener("pointerenter", event => {
  if (event.pointerType === "touch") return;
  hovered = true;
  updateRotation();
});
gallery.addEventListener("pointerleave", () => {
  hovered = false;
  updateRotation();
});
gallery.addEventListener("focusin", updateRotation);
gallery.addEventListener("focusout", () => queueMicrotask(updateRotation));
document.addEventListener("visibilitychange", updateRotation);
reducedMotion.addEventListener("change", event => {
  if (event.matches) rotating = false;
  updateRotation();
});
updateRotation();
