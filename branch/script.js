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
  4. Card 1          mess up the duck
  5. Card 2          one road becomes two
  6. Card 3          paint, hat and mustache
  7. Card 4          keep it or drop it
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "Main is fine" to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const playAgainButton = document.querySelector("#play-again");
const redButton = document.querySelector("#red-button");
const branchButton = document.querySelector("#branch-button");
const paintButton = document.querySelector("#paint-button");
const hatButton = document.querySelector("#hat-button");
const mustacheButton = document.querySelector("#mustache-button");
const choiceButtons = [...document.querySelectorAll(".switch button")];
const yesBroken = document.querySelector("#yes-broken");
const notBroken = document.querySelector("#not-broken");
const paints = ["red", "blue", "pink"];
const [messCard, roadCard, crazyCard, choiceCard, questionCard] = cards;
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


function setMess(isMessy) {
  messCard.classList.toggle("messy", isMessy);
  redButton.textContent = isMessy ? "Go back" : "!";
  redButton.setAttribute("aria-label", isMessy ? "Go back" : "Mess it up");
}

function tapRedButton() {
  setMess(!messCard.classList.contains("messy"));
  writeText(messCard, "The real one is safe.");
  finishCard(messCard);
}

redButton.addEventListener("click", tapRedButton);

function makeBranch() {
  writeText(roadCard, "One road becomes two.");
  finishCard(roadCard);
}

branchButton.addEventListener("click", makeBranch);

function finishTrying() {
  writeText(crazyCard, "Main is still yellow.");
  finishCard(crazyCard);
}

function paintDuck() {
  const next = (paints.indexOf(crazyCard.dataset.paint) + 1) % paints.length;
  crazyCard.dataset.paint = paints[next];
  finishTrying();
}

function switchExtra(button, name) {
  const isOn = crazyCard.dataset[name] === "on";
  crazyCard.dataset[name] = isOn ? "off" : "on";
  button.setAttribute("aria-pressed", !isOn);
  finishTrying();
}

paintButton.addEventListener("click", paintDuck);
hatButton.addEventListener("click", () => switchExtra(hatButton, "hat"));
mustacheButton.addEventListener("click", () => switchExtra(mustacheButton, "mustache"));

function showChoice(choice) {
  choiceCard.dataset.choice = choice;
  choiceButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.choice === choice));
  writeText(choiceCard, choice === "keep" ? "Merged into main" : "Main is fine");
  finishCard(choiceCard);
}

choiceButtons.forEach((button) => button.addEventListener("click", () => showChoice(button.dataset.choice)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(yesBroken, "wrong");
  notBroken.classList.add("right");
  replayMovement(questionCard, "answered");
  writeText(questionCard, isRight ? "Right! Main is safe." : "Nope. Main is safe.");
  finishCard(questionCard);
}

yesBroken.addEventListener("click", () => answerQuestion(false));
notBroken.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  setMess(false);
  delete crazyCard.dataset.paint;
  delete crazyCard.dataset.hat;
  delete crazyCard.dataset.mustache;
  [hatButton, mustacheButton].forEach((button) => button.setAttribute("aria-pressed", false));
  delete choiceCard.dataset.choice;
  choiceButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  questionCard.classList.remove("answered");
  yesBroken.classList.remove("wrong");
  notBroken.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
