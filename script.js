"use strict";

const SESSION_DURATION_SECONDS = 10 * 60;
const PHASE_DURATION_SECONDS = 4;
const COMPLETE_CYCLE_SECONDS = PHASE_DURATION_SECONDS * 4;

const phases = [
    {
        name: "Breathe In",
        label: "Inhale",
        className: "inhale",
        message: "Slowly breathe in through your nose."
    },
    {
        name: "Hold",
        label: "Hold Full",
        className: "hold-full",
        message: "Gently hold your breath."
    },
    {
        name: "Breathe Out",
        label: "Exhale",
        className: "exhale",
        message: "Slowly breathe out."
    },
    {
        name: "Hold",
        label: "Hold Empty",
        className: "hold-empty",
        message: "Pause gently before breathing in again."
    }
];

const breathingCircle = document.querySelector("#breathingCircle");
const phaseLabel = document.querySelector("#phaseLabel");
const phaseText = document.querySelector("#phaseText");
const phaseCountdown = document.querySelector("#phaseCountdown");
const progressBar = document.querySelector("#progressBar");
const progressTrack = document.querySelector(".progress-track");
const timeRemaining = document.querySelector("#timeRemaining");
const statusMessage = document.querySelector("#statusMessage");

const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const resetButton = document.querySelector("#resetButton");

let timerId = null;
let elapsedBeforeStart = 0;
let startedAt = null;
let isRunning = false;

function formatTime(totalSeconds) {
    const safeSeconds = Math.max(0, Math.ceil(totalSeconds));
    const minutes = Math.floor(safeSeconds / 60);
    const seconds = safeSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getElapsedSeconds() {
    if (!isRunning || startedAt === null) {
        return elapsedBeforeStart;
    }

    const currentRunSeconds = (Date.now() - startedAt) / 1000;
    return elapsedBeforeStart + currentRunSeconds;
}

function setCirclePhase(className) {
    breathingCircle.classList.remove(
        "inhale",
        "hold-full",
        "exhale",
        "hold-empty"
    );

    breathingCircle.classList.add(className);
}

function updateDisplay() {
    const elapsedSeconds = Math.min(
        getElapsedSeconds(),
        SESSION_DURATION_SECONDS
    );

    const remainingSeconds =
        SESSION_DURATION_SECONDS - elapsedSeconds;

    const cyclePosition =
        elapsedSeconds % COMPLETE_CYCLE_SECONDS;

    const phaseIndex = Math.floor(
        cyclePosition / PHASE_DURATION_SECONDS
    );

    const currentPhase = phases[phaseIndex];

    const secondsInsidePhase =
        cyclePosition % PHASE_DURATION_SECONDS;

    const phaseSecondsRemaining = Math.max(
        1,
        Math.ceil(PHASE_DURATION_SECONDS - secondsInsidePhase)
    );

    const progressPercentage =
        (elapsedSeconds / SESSION_DURATION_SECONDS) * 100;

    phaseLabel.textContent = currentPhase.label;
    phaseText.textContent = currentPhase.name;
    phaseCountdown.textContent = phaseSecondsRemaining;
    statusMessage.textContent = currentPhase.message;
    timeRemaining.textContent = formatTime(remainingSeconds);

    progressBar.style.width = `${progressPercentage}%`;
    progressTrack.setAttribute(
        "aria-valuenow",
        Math.round(progressPercentage)
    );

    setCirclePhase(currentPhase.className);

    if (elapsedSeconds >= SESSION_DURATION_SECONDS) {
        completeSession();
    }
}

function startSession() {
    if (isRunning) {
        return;
    }

    if (elapsedBeforeStart >= SESSION_DURATION_SECONDS) {
        resetSession();
    }

    isRunning = true;
    startedAt = Date.now();

    startButton.disabled = true;
    pauseButton.disabled = false;
    startButton.textContent = "Continue";

    updateDisplay();

    timerId = window.setInterval(updateDisplay, 100);
}

function pauseSession() {
    if (!isRunning) {
        return;
    }

    elapsedBeforeStart = getElapsedSeconds();
    isRunning = false;
    startedAt = null;

    window.clearInterval(timerId);
    timerId = null;

    startButton.disabled = false;
    pauseButton.disabled = true;

    statusMessage.textContent =
        "Session paused. Press Continue when you are ready.";
}

function resetSession() {
    window.clearInterval(timerId);

    timerId = null;
    elapsedBeforeStart = 0;
    startedAt = null;
    isRunning = false;

    phaseLabel.textContent = "Ready";
    phaseText.textContent = "Press Start";
    phaseCountdown.textContent = "4";
    timeRemaining.textContent = "10:00";
    progressBar.style.width = "0%";
    progressTrack.setAttribute("aria-valuenow", "0");
    statusMessage.textContent =
        "Your ten-minute session is ready.";

    setCirclePhase("hold-empty");

    startButton.disabled = false;
    pauseButton.disabled = true;
    startButton.textContent = "Start";
}

function completeSession() {
    window.clearInterval(timerId);

    timerId = null;
    elapsedBeforeStart = SESSION_DURATION_SECONDS;
    startedAt = null;
    isRunning = false;

    phaseLabel.textContent = "Complete";
    phaseText.textContent = "Well Done";
    phaseCountdown.textContent = "✓";
    timeRemaining.textContent = "00:00";
    progressBar.style.width = "100%";
    progressTrack.setAttribute("aria-valuenow", "100");
    statusMessage.textContent =
        "Your five-minute breathing session is complete.";

    setCirclePhase("hold-empty");

    startButton.disabled = false;
    pauseButton.disabled = true;
    startButton.textContent = "Start Again";
}

startButton.addEventListener("click", startSession);
pauseButton.addEventListener("click", pauseSession);
resetButton.addEventListener("click", resetSession);

resetSession();
