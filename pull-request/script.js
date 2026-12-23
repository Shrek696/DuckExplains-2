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
  4. Card 1          open the gift
  5. Card 2          send the letter
  6. Card 3          look at before and after
  7. Card 4          yes or no
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "Merged!" to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const playAgainButton = document.querySelector("#play-again");
const giftButton = document.querySelector("#gift-button");
const sendButton = document.querySelector("#send-button");
const lookButton = document.querySelector("#look-button");
const decideButtons = [...document.querySelectorAll(".switch button")];
const rightAnswer = document.querySelector("#right-answer");
const wrongAnswer = document.querySelector("#wrong-answer");
const [giftCard, sendCard, lookCard, decideCard, questionCard] = cards;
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


function openGift() {
  giftCard.classList.add("unwrapped");
  writeText(giftCard, "A party hat!");
  finishCard(giftCard);
}

giftButton.addEventListener("click", openGift);

function sendRequest() {
  replayMovement(sendCard, "sent");
  writeText(sendCard, "Sent! Now they can look.");
  finishCard(sendCard);
}

sendButton.addEventListener("click", sendRequest);

function lookAtChange() {
  writeText(lookCard, "Before and after.");
  finishCard(lookCard);
}

lookButton.addEventListener("click", lookAtChange);

function showAnswer(answer) {
  decideCard.dataset.answer = answer;
  decideButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.answer === answer));
  writeText(decideCard, answer === "yes" ? "Merged!" : "Closed. Nothing changed.");
  finishCard(decideCard);
}

decideButtons.forEach((button) => button.addEventListener("click", () => showAnswer(button.dataset.answer)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.remove("box-closed");
  writeText(questionCard, isRight ? "Right! It’s their project." : "Nope. They can only ask.");
  finishCard(questionCard);
}

rightAnswer.addEventListener("click", () => answerQuestion(true));
wrongAnswer.addEventListener("click", () => answerQuestion(false));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  giftCard.classList.remove("unwrapped");
  sendCard.classList.remove("sent");
  delete decideCard.dataset.answer;
  decideButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  questionCard.classList.add("box-closed");
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
