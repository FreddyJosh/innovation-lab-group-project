/* -------------------------
   Load saved game state
------------------------- */
function loadSavedState() {
  const saved = localStorage.getItem("crownQuestState");
  if (!saved) return null;
  return JSON.parse(saved);
}

/* -------------------------
   Questions
------------------------- */
const QUESTIONS = [
  { story: "The sorcerer struck the ruined gate.", q: "What is the output of 2+3 in Python?", options: ["4", "5", "6", "10"], a: 1 },
  { story: "The king marches forward.", q: "Which keyword defines a function?", options: ["func", "define", "def", "lambda"], a: 2 },
  { story: "A shadow moves behind the pillar.", q: "Which of these is a loop?", options: ["for", "range", "input", "print"], a: 0 },
  { story: "The magical fire glows brighter.", q: "Which converts a value to integer?", options: ["str()", "int()", "chr()", "ord()"], a: 1 },
  { story: "The crown shines in the distance.", q: "Which comparison is false?", options: ["3==3", "5<2", "1!=1", "2>1"], a: 1 },
  { story: "A distant roar echoes.", q: "Which is a Python list?", options: ["(1,2)", "[1,2]", "{1,2}", "<1,2>"], a: 1 },
  { story: "The king feels stronger.", q: "Which operator checks equality?", options: ["=", "==", "===", "!="], a: 1 },
  { story: "The king is very close to the crown!", q: "Which is a valid variable name?", options: ["1val", "val_1", "val-1", "val.1"], a: 1 },
  { story: "A magical light surrounds the crown.", q: "What is the output of bool(0)?", options: ["True", "False", "0", "None"], a: 1 },
  { story: "A final portal opens.", q: "Which loop runs until a condition becomes false?", options: ["for", "repeat", "loop", "while"], a: 3 }
];
// Shuffle questions
QUESTIONS.sort(() => Math.random() - 0.5);

/* -------------------------
   DOM
------------------------- */
// (DOM SELECTORS SAME AS YOUR CODE)
const nameInput = document.getElementById("nameInput");
const startBtn = document.getElementById("startBtn");

const intro = document.querySelector(".intro");
const game = document.querySelector(".game");
const end = document.querySelector(".end");

const hudName = document.getElementById("hudName");
const hudScore = document.getElementById("hudScore");
const hudHealth = document.getElementById("hudHealth");
const timerText = document.getElementById("timerText");

const storyText = document.getElementById("storyText");
const questionText = document.getElementById("questionText");
const optionsWrap = document.getElementById("optionsWrap");
const nextBtn = document.getElementById("nextBtn");
const skipBtn = document.getElementById("skipBtn");
const feedback = document.getElementById("feedback");

const kingContainer = document.getElementById("kingContainer");
const kingSprite = document.getElementById("kingSprite");
const bgImg = document.getElementById("bgImg");

const endTitle = document.getElementById("endTitle");
const endScore = document.getElementById("endScore");
const replayBtn = document.getElementById("replayBtn");
const homeBtn = document.getElementById("homeBtn");

/* -------------------------
   STATE
------------------------- */
let state = {
  name: "",
  idx: 0,
  score: 0,
  health: 3,
  total: QUESTIONS.length,
  timer: null,
  timeLeft: 10,
  kingX: 0,
  bgX: 0
};

/* -------------------------
   Save game state
------------------------- */
function saveState() {
  const data = {
    name: state.name,
    idx: state.idx,
    score: state.score,
    health: state.health,
    kingX: state.kingX,
    bgX: state.bgX,
    timeLeft: state.timeLeft
  };
  localStorage.setItem("crownQuestState", JSON.stringify(data));
}

/* -------------------------
   Restore saved game
------------------------- */
function restoreGame(saved) {
  intro.classList.add("hidden");
  game.classList.remove("hidden");

  state.name = saved.name;
  state.idx = saved.idx;
  state.score = saved.score;
  state.health = saved.health;
  state.kingX = saved.kingX;
  state.bgX = saved.bgX;

  hudName.innerText = state.name;
  hudScore.innerText = state.score;
  hudHealth.innerText = state.health;

  kingContainer.style.transform = `translateX(${state.kingX}px)`;
  bgImg.style.transform = `translateX(${state.bgX}px)`;

  loadQuestion();
}

/* -------------------------
   Start Button
------------------------- */
startBtn.addEventListener("click", () => {
  if (nameInput.value.trim() === "") return;

  localStorage.removeItem("crownQuestState"); // clear old save

  intro.classList.add("hidden");
  game.classList.remove("hidden");

  state.name = nameInput.value;
  hudName.innerText = state.name;

  resetGame();
  saveState();
  loadQuestion();
});

