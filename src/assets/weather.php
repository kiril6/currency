<?php
// Current weather in Skopje for the small line under the rate date.
// Data: MET Norway, CC BY 4.0. Their terms ask for a User-Agent that names the site, a cache and a credit (a visually hidden span on the weather line).

const SOURCE = 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=41.9956&lon=21.4314';
// Part of their symbol code => our word. The first match wins.
const SKIES = [
    'thunder' => 'thunder', 'sleet' => 'sleet', 'snow' => 'snow', 'rain' => 'rain', 'fog' => 'fog',
    'partlycloudy' => 'partlycloudy', 'cloudy' => 'cloudy', 'fair' => 'clear', 'clearsky' => 'clear',
];

function fetchWeather()
{
    $request = curl_init(SOURCE);
    curl_setopt_array($request, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 4,
        CURLOPT_ENCODING => '',
        CURLOPT_USERAGENT => $_SERVER['SERVER_NAME'] . ' website',
    ]);
    $forecast = json_decode((string) curl_exec($request), true);
    if (curl_getinfo($request, CURLINFO_HTTP_CODE) !== 200 || empty($forecast['properties']['timeseries'])) {
        return null;
    }

    $now = null;
    foreach ($forecast['properties']['timeseries'] as $hour) {
        if ($now && strtotime($hour['time']) > time()) {
            break;
        }
        $now = $hour;
    }
    $symbol = isset($now['data']['next_1_hours']['summary']['symbol_code']) ? $now['data']['next_1_hours']['summary']['symbol_code'] : '';
    foreach (SKIES as $part => $sky) {
        if (strpos($symbol, $part) !== false) {
            return [
                'temperature' => (int) round($now['data']['instant']['details']['air_temperature']),
                'sky' => $sky,
                'night' => strpos($symbol, '_night') !== false,
                'time' => $now['time'],
            ];
        }
    }
    return null;
}

$cache = __DIR__ . '/weather.json';
if (!is_file($cache) || time() - filemtime($cache) > 1800) {
    touch($cache); // one visitor waits for the new data, the others keep reading the old file
    $weather = fetchWeather();
    if ($weather && file_put_contents($cache . '.tmp', json_encode($weather))) {
        rename($cache . '.tmp', $cache);
    }
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache');
$weather = json_decode((string) file_get_contents($cache), true);
if (!$weather || time() - strtotime($weather['time']) > 3 * 3600) {
    http_response_code(503);
    exit('{}');
}
echo json_encode($weather);
