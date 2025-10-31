"use strict";

let habbits = [];
const HABBIT_KEY = "HABBIT_KEY";
let globalActiveHabbitId;

/* page */

const page = {
  menu: document.querySelector(".menu__list"),
  header: {
    title: document.querySelector(".app__title"),
    progressPercent: document.querySelector(".progress__percent"),
    progressCoverBar: document.querySelector(".progress__cover-bar"),
  },
  days: document.querySelector(".app__habbits-list"),
  menuButton: function (id) {
    return document.querySelector(`[menu-habbit-id = "${id}"]`);
  },
};

/* utils */

function loadData() {
  const habbitsString = localStorage.getItem(HABBIT_KEY);
  const habbitsArray = JSON.parse(habbitsString);
  if (Array.isArray(habbitsArray)) {
    habbits = habbitsArray;
  }
}

function saveData() {
  localStorage.setItem(HABBIT_KEY, JSON.stringify(habbits));
}

/* render */
function rerenderMenu(activeHabbit) {
  for (const habbit of habbits) {
    const existed = page.menuButton(habbit.id);
    if (!existed) {
      const element = document.createElement("button");
      element.setAttribute("menu-habbit-id", habbit.id);
      element.classList.add("menu__item");
      element.addEventListener("click", () => {
        rerender(habbit.id);
      });
      element.innerHTML = `<img src="./images/${habbit.icon}.svg" alt="${habbit.name}" />`;
      if (activeHabbit.id == habbit.id) {
        element.classList.add("menu__item_active");
      }
      page.menu.appendChild(element);
      continue;
    }
    if (activeHabbit.id == habbit.id) {
      existed.classList.add("menu__item_active");
    } else {
      existed.classList.remove("menu__item_active");
    }
  }
}

function rerenderHead(activeHabbit) {
  page.header.title.innerHTML = activeHabbit.name;
  const progress =
    activeHabbit.days.length / activeHabbit.target > 1
      ? 100
      : (activeHabbit.days.length / activeHabbit.target) * 100;
  page.header.progressPercent.innerHTML = `${progress.toFixed(0)}%`;
  page.header.progressCoverBar.setAttribute("style", `width: ${progress}%`);
}

function rerenderDays(activeHabbit) {
  page.days.innerHTML = "";
  activeHabbit.days.forEach((day, i) => {
    const habbit = document.createElement("div");
    habbit.classList.add("habbit");
    habbit.setAttribute("habbit-day-id", i);
    habbit.setAttribute("habbit-id", activeHabbit.id);
    page.days.appendChild(habbit);

    const habbitDay = document.createElement("div");
    habbitDay.classList.add("habbit__day");
    habbitDay.innerHTML = `День ${i + 1}`;
    habbit.appendChild(habbitDay);

    const habbitCommentBox = document.createElement("div");
    habbitCommentBox.classList.add("habbit__comment");
    habbit.appendChild(habbitCommentBox);

    const habbitCommentText = document.createElement("div");
    habbitCommentText.classList.add("habbit__comment-text");
    habbitCommentText.innerHTML = day.comment;
    habbitCommentBox.appendChild(habbitCommentText);

    const habbitButton = document.createElement("button");
    habbitButton.classList.add("habbit__comment-del");
    habbitButton.innerHTML =
      '<img src="./images/delete.svg" alt="Удалить комментарий" />';
    habbitButton.addEventListener("click", () => {
      deleteDay(i);
    });
    habbitCommentBox.appendChild(habbitButton);
  });
  document.querySelector(".new-habbit__day").innerText = `День ${
    activeHabbit.days.length + 1
  }`;
}

function rerender(activeHabbitId) {
  globalActiveHabbitId = activeHabbitId;
  const activeHabbit = habbits.find((habbit) => habbit.id === activeHabbitId);
  if (!activeHabbit) {
    return;
  }
  rerenderMenu(activeHabbit);
  rerenderHead(activeHabbit);
  rerenderDays(activeHabbit);
}

/*work with days */

function deleteDay(dayId) {
  habbits
    .find((habbit) => habbit.id === globalActiveHabbitId)
    .days.splice(dayId, 1);
  rerender(globalActiveHabbitId);
  saveData();
}

function addDays(event) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const comment = data.get("comment");
  form["comment"].classList.remove("new-habbit__input_error");
  if (!comment) {
    form["comment"].classList.add("new-habbit__input_error");
    return;
  }
  habbits = habbits.map((habbit) => {
    if (habbit.id === globalActiveHabbitId) {
      return {
        ...habbit,
        days: habbit.days.concat([{ comment }]),
      };
    }
    return habbit;
  });
  rerender(globalActiveHabbitId);
  saveData();
  form["comment"].value = "";
}

/* init */

(() => {
  loadData();
  rerender(habbits[0].id);
})();
