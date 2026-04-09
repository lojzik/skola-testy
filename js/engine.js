/**
 * QuizEngine — manages task queue, timer, scoring and answer validation.
 *
 * Task object shape (produced by generator functions in modules):
 * {
 *   question : string,    // task text in Czech
 *   unit     : string,    // unit of the expected answer (e.g. "mol/L")
 *   answer   : number,    // correct numerical answer
 *   formula  : string,    // formula hint shown above the question
 *   steps    : string[]   // step-by-step solution
 * }
 */
const QuizEngine = (function () {
  const TASK_COUNT      = 10;
  const TIMER_SECONDS   = 120;
  const TOLERANCE_REL   = 0.01;   // 1 % relative tolerance
  const TOLERANCE_ABS   = 0.005;  // absolute fallback when answer ≈ 0

  let tasks        = [];
  let currentIndex = 0;
  let score        = 0;
  let taskAttempted = false;  // true after the first submit for the current task
  let timerInterval = null;
  let timeLeft     = TIMER_SECONDS;
  const callbacks  = {};

  // ── Public API ─────────────────────────────────────────────────────────────

  /**
   * Generate a new set of tasks from the provided generator functions.
   * Generators are cycled round-robin until TASK_COUNT tasks are built.
   * @param {Function[]} generators
   */
  function generateTasks(generators) {
    tasks = [];
    for (let i = 0; i < TASK_COUNT; i++) {
      tasks.push(generators[i % generators.length]());
    }
    currentIndex  = 0;
    score         = 0;
    taskAttempted = false;
  }

  /** @returns {object} current task object */
  function currentTask() {
    return tasks[currentIndex];
  }

  /** @returns {boolean} true when all tasks have been answered */
  function isFinished() {
    return currentIndex >= tasks.length;
  }

  /** Start (or restart) the countdown timer for the current task. */
  function startTimer() {
    stopTimer();
    timeLeft = TIMER_SECONDS;
    _fireTick();   // immediate display update
    timerInterval = setInterval(() => {
      timeLeft = Math.max(0, timeLeft - 1);
      _fireTick();
      if (timeLeft === 0) {
        stopTimer();
        if (callbacks.onTimeUp) callbacks.onTimeUp();
      }
    }, 1000);
  }

  /** Stop the timer without triggering onTimeUp. */
  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  /**
   * Validate the user's answer and update the score on the very first attempt.
   * @param {number} userAnswer
   * @returns {boolean} true if the answer is within tolerance
   */
  function submitAnswer(userAnswer) {
    const isCorrect = _checkAnswer(userAnswer);
    if (isCorrect && !taskAttempted) {
      score++;
    }
    taskAttempted = true;
    return isCorrect;
  }

  /** Advance to the next task and reset the attempt flag. */
  function nextTask() {
    currentIndex++;
    taskAttempted = false;
  }

  /** @returns {{ score:number, current:number, total:number }} */
  function getScore() {
    return { score, current: currentIndex, total: tasks.length };
  }

  /**
   * Register an event callback.
   * @param {'onTick'|'onTimeUp'} event
   * @param {Function} callback
   *   onTick(timeLeft, total) — called every second
   *   onTimeUp()              — called when the timer reaches 0
   */
  function on(event, callback) {
    callbacks[event] = callback;
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  function _checkAnswer(userAnswer) {
    const correct = currentTask().answer;
    const diff    = Math.abs(userAnswer - correct);
    const relErr  = Math.abs(correct) > 1e-9
      ? diff / Math.abs(correct)
      : diff;
    return relErr <= TOLERANCE_REL || diff <= TOLERANCE_ABS;
  }

  function _fireTick() {
    if (callbacks.onTick) callbacks.onTick(timeLeft, TIMER_SECONDS);
  }

  return { generateTasks, currentTask, isFinished, startTimer, stopTimer, submitAnswer, nextTask, getScore, on };
})();
