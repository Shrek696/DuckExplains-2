/*
==============================================================
      _   ___     ___    ____   ____ ____  ___ ____ _____
     | | / \ \   / / \  / ___| / ___|  _ \|_ _|  _ \_   _|
  _  | |/ _ \ \ / / _ \ \___ \| |   | |_) || || |_) || |
 | |_| / ___ \ V / ___ \ ___) | |___|  _ < | ||  __/ | |
  \___/_/   \_\_/_/   \_\____/ \____|_| \_\___|_|    |_|

  WHAT HAPPENS WHEN YOU TAP
==============================================================

  In this file, from top to bottom:
  1. Find things     get the parts we need from index.html
  2. Move            swipe, arrow button and arrow keys
  3. Helpers         write text and replay a movement
  4. Card 1          calm the two ducks
  5. Card 2          tap the computer
  6. Card 3          tap the cloud
  7. Card 4          Git or GitHub
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "Surprise!" to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const playAgainButton = document.querySelector("#play-again");
const arguingDucks = document.querySelector("#arguing-ducks");
const computerButton = document.querySelector("#computer-button");
const cloudButton = document.querySelector("#cloud-button");
const toolButtons = [...document.querySelectorAll(".switch button")];
const yesAnswer = document.querySelector("#yes-answer");
const noAnswer = document.querySelector("#no-answer");
const [argueCard, computerCard, cloudCard, whoCard, questionCard] = cards;
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const firstTexts = cards.map((card) => card.querySelector("p")?.textContent);
let currentCard = 0;

function goToCard(number) {
  const safeNumber = Math.max(0, Math.min(cards.length - 1, number));
  if (feed.contains(document.activeElement)) feed.focus({ preventScroll: true });
  setTimeout(() => {
    cards[safeNumber].scrollIntoView({ behavior: wantsLessMotion.matches ? "auto" : "smooth" });
  }, 50);
}


function showCard(number) {
  currentCard = number;
  dots.forEach((dot, index) => dot.classList.toggle("on", index === number));
  nextButton.hidden = number === cards.length - 1;
  nextButton.classList.toggle("ready", cards[number].classList.contains("done"));
}

function finishCard(card) {
  card.classList.add("done");
  showCard(cards.indexOf(card));
}

const cardWatcher = new IntersectionObserver((changes) => {
  changes.forEach((change) => {
    if (change.isIntersecting) showCard(cards.indexOf(change.target));
  });
}, { root: feed, threshold: 0.51 });

cards.forEach((card) => cardWatcher.observe(card));

nextButton.addEventListener("click", () => goToCard(currentCard + 1));


addEventListener("keydown", (event) => {
  const steps = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
  if (!steps[event.key]) return;
  event.preventDefault();
  goToCard(currentCard + steps[event.key]);
});

function writeText(card, text) {
  card.querySelector("p").textContent = text;
}

function replayMovement(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}


function calmDucks() {
  replayMovement(arguingDucks, "calm");
  writeText(argueCard, "Surprise!");
  finishCard(argueCard);
}

arguingDucks.addEventListener("click", calmDucks);

function saveChanges() {
  replayMovement(computerButton, "saved");
  writeText(computerCard, "It saves your changes.");
  finishCard(computerCard);
}

computerButton.addEventListener("click", saveChanges);

function shareOnline() {
  cloudButton.classList.add("shared");
  writeText(cloudCard, "Now you can share it.");
  finishCard(cloudCard);
}

cloudButton.addEventListener("click", shareOnline);

function showTool(tool) {
  whoCard.dataset.tool = tool;
  toolButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.tool === tool));
  writeText(whoCard, tool === "git" ? "Saves" : "Shares");
  finishCard(whoCard);
}

toolButtons.forEach((button) => button.addEventListener("click", () => showTool(button.dataset.tool)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(noAnswer, "wrong");
  yesAnswer.classList.add("right");
  questionCard.classList.add("answered");
  writeText(questionCard, isRight ? "Right! It works offline." : "Nope. Git works offline.");
  finishCard(questionCard);
}

yesAnswer.addEventListener("click", () => answerQuestion(true));
noAnswer.addEventListener("click", () => answerQuestion(false));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  arguingDucks.classList.remove("calm");
  computerButton.classList.remove("saved");
  cloudButton.classList.remove("shared");
  delete whoCard.dataset.tool;
  toolButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  questionCard.classList.remove("answered");
  yesAnswer.classList.remove("right");
  noAnswer.classList.remove("wrong");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
