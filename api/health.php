<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

requireMethod(['GET']);

try {
    $pdo = getPdo();
    $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    jsonResponse([
        'ok'         => true,
        'php'        => PHP_VERSION,
        'database'   => envVal('SIMODUL_DB_NAME', 'simodul_db'),
        'tableCount' => count($tables),
        'expected'   => 14,
        'ready'      => count($tables) >= 14,
    ]);
} catch (PDOException $e) {
    handlePdoError($e);
}
