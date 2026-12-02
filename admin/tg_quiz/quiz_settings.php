<?php
// admin/tg_quiz/quiz_settings.php
// Quiz Settings & Launch

$page_title = "Quiz Settings & Launch";
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/session.php';

if (!isset($_SESSION['admin_id'])) { header("Location: ../index.php"); exit; }

if (!isset($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

$quiz_set_id = (int)($_GET['id'] ?? 0);
$quiz_set = null;
if ($quiz_set_id) {
    try {
        $stmt = $pdo->prepare("SELECT * FROM tg_quiz_sets WHERE id=? AND admin_id=?");
        $stmt->execute([$quiz_set_id, $_SESSION['admin_id']]);
        $quiz_set = $stmt->fetch();
    } catch (PDOException $e) {}
}

// Fetch all quiz sets for selector
$all_sets = [];
try {
    $stmt2 = $pdo->prepare("SELECT id, title, total_questions, default_timer FROM tg_quiz_sets WHERE admin_id=? AND is_active=1 ORDER BY created_at DESC");
    $stmt2->execute([$_SESSION['admin_id']]);
    $all_sets = $stmt2->fetchAll();
} catch (PDOException $e) {}

// Fetch verified chats
$chats = [];
try {
    $stmt3 = $pdo->prepare("SELECT * FROM tg_chats WHERE admin_id=? AND is_verified=1 ORDER BY created_at DESC");
    $stmt3->execute([$_SESSION['admin_id']]);
    $chats = $stmt3->fetchAll();
} catch (PDOException $e) {}

require_once __DIR__ . '/../includes/header.php';
?>

<div class="main-content">
  <div class="d-flex justify-content-between align-items-center mb-4 bg-white p-3 shadow-sm rounded">
    <div>
      <button class="btn btn-dark d-md-none me-3" id="sidebarToggle"><i class="fa-solid fa-bars"></i></button>
      <h4 class="mb-0 d-inline"><i class="fa-solid fa-gear text-warning me-2"></i>Quiz Settings & Launch</h4>
    </div>
    <div>
      <a href="quiz_sets.php" class="btn btn-outline-secondary btn-sm"><i class="fa-solid fa-arrow-left me-1"></i>Back</a>
    </div>
  </div>

  <?php if (empty($all_sets)): ?>
  <div class="alert alert-warning">
    No quiz sets found. <a href="quiz_sets.php" class="fw-bold">Create a quiz set first.</a>
  </div>
  <?php elseif (empty($chats)): ?>
  <div class="alert alert-warning">
    No verified chats found. <a href="index.php" class="fw-bold">Verify a Telegram chat first.</a>
  </div>
  <?php else: ?>

  <div class="row justify-content-center">
    <div class="col-lg-8">
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-dark text-white fw-bold py-3">
          <i class="fa-solid fa-rocket me-2"></i>Configure & Start Quiz
        </div>
        <div class="card-body p-4">

          <!-- Quiz Title -->
          <div class="mb-4">
            <label class="form-label fw-bold">Quiz Session Title</label>
            <input type="text" class="form-control form-control-lg" id="quizTitle"
                   placeholder="e.g. Banking Awareness Quiz - Session 1">
            <small class="text-muted">Custom title for this session (optional)</small>
          </div>

          <!-- Quiz Set -->
          <div class="mb-4">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <label class="form-label fw-bold mb-0">Select Quiz Set *</label>
              <a href="quiz_create.php?id=<?= $quiz_set_id ?>#tabUpload" id="btnUploadLink" class="btn btn-outline-primary btn-sm fw-bold shadow-sm">
                <i class="fa-solid fa-file-csv me-1 text-success"></i>Upload CSV / Manage Questions
              </a>
            </div>
            <select class="form-select form-select-lg" id="quizSetSelect" onchange="updateSetInfo()">
              <option value="">-- Select Quiz Set --</option>
              <?php foreach ($all_sets as $s): ?>
              <option value="<?= $s['id'] ?>"
                data-q="<?= $s['total_questions'] ?>"
                data-timer="<?= $s['default_timer'] ?>"
                data-title="<?= htmlspecialchars($s['title']) ?>"
                <?= $quiz_set_id == $s['id'] ? 'selected' : '' ?>>
                <?= htmlspecialchars($s['title']) ?>
                (<?= $s['total_questions'] ?> Questions)
              </option>
              <?php endforeach; ?>
            </select>
          </div>

          <!-- Quiz set info -->
          <div id="setInfoBox" class="alert alert-info d-none mb-4">
            <i class="fa-solid fa-circle-info me-2"></i>
            <span id="setInfoText"></span>
          </div>

          <!-- Telegram Chat -->
          <div class="mb-4">
            <label class="form-label fw-bold">Telegram Group / Channel *</label>
            <select class="form-select form-select-lg" id="chatSelect">
              <option value="">-- Select Verified Chat --</option>
              <?php foreach ($chats as $c): ?>
              <option value="<?= $c['chat_id'] ?>">
                <?= htmlspecialchars($c['chat_title'] ?? 'Chat ' . $c['chat_id']) ?>
                (<?= $c['chat_id'] ?>)
                <?= $c['can_send_polls'] ? '✓' : '⚠' ?>
              </option>
              <?php endforeach; ?>
            </select>
            <small class="text-muted">Chat not listed? <a href="index.php">Verify it first</a>.</small>
          </div>

          <div class="row g-3 mb-4">
            <!-- Question Order -->
            <div class="col-md-6">
              <label class="form-label fw-bold">Question Order</label>
              <div class="d-flex gap-3">
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="qOrder" id="orderOriginal" value="original" checked>
                  <label class="form-check-label" for="orderOriginal">Original Order</label>
                </div>
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="qOrder" id="orderRandom" value="random">
                  <label class="form-check-label" for="orderRandom">Random Order</label>
                </div>
              </div>
            </div>

            <!-- Timer -->
            <div class="col-md-6">
              <label class="form-label fw-bold">Timer per Question</label>
              <div class="input-group">
                <input type="number" class="form-control" id="timerSeconds" min="5" max="300" step="1" value="15" required>
                <span class="input-group-text">seconds</span>
              </div>
              <small class="text-muted">Set any whole-number duration from 5 to 300 seconds.</small>
            </div>
          </div>

          <!-- Telegram Real-Time Synchronization & Countdown Settings -->
          <div class="card border-0 bg-light p-3 mb-4 rounded-3 shadow-sm border-start border-4 border-success">
            <h6 class="fw-bold text-success mb-2">
              <i class="fa-solid fa-satellite-dish me-2"></i>Telegram Live Synchronization & Countdown
            </h6>
            <div class="row g-3">
              <!-- Pre-Quiz Countdown -->
              <div class="col-md-6">
                <label class="form-label fw-bold">Live Pre-Quiz Countdown</label>
                <select class="form-select" id="countdownSelect">
                  <option value="30" selected>30 seconds (Recommended)</option>
                  <option value="15">15 seconds</option>
                  <option value="60">60 seconds (1 minute)</option>
                  <option value="10">10 seconds</option>
                  <option value="0">0 seconds (Immediate Start)</option>
                </select>
                <small class="text-muted">Displays live countdown on Telegram & website before the first question starts.</small>
              </div>

              <!-- Pre-Quiz Announcement -->
              <div class="col-md-6 d-flex flex-column justify-content-center">
                <div class="form-check form-switch mt-3">
                  <input class="form-check-input" type="checkbox" id="sendAnnouncement" checked>
                  <label class="form-check-label fw-bold" for="sendAnnouncement">
                    🔔 Send Pre-Quiz Alert to Telegram
                  </label>
                </div>
                <small class="text-muted">Automatically sends upcoming quiz announcement message before countdown starts.</small>
                <div class="form-check form-switch mt-3">
                  <input class="form-check-input" type="checkbox" id="shareGroupLink" checked>
                  <label class="form-check-label fw-bold" for="shareGroupLink">
                    📢 Share group link after every 10 questions
                  </label>
                </div>
                <small class="text-muted">Uses the Telegram group invite link saved in Quiz Share settings. This can be turned off for each quiz.</small>
              </div>
              <div class="col-12">
                <label class="form-label fw-bold" for="announcementText">Pre-Quiz Alert Message</label>
                <textarea class="form-control" id="announcementText" rows="6" maxlength="3500">🔔 &lt;b&gt;UPCOMING QUIZ ALERT&lt;/b&gt;

📚 &lt;b&gt;Quiz:&lt;/b&gt; {{quiz_title}}
❓ &lt;b&gt;Questions:&lt;/b&gt; {{start_question}}–{{end_question}} ({{total_questions}} total)
⏰ &lt;b&gt;Starts in {{countdown_seconds}} seconds!&lt;/b&gt;

Get ready! The quiz will begin shortly.</textarea>
                <small class="text-muted d-block mt-1">
                  Placeholders: <code>{{quiz_title}}</code>, <code>{{chat_title}}</code>,
                  <code>{{total_questions}}</code>, <code>{{start_question}}</code>,
                  <code>{{end_question}}</code>, <code>{{countdown_seconds}}</code>.
                  Telegram HTML formatting such as <code>&lt;b&gt;bold&lt;/b&gt;</code> is supported.
                </small>
                <div class="form-check mt-2">
                  <input class="form-check-input" type="checkbox" id="announcementSound" checked>
                  <label class="form-check-label" for="announcementSound">
                    🔔 Send as a normal notification (sound if allowed by Telegram chat settings)
                  </label>
                </div>
                <small class="text-muted">Telegram does not allow bots to override a member's muted-chat or notification settings.</small>
              </div>
            </div>
          </div>

          <!-- Score Settings -->
          <div class="row g-3 mb-4">
            <div class="col-md-6">
              <label class="form-label fw-bold" for="correctMark">Marks for correct answer</label>
              <input type="number" class="form-control" id="correctMark" min="0" max="1000" step="0.25" value="1">
            </div>
            <div class="col-md-6">
              <label class="form-label fw-bold" for="wrongMark">Marks for wrong answer</label>
              <input type="number" class="form-control" id="wrongMark" min="-1000" max="0" step="0.25" value="-0.25">
              <small class="text-muted">Negative value deducts marks; use 0 for no penalty.</small>
            </div>
          </div>

          <!-- Question Range -->
          <div class="mb-4">
            <label class="form-label fw-bold">Questions to Send</label>
            <div class="mb-2">
              <div class="form-check">
                <input class="form-check-input" type="radio" name="qRange" id="rangeAll" value="all" checked onchange="toggleRange()">
                <label class="form-check-label" for="rangeAll">All Questions</label>
              </div>
              <div class="form-check">
                <input class="form-check-input" type="radio" name="qRange" id="rangeCustom" value="custom" onchange="toggleRange()">
                <label class="form-check-label" for="rangeCustom">Custom Range</label>
              </div>
            </div>
            <div id="rangeInputs" class="d-none">
              <div class="d-flex align-items-center gap-2">
                <div>
                  <label class="form-label small">From Question #</label>
                  <input type="number" class="form-control" id="rangeStart" value="1" min="1">
                </div>
                <div class="mt-4 pt-2">to</div>
                <div>
                  <label class="form-label small">To Question #</label>
                  <input type="number" class="form-control" id="rangeEnd" min="1" placeholder="e.g. 100">
                </div>
              </div>
            </div>
          </div>

          <!-- Launch Preview -->
          <div id="launchPreview" class="alert alert-warning d-none mb-4">
            <i class="fa-solid fa-triangle-exclamation me-2"></i>
            <strong>Ready to Launch:</strong> <span id="previewText"></span>
          </div>

          <div id="launchResult" class="mb-3"></div>

          <!-- Start Button -->
          <div class="d-grid">
            <button class="btn btn-success btn-lg fw-bold py-3" id="startBtn" onclick="startQuiz()">
              <i class="fa-solid fa-play me-2"></i>START QUIZ
            </button>
          </div>

        </div>
      </div>
    </div>
  </div>
  <?php endif; ?>
</div>

<script>
const CSRF   = '<?= htmlspecialchars($_SESSION['csrf_token']) ?>';
const API    = '<?= BASE_URL ?>api/tg_quiz/session.php';

function updateSetInfo() {
  const sel = document.getElementById('quizSetSelect');
  const opt = sel.selectedOptions[0];
  if (!opt || !opt.value) { document.getElementById('setInfoBox').classList.add('d-none'); return; }
  const q = parseInt(opt.dataset.q) || 0;
  const timer = opt.dataset.timer;

  const uploadLink = document.getElementById('btnUploadLink');
  if (uploadLink) {
    uploadLink.href = `quiz_create.php?id=${opt.value}#tabUpload`;
  }

  document.getElementById('timerSeconds').value = timer;

  if (q === 0) {
    document.getElementById('setInfoText').innerHTML = `<strong>0 questions found in this set!</strong> <a href="quiz_create.php?id=${opt.value}#tabUpload" class="alert-link text-decoration-underline ms-1">Click here to upload CSV questions</a> before starting the quiz.`;
  } else {
    document.getElementById('setInfoText').textContent = `${q} questions available in this set`;
  }
  document.getElementById('rangeStart').max = q;
  document.getElementById('rangeEnd').placeholder = `max ${q}`;
  document.getElementById('rangeEnd').max = q;
  const currentEndVal = parseInt(document.getElementById('rangeEnd').value) || 0;
  if (!currentEndVal || currentEndVal > q) {
    document.getElementById('rangeEnd').value = q;
  }
  document.getElementById('setInfoBox').classList.remove('d-none');
  updatePreview();
}

function toggleRange() {
  const custom = document.querySelector('input[name="qRange"]:checked').value === 'custom';
  document.getElementById('rangeInputs').classList.toggle('d-none', !custom);
  if (custom) {
    const sel = document.getElementById('quizSetSelect');
    const opt = sel.selectedOptions[0];
    const q = opt ? (parseInt(opt.dataset.q) || 0) : 0;
    if (q > 0) {
      if (!document.getElementById('rangeStart').value) document.getElementById('rangeStart').value = 1;
      if (!document.getElementById('rangeEnd').value) document.getElementById('rangeEnd').value = q;
    }
  }
  updatePreview();
}

function getTimer() {
  return parseInt(document.getElementById('timerSeconds').value, 10);
}

function updatePreview() {
  const setOpt = document.getElementById('quizSetSelect').selectedOptions[0];
  const chatOpt = document.getElementById('chatSelect').selectedOptions[0];
  if (!setOpt?.value || !chatOpt?.value) return;
  const timer = getTimer();
  const countdown = parseInt(document.getElementById('countdownSelect')?.value) || 0;
  const totalInSet = parseInt(setOpt.dataset.q) || 0;

  const isCustom = document.querySelector('input[name="qRange"]:checked')?.value === 'custom';
  let qCount = totalInSet;
  let rangeInfo = '';
  if (isCustom && totalInSet > 0) {
    const sQ = Math.max(1, parseInt(document.getElementById('rangeStart').value) || 1);
    const eQ = Math.min(totalInSet, parseInt(document.getElementById('rangeEnd').value) || totalInSet);
    qCount = Math.max(1, eQ - sQ + 1);
    rangeInfo = ` | Range: Q#${sQ} to Q#${eQ} (${qCount} Qs)`;
  }
  const mins = Math.ceil(qCount * timer / 60);
  document.getElementById('previewText').textContent =
    `${setOpt.text.split('(')[0].trim()} → ${chatOpt.text.split('(')[0].trim()}${rangeInfo} | Timer: ${timer}s/Q | Pre-Quiz Countdown: ${countdown}s | Est. ${mins} min`;
  document.getElementById('launchPreview').classList.remove('d-none');
}

document.getElementById('quizSetSelect')?.addEventListener('change', updatePreview);
document.getElementById('chatSelect')?.addEventListener('change', updatePreview);
document.getElementById('timerSeconds')?.addEventListener('input', updatePreview);
document.getElementById('countdownSelect')?.addEventListener('change', updatePreview);
document.getElementById('rangeStart')?.addEventListener('input', updatePreview);
document.getElementById('rangeEnd')?.addEventListener('input', updatePreview);
document.querySelectorAll('input[name="qRange"]').forEach(r => r.addEventListener('change', updatePreview));

async function startQuiz() {
  const quiz_set_id = document.getElementById('quizSetSelect').value;
  const chat_id     = document.getElementById('chatSelect').value;
  const title       = document.getElementById('quizTitle').value;
  const order       = document.querySelector('input[name="qOrder"]:checked').value;
  const timer       = getTimer();
  const correctMark = parseFloat(document.getElementById('correctMark').value);
  const wrongMark   = parseFloat(document.getElementById('wrongMark').value);
  const rangeType   = document.querySelector('input[name="qRange"]:checked').value;
  let start_q       = 1;
  let end_q         = 0;

  if (rangeType === 'custom') {
    start_q = parseInt(document.getElementById('rangeStart').value) || 1;
    end_q   = parseInt(document.getElementById('rangeEnd').value) || 0;
    const selOpt = document.getElementById('quizSetSelect').selectedOptions[0];
    const maxQ = selOpt ? (parseInt(selOpt.dataset.q) || 0) : 0;
    if (end_q <= 0 && maxQ > 0) end_q = maxQ;
    if (start_q > end_q && end_q > 0) {
      return alert(`From Question # (${start_q}) cannot be greater than To Question # (${end_q})`);
    }
  }

  if (!quiz_set_id) return alert('Please select a quiz set');
  if (!chat_id)     return alert('Please select a Telegram chat');
  if (!Number.isInteger(timer) || timer < 5 || timer > 300) return alert('Timer must be a whole number between 5 and 300 seconds');
  if (!Number.isFinite(correctMark) || correctMark < 0 || correctMark > 1000) return alert('Correct marks must be between 0 and 1000');
  if (!Number.isFinite(wrongMark) || wrongMark < -1000 || wrongMark > 0) return alert('Wrong-answer marks must be between -1000 and 0');

  const btn = document.getElementById('startBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i>Starting...';

  const countdown = parseInt(document.getElementById('countdownSelect')?.value) || 0;
  const sendAnnounce = document.getElementById('sendAnnouncement')?.checked ? 1 : 0;
  const shareGroupLink = document.getElementById('shareGroupLink')?.checked ? 1 : 0;
  const announcementText = document.getElementById('announcementText').value;
  const announcementSound = document.getElementById('announcementSound').checked ? 1 : 0;

  const fd = new FormData();
  fd.append('action','start'); fd.append('csrf_token',CSRF);
  fd.append('quiz_set_id', quiz_set_id); fd.append('chat_id', chat_id);
  fd.append('title', title); fd.append('timer', timer);
  fd.append('correct_mark', correctMark); fd.append('wrong_mark', wrongMark);
  fd.append('question_order', order);
  fd.append('start_question', start_q); fd.append('end_question', end_q);
  fd.append('countdown', countdown);
  fd.append('send_announcement', sendAnnounce);
  fd.append('share_group_link', shareGroupLink);
  fd.append('announcement_text', announcementText);
  fd.append('announcement_sound', announcementSound);

  const el = document.getElementById('launchResult');
  let res;
  try {
    const response = await fetch(API, {method:'POST', body:fd});
    res = await response.json();
  } catch (error) {
    el.innerHTML = '<div class="alert alert-danger py-2">Quiz start response could not be read. Check the Live Monitor or Quiz History before trying again, to avoid starting a duplicate session.</div>';
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-play me-2"></i>START QUIZ';
    return;
  }

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[character]));
  const announcementFailed = res.success && res.announcement && !res.announcement.success;
  const alertHtml = `<div class="alert alert-${res.success?'success':'danger'} py-2">${escapeHtml(res.message || '')}</div>`;
  const announcementHtml = announcementFailed
    ? `<div class="alert alert-warning py-2">Quiz started, but the pre-alert was not sent: ${escapeHtml(res.announcement.message || 'Unknown Telegram error')}</div>`
    : '';
  el.innerHTML = alertHtml + announcementHtml;

  if (res.success) {
    btn.innerHTML = '<i class="fa-solid fa-check me-2"></i>Quiz Started!';
    setTimeout(() => {
      window.location.href = `quiz_live.php?session_id=${res.session_id}`;
    }, announcementFailed ? 3000 : 1000);
  } else {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-play me-2"></i>START QUIZ';
  }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('quizSetSelect').value) updateSetInfo();
});
</script>

<?php require_once __DIR__ . '/../includes/footer.php'; ?>
