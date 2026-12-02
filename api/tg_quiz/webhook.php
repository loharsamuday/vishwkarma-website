<?php
// api/tg_quiz/webhook.php
// ============================================================
// Telegram Bot API Webhook Endpoint
// Compatible with Localhost (via HTTPS tunnel) and InfinityFree
// Handles: poll_answer, message, my_chat_member
// Authenticates incoming requests via X-Telegram-Bot-Api-Secret-Token
// ============================================================

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/tg_helper.php';
require_once __DIR__ . '/tg_results.php';
require_once __DIR__ . '/tg_playable_helper.php';

// ── Webhook Logger (Tokens are NEVER logged) ───────────────────
function logWebhookEvent(string $type, string $details = ''): void {
    $logDir = __DIR__ . '/../../logs';
    if (!is_dir($logDir)) {
        @mkdir($logDir, 0755, true);
    }
    $logFile = $logDir . '/telegram_webhook.log';
    $time = date('Y-m-d H:i:s');
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'UNKNOWN';
    $entry = "[{$time}] [IP: {$ip}] [TYPE: {$type}] {$details}" . PHP_EOL;
    @file_put_contents($logFile, $entry, FILE_APPEND | LOCK_EX);
}

// ── 1. Handle GET requests (Health check / verification) ────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'ok'          => true,
        'service'     => 'Telegram Webhook Handler',
        'environment' => defined('ENVIRONMENT') ? ENVIRONMENT : 'undefined',
        'status'      => 'ready',
        'method'      => $_SERVER['REQUEST_METHOD'],
        'time'        => date('Y-m-d H:i:s')
    ]);
    exit;
}

// ── 2. Authenticate Secret Token ───────────────────────────────
// Telegram sends this header if configured during setWebhook
$configuredSecret = defined('TG_WEBHOOK_SECRET') ? TG_WEBHOOK_SECRET : '';
$receivedSecret   = $_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN'] ?? '';

if (!empty($configuredSecret)) {
    if (empty($receivedSecret) || !hash_equals($configuredSecret, $receivedSecret)) {
        http_response_code(403);
        logWebhookEvent('AUTH_FAILED', 'Invalid or missing X-Telegram-Bot-Api-Secret-Token header');
        echo json_encode(['ok' => false, 'error' => 'Forbidden: Invalid secret token']);
        exit;
    }
}

// Load database connection for event processing
require_once __DIR__ . '/../../includes/db.php';

// ── 3. Read & Validate Incoming Payload ────────────────────────
$rawInput = file_get_contents('php://input');
if (empty($rawInput)) {
    echo json_encode(['ok' => true, 'description' => 'Empty request body']);
    exit;
}

$update = json_decode($rawInput, true);
if (!is_array($update)) {
    http_response_code(400);
    logWebhookEvent('JSON_ERROR', 'Payload is not valid JSON: ' . substr($rawInput, 0, 100));
    echo json_encode(['ok' => false, 'error' => 'Invalid JSON']);
    exit;
}

$updateId = $update['update_id'] ?? 0;
$pollAnswerFailed = false;

// ── 4. Process Event Types ─────────────────────────────────────
try {
    // ── A. Poll Answer Update (Quiz participation response) ────
    if (isset($update['poll_answer'])) {
        $answer   = $update['poll_answer'];
        $pollId   = (string)($answer['poll_id'] ?? '');
        $user     = $answer['user'] ?? [];
        $userId   = (int)($user['id'] ?? 0);
        $username = $user['username'] ?? '';

        $recorded = function_exists('recordTelegramPollAnswer') ? recordTelegramPollAnswer($pdo, $answer) : false;
        if ($recorded) {
            logWebhookEvent('POLL_ANSWER', "Poll {$pollId}, User {$userId} (@{$username}) recorded successfully.");
        } else {
            logWebhookEvent('POLL_FAILED', "Poll ID {$pollId} could not be recorded in database.");
        }
    }

    // ── B. Direct or Group Message Update ───────────────────────
    elseif (isset($update['message'])) {
        $message = $update['message'];
        $chat    = $message['chat'] ?? [];
        $chatId  = $chat['id'] ?? 0;
        $chatType= $chat['type'] ?? 'private';
        $text    = trim($message['text'] ?? '');
        $user    = $message['from'] ?? [];
        $userId  = $user['id'] ?? 0;

        logWebhookEvent('MESSAGE', "Chat: {$chatId} ({$chatType}), From: {$userId}, Text: " . substr($text, 0, 50));

        // Basic command handling & Deep links
        if (strpos($text, '/start') === 0) {
            $token = getActiveBotToken($pdo);
            // Check for Playable Quiz deep link: /start quiz_TOKEN or /start qz_TOKEN
            if (preg_match('/^\/start\s+(quiz_|qz_)\w+/i', $text)) {
                TelegramPlayableQuizEngine::handleTelegramUpdate($pdo, $update, $token);
            } elseif ($token && $chatId) {
                callTelegramAPI($token, 'sendMessage', [
                    'chat_id'    => $chatId,
                    'text'       => "👋 Welcome to Vishwakarma Telegram Bot!\n\nThis bot is connected to the Vishwakarma platform for real-time quizzes and notifications.\nStatus: Active ✅",
                    'parse_mode' => 'HTML'
                ]);
            }
        } elseif (strpos($text, '/ping') === 0) {
            $token = getActiveBotToken($pdo);
            if ($token && $chatId) {
                callTelegramAPI($token, 'sendMessage', [
                    'chat_id' => $chatId,
                    'text'    => "🏓 Pong! Webhook is responding normally. (" . (defined('ENVIRONMENT') ? ENVIRONMENT : 'active') . ")"
                ]);
            }
        }
    }

    // ── C. Inline Keyboard Callback Queries (Playable Quiz Answers & Buttons) ──
    elseif (isset($update['callback_query'])) {
        $token = getActiveBotToken($pdo);
        if ($token) {
            TelegramPlayableQuizEngine::handleTelegramUpdate($pdo, $update, $token);
        }
    }

    // ── D. Bot Membership / Status Update (my_chat_member) ─────
    elseif (isset($update['my_chat_member'])) {
        $membership = $update['my_chat_member'];
        $chat       = $membership['chat'] ?? [];
        $chatIdVal  = $chat['id'] ?? 0;
        $chatTitle  = $chat['title'] ?? 'N/A';
        $newStatus  = $membership['new_chat_member']['status'] ?? '';
        logWebhookEvent('CHAT_MEMBER', "Chat {$chatIdVal} ({$chatTitle}), Bot status: {$newStatus}");
    }

    // ── E. Other unhandled update types ─────────────────────────
    else {
        logWebhookEvent('UPDATE_OTHER', "Update ID {$updateId}");
    }

} catch (\Throwable $e) {
    logWebhookEvent('EXCEPTION', $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    $pollAnswerFailed = isset($update['poll_answer']);
}

if ($pollAnswerFailed) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Poll answer could not be saved']);
    exit;
}

// ── 5. Auto-Finalize Any Completed Sessions Due for Results ────
// If any session has reached its end timer, automatically publish results to Telegram
if (isset($pdo) && function_exists('checkAndFinalizeDueSessions')) {
    try {
        checkAndFinalizeDueSessions($pdo);
    } catch (\Throwable $e) {
        logWebhookEvent('FINALIZE_ERROR', $e->getMessage());
    }
}

// ── 6. Always Return 200 OK to Telegram ─────────────────────────
// Telegram requires a 200 OK response; otherwise it will continue to retry the webhook
echo json_encode(['ok' => true]);
