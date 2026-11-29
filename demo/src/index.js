import "./styles.css";

import { scan, cycle, bounce, snake } from "array-trails";

const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const arr1 = [0, 1, 2, 3, 4, 5, 6];
const arr2 = [
  ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"],
  ["M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X"],
  ["Y", "Z", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j"],
  ["k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v"],
];

const scanner = scan(arr1);
const cycler = cycle(arr1);
const bouncer = bounce(arr2);
const snaker = snake([arr2[0], arr2[1], arr2[2]]);

const animate = () => {
  const scanEl = scanner.next().value.el;
  const cycleEl = cycler.next().value.el;
  const bounceEl = bouncer.next().value.el;
  const snakeEl = snaker.next().value.el;
  $$(".el").forEach((e) => e.classList.remove("active"));
  $(`#scan .el-${scanEl}`).classList.add("active");
  $(`#cycle .el-${cycleEl}`).classList.add("active");
  $(`#bounce .el-${bounceEl}`).classList.add("active");
  $(`#snake .el-${snakeEl}`).classList.add("active");
  setTimeout(function () {
    requestAnimationFrame(animate);
  }, 150);
};

requestAnimationFrame(animate);
