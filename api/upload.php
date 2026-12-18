<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

requireMethod(['POST']);

if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
    jsonResponse(['error' => 'Berkas tidak ditemukan pada permintaan.'], 400);
}

$file = $_FILES['file'];
$errCode = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
if ($errCode === UPLOAD_ERR_INI_SIZE || $errCode === UPLOAD_ERR_FORM_SIZE) {
    jsonResponse(['error' => 'Ukuran file melebihi batas unggahan (maks 10 MB).'], 422);
}
if ($errCode !== UPLOAD_ERR_OK) {
    jsonResponse(['error' => 'Gagal menerima berkas unggahan.'], 400);
}

$maxBytes = 10 * 1024 * 1024; // 10 MB sesuai aturan bisnis SOT-01
if (($file['size'] ?? 0) > $maxBytes) {
    jsonResponse(['error' => 'Ukuran file maksimal 10 MB.'], 422);
}

$origName = (string) ($file['name'] ?? '');
$ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
$allowedExt = ['pdf', 'docx', 'pptx'];
if (!in_array($ext, $allowedExt, true)) {
    jsonResponse(['error' => 'File harus berformat PDF, DOCX, atau PPTX.'], 422);
}

$allowedMimes = [
    'application/pdf',
    'application/x-pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip',
    'application/x-zip-compressed',
    'application/octet-stream',
];
if (class_exists('finfo')) {
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $detected = (string) $finfo->file((string) $file['tmp_name']);
    if ($detected !== '' && !in_array($detected, $allowedMimes, true)) {
        jsonResponse(['error' => 'Tipe konten berkas tidak diizinkan.'], 422);
    }
}

$uploadDir = dirname(__DIR__) . '/uploads';
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0775, true) && !is_dir($uploadDir)) {
    jsonResponse(['error' => 'Folder penyimpanan uploads/ tidak dapat dibuat.'], 500);
}
if (!is_writable($uploadDir)) {
    jsonResponse(['error' => 'Folder uploads/ belum memiliki izin tulis untuk server Apache (chmod 775/777 uploads).'], 500);
}

$baseSafe = preg_replace('/[^a-zA-Z0-9._-]/', '_', basename($origName)) ?: "modul.{$ext}";
$storedName = time() . '_' . bin2hex(random_bytes(3)) . '_' . $baseSafe;
$targetPath = $uploadDir . '/' . $storedName;

if (!move_uploaded_file((string) $file['tmp_name'], $targetPath)) {
    jsonResponse(['error' => 'Gagal menyimpan berkas ke folder uploads/.'], 500);
}

// URL relatif /uploads/... agar kompatibel dengan proxy Vite (/uploads) maupun hosting XAMPP
jsonResponse([
    'fileName' => $origName,
    'fileUrl'  => '/uploads/' . rawurlencode($storedName),
], 201);
