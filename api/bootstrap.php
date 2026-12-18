<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

requireMethod(['GET']);

try {
    $pdo = getPdo();

    $madrasah = $pdo->query('SELECT * FROM `madrasah` ORDER BY `id` ASC LIMIT 1')->fetchAll();
    $rawUsers = $pdo->query('SELECT * FROM `users` ORDER BY `id` ASC')->fetchAll();
    $users = array_map('safeUser', $rawUsers);
    $guru = $pdo->query('SELECT * FROM `guru` ORDER BY `id` ASC')->fetchAll();
    $siswa = $pdo->query('SELECT * FROM `siswa` ORDER BY `id` ASC')->fetchAll();
    $mapel = $pdo->query('SELECT * FROM `mapel` ORDER BY `id` ASC')->fetchAll();
    $modul = $pdo->query('SELECT * FROM `modul_ajar` ORDER BY `id` DESC')->fetchAll();
    $riwayat = $pdo->query('SELECT * FROM `riwayat_modul` ORDER BY `id` DESC')->fetchAll();
    $jadwal = $pdo->query('SELECT * FROM `jadwal` ORDER BY `id` ASC')->fetchAll();
    $jurnal = $pdo->query('SELECT * FROM `jurnal` ORDER BY `id` DESC')->fetchAll();
    $nilai = $pdo->query('SELECT * FROM `nilai` ORDER BY `id` DESC')->fetchAll();
    $kalender = $pdo->query('SELECT * FROM `kalender` ORDER BY `id` ASC')->fetchAll();
    $notif = $pdo->query('SELECT * FROM `notifikasi` ORDER BY `id` DESC')->fetchAll();
    $logs = $pdo->query('SELECT * FROM `log_aktivitas` ORDER BY `id` DESC LIMIT 50')->fetchAll();
    $backups = $pdo->query('SELECT * FROM `backup_log` ORDER BY `id` DESC')->fetchAll();

    foreach ($notif as &$n) {
        $roles = json_decode((string) ($n['target_roles'] ?? '[]'), true);
        $n['target_roles'] = is_array($roles) ? $roles : [];
        $n['dibaca'] = (bool) $n['dibaca'];
    }
    unset($n);

    jsonResponse([
        'madrasah'      => $madrasah,
        'users'         => $users,
        'guru'          => $guru,
        'siswa'         => $siswa,
        'mapel'         => $mapel,
        'modul_ajar'    => $modul,
        'riwayat_modul' => $riwayat,
        'jadwal'        => $jadwal,
        'jurnal'        => $jurnal,
        'nilai'         => $nilai,
        'kalender'      => $kalender,
        'notifikasi'    => $notif,
        'log_aktivitas' => $logs,
        'backup_log'    => $backups,
    ]);
} catch (PDOException $e) {
    handlePdoError($e);
}
