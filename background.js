const DEFAULT_INTERVAL_MIN = 45;

chrome.runtime.onInstalled.addListener(() => {
  createWaterAlarm(DEFAULT_INTERVAL_MIN);
});

chrome.runtime.onStartup.addListener(() => {
  chrome.storage.sync.get(
    { intervalMinutes: DEFAULT_INTERVAL_MIN },
    (data) => {
      createWaterAlarm(data.intervalMinutes);
    }
  );
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.intervalMinutes) {
    createWaterAlarm(changes.intervalMinutes.newValue);
  }
});

function createWaterAlarm(intervalMinutes) {
  chrome.alarms.clear("waterReminder", () => {
    const nextTime = Date.now() + intervalMinutes * 60 * 1000;

    chrome.alarms.create("waterReminder", {
      when: nextTime,
      periodInMinutes: intervalMinutes
    });

    chrome.storage.sync.set({
      nextReminderTime: nextTime
    });
  });
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== "waterReminder") return;

  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      if (tab.url && tab.url.startsWith("http")) {
        chrome.tabs.sendMessage(tab.id, {
          type: "SHOW_CAT"
        }).catch(() => {
          // Ignore tabs where the content script cannot run.
        });
      }
    });
  });

  chrome.notifications.create({
    type: "basic",
    title: "Time to drink water!",
    message: "Your water cat is coming to remind you. 💧"
  });

  chrome.storage.sync.get(
    { intervalMinutes: DEFAULT_INTERVAL_MIN },
    (data) => {
      const newNextTime =
        Date.now() + data.intervalMinutes * 60 * 1000;

      chrome.storage.sync.set({
        nextReminderTime: newNextTime
      });
    }
  );
});