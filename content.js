let overlay = null;

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "SHOW_CAT") {
    showWalkingCat();
  }
});

function showWalkingCat() {
  if (overlay) return;

  overlay = document.createElement("div");
  overlay.id = "water-cat-overlay";

  overlay.innerHTML = `
    <div id="walking-cat">
      <img src="${chrome.runtime.getURL("assets/walking-cat.gif")}" alt="Walking cat">
    </div>

    <div id="water-message" class="hidden">
      <div id="message-text">Drink water, please! 💧</div>
      <div id="water-actions">
        <button id="drink-btn">I drank water</button>
        <button id="later-btn">Later</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const cat = document.getElementById("walking-cat");
  const message = document.getElementById("water-message");

  // Wait until the cat walks into the screen.
  setTimeout(() => {
    cat.classList.add("cat-stopped");
    message.classList.remove("hidden");
  }, 4500);

  document.getElementById("drink-btn").addEventListener("click", () => {
    recordWater();

    document.getElementById("message-text").textContent =
      "Good job! I’m proud of you! 🐱💙";

    document.getElementById("water-actions").style.display = "none";

    // Cat walks away after appreciating the user.
    setTimeout(() => {
      cat.classList.remove("cat-stopped");
      cat.classList.add("cat-going-away");
      message.classList.add("hidden");

      setTimeout(removeCat, 4200);
    }, 1800);
  });

  document.getElementById("later-btn").addEventListener("click", () => {
    cat.classList.remove("cat-stopped");
    cat.classList.add("cat-going-away");
    message.classList.add("hidden");

    setTimeout(removeCat, 4200);
  });
}

function recordWater() {
  const today = new Date().toISOString().slice(0, 10);

  chrome.storage.sync.get({ waterData: {} }, (data) => {
    const waterData = data.waterData;

    if (!waterData[today]) {
      waterData[today] = 0;
    }

    // One click = one glass of water.
    waterData[today] += 1;

    chrome.storage.sync.set({ waterData });
  });
}

function removeCat() {
  if (overlay) {
    overlay.remove();
    overlay = null;
  }
}