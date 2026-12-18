<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

requireMethod(['POST']);
$action = (string) ($_GET['action'] ?? '');
$body = readJsonBody();

try {
    $pdo = getPdo();

    if ($action === 'login') {
        $identifier = trim((string) ($body['identifier'] ?? ''));
        $password = (string) ($body['password'] ?? '');
        if ($identifier === '' || $password === '') {
            jsonResponse(['error' => 'Username/email dan kata sandi wajib diisi.'], 400);
        }

        $user = findUserRowByIdentifier($pdo, $identifier);
        if (!$user) {
            jsonResponse(['error' => 'Username/email atau sandi salah.'], 401);
        }
        if (($user['status'] ?? 'Aktif') === 'Nonaktif') {
            jsonResponse([
                'error'   => sprintf('Akun "%s" sedang dinonaktifkan oleh Operator TU.', $user['nama']),
                'blocked' => true,
                'name'    => $user['nama'],
            ], 403);
        }
        if (!verifyPasswordAndUpgrade($pdo, $user, $password)) {
            jsonResponse(['error' => 'Username/email atau sandi salah.'], 401);
        }

        jsonResponse(['user' => safeUser($user)]);
    }

    if ($action === 'forgot_reset') {
        $identifier = trim((string) ($body['identifier'] ?? ''));
        $newPassword = (string) ($body['newPassword'] ?? '');
        if ($identifier === '') {
            jsonResponse(['error' => 'Harap masukkan username akun Anda.'], 400);
        }
        if (strlen($newPassword) < 6) {
            jsonResponse(['error' => 'Kata sandi baru minimal 6 karakter.'], 422);
        }

        $user = findUserRowByIdentifier($pdo, $identifier);
        if (!$user) {
            jsonResponse(['error' => sprintf('Akun "%s" tidak ditemukan di database.', $identifier)], 404);
        }
        if (($user['status'] ?? 'Aktif') === 'Nonaktif') {
            jsonResponse([
                'error'   => sprintf('Akun "%s" sedang dinonaktifkan oleh Operator TU.', $user['nama']),
                'blocked' => true,
            ], 403);
        }

        $hash = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 10]);
        $stmt = $pdo->prepare('UPDATE `users` SET `password_hash` = :h WHERE `id` = :id');
        $stmt->execute([':h' => $hash, ':id' => (int) $user['id']]);

        $logStmt = $pdo->prepare('INSERT INTO `log_aktivitas` (`user_id`, `username`, `aksi`, `modul`, `ip_address`) VALUES (:uid, :uname, :aksi, :modul, :ip)');
        $logStmt->execute([
            ':uid'   => (int) $user['id'],
            ':uname' => $user['username'],
            ':aksi'  => 'Reset kata sandi',
            ':modul' => 'Login',
            ':ip'    => clientIp(),
        ]);

        jsonResponse(['user' => safeUser($user)]);
    }

    if ($action === 'change_password') {
        $userId = isset($body['userId']) ? (int) $body['userId'] : 0;
        $identifier = trim((string) ($body['username'] ?? ''));
        $oldPassword = (string) ($body['oldPassword'] ?? '');
        $newPassword = (string) ($body['newPassword'] ?? '');

        if (strlen($newPassword) < 6) {
            jsonResponse(['error' => 'Sandi baru minimal 6 karakter.'], 422);
        }

        $user = null;
        if ($userId > 0) {
            $stmt = $pdo->prepare('SELECT * FROM `users` WHERE `id` = :id LIMIT 1');
            $stmt->execute([':id' => $userId]);
            $user = $stmt->fetch() ?: null;
        }
        if (!$user && $identifier !== '') {
            $user = findUserRowByIdentifier($pdo, $identifier);
        }
        if (!$user) {
            jsonResponse(['error' => 'Akun pengguna tidak ditemukan.'], 404);
        }
        if (!verifyPasswordAndUpgrade($pdo, $user, $oldPassword)) {
            jsonResponse(['error' => 'Sandi lama tidak sesuai.'], 401);
        }

        $hash = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 10]);
        $upd = $pdo->prepare('UPDATE `users` SET `password_hash` = :h WHERE `id` = :id');
        $upd->execute([':h' => $hash, ':id' => (int) $user['id']]);

        jsonResponse(['ok' => true]);
    }

    jsonResponse(['error' => 'Aksi autentikasi tidak dikenal.'], 400);
} catch (PDOException $e) {
    handlePdoError($e);
}
