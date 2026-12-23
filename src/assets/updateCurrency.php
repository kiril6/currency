<?php
// Saves the rates sent by the /update page into currency.json.
// The password hash exists only on the host, in update-password.php next to this file.
// .github/DEPLOY.md explains how to create it.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond($status, $result)
{
    http_response_code($status);
    echo json_encode(['status' => $result]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, 'post-only');
}

$hash = is_file(__DIR__ . '/update-password.php') ? require __DIR__ . '/update-password.php' : null;
if (!is_string($hash)) {
    respond(500, 'password-not-set');
}

// Ten wrong passwords from one address lock it for 15 minutes.
require __DIR__ . '/limit.php';
if (tooMany('password', 10, 900, false)) {
    respond(429, 'too-many-tries');
}

$request = json_decode(file_get_contents('php://input'), true);
$password = isset($request['password']) && is_string($request['password']) ? $request['password'] : '';
if (!password_verify($password, $hash)) {
    tooMany('password', 10, 900);
    sleep(1);
    respond(403, 'wrong-password');
}

// The current file decides which currencies exist, their order and their flags.
$file = __DIR__ . '/currency.json';
$list = json_decode(preg_replace('/^\xEF\xBB\xBF/', '', (string) @file_get_contents($file)), true);
if (empty($list['values'])) {
    respond(500, 'rate-file-unreadable');
}

$sent = isset($request['values']) && is_array($request['values']) ? array_column($request['values'], null, 'currency') : [];
foreach ($list['values'] as &$rate) {
    $new = isset($sent[$rate['currency']]) ? $sent[$rate['currency']] : [];
    foreach (['buy', 'sell'] as $side) {
        if (!isset($new[$side]) || !(is_int($new[$side]) || is_float($new[$side])) || $new[$side] < 0 || $new[$side] >= 100) {
            respond(422, 'bad-rate-' . $rate['currency']);
        }
        $rate[$side] = $new[$side];
    }
    $rate['checked'] = isset($new['checked']) && $new['checked'] === true;
    if ($rate['checked'] && ($rate['buy'] <= 0 || $rate['sell'] < $rate['buy'])) {
        respond(422, 'bad-rate-' . $rate['currency']);
    }
}
unset($rate);

$list['datum'] = (new DateTime('now', new DateTimeZone('Europe/Skopje')))->format('d.m.Y');

// Write aside, then rename: visitors never read a half-written file.
$written = file_put_contents($file . '.tmp', json_encode($list), LOCK_EX);
if (!$written || !rename($file . '.tmp', $file)) {
    respond(500, 'not-written');
}

respond(200, 'saved');
