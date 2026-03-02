let timerDisplay = document.getElementById("timer");
let minutesPassedDisplay = document.getElementById("minutesPassed");
let startStopBtn = document.getElementById("startStopBtn");
let resetBtn = document.getElementById("resetBtn");
let inputMinutes = document.getElementById("inputMinutes");
let container = document.getElementById("container");
let progressBar = document.getElementById("progress");
let themeToggleBtn = document.getElementById("themeToggleBtn");

let startTime = 0;
let elapsedTime = 0;
let timerInterval;
let running = false;
let totalInputMinutes = 0;  
let initialMilliseconds = 0; 
let lastSecondAlert = -1; // controla o último segundo que já apitou

// Função para gerar beep sem arquivo externo
function playBeep(duration = 0.2, frequency = 1000) {
  let audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  let oscillator = audioCtx.createOscillator();
  let gainNode = audioCtx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.type = "sine"; 
  oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime); 
  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime); 

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + duration);
}

function updateDisplay(time) {
  let hours = Math.floor(time / 3600000);
  let minutes = Math.floor((time % 3600000) / 60000);
  let seconds = Math.floor((time % 60000) / 1000);

  // 1% mais rápido
  seconds += Math.floor(seconds * 0.01);

  timerDisplay.textContent =
    (hours < 10 ? "0" : "") + hours + ":" +
    (minutes < 10 ? "0" : "") + minutes + ":" +
    (seconds < 10 ? "0" : "") + seconds;

  // Mostrar os minutos e segundos que passaram além do tempo inicial
  let secondsPassed = Math.floor((time - initialMilliseconds) / 1000);
  let minutesPassed = Math.floor(secondsPassed / 60);

  minutesPassedDisplay.textContent = 
    "Passaram: " + (minutesPassed > 0 ? minutesPassed : 0) + " min " + 
    (secondsPassed > 0 ? secondsPassed % 60 : 0) + " s";

  // Atualizar barra de progresso
  if (initialMilliseconds > 0) {
    let progressPercent = Math.min((time / initialMilliseconds) * 100, 100);
    progressBar.style.width = progressPercent + "%";

    // Quando vencer, piscar
    if (time >= initialMilliseconds) {
      progressBar.classList.add("blink");
    } else {
      progressBar.classList.remove("blink");
    }
  }

  // Se já passou do tempo inicial, apitar a cada segundo
  if (time >= initialMilliseconds && initialMilliseconds > 0) {
    if (secondsPassed > lastSecondAlert) {
      // beep curto a cada segundo
      playBeep(0.1, 1000);
      lastSecondAlert = secondsPassed;

      // beep mais longo a cada minuto
      if (secondsPassed % 60 === 0) {
        playBeep(0.5, 800);
      }
    }
    minutesPassedDisplay.style.color = "red";
  } else {
    minutesPassedDisplay.style.color = "#61dafb";
  }
}

function startTimer() {
  totalInputMinutes = parseInt(inputMinutes.value) || 0;
  initialMilliseconds = totalInputMinutes * 60000;
  lastSecondAlert = -1; // resetar controle de beep

  startTime = Date.now() - elapsedTime;
  timerInterval = setInterval(() => {
    elapsedTime = Date.now() - startTime;
    updateDisplay(elapsedTime);
  }, 950);

  container.classList.add("swing");
  setTimeout(() => {
    container.classList.remove("swing");
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

startStopBtn.addEventListener("click", () => {
  if (running) {
    stopTimer();
    startStopBtn.textContent = "Iniciar";
  } else {
    startTimer();
    startStopBtn.textContent = "Parar";
  }
  running = !running;
});

resetBtn.addEventListener("click", () => {
  stopTimer();
  elapsedTime = 0;
  updateDisplay(0);
  startStopBtn.textContent = "Iniciar";
  running = false;
  progressBar.style.width = "0%";
  progressBar.classList.remove("blink");
});

// ----------------------
// Alternância de Tema
// ----------------------

// Carregar tema salvo
if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light-theme");
}

// Alternar tema e salvar preferência
themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  if (document.body.classList.contains("light-theme")) {
    localStorage.setItem("theme", "light");
  } else {
    localStorage.setItem("theme", "dark");
  }
});
