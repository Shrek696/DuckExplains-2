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
  4. Card 1          press the green button
  5. Card 2          open the shelf
  6. Card 3          pick your computer
  7. Card 4          tap the searching duck
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "There it is!" to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const playAgainButton = document.querySelector("#play-again");
const greenButton = document.querySelector("#green-button");
const releasesButton = document.querySelector("#releases-button");
const things = [...document.querySelectorAll(".thing")];
const searchingDuck = document.querySelector("#searching-duck");
const rightAnswer = document.querySelector("#right-answer");
const wrongAnswer = document.querySelector("#wrong-answer");
const [buryCard, shelfCard, pickCard, searchCard, questionCard] = cards;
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
  cards[number].classList.add("seen");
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


function pressGreenButton() {
  replayMovement(buryCard, "buried");
  writeText(buryCard, "That’s code. Not the app.");
  finishCard(buryCard);
}

greenButton.addEventListener("click", pressGreenButton);

function setShelf(isOpen) {
  shelfCard.classList.toggle("opened", isOpen);
  releasesButton.textContent = isOpen ? "Close" : "Releases";
}

function tapReleases() {
  const isOpen = !shelfCard.classList.contains("opened");
  setShelf(isOpen);
  writeText(shelfCard, isOpen ? "There it is!" : "");
  finishCard(shelfCard);
}

releasesButton.addEventListener("click", tapReleases);

function pickComputer(thing) {
  thing.classList.add("open");
  replayMovement(thing, "bounce");
  const name = thing.querySelector("b").textContent;
  const file = thing.querySelector("small").textContent;
  writeText(pickCard, `${name}: ${file}.`);
  finishCard(pickCard);
}

things.forEach((thing) => thing.addEventListener("click", () => pickComputer(thing)));

function searchDuck() {
  replayMovement(searchCard, "found");
  writeText(searchCard, "Maybe there’s no app.");
  finishCard(searchCard);
}

searchingDuck.addEventListener("click", searchDuck);

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.remove("box-closed");
  writeText(questionCard, isRight ? "Right!" : "Nope. That’s the code.");
  finishCard(questionCard);
}

rightAnswer.addEventListener("click", () => answerQuestion(true));
wrongAnswer.addEventListener("click", () => answerQuestion(false));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done", "seen");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  buryCard.classList.remove("buried");
  setShelf(false);
  things.forEach((thing) => thing.classList.remove("open", "bounce"));
  searchCard.classList.remove("found");
  questionCard.classList.add("box-closed");
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