/* -------------------------
   Reset Game
------------------------- */
function resetGame() {
  state.idx = 0;
  state.score = 0;
  state.health = 3;
  state.kingX = 0;
  state.bgX = 0;

  hudScore.innerText = 0;
  hudHealth.innerText = 3;

  kingContainer.style.transform = "translateX(0px)";
  bgImg.style.transform = "translateX(0px)";
}

/* -------------------------
   Load Question
------------------------- */
function loadQuestion() {
  feedback.innerText = "";
  nextBtn.classList.add("hidden");

  let q = QUESTIONS[state.idx];

  storyText.innerText = q.story;
  questionText.innerText = q.q;

  optionsWrap.innerHTML = "";

  q.options.forEach((opt, i) => {
    let btn = document.createElement("button");
    btn.innerText = opt;

    btn.onclick = () => handleAnswer(btn, i);

    optionsWrap.appendChild(btn);
  });

  startTimer();
}

/* -------------------------
   Timer
------------------------- */
function startTimer() {
  state.timeLeft = 10;
  timerText.innerText = "Time: 10";

  clearInterval(state.timer);

  state.timer = setInterval(() => {
    state.timeLeft--;
    timerText.innerText = "Time: " + state.timeLeft;
    saveState();

    if (state.timeLeft <= 0) {
      clearInterval(state.timer);
      handleTimeout();
    }
  }, 1000);
}

/* -------------------------
   Timeout
------------------------- */
function handleTimeout() {
  state.health--;
  hudHealth.innerText = state.health;

  feedback.innerText = "⏳ Time Up!";

  lockOptions();
  nextBtn.classList.remove("hidden");

  saveState();

  if (state.health <= 0) finishGame();
}

/* -------------------------
   Handle Answer
------------------------- */
function handleAnswer(btn, index) {
  clearInterval(state.timer);
  lockOptions();

  let q = QUESTIONS[state.idx];

  if (index === q.a) {
    state.score++;
    hudScore.innerText = state.score;

    btn.classList.add("correct");
    feedback.innerText = "Correct!";

    moveKing();
  } else {
    state.health--;
    hudHealth.innerText = state.health;

    btn.classList.add("wrong");
    feedback.innerText = "Wrong!";

    if (state.health <= 0) return finishGame();
  }

  saveState();
  nextBtn.classList.remove("hidden");
}

/* -------------------------
   Lock all options
------------------------- */
function lockOptions() {
  [...optionsWrap.children].forEach(btn => {
    btn.classList.add("disabled");
  });
}

/* -------------------------
   King Movement
------------------------- */
function moveKing() {
  const TARGET = 1210;
  const STEP = TARGET / 8;

  if (state.idx < 8) {
    state.kingX += STEP;
    state.bgX = -state.kingX / 6;
  }

  kingContainer.style.transform = `translateX(${state.kingX}px)`;
  bgImg.style.transform = `translateX(${state.bgX}px)`;

  saveState();
}

/* -------------------------
   Next Question
------------------------- */
nextBtn.addEventListener("click", () => {
  state.idx++;

  if (state.idx >= state.total) finishGame();
  else {
    saveState();
    loadQuestion();
  }
});

/* -------------------------
   Skip
------------------------- */
skipBtn.addEventListener("click", () => {
  handleTimeout();
});

/* -------------------------
   Finish Game
------------------------- */
function finishGame() {
  clearInterval(state.timer);

  game.classList.add("hidden");
  end.classList.remove("hidden");

  const endImg = document.getElementById("endKingImg");

  if (state.score >= 8) {
    endTitle.innerText = "🎉 Victory! The king got his crown!";
    endImg.src = "winning-removebg-preview.png";
  } else {
    endTitle.innerText = "😢 Defeat! The king is still sad.";
    endImg.src = "sadking-removebg-preview.png";
  }

  endScore.innerText = `Your Score: ${state.score}/${state.total}`;

  localStorage.removeItem("crownQuestState");
}

/* -------------------------
   Replay & Home
------------------------- */
replayBtn.addEventListener("click", () => {
  end.classList.add("hidden");
  game.classList.remove("hidden");

  resetGame();
  saveState();
  loadQuestion();
});

homeBtn.addEventListener("click", () => {
  end.classList.add("hidden");
  intro.classList.remove("hidden");
});

/* -------------------------
   Auto-restore game on refresh
------------------------- */
window.onload = () => {
  const saved = loadSavedState();
  if (saved) restoreGame(saved);
};
