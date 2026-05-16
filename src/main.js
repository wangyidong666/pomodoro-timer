const POMODORO_TIME = 25 * 60;

let timeLeft = POMODORO_TIME;
let isRunning = false;
let timerId = null;

const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const statusEl = document.getElementById('status');

function updateDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  minutesEl.textContent = String(minutes).padStart(2, '0');
  secondsEl.textContent = String(seconds).padStart(2, '0');
}

function updateStatus(text, className = '') {
  statusEl.textContent = text;
  statusEl.className = 'status' + (className ? ' ' + className : '');
}

function startTimer() {
  if (isRunning || timeLeft <= 0) return;

  isRunning = true;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  updateStatus('专注中...', 'running');

  timerId = setInterval(() => {
    timeLeft--;
    updateDisplay();

    if (timeLeft <= 0) {
      completeTimer();
    }
  }, 1000);
}

function pauseTimer() {
  if (!isRunning) return;

  isRunning = false;
  clearInterval(timerId);
  timerId = null;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  updateStatus('已暂停', 'paused');
}

function resetTimer() {
  isRunning = false;
  clearInterval(timerId);
  timerId = null;
  timeLeft = POMODORO_TIME;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  updateDisplay();
  updateStatus('准备开始');
}

async function completeTimer() {
  isRunning = false;
  clearInterval(timerId);
  timerId = null;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  updateStatus('🍅 番茄完成！休息一下吧！', 'running');

  try {
    const { isPermissionGranted, requestPermission, sendNotification } = window.__TAURI__.notification;

    let permissionGranted = await isPermissionGranted();
    if (!permissionGranted) {
      const permission = await requestPermission();
      permissionGranted = permission === 'granted';
    }

    if (permissionGranted) {
      sendNotification({
        title: '番茄钟',
        body: '🍅 时间到！休息一下吧！'
      });
    }
  } catch (e) {
    console.log('通知功能不可用:', e);
  }
}

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

updateDisplay();