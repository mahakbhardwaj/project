const startButton = document.getElementById('start-button');
const installButton = document.getElementById('install-button');
const submitButton = document.getElementById('submit-button');
const nextButton = document.getElementById('next-button');
const introScreen = document.getElementById('intro-screen');
const questionScreen = document.getElementById('question-screen');
const endScreen = document.getElementById('end-screen');
const questionText = document.getElementById('question-text');
const answerButtons = document.getElementById('answer-buttons');
const feedbackMessage = document.getElementById('feedback-message');
const endSummary = document.getElementById('end-summary');
const restartButton = document.getElementById('restart-button');
const confettiContainer = document.getElementById('confetti-container');
const questionCounter = document.getElementById('question-counter');

const questions = [
  {
    question: 'What is the capital of France?',
    answers: [
      { text: 'Paris', correct: true },
      { text: 'Berlin', correct: false },
      { text: 'Madrid', correct: false },
      { text: 'Rome', correct: false },
    ],
  },
  {
    question: 'Which planet is known as the Red Planet?',
    answers: [
      { text: 'Mars', correct: true },
      { text: 'Jupiter', correct: false },
      { text: 'Venus', correct: false },
      { text: 'Mercury', correct: false },
    ],
  },
  {
    question: 'What is the largest ocean on Earth?',
    answers: [
      { text: 'Pacific Ocean', correct: true },
      { text: 'Atlantic Ocean', correct: false },
      { text: 'Indian Ocean', correct: false },
      { text: 'Arctic Ocean', correct: false },
    ],
  },
];

let currentQuestionIndex = 0;
let score = 0;
let deferredPrompt = null;
let selectedAnswerButton = null;

startButton.addEventListener('click', startQuiz);
installButton.addEventListener('click', promptInstall);
submitButton.addEventListener('click', submitAnswer);
nextButton.addEventListener('click', () => {
  currentQuestionIndex++;
  setNextQuestion();
});
restartButton.addEventListener('click', () => {
  showIntro();
});

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredPrompt = event;
  installButton.classList.remove('hidden');
});

window.addEventListener('load', () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(console.error);
  }
});

function promptInstall() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(choiceResult => {
    if (choiceResult.outcome === 'accepted') {
      installButton.classList.add('hidden');
    }
    deferredPrompt = null;
  });
}

function startQuiz() {
  introScreen.classList.remove('active');
  introScreen.classList.add('hidden');
  questionScreen.classList.remove('hidden');
  questionScreen.classList.add('active');
  installButton.classList.add('hidden');
  currentQuestionIndex = 0;
  score = 0;
  setNextQuestion();
}

function setNextQuestion() {
  resetState();
  if (currentQuestionIndex >= questions.length) {
    endQuiz();
    return;
  }
  updateCounter();
  showQuestion(questions[currentQuestionIndex]);
}

function updateCounter() {
  questionCounter.innerText = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
}

function showQuestion(question) {
  questionText.innerText = question.question;
  question.answers.forEach(answer => {
    const button = document.createElement('button');
    button.innerText = answer.text;
    button.classList.add('answer-button');
    button.dataset.correct = answer.correct;
    button.addEventListener('click', () => selectAnswer(button));
    answerButtons.appendChild(button);
  });
}

function resetState() {
  selectedAnswerButton = null;
  submitButton.classList.add('hidden');
  submitButton.disabled = true;
  nextButton.classList.add('hidden');
  feedbackMessage.innerText = '';
  feedbackMessage.className = 'feedback-message';
  while (answerButtons.firstChild) {
    answerButtons.removeChild(answerButtons.firstChild);
  }
}

function selectAnswer(button) {
  if (!button || button.disabled) return;
  selectedAnswerButton = button;
  Array.from(answerButtons.children).forEach(child => {
    child.classList.toggle('selected', child === button);
  });
  submitButton.classList.remove('hidden');
  submitButton.disabled = false;
}

function submitAnswer() {
  if (!selectedAnswerButton) return;
  const isCorrect = selectedAnswerButton.dataset.correct === 'true';
  feedbackMessage.innerText = isCorrect ? 'Correct! Great choice.' : 'Wrong answer. Try the next question!';
  feedbackMessage.classList.add(isCorrect ? 'feedback-correct' : 'feedback-wrong');
  if (isCorrect) {
    score++;
    celebrateSuccess();
  }
  Array.from(answerButtons.children).forEach(button => {
    button.disabled = true;
    if (button.dataset.correct === 'true') {
      button.classList.add('correct');
    } else if (button === selectedAnswerButton) {
      button.classList.add('wrong');
    }
  });
  submitButton.classList.add('hidden');
  submitButton.disabled = true;
  nextButton.classList.remove('hidden');
}

function celebrateSuccess() {
  if (!confettiContainer) return;
  const colors = ['#22c55e', '#10b981', '#14b8a6', '#38bdf8', '#60a5fa', '#f97316'];
  const count = 24;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const size = Math.floor(Math.random() * 8) + 8;
    piece.style.width = `${size}px`;
    piece.style.height = `${size * 0.4}px`;
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.top = `${Math.random() * 10 - 10}%`;
    piece.style.opacity = `${Math.random() * 0.5 + 0.7}`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    piece.style.animationDuration = `${1.4 + Math.random() * 0.8}s`;
    confettiContainer.appendChild(piece);
    setTimeout(() => {
      piece.remove();
    }, 2200);
  }
}

function endQuiz() {
  questionScreen.classList.remove('active');
  questionScreen.classList.add('hidden');
  endSummary.innerText = `You answered ${score} out of ${questions.length} questions correctly.`;
  endScreen.classList.remove('hidden');
  endScreen.classList.add('active');
}

function showIntro() {
  endScreen.classList.remove('active');
  endScreen.classList.add('hidden');
  introScreen.classList.remove('hidden');
  introScreen.classList.add('active');
}
