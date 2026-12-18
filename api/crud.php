<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

$method = requireMethod(['POST', 'PATCH', 'PUT', 'DELETE']);
$resource = (string) ($_GET['resource'] ?? '');
$action = (string) ($_GET['action'] ?? '');
$id = isset($_GET['id']) && ctype_digit((string) $_GET['id']) ? (int) $_GET['id'] : 0;
$body = readJsonBody();

// Allowlist tabel dan kolom agar 100% bebas SQL injection
const RESOURCE_COLUMNS = [
    'madrasah'      => ['nama', 'npsn', 'nsm', 'kepala_madrasah', 'nip_kepala', 'tahun_ajaran', 'alamat', 'email', 'wa_operator', 'wa_kepala'],
    'users'         => ['username', 'email', 'nama', 'role', 'label', 'nip_nuptk', 'photo_url', 'status'],
    'guru'          => ['user_id', 'nuptk', 'nama', 'jabatan', 'status_pegawai', 'mapel_ampu', 'aktif'],
    'siswa'         => ['nisn', 'nama', 'lp', 'kelas'],
    'mapel'         => ['kode', 'nama', 'kelompok', 'tingkat', 'guru_id', 'guru_nama'],
    'modul_ajar'    => ['judul', 'mapel_id', 'mapel_nama', 'kelas', 'guru_id', 'guru_nama', 'guru_key', 'tahun_ajaran', 'status', 'catatan', 'file_name', 'file_url', 'tujuan', 'materi', 'asesmen'],
    'riwayat_modul' => ['modul_id', 'judul', 'aksi', 'oleh_user_id', 'oleh_nama', 'catatan'],
    'jadwal'        => ['hari', 'jam', 'kelas', 'mapel_id', 'mapel_nama', 'guru_id', 'guru_nama'],
    'jurnal'        => ['tanggal', 'kelas', 'mapel_id', 'mapel_nama', 'guru_id', 'materi', 'hadir'],
    'nilai'         => ['siswa_id', 'siswa_nama', 'mapel_id', 'mapel_nama', 'harian', 'tugas', 'uts', 'uas'],
    'kalender'      => ['tanggal', 'agenda', 'jenis'],
    'notifikasi'    => ['pesan', 'target_roles', 'dibaca'],
    'log_aktivitas' => ['user_id', 'username', 'aksi', 'modul', 'ip_address'],
    'backup_log'    => ['file_name', 'ukuran'],
];

if (!array_key_exists($resource, RESOURCE_COLUMNS)) {
    jsonResponse(['error' => 'Resource tidak ditemukan.'], 404);
}

$allowedCols = RESOURCE_COLUMNS[$resource];

function normalizeValue(string $resource, string $col, mixed $val): mixed {
    if ($resource === 'notifikasi' && $col === 'target_roles') {
        return json_encode(is_array($val) ? array_values($val) : [], JSON_UNESCAPED_UNICODE);
    }
    if ($resource === 'notifikasi' && $col === 'dibaca') {
        return $val ? 1 : 0;
    }
    return $val;
}

function fetchRow(PDO $pdo, string $resource, int $rowId): ?array {
    $stmt = $pdo->prepare("SELECT * FROM `{$resource}` WHERE `id` = :id LIMIT 1");
    $stmt->execute([':id' => $rowId]);
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }
    if ($resource === 'users') {
        return safeUser($row);
    }
    if (isset($row['id'])) {
        $row['id'] = (int) $row['id'];
    }
    if ($resource === 'notifikasi') {
        $roles = json_decode((string) ($row['target_roles'] ?? '[]'), true);
        $row['target_roles'] = is_array($roles) ? $roles : [];
        $row['dibaca'] = (bool) $row['dibaca'];
    }
    return $row;
}

