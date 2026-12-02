<?php
define('TG_TEST_MODE', true);

$capturedTelegramCalls = [];
function callTelegramAPI(string $token, string $method, array $params = []): array {
    $GLOBALS['capturedTelegramCalls'][] = ['token' => $token, 'method' => $method, 'params' => $params];
    return ['ok' => true];
}

require_once __DIR__ . '/../api/tg_quiz/tg_helper.php';

function assertGroupLinkCheck(bool $condition, string $message): void {
    if (!$condition) {
        throw new RuntimeException($message);
    }
}

$pdo = new PDO('sqlite::memory:');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->exec('CREATE TABLE settings (setting_key TEXT, setting_value TEXT)');
$pdo->exec("INSERT INTO settings VALUES
    ('tg_promo_group_name', '<Quiz Group>'),
    ('tg_promo_group_link', 'https://t.me/+invite-token')");

$session = ['share_group_link' => 1, 'chat_id' => '-100456'];
$beforeTenth = sendTelegramQuizGroupLinkIfDue($pdo, $session, 'test-token', 9);
assertGroupLinkCheck($beforeTenth === null, 'Group link must not be sent before question 10.');
assertGroupLinkCheck(count($capturedTelegramCalls) === 0, 'No Telegram message should be sent before question 10.');

$sent = sendTelegramQuizGroupLinkIfDue($pdo, $session, 'test-token', 10);
$params = $capturedTelegramCalls[0]['params'] ?? [];
assertGroupLinkCheck(!empty($sent['success']), 'Group link should be sent after question 10.');
assertGroupLinkCheck(($params['chat_id'] ?? '') === '-100456', 'Group link must go to the active quiz chat.');
assertGroupLinkCheck(strpos($params['text'] ?? '', 'https://t.me/+invite-token') !== false, 'Configured invite link must be included.');
assertGroupLinkCheck(strpos($params['text'] ?? '', '&lt;Quiz Group&gt;') !== false, 'Group name must be safely HTML-escaped.');

$session['share_group_link'] = 0;
$disabled = sendTelegramQuizGroupLinkIfDue($pdo, $session, 'test-token', 20);
assertGroupLinkCheck($disabled === null, 'Disabled group-link setting must suppress later messages.');
assertGroupLinkCheck(count($capturedTelegramCalls) === 1, 'Disabled setting must not call Telegram.');

$pdo->exec("UPDATE settings SET setting_value = 'https://example.com/group' WHERE setting_key = 'tg_promo_group_link'");
$session['share_group_link'] = 1;
$invalidLink = sendTelegramQuizGroupLinkIfDue($pdo, $session, 'test-token', 20);
assertGroupLinkCheck(empty($invalidLink['success']), 'Non-Telegram invite links must be rejected.');
assertGroupLinkCheck(count($capturedTelegramCalls) === 1, 'Invalid invite link must not be sent to Telegram.');

echo "All Telegram quiz group-link checks passed.\n";
