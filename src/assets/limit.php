<?php
// Counts events per visitor address in a small file, so the other scripts can refuse floods.
// The file holds only hashes of addresses and times.

function tooMany($name, $max, $seconds, $count = true)
{
    $handle = @fopen(__DIR__ . "/$name.limit", 'c+');
    if (!$handle) {
        return false; // a folder that cannot be written must not lock the office out
    }
    flock($handle, LOCK_EX);
    $all = json_decode((string) stream_get_contents($handle), true) ?: [];
    foreach ($all as $key => $times) {
        $all[$key] = array_values(array_filter($times, function ($time) use ($seconds) {
            return $time > time() - $seconds;
        }));
        if (!$all[$key]) {
            unset($all[$key]);
        }
    }
    $who = hash('sha256', isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '');
    $refused = isset($all[$who]) && count($all[$who]) >= $max;
    if ($count && !$refused) {
        $all[$who][] = time();
    }
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($all));
    flock($handle, LOCK_UN);
    fclose($handle);
    return $refused;
}
