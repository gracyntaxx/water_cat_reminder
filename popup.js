const DEFAULT_INTERVAL_MIN = 45;

document.addEventListener("DOMContentLoaded", () => {
  const intervalInput = document.getElementById("interval");
  const todayCountEl = document.getElementById("today-count");
  const countdownEl = document.getElementById("countdown");

  // Load the current interval.
  chrome.storage.sync.get(
    { intervalMinutes: DEFAULT_INTERVAL_MIN },
    (data) => {
      intervalInput.value = data.intervalMinutes;
    }
  );

  // Load today's water count.
  const today = new Date().toISOString().slice(0, 10);

  chrome.storage.sync.get({ waterData: {} }, (data) => {
    todayCountEl.textContent = data.waterData[today] || 0;
  });

  // Change reminder interval.
  intervalInput.addEventListener("change", () => {
    let minutes = Number(intervalInput.value);

    if (!minutes || minutes < 1) {
      minutes = 1;
    }

    if (minutes > 240) {
      minutes = 240;
    }

    intervalInput.value = minutes;

    chrome.storage.sync.set({
      intervalMinutes: minutes
    });
  });

  // Update countdown immediately and every second.
  updateCountdown();
  setInterval(updateCountdown, 1000);

  function updateCountdown() {
    chrome.storage.sync.get(
      {
        nextReminderTime: null,
        intervalMinutes: DEFAULT_INTERVAL_MIN
      },
      (data) => {
        let nextTime = data.nextReminderTime;

        // If no alarm time exists yet, create a visual temporary countdown.
        if (!nextTime) {
          nextTime =
            Date.now() + data.intervalMinutes * 60 * 1000;

          chrome.storage.sync.set({
            nextReminderTime: nextTime
          });
        }

        const millisecondsLeft = nextTime - Date.now();

        // Wait a moment for background.js to save the new time.
        if (millisecondsLeft <= 0) {
          countdownEl.textContent = "Cat is coming...";
          return;
        }

        const totalSeconds = Math.floor(millisecondsLeft / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const formattedTime =
          (hours > 0 ? String(hours).padStart(2, "0") + ":" : "") +
          String(minutes).padStart(2, "0") +
          ":" +
          String(seconds).padStart(2, "0");

        countdownEl.textContent = formattedTime;
      }
    );
  }
});