try {
    $pdo = getPdo();

    // Aksi khusus: tandai notifikasi dibaca massal
    if ($resource === 'notifikasi' && $action === 'mark_read' && in_array($method, ['PATCH', 'PUT', 'POST'], true)) {
        $ids = array_values(array_filter(array_map('intval', is_array($body['ids'] ?? null) ? $body['ids'] : []), static fn(int $v): bool => $v > 0));
        if (!$ids) {
            jsonResponse(['ok' => true, 'updated' => 0]);
        }
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = $pdo->prepare("UPDATE `notifikasi` SET `dibaca` = 1 WHERE `id` IN ({$placeholders})");
        $stmt->execute($ids);
        jsonResponse(['ok' => true, 'updated' => $stmt->rowCount()]);
    }

    if ($method === 'POST') {
        $data = [];
        foreach ($allowedCols as $col) {
            if (array_key_exists($col, $body)) {
                $data[$col] = normalizeValue($resource, $col, $body[$col]);
            }
        }
        if ($resource === 'users') {
            $rawPw = isset($body['password']) && is_string($body['password']) && $body['password'] !== '' ? $body['password'] : '123456';
            $data['password_hash'] = password_hash($rawPw, PASSWORD_BCRYPT, ['cost' => 10]);
        }
        if ($resource === 'log_aktivitas' && !isset($data['ip_address'])) {
            $data['ip_address'] = clientIp();
        }
        if (!$data) {
            jsonResponse(['error' => 'Payload data kosong.'], 400);
        }

        $cols = array_keys($data);
        $colSql = implode(', ', array_map(static fn(string $c): string => "`{$c}`", $cols));
        $valSql = implode(', ', array_map(static fn(string $c): string => ":{$c}", $cols));
        $params = [];
        foreach ($data as $k => $v) {
            $params[":{$k}"] = $v;
        }

        $stmt = $pdo->prepare("INSERT INTO `{$resource}` ({$colSql}) VALUES ({$valSql})");
        $stmt->execute($params);
        $newId = (int) $pdo->lastInsertId();
        jsonResponse(fetchRow($pdo, $resource, $newId), 201);
    }

    if ($method === 'PATCH' || $method === 'PUT') {
        if ($id <= 0) {
            jsonResponse(['error' => 'Parameter id wajib diisi.'], 400);
        }
        $data = [];
        foreach ($allowedCols as $col) {
            if (array_key_exists($col, $body)) {
                $data[$col] = normalizeValue($resource, $col, $body[$col]);
            }
        }
        if ($resource === 'users' && !empty($body['resetPassword'])) {
            $data['password_hash'] = password_hash('123456', PASSWORD_BCRYPT, ['cost' => 10]);
        }
        if ($resource === 'users' && isset($body['password']) && is_string($body['password']) && strlen($body['password']) >= 6) {
            $data['password_hash'] = password_hash($body['password'], PASSWORD_BCRYPT, ['cost' => 10]);
        }
        if (!$data) {
            jsonResponse(['error' => 'Tidak ada kolom valid untuk diperbarui.'], 400);
        }

        $sets = [];
        $params = [':_id' => $id];
        foreach ($data as $k => $v) {
            $sets[] = "`{$k}` = :{$k}";
            $params[":{$k}"] = $v;
        }
        $setSql = implode(', ', $sets);
        $stmt = $pdo->prepare("UPDATE `{$resource}` SET {$setSql} WHERE `id` = :_id");
        $stmt->execute($params);

        $row = fetchRow($pdo, $resource, $id);
        if (!$row) {
            jsonResponse(['error' => 'Data tidak ditemukan.'], 404);
        }
        jsonResponse($row);
    }

    if ($method === 'DELETE') {
        if ($id <= 0) {
            jsonResponse(['error' => 'Parameter id wajib diisi.'], 400);
        }
        $stmt = $pdo->prepare("DELETE FROM `{$resource}` WHERE `id` = :id");
        $stmt->execute([':id' => $id]);
        jsonResponse(['ok' => true, 'deleted' => $stmt->rowCount()]);
    }
} catch (PDOException $e) {
    handlePdoError($e);
}
