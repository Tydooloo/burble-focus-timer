// Focus timer: a sample Burble app plugin. Plain JavaScript, no build step.
// It runs in its own sandbox; `burble` is the only way it reaches the app.
/* global burble */
(function () {
  var app = document.getElementById('app');
  var minutes = { focus: 25, rest: 5 };
  var state = {
    mode: 'focus',
    left: minutes.focus * 60,
    running: false,
    done: 0,
  };
  var timer = null;

  app.innerHTML =
    '<section class="timer">' +
    '<p class="mode" id="mode"></p>' +
    '<p class="clock" id="clock" role="timer" aria-live="off"></p>' +
    '<div class="row">' +
    '<button class="primary" id="toggle"></button>' +
    '<button id="reset">Reset</button>' +
    '</div>' +
    '<p class="count" id="count"></p>' +
    '<button class="link" id="log">Write today’s sessions to a note</button>' +
    '</section>';

  var $ = function (id) {
    return document.getElementById(id);
  };
  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }
  function draw() {
    $('mode').textContent = state.mode === 'focus' ? 'Focus' : 'Break';
    $('clock').textContent =
      pad(Math.floor(state.left / 60)) + ':' + pad(state.left % 60);
    $('toggle').textContent = state.running ? 'Pause' : 'Start';
    $('count').textContent =
      state.done === 1 ? '1 session today' : state.done + ' sessions today';
    document.title = $('clock').textContent;
  }
  function tick() {
    state.left -= 1;
    if (state.left > 0) return draw();
    if (state.mode === 'focus') {
      state.done += 1;
      burble.storage.set('today', { day: today(), done: state.done });
      burble.ui.toast('Focus session done. Take five.');
    }
    state.mode = state.mode === 'focus' ? 'rest' : 'focus';
    state.left = minutes[state.mode] * 60;
    draw();
  }
  function start() {
    if (state.running) return;
    state.running = true;
    timer = setInterval(tick, 1000);
    draw();
  }
  function stop() {
    state.running = false;
    clearInterval(timer);
    draw();
  }
  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  $('toggle').onclick = function () {
    if (state.running) stop();
    else start();
  };
  $('reset').onclick = function () {
    stop();
    state.mode = 'focus';
    state.left = minutes.focus * 60;
    draw();
  };
  $('log').onclick = function () {
    burble.notes
      .create({
        title: 'Focus ' + today(),
        markdown:
          '- ' +
          state.done +
          ' focus sessions of ' +
          minutes.focus +
          ' minutes',
      })
      .then(function (id) {
        return burble.notes.open(id);
      })
      .catch(function (error) {
        burble.ui.toast(error.message);
      });
  };

  // Commands from the command menu arrive once the page is ready.
  burble.commands.on('start', start);
  burble.commands.on('stop', stop);

  burble.storage.get('today').then(function (saved) {
    if (saved && saved.day === today()) state.done = saved.done;
    draw();
  });
  draw();
})();
