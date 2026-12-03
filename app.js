const today = new Date();

let events = JSON.parse(localStorage.getItem("events")) || [];

function saveEvents() {
  localStorage.setItem("events", JSON.stringify(events));
}

function toDateText(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function niceDate(dateText) {
  const date = new Date(dateText + "T00:00");
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function buildPlan() {
  const todayText = toDateText(today);
  const tomorrowText = toDateText(addDays(today, 1));
  const in3DaysText = toDateText(addDays(today, 3));

  const eventToday = events.find(
    (e) => e.type === "event" && e.date === todayText,
  );
  const examSoon = events.find(
    (e) => e.type === "exam" && e.date >= todayText && e.date <= in3DaysText,
  );
  const testTomorrow = events.find(
    (e) => e.type === "test" && e.date === tomorrowText,
  );

  if (eventToday) {
    return {
      mode: "Minimum day: " + eventToday.what + ". Do the floor, never zero.",
      warning: true,
      items: [
        { time: "07:00–07:10", task: "Wake + Daily Text", note: "No snooze." },
        {
          time: "07:15–09:00",
          task: "Fixed chores",
          note: "As usual if you are home.",
        },
        {
          time: "09:15–09:30",
          task: "Workout, 15 min",
          note: "Short, hard, done.",
        },
        {
          time: "09:40–09:50",
          task: "LMS check, 10 min",
          note: "Deadlines only.",
        },
        {
          time: "Any time",
          task: "Skill learning, 30 min",
          note: "Fit it in, or make it up on Sunday.",
        },
        { time: "Evening", task: "Read, 10 min", note: "Then plan tomorrow." },
      ],
    };
  }

  const dayOfWeek = today.getDay();
  const isMopDay = dayOfWeek === 3 || dayOfWeek === 6;
  let chores;
  if (isMopDay) {
    chores = [
      {
        time: "07:15–09:00",
        task: "Sweep + mop",
        note: "Whole house. Empty the dustbin. Done by 9:00.",
      },
    ];
  } else {
    chores = [
      {
        time: "07:15–08:00",
        task: "Sweep + empty dustbin",
        note: "Done by 8:00. No phone.",
      },
      {
        time: "08:10–09:00",
        task: "Wash car / other chores",
        note: "Hard stop at 9:00.",
      },
    ];
  }

  let mode = "Normal day. Protect 11:00–14:30.";
  let warning = false;
  let peak = [
    {
      time: "11:00–12:30",
      task: "Skill learning",
      note: "Phone in another room. Laptop only.",
      peak: true,
    },
    { time: "12:30–12:45", task: "Break", note: "Move. No social media." },
    {
      time: "12:45–14:30",
      task: "LMS coursework",
      note: "Finish the one target you picked.",
      peak: true,
    },
  ];
  let afternoon = {
    time: "15:00–16:00",
    task: "Light review",
    note: "Recall this morning from memory.",
  };

  if (examSoon) {
    mode =
      "Exam mode: " +
      examSoon.what +
      " on " +
      niceDate(examSoon.date) +
      ". The peak window is revision.";
    warning = true;
    peak = [
      {
        time: "11:00–14:30",
        task: "Revision: " + examSoon.what,
        note: "Past questions first, then weak topics.",
        peak: true,
      },
    ];
    afternoon = {
      time: "15:30–16:00",
      task: "Skill learning, 30 min",
      note: "Keep the streak alive.",
    };
  } else if (testTomorrow) {
    mode =
      "Test tomorrow: " + testTomorrow.what + ". Morning block is revision.";
    warning = true;
    peak = [
      {
        time: "11:00–12:30",
        task: "Revision: " + testTomorrow.what,
        note: "Past questions, then a self-test.",
        peak: true,
      },
      { time: "12:30–12:45", task: "Break", note: "Move. No social media." },
      {
        time: "12:45–14:30",
        task: "LMS coursework",
        note: "Keep other deadlines moving.",
        peak: true,
      },
    ];
    afternoon = {
      time: "15:00–15:45",
      task: "Skill learning (moved)",
      note: "Shorter today, not skipped.",
    };
  }

  return {
    mode: mode,
    warning: warning,
    items: [
      {
        time: "07:00–07:10",
        task: "Wake + Daily Text",
        note: "No snooze. Read it, write one line on how it applies today.",
      },
      ...chores,
      {
        time: "09:15–09:40",
        task: "Workout",
        note: "25 minutes, hard. Warm up 5, work 15, cool down 5.",
      },
      { time: "09:40–10:10", task: "Shower + breakfast", note: "" },
      { time: "10:10–10:35", task: "Read a bit", note: "25 minutes." },
      {
        time: "10:35–11:00",
        task: "LMS check + messages",
        note: "Deadlines for 14 days. Pick ONE target.",
      },
      ...peak,
      { time: "14:30–15:00", task: "Lunch + rest", note: "" },
      afternoon,
      {
        time: "16:00–17:00",
        task: "Talk to friends",
        note: "Calls, replies, group chats, all here.",
      },
      {
        time: "20:00",
        task: "Wrap-up",
        note: "Check off today. Plan tomorrow.",
      },
    ],
  };
}

const scheduleList = document.getElementById("schedule");
const modeBanner = document.getElementById("mode");
const dayTitle = document.getElementById("day-title");
const countdown = document.getElementById("countdown");
const form = document.getElementById("event-form");
const eventsList = document.getElementById("events");

dayTitle.textContent =
  "Today: " +
  today.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

const start = new Date(2027, 0, 1);
const msPerDay = 1000 * 60 * 60 * 24;
const daysLeft = Math.ceil((start - today) / msPerDay);

if (daysLeft > 0) {
  countdown.textContent = "Day 1 of 90 starts in " + daysLeft + " days";
} else {
  countdown.textContent = "Day " + (1 - daysLeft) + " of 90";
}

function showSchedule() {
  const plan = buildPlan();

  modeBanner.textContent = plan.mode;
  modeBanner.classList.toggle("warning", plan.warning);

  scheduleList.innerHTML = "";

  for (const item of plan.items) {
    const li = document.createElement("li");
    if (item.peak) {
      li.classList.add("peak");
    }

    const time = document.createElement("span");
    time.className = "time";
    time.textContent = item.time;

    const task = document.createElement("strong");
    task.textContent = item.task;

    const note = document.createElement("small");
    note.textContent = item.note;

    li.append(time, task, note);
    scheduleList.appendChild(li);
  }
}

function showEvents() {
  const todayText = toDateText(today);
  const upcoming = events
    .filter((e) => e.date >= todayText)
    .sort((a, b) => a.date.localeCompare(b.date));

  eventsList.innerHTML = "";

  if (upcoming.length === 0) {
    const li = document.createElement("li");
    li.textContent =
      "Nothing coming up. Add a test, exam or event the moment you know.";
    eventsList.appendChild(li);
    return;
  }

  for (const e of upcoming) {
    const li = document.createElement("li");
    li.className = "event";

    const text = document.createElement("span");
    text.textContent = niceDate(e.date) + " · " + e.what + " (" + e.type + ")";

    const removeButton = document.createElement("button");
    removeButton.textContent = "✕";
    removeButton.className = "remove";
    removeButton.addEventListener("click", function () {
      events = events.filter((x) => x.id !== e.id);
      saveEvents();
      render();
    });

    li.append(text, removeButton);
    eventsList.appendChild(li);
  }
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const newEvent = {
    id: Date.now(),
    what: document.getElementById("what").value.trim(),
    date: document.getElementById("date").value,
    time: document.getElementById("time").value,
    type: document.getElementById("type").value,
  };

  events.push(newEvent);
  saveEvents();
  form.reset();
  render();
});

function render() {
  showSchedule();
  showEvents();
}

render();
