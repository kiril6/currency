<?php
// Sends the contact form to the office.

header('Content-Type: application/json; charset=utf-8');

function respond($status, $result)
{
    http_response_code($status);
    echo json_encode(['status' => $result]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, 'post-only');
}

// Another site cannot post JSON from a visitor's browser without the server allowing it.
if (stripos(isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '', 'application/json') !== 0) {
    respond(415, 'json-only');
}

$request = json_decode(file_get_contents('php://input'), true);

// People leave the hidden field empty; a bot is told it worked.
if (!empty($request['website'])) {
    respond(200, 'sent');
}
$fields = [];
foreach (['name', 'email', 'messageBox'] as $key) {
    $fields[$key] = isset($request[$key]) && is_string($request[$key]) ? trim($request[$key]) : '';
}

// Line breaks in the name or address could add mail headers.
$name = preg_replace('/[\x00-\x1F\x7F]+/', ' ', $fields['name']);
// PHP's email filter accepts quoted addresses that contain line breaks, so spaces and control characters are refused too.
$email = preg_match('/[\x00-\x20\x7F"]/', $fields['email']) ? false : filter_var($fields['email'], FILTER_VALIDATE_EMAIL);
$message = $fields['messageBox'];

// Byte limits: a Cyrillic letter takes two bytes.
if ($name === '' || !$email || $message === '' || strlen($name) > 200 || strlen($message) > 4000) {
    respond(422, 'invalid');
}

require __DIR__ . '/limit.php';
if (tooMany('mail', 5, 3600)) {
    respond(429, 'too-many');
}

// The site sends the mail, so From is the site. Replies go to the visitor.
$sent = @mail(
    'intercoop.delovski@hotmail.com',
    '=?UTF-8?B?' . base64_encode("intercoop: $name") . '?=',
    "Name: $name\nEmail: $email\n\n$message\n",
    implode("\r\n", [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        'From: website@intercoop.delovski.net',
        "Reply-To: $email",
    ])
);

respond($sent ? 200 : 500, $sent ? 'sent' : 'not-sent');
