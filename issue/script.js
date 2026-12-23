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
  4. Card 1          chase the bug away
  5. Card 2          stick the note on the box
  6. Card 3          show the lines on the paper
  7. Card 4          open or closed
  8. Card 5          pick the note that helps
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "Tell the team." to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const playAgainButton = document.querySelector("#play-again");
const bugButton = document.querySelector("#bug-button");
const noteButton = document.querySelector("#note-button");
const paperLines = [...document.querySelectorAll(".paper-line")];
const stateButtons = [...document.querySelectorAll(".switch button")];
const goodNote = document.querySelector("#good-note");
const badNote = document.querySelector("#bad-note");
const [bugCard, stickCard, writeCard, stateCard, helpCard] = cards;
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


function shooBug() {
  bugCard.classList.add("ran");
  writeText(bugCard, "Tell the team.");
  finishCard(bugCard);
}

bugButton.addEventListener("click", shooBug);

function setNote(hasNote) {
  stickCard.classList.toggle("has-note", hasNote);
  noteButton.textContent = hasNote ? "Take it off" : "Stick the note";
}

function tapNote() {
  const hasNote = !stickCard.classList.contains("has-note");
  setNote(hasNote);
  writeText(stickCard, hasNote ? "Stuck!" : "");
  finishCard(stickCard);
}

noteButton.addEventListener("click", tapNote);

function openLine(line) {
  line.classList.add("open");
  replayMovement(line, "jump");
  if (paperLines.every((oneLine) => oneLine.classList.contains("open"))) {
    writeText(writeCard, "All of these work.");
    finishCard(writeCard);
  }
}

paperLines.forEach((line) => line.addEventListener("click", () => openLine(line)));

function showState(state) {
  stateCard.dataset.state = state;
  stateButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.state === state));
  writeText(stateCard, state === "open" ? "Still to do" : "No more work here");
  finishCard(stateCard);
}

stateButtons.forEach((button) => button.addEventListener("click", () => showState(button.dataset.state)));

function pickNote(isGood) {
  if (!isGood) replayMovement(badNote, "wrong");
  if (isGood) replayMovement(helpCard, "jump");
  goodNote.classList.add("right");
  writeText(helpCard, isGood ? "Right! Now they can find it." : "Nope. What doesn’t work?");
  finishCard(helpCard);
}

goodNote.addEventListener("click", () => pickNote(true));
badNote.addEventListener("click", () => pickNote(false));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  bugCard.classList.remove("ran");
  setNote(false);
  paperLines.forEach((line) => line.classList.remove("open", "jump"));
  delete stateCard.dataset.state;
  stateButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  helpCard.classList.remove("jump");
  goodNote.classList.remove("right");
  badNote.classList.remove("wrong");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
