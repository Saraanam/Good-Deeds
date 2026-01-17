// --- Simple in-memory state (no backend, just front-end demo) ---
const COINS_PER_DEED = 10;

let state = {
  coins: 0,
  deeds: [],
  coupons: [
    {
      id: 1,
      title: "10% Off Bookstore",
      description: "Use your kindness coins to get a discount on study books.",
      cost: 30,
      code: null
    },
    {
      id: 2,
      title: "Free Coffee Coupon",
      description: "Redeem at campus café. Perfect after a long volunteering day.",
      cost: 50,
      code: null
    },
    {
      id: 3,
      title: "Movie Night Voucher",
      description: "Relax with a movie after doing good for the world.",
      cost: 80,
      code: null
    }
  ]
};

// --- DOM references ---
const coinsDisplay = document.getElementById("coinsDisplay");
const deedsCount = document.getElementById("deedsCount");
const coinsPerDeed = document.getElementById("coinsPerDeed");
const deedForm = document.getElementById("deedForm");
const deedsList = document.getElementById("deedsList");
const couponsList = document.getElementById("couponsList");
const resetBtn = document.getElementById("resetBtn");
const toastEl = document.getElementById("toast");

coinsPerDeed.textContent = COINS_PER_DEED;

// --- Toast helper ---
function showToast(message) {
  toastEl.textContent = message;
  toastEl.style.display = "block";
  setTimeout(() => {
    toastEl.style.display = "none";
  }, 2500);
}

// --- Render functions ---

function renderStats() {
  coinsDisplay.textContent = state.coins;
  deedsCount.textContent = state.deeds.length;
}

function renderDeeds() {
  if (state.deeds.length === 0) {
    deedsList.innerHTML = `
      <div style="padding: 10px 12px; font-size: 0.85rem; color: #666;">
        You haven’t logged anything yet. Start by adding your first good deed!
      </div>
    `;
    return;
  }

  deedsList.innerHTML = "";
  state.deeds
    .slice()
    .reverse()
    .forEach((deed) => {
      const div = document.createElement("div");
      div.className = "deed-item";

      const date = new Date(deed.createdAt);
      const dateStr = date.toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });

      div.innerHTML = `
        <div class="deed-header">
          <div>
            <div class="deed-title">${deed.title}</div>
            <div class="deed-meta">${dateStr}</div>
          </div>
          <div>
            <span class="badge">${deed.category}</span>
            <div style="font-size: 0.8rem; text-align: right; margin-top: 2px;">
              +${COINS_PER_DEED} coins
            </div>
          </div>
        </div>
        ${
          deed.description
            ? `<div class="deed-description">${deed.description}</div>`
            : ""
        }
      `;
      deedsList.appendChild(div);
    });
}

function renderCoupons() {
  couponsList.innerHTML = "";
  state.coupons.forEach((coupon) => {
    const div = document.createElement("div");
    div.className = "coupon-item";

    let rightSide = "";

    if (coupon.code) {
      rightSide = `
        <div style="text-align: right;">
          <div class="coupon-code">${coupon.code}</div>
          <div class="coupon-meta">Already redeemed</div>
        </div>
      `;
    } else {
      const disabled = state.coins < coupon.cost;
      rightSide = `
        <button
          class="btn-primary"
          data-id="${coupon.id}"
          ${disabled ? "disabled style='opacity:0.5; cursor:not-allowed;'" : ""}
        >
          Redeem for ${coupon.cost}
        </button>
      `;
    }

    div.innerHTML = `
      <div>
        <div><strong>${coupon.title}</strong></div>
        <div class="coupon-meta">${coupon.description}</div>
      </div>
      ${rightSide}
    `;
    couponsList.appendChild(div);
  });

  // Attach event listeners for redeem buttons
  couponsList.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.getAttribute("data-id"), 10);
      redeemCoupon(id);
    });
  });
}

// --- Core logic ---

function addDeed({ title, category, description }) {
  const newDeed = {
    id: state.deeds.length + 1,
    title,
    category,
    description,
    createdAt: new Date().toISOString()
  };
  state.deeds.push(newDeed);
  state.coins += COINS_PER_DEED;
  renderStats();
  renderDeeds();
  renderCoupons();
  showToast("Good deed logged! You earned " + COINS_PER_DEED + " coins 💚");
}

function redeemCoupon(id) {
  const coupon = state.coupons.find((c) => c.id === id);
  if (!coupon) return;

  if (coupon.code) {
    showToast("You already redeemed this coupon.");
    return;
  }

  if (state.coins < coupon.cost) {
    showToast("Not enough coins yet. Do a few more good deeds 🙂");
    return;
  }

  state.coins -= coupon.cost;
  coupon.code = "GOOD-" + Math.random().toString(36).substring(2, 8).toUpperCase();

  renderStats();
  renderCoupons();
  showToast("Coupon redeemed! Code: " + coupon.code);
}

function resetDemo() {
  state.coins = 0;
  state.deeds = [];
  state.coupons.forEach((c) => (c.code = null));
  renderStats();
  renderDeeds();
  renderCoupons();
  showToast("Demo data reset.");
}

// --- Event listeners ---

deedForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const titleInput = document.getElementById("title");
  const categoryInput = document.getElementById("category");
  const descriptionInput = document.getElementById("description");

  const title = titleInput.value.trim();
  const category = categoryInput.value;
  const description = descriptionInput.value.trim();

  if (!title) {
    showToast("Please add a title for your good deed.");
    return;
  }

  addDeed({ title, category, description });

  titleInput.value = "";
  descriptionInput.value = "";
  categoryInput.value = "Environment";
});

resetBtn.addEventListener("click", resetDemo);

// --- Initial render ---
renderStats();
renderDeeds();
renderCoupons();
