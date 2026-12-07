<?php
/* Optional: findet alle Sektor-Dateien (*.js) in den Quadranten-Ordnern automatisch.
   Funktioniert nur, wenn die Konsole über einen Webserver mit PHP aufgerufen wird.
   Namen, Farben und Beschreibungen der Quadranten kommen weiterhin aus verzeichnis.js. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$out = array('quadranten' => array());
foreach (glob(__DIR__ . '/*', GLOB_ONLYDIR) as $dir) {
    $id = basename($dir);
    $files = glob($dir . '/*.js');
    sort($files);
    $list = array();
    foreach ($files as $f) { $list[] = $id . '/' . basename($f); }
    $out['quadranten'][] = array('id' => $id, 'sektoren' => $list);
}
echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
