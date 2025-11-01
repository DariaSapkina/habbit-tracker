"use strict";

let habbits = [];
const HABBIT_KEY = "HABBIT_KEY";
let globalActiveHabbit;

const page = {
  menu: document.querySelector(".menu__list"),
  header: {
    title: document.querySelector(".app__title"),
    progressPercent: document.querySelector(".progress__percent"),
    progressCoverBar: document.querySelector(".progress__cover-bar"),
  },
  popUp: {
    window: document.querySelector(".app__popUp"),
    getInput: function (name) {
      return document.querySelector(`[name = "${name}"]`);
    },
    habbitType: function (type) {
      return document.querySelector(`[select = "${type}"]`);
    },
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

/* popUp */

function closePopUp() {
  page.popUp.window.classList.add("app__popUp-hidden");
}

function openPopUp() {
  page.popUp.window.classList.remove("app__popUp-hidden");
}

function selectHabbitIcon(event) {
  event.preventDefault();
  const types = ["sport", "water", "food"];
  const button = event.target;
  const selectType = button.getAttribute("select");
  if (!selectType) {
    return;
  }
  for (const type of types) {
    if (type === selectType) {
      page.popUp.habbitType(type).classList.add("popUp__list-item_active");
    } else {
      document;
      page.popUp.habbitType(type).classList.remove("popUp__list-item_active");
    }
  }
}

function addHabbit(event) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const habbitName = data.get("name");
  const habbitGoal = data.get("goal");
  page.popUp.getInput("name").classList.remove("popUp__input_error");
  page.popUp.getInput("goal").classList.remove("popUp__input_error");
  if (!habbitName) {
    page.popUp.getInput("name").classList.add("popUp__input_error");
    return;
  }
  if (!habbitGoal) {
    page.popUp.getInput("goal").classList.add("popUp__input_error");
    return;
  }
  if (!Number(habbitGoal)) {
    page.popUp.getInput("goal").classList.add("popUp__input_error");
    return;
  }
  const selectedButton = document.querySelector(".popUp__list-item_active");
  const selectedType = selectedButton.getAttribute("select");
  const habbit = {
    id: habbits.length + 1,
    icon: selectedType,
    name: habbitName,
    target: habbitGoal,
    days: [],
  };
  habbits.push(habbit);
  saveData();
  closePopUp();
  globalActiveHabbit = habbit;
  rerender(habbit);
}

/* work with habbits */

function isAciveHabbit(habbit) {
  if (habbit.id === globalActiveHabbit.id) {
    return true;
  }
  return false;
}

function createButtonMenu(habbit) {
  const element = document.createElement("button");
  element.setAttribute("menu-habbit-id", habbit.id);
  element.classList.add("menu__item");
  element.addEventListener("click", () => {
    rerender(habbit);
  });
  element.innerHTML = `<img src="./images/${habbit.icon}.svg" alt="${habbit.name}" />`;
  if (isAciveHabbit(habbit)) {
    element.classList.add("menu__item_active");
  }
  return element;
}

/*work with days */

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
    if (habbit.id === globalActiveHabbit.id) {
      return {
        ...habbit,
        days: habbit.days.concat([{ comment }]),
      };
    }
    return habbit;
  });
  globalActiveHabbit = habbits.find(
    (habbit) => habbit.id === globalActiveHabbit.id
  );
  rerender(globalActiveHabbit);
  saveData();
  form["comment"].value = "";
}

function deleteDay(dayId) {
  habbits
    .find((habbit) => habbit.id === globalActiveHabbit.id)
    .days.splice(dayId, 1);
  rerender(globalActiveHabbit);
  saveData();
}

/* render */

function rerenderMenu() {
  for (const habbit of habbits) {
    const existed = page.menuButton(habbit.id);
    if (!existed) {
      const element = createButtonMenu(habbit);
      page.menu.appendChild(element);
    } else {
      if (isAciveHabbit(habbit)) {
        existed.classList.add("menu__item_active");
      } else {
        existed.classList.remove("menu__item_active");
      }
    }
  }
}

function rerenderHead() {
  page.header.title.innerHTML = globalActiveHabbit.name;
  const progress =
    globalActiveHabbit.days.length / globalActiveHabbit.target > 1
      ? 100
      : (globalActiveHabbit.days.length / globalActiveHabbit.target) * 100;
  page.header.progressPercent.innerHTML = `${progress.toFixed(0)}%`;
  page.header.progressCoverBar.setAttribute("style", `width: ${progress}%`);
}

function rerenderDays() {
  page.days.innerHTML = "";
  globalActiveHabbit.days.forEach((day, i) => {
    const habbit = document.createElement("div");
    habbit.classList.add("habbit");
    habbit.setAttribute("habbit-day-id", i);
    habbit.setAttribute("habbit-id", globalActiveHabbit.id);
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
    globalActiveHabbit.days.length + 1
  }`;
}

function rerender(activeHabbit) {
  if (habbits.some((habbit) => habbit.id === activeHabbit.id)) {
    globalActiveHabbit = activeHabbit;
    rerenderMenu();
    rerenderHead();
    rerenderDays();
  }
}

/* init */

(() => {
  loadData();
  rerender(habbits[0]);
})();
