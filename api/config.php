<?php
declare(strict_types=1);

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'config.php') {
    http_response_code(403);
    exit;
}

// Header CORS untuk development Vite (localhost:5173) maupun akses langsung XAMPP
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

const ROLE_SHORTCUTS = [
    'operator' => 'rizal.hakim',
    'kepala'   => 'ahmad.fauzi',
    'guru'     => 'siti.aminah',
    'budi'     => 'budi.santoso',
    'umi'      => 'umi.kulsum',
];

function envVal(string $key, string $default): string {
    $v = getenv($key);
    return ($v === false || $v === '') ? $default : $v;
}

function jsonResponse(mixed $data, int $status = 200): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function readJsonBody(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function getPdo(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = envVal('SIMODUL_DB_HOST', 'localhost');
    $port = envVal('SIMODUL_DB_PORT', '3306');
    $name = envVal('SIMODUL_DB_NAME', 'simodul_db');
    $user = envVal('SIMODUL_DB_USER', 'root');
    $pass = envVal('SIMODUL_DB_PASS', '');

    $opts = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    // Susun kandidat DSN: prioritaskan Unix socket XAMPP di macOS/Linux (tahan perubahan port TCP), lalu TCP standar
    $dsns = [];
    $xamppSock = '/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock';
    $envSock = getenv('SIMODUL_DB_SOCKET');
    if (is_string($envSock) && $envSock !== '') {
        $dsns[] = "mysql:unix_socket={$envSock};dbname={$name};charset=utf8mb4";
    } elseif (getenv('SIMODUL_DB_HOST') === false && file_exists($xamppSock)) {
        $dsns[] = "mysql:unix_socket={$xamppSock};dbname={$name};charset=utf8mb4";
    }
    $dsns[] = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";
    if ($host === 'localhost') {
        $dsns[] = "mysql:host=127.0.0.1;port={$port};dbname={$name};charset=utf8mb4";
    }

    $lastEx = null;
    foreach ($dsns as $dsn) {
        try {
            $pdo = new PDO($dsn, $user, $pass, $opts);
            return $pdo;
        } catch (PDOException $e) {
            $lastEx = $e;
            $drv = (int) (($e->errorInfo ?? [])[1] ?? 0);
            if (!in_array($drv, [2002, 2003, 2006], true)) {
                throw $e;
            }
        }
    }
    throw $lastEx;
}

function safeUser(array $row): array {
    unset($row['password_hash']);
    $row['id'] = (int) $row['id'];
    return $row;
}

function findUserRowByIdentifier(PDO $pdo, string $identifier): ?array {
    $q = strtolower(trim($identifier));
    if ($q === '') {
        return null;
    }
    $shortcut = ROLE_SHORTCUTS[$q] ?? null;

    $stmt = $pdo->query('SELECT * FROM `users` ORDER BY `id` ASC');
    $rows = $stmt->fetchAll();
    foreach ($rows as $u) {
        $uname = strtolower((string) ($u['username'] ?? ''));
        $email = strtolower((string) ($u['email'] ?? ''));
        $role  = strtolower((string) ($u['role'] ?? ''));
        if (
            $uname === $q ||
            str_replace('.', '', $uname) === $q ||
            ($email !== '' && $email === $q) ||
            ($shortcut !== null && $uname === $shortcut) ||
            "{$role}@sirojulhuda.sch.id" === $q
        ) {
            return $u;
        }
    }
    return null;
}

function verifyPasswordAndUpgrade(PDO $pdo, array $user, string $plain): bool {
    $stored = (string) ($user['password_hash'] ?? '');
    if ($stored === '') {
        return false;
    }
    if (password_verify($plain, $stored)) {
        return true;
    }
    // Kompatibilitas aman jika data lama diimpor plaintext: hash ulang ke bcrypt saat berhasil masuk
    if (hash_equals($stored, $plain)) {
        $newHash = password_hash($plain, PASSWORD_BCRYPT, ['cost' => 10]);
        $upd = $pdo->prepare('UPDATE `users` SET `password_hash` = :h WHERE `id` = :id');
        $upd->execute([':h' => $newHash, ':id' => (int) $user['id']]);
        return true;
    }
    return false;
}

function handlePdoError(PDOException $e): never {
    $info = $e->errorInfo ?? [];
    $driverCode = (int) ($info[1] ?? 0);
    $sqlState = (string) ($info[0] ?? $e->getCode());

    // Database atau tabel belum dibuat/diimpor
    if ($driverCode === 1049 || $driverCode === 1146 || $sqlState === '42S02') {
        jsonResponse([
            'error' => 'Database simodul_db belum diimpor. Impor database/simodul_mysql.sql melalui phpMyAdmin.',
            'code'  => 'SETUP_NEEDED',
        ], 503);
    }

    // Gagal koneksi ke server MySQL
    if (in_array($driverCode, [2002, 2003, 1045], true)) {
        jsonResponse([
            'error' => 'Tidak dapat terhubung ke server MySQL XAMPP. Pastikan layanan MySQL sudah berjalan.',
            'code'  => 'DB_OFFLINE',
        ], 503);
    }

    // Pelanggaran UNIQUE key (NUPTK, NISN, kode mapel, username/email)
    if ($driverCode === 1062 || $sqlState === '23000') {
        jsonResponse([
            'error' => 'Data duplikat sudah terdaftar di database.',
            'code'  => '23505',
        ], 409);
    }

    jsonResponse([
        'error' => 'Kesalahan server database.',
        'code'  => 'DB_ERROR',
    ], 500);
}

function requireMethod(array $allowed): string {
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (!in_array($method, $allowed, true)) {
        jsonResponse(['error' => 'Metode HTTP tidak diizinkan.'], 405);
    }
    return $method;
}

function clientIp(): string {
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1'), 0, 45);
}
