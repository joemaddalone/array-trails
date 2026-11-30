import "./styles.css";

import {
  scan,
  cycle,
  bounce,
  snake,
  spiral,
  diagonal,
  perimeter,
  compose2D,
  ribbon,
} from "array-trails";

const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const arr1 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const arr2 = [
  ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"],
  ["M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X"],
  ["Y", "Z", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j"],
  ["k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v"],
];

const scanContainer = $(`#scan`);
const cycleContainer = $(`#cycle`);
const bounceContainer = $(`#bounce`);
const snakeContainer = $(`#snake`);
const spiralContainer = $(`#spiral`);
const diagonalContainer = $(`#diagonal`);
const perimeterContainer = $(`#perimeter`);
const composeContainer = $(`#compose`);
const ribbonContainer = $(`#ribbon`)

const buildUI = () => {
  const numFrag = () => {
    const d1 = document.createDocumentFragment();
    arr1.forEach((_, i) => {
      const d = document.createElement("div");
      d.innerText = i;
      d.classList.add("flex-center");
      d.classList.add("el");
      d.classList.add(`el-${i}`);
      d1.appendChild(d);
    });
    return d1;
  };

  const letterFrag = () => {
    const d1 = document.createDocumentFragment();
    arr2.forEach((c, i) => {
      const d = document.createElement("div");
      c.forEach((e, i) => {
        const ed = document.createElement("div");
        ed.innerText = e;
        ed.classList.add("flex-center");
        ed.classList.add("el");
        ed.classList.add(`el-${e}`);
        d.appendChild(ed);
      });
      d1.appendChild(d);
    });
    return d1;
  };

  cycleContainer.appendChild(numFrag());
  scanContainer.appendChild(numFrag());
  bounceContainer.appendChild(letterFrag());
  snakeContainer.appendChild(letterFrag());
  spiralContainer.appendChild(letterFrag());
  diagonalContainer.appendChild(letterFrag());
  perimeterContainer.appendChild(letterFrag());
  composeContainer.appendChild(letterFrag());
  ribbonContainer.appendChild(letterFrag())
};

const scanner = scan(arr1);
const cycler = cycle(arr1);
const bouncer = bounce(arr2);
const snaker = snake([arr2[0], arr2[1], arr2[2], arr2[3]]);
const spiraler = spiral(arr2);
const diagonaler = diagonal(arr2);
const perimeterer = perimeter(arr2);
const composer = compose2D(
  arr2,
  scan([0, 1, 2, 3]),
  cycle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
);
const ribboner = ribbon(snake(arr2), 5);

const animate = () => {
  const scanEl = scanner.next().value.el;
  const cycleEl = cycler.next().value.el;
  const bounceEl = bouncer.next().value.el;
  const snakeEl = snaker.next().value.el;
  const spiralEl = spiraler.next().value.el;
  const diagonalEl = diagonaler.next().value.el;
  const perimeterEl = perimeterer.next().value.el;
  const composeEl = composer.next().value.el;
  const ribbonSteps = ribboner.next().value;

  $$(".el").forEach((e) => {
    e.classList.remove("active");
    e.classList.remove("tail");
  });

  $(`#scan .el-${scanEl}`).classList.add("active");
  $(`#cycle .el-${cycleEl}`).classList.add("active");
  $(`#bounce .el-${bounceEl}`).classList.add("active");
  $(`#snake .el-${snakeEl}`).classList.add("active");
  $(`#spiral .el-${spiralEl}`).classList.add("active");
  $(`#diagonal .el-${diagonalEl}`).classList.add("active");
  $(`#perimeter .el-${perimeterEl}`).classList.add("active");
  $(`#compose .el-${composeEl}`).classList.add("active");

  ribbonSteps.forEach((step, idx) => {
    const el = $(`#ribbon .el-${step.el}`);
    if (el) {
      el.classList.add(idx === 0 ? "active" : "tail");
    }
  });

  setTimeout(() => requestAnimationFrame(animate), 100);
};

buildUI();
requestAnimationFrame(animate);
