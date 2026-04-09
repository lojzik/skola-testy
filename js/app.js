/**
 * App — wires the UI to QuizEngine and AppModules.
 */
const App = (function () {
  'use strict';

  // ── DOM helpers ────────────────────────────────────────────────────────────
  function $(id)   { return document.getElementById(id); }
  function show(id) { $(id).classList.remove('hidden'); }
  function hide(id) { $(id).classList.add('hidden'); }

  // ── Initialisation ─────────────────────────────────────────────────────────
  function init() {
    $('submit-btn').addEventListener('click', handleSubmit);
    $('answer-input').addEventListener('keydown', e => { if (e.key === 'Enter') handleSubmit(); });
    $('try-again-btn').addEventListener('click', handleTryAgain);
    $('show-steps-btn').addEventListener('click', handleShowSteps);
    $('next-task-btn').addEventListener('click', handleNextTask);
    $('restart-btn').addEventListener('click', renderModuleSelection);
    $('formula-toggle').addEventListener('click', revealFormula);
    $('molarmass-toggle').addEventListener('click', revealMolarMass);

    QuizEngine.on('onTick', renderTimer);
    QuizEngine.on('onTimeUp', handleTimeUp);

    renderModuleSelection();
  }

  // ── Module selection screen ────────────────────────────────────────────────
  function renderModuleSelection() {
    const list = $('module-list');
    list.innerHTML = '';

    AppModules.getAll().forEach(mod => {
      const card = document.createElement('div');
      card.className = 'module-card';

      const h3 = document.createElement('h3');
      h3.textContent = mod.name;
      card.appendChild(h3);

      mod.submodules.forEach(sub => {
        card.appendChild(makeBtn(sub.name, 'submodule-btn', () => startQuiz(sub.generators)));
      });

      const allGenerators = mod.submodules.flatMap(s => s.generators);
      card.appendChild(makeBtn('Všechna témata', 'submodule-btn all-btn', () => startQuiz(allGenerators)));

      list.appendChild(card);
    });

    show('module-selection');
    hide('quiz-screen');
    hide('results-screen');
  }

  function makeBtn(label, className, onClick) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.className   = className;
    btn.addEventListener('click', onClick);
    return btn;
  }

  // ── Quiz flow ──────────────────────────────────────────────────────────────
  function startQuiz(generators) {
    QuizEngine.generateTasks(generators);
    hide('module-selection');
    show('quiz-screen');
    hide('results-screen');
    renderTask();
  }

  function renderTask() {
    if (QuizEngine.isFinished()) {
      showResults();
      return;
    }

    const task  = QuizEngine.currentTask();
    const score = QuizEngine.getScore();

    $('task-info').textContent     = `Úkol ${score.current + 1} / ${score.total}`;
    $('formula-hint').textContent  = `Vzorec: ${task.formula}`;
    $('formula-hint').classList.add('hidden');
    $('formula-toggle').classList.remove('hidden');

    if (task.hint) {
      $('molarmass-hint').textContent = task.hint;
      $('molarmass-hint').classList.add('hidden');
      $('molarmass-toggle').classList.remove('hidden');
      $('molarmass-area').classList.remove('hidden');
    } else {
      $('molarmass-area').classList.add('hidden');
    }
    $('question-text').textContent = task.question;
    $('unit-display').textContent  = task.unit;

    $('answer-input').value = '';
    $('error-msg').textContent = '';
    $('answer-input').focus();

    renderScoreBar(score);
    hideFeedback();
    QuizEngine.startTimer();
  }

  // ── Formula reveal ─────────────────────────────────────────────────────────
  function revealFormula() {
    $('formula-toggle').classList.add('hidden');
    $('formula-hint').classList.remove('hidden');
  }

  function revealMolarMass() {
    $('molarmass-toggle').classList.add('hidden');
    $('molarmass-hint').classList.remove('hidden');
  }

  // ── Answer handling ────────────────────────────────────────────────────────
  function handleSubmit() {
    const raw   = $('answer-input').value.replace(',', '.').trim();
    const value = parseFloat(raw);

    if (raw === '' || isNaN(value)) {
      $('error-msg').textContent = 'Zadejte platné číslo.';
      return;
    }
    $('error-msg').textContent = '';

    QuizEngine.stopTimer();
    const isCorrect = QuizEngine.submitAnswer(value);
    renderScoreBar(QuizEngine.getScore());

    if (isCorrect) {
      showCorrectFeedback();
    } else {
      showWrongFeedback();
    }
  }

  function handleTryAgain() {
    hideFeedback();
    $('answer-input').value = '';
    $('answer-input').focus();
    QuizEngine.startTimer();
  }

  function handleShowSteps() {
    const task = QuizEngine.currentTask();
    const el   = $('steps-display');

    el.innerHTML =
      '<strong>Postup řešení:</strong>' +
      '<ol>' + task.steps.map(s => `<li>${s}</li>`).join('') + '</ol>' +
      `<div class="result-line">Výsledek: ${task.answer} ${task.unit}</div>`;
    el.classList.remove('hidden');

    $('try-again-btn').classList.add('hidden');
    $('show-steps-btn').classList.add('hidden');
    $('next-task-btn').classList.remove('hidden');
  }

  function handleNextTask() {
    QuizEngine.nextTask();
    renderTask();
  }

  function handleTimeUp() {
    // Mark the task as attempted (wrong) so a later retry cannot earn a point.
    QuizEngine.submitAnswer(NaN);
    renderScoreBar(QuizEngine.getScore());
    showWrongFeedback();
    $('feedback-message').textContent += ' (Čas vypršel!)';
  }

  // ── Feedback rendering ─────────────────────────────────────────────────────
  function showCorrectFeedback() {
    $('feedback-message').textContent = '✓ Správně!';
    $('feedback-message').className   = 'feedback-correct';
    $('try-again-btn').classList.add('hidden');
    $('show-steps-btn').classList.add('hidden');
    $('next-task-btn').classList.remove('hidden');
    $('steps-display').classList.add('hidden');
    $('feedback').classList.remove('hidden');
  }

  function showWrongFeedback() {
    $('feedback-message').textContent = '✗ Špatně!';
    $('feedback-message').className   = 'feedback-wrong';
    $('try-again-btn').classList.remove('hidden');
    $('show-steps-btn').classList.remove('hidden');
    $('next-task-btn').classList.add('hidden');
    $('steps-display').classList.add('hidden');
    $('feedback').classList.remove('hidden');
  }

  function hideFeedback() {
    $('feedback').classList.add('hidden');
    $('steps-display').classList.add('hidden');
  }

  // ── Timer rendering ────────────────────────────────────────────────────────
  function renderTimer(timeLeft, total) {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    $('timer-display').textContent = `${mins}:${String(secs).padStart(2, '0')}`;

    const pct  = (timeLeft / total) * 100;
    const fill = $('timer-fill');
    fill.style.width = `${pct}%`;
    fill.className   = pct > 50 ? 'timer-ok' : pct > 20 ? 'timer-warn' : 'timer-low';
  }

  // ── Score bar ──────────────────────────────────────────────────────────────
  function renderScoreBar(score) {
    $('score').textContent = score.score;
    $('total').textContent = score.total;
  }

  // ── Results screen ─────────────────────────────────────────────────────────
  function showResults() {
    QuizEngine.stopTimer();
    const score = QuizEngine.getScore();
    const pct   = Math.round((score.score / score.total) * 100);

    $('final-score').textContent = score.score;
    $('final-total').textContent = score.total;
    $('final-pct').textContent   = `${pct} %`;

    hide('quiz-screen');
    show('results-screen');
  }

  document.addEventListener('DOMContentLoaded', init);

  return { init };
})();
