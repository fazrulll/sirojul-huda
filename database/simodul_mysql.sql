-- ============================================================================
-- SKRIP SETUP DATABASE LENGKAP SIMODUL MI SIROJUL HUDA (MYSQL / MARIADB XAMPP)
-- Impor file ini di phpMyAdmin (tab Import -> pilih file -> Go)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `simodul_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `simodul_db`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `backup_log`;
DROP TABLE IF EXISTS `log_aktivitas`;
DROP TABLE IF EXISTS `notifikasi`;
DROP TABLE IF EXISTS `kalender`;
DROP TABLE IF EXISTS `nilai`;
DROP TABLE IF EXISTS `jurnal`;
DROP TABLE IF EXISTS `jadwal`;
DROP TABLE IF EXISTS `riwayat_modul`;
DROP TABLE IF EXISTS `modul_ajar`;
DROP TABLE IF EXISTS `mapel`;
DROP TABLE IF EXISTS `siswa`;
DROP TABLE IF EXISTS `guru`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `madrasah`;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Profil Madrasah
CREATE TABLE `madrasah` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(150) NOT NULL,
  `npsn` VARCHAR(30) DEFAULT NULL,
  `nsm` VARCHAR(30) DEFAULT '111232010000',
  `kepala_madrasah` VARCHAR(120) DEFAULT NULL,
  `nip_kepala` VARCHAR(40) DEFAULT '197508242000031002',
  `tahun_ajaran` VARCHAR(40) DEFAULT '2026/2027 Ganjil',
  `alamat` TEXT DEFAULT NULL,
  `email` VARCHAR(120) DEFAULT 'mi.sirojulhuda@kemenag.go.id',
  `wa_operator` VARCHAR(20) DEFAULT NULL,
  `wa_kepala` VARCHAR(20) DEFAULT NULL,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Akun Pengguna (sandi disimpan dalam format bcrypt)
CREATE TABLE `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(120) DEFAULT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `nama` VARCHAR(120) NOT NULL,
  `role` ENUM('operator', 'kepala', 'guru') NOT NULL,
  `label` VARCHAR(60) DEFAULT NULL,
  `nip_nuptk` VARCHAR(40) DEFAULT NULL,
  `photo_url` MEDIUMTEXT DEFAULT NULL,
  `status` ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Data Master Guru
CREATE TABLE `guru` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT UNSIGNED DEFAULT NULL,
  `nuptk` VARCHAR(30) NOT NULL UNIQUE,
  `nama` VARCHAR(120) NOT NULL,
  `jabatan` VARCHAR(60) DEFAULT NULL,
  `status_pegawai` VARCHAR(30) DEFAULT NULL,
  `mapel_ampu` TEXT DEFAULT NULL,
  `aktif` ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_guru_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Data Master Siswa
CREATE TABLE `siswa` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nisn` VARCHAR(20) NOT NULL UNIQUE,
  `nama` VARCHAR(120) NOT NULL,
  `lp` ENUM('L', 'P') NOT NULL,
  `kelas` VARCHAR(10) NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Master Mata Pelajaran
CREATE TABLE `mapel` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `kode` VARCHAR(15) NOT NULL UNIQUE,
  `nama` VARCHAR(100) NOT NULL,
  `kelompok` VARCHAR(30) DEFAULT NULL,
  `tingkat` VARCHAR(30) DEFAULT NULL,
  `guru_id` BIGINT UNSIGNED DEFAULT NULL,
  `guru_nama` VARCHAR(120) DEFAULT NULL,
  CONSTRAINT `fk_mapel_guru` FOREIGN KEY (`guru_id`) REFERENCES `guru`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Modul Ajar
CREATE TABLE `modul_ajar` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `judul` VARCHAR(180) NOT NULL,
  `mapel_id` BIGINT UNSIGNED DEFAULT NULL,
  `mapel_nama` VARCHAR(100) DEFAULT NULL,
  `kelas` VARCHAR(10) NOT NULL,
  `guru_id` BIGINT UNSIGNED DEFAULT NULL,
  `guru_nama` VARCHAR(120) DEFAULT NULL,
  `guru_key` VARCHAR(60) DEFAULT NULL,
  `tahun_ajaran` VARCHAR(20) DEFAULT '2026/2027',
  `status` ENUM('Draft', 'Diajukan', 'Disetujui', 'Revisi') NOT NULL DEFAULT 'Draft',
  `catatan` TEXT DEFAULT NULL,
  `file_name` VARCHAR(200) DEFAULT NULL,
  `file_url` TEXT DEFAULT NULL,
  `tujuan` VARCHAR(15) DEFAULT 'Ada',
  `materi` VARCHAR(15) DEFAULT 'Ada',
  `asesmen` VARCHAR(15) DEFAULT 'Ada',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_modul_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mapel`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_modul_guru` FOREIGN KEY (`guru_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Riwayat Persetujuan Modul
CREATE TABLE `riwayat_modul` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `modul_id` BIGINT UNSIGNED NOT NULL,
  `judul` VARCHAR(180) DEFAULT NULL,
  `aksi` ENUM('Diajukan', 'Disetujui', 'Revisi') NOT NULL,
  `oleh_user_id` BIGINT UNSIGNED DEFAULT NULL,
  `oleh_nama` VARCHAR(120) DEFAULT NULL,
  `catatan` TEXT DEFAULT NULL,
  `waktu` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_riwayat_modul` FOREIGN KEY (`modul_id`) REFERENCES `modul_ajar`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_riwayat_user` FOREIGN KEY (`oleh_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Jadwal Mengajar
CREATE TABLE `jadwal` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `hari` VARCHAR(15) NOT NULL,
  `jam` VARCHAR(30) NOT NULL,
  `kelas` VARCHAR(10) NOT NULL,
  `mapel_id` BIGINT UNSIGNED DEFAULT NULL,
  `mapel_nama` VARCHAR(100) DEFAULT NULL,
  `guru_id` BIGINT UNSIGNED DEFAULT NULL,
  `guru_nama` VARCHAR(120) DEFAULT NULL,
  CONSTRAINT `fk_jadwal_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mapel`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_jadwal_guru` FOREIGN KEY (`guru_id`) REFERENCES `guru`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Jurnal Mengajar
CREATE TABLE `jurnal` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `tanggal` VARCHAR(30) NOT NULL,
  `kelas` VARCHAR(10) NOT NULL,
  `mapel_id` BIGINT UNSIGNED DEFAULT NULL,
  `mapel_nama` VARCHAR(100) DEFAULT NULL,
  `guru_id` BIGINT UNSIGNED DEFAULT NULL,
  `materi` TEXT NOT NULL,
  `hadir` VARCHAR(20) NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_jurnal_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mapel`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_jurnal_guru` FOREIGN KEY (`guru_id`) REFERENCES `guru`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Nilai Siswa (nilai_akhir dihitung otomatis oleh MySQL)
CREATE TABLE `nilai` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `siswa_id` BIGINT UNSIGNED DEFAULT NULL,
  `siswa_nama` VARCHAR(120) NOT NULL,
  `mapel_id` BIGINT UNSIGNED DEFAULT NULL,
  `mapel_nama` VARCHAR(100) NOT NULL,
  `harian` DECIMAL(5,2) NOT NULL DEFAULT 0,
  `tugas` DECIMAL(5,2) NOT NULL DEFAULT 0,
  `uts` DECIMAL(5,2) NOT NULL DEFAULT 0,
  `uas` DECIMAL(5,2) NOT NULL DEFAULT 0,
  `nilai_akhir` DECIMAL(5,2) GENERATED ALWAYS AS (
    ROUND((`harian` * 0.2 + `tugas` * 0.2 + `uts` * 0.3 + `uas` * 0.3), 1)
  ) STORED,
  CONSTRAINT `fk_nilai_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_nilai_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mapel`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Kalender Akademik
CREATE TABLE `kalender` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `tanggal` VARCHAR(30) NOT NULL,
  `agenda` VARCHAR(180) NOT NULL,
  `jenis` ENUM('Libur', 'Ujian', 'Agenda', 'Kegiatan') NOT NULL DEFAULT 'Agenda'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Notifikasi Sistem (target_roles berupa array JSON)
CREATE TABLE `notifikasi` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `pesan` TEXT NOT NULL,
  `target_roles` TEXT NOT NULL,
  `dibaca` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Log Aktivitas Sistem
CREATE TABLE `log_aktivitas` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT UNSIGNED DEFAULT NULL,
  `username` VARCHAR(60) NOT NULL,
  `aksi` VARCHAR(120) NOT NULL,
  `modul` VARCHAR(60) NOT NULL,
  `ip_address` VARCHAR(45) DEFAULT '127.0.0.1',
  `waktu` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_log_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Riwayat Backup Sistem
CREATE TABLE `backup_log` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `file_name` VARCHAR(150) NOT NULL,
  `ukuran` VARCHAR(30) DEFAULT NULL,
  `waktu` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- DATA AWAL (SEED DATA) — Sandi awal semua akun demo: 123456 (bcrypt)
-- ============================================================================

INSERT INTO `madrasah` (`nama`, `npsn`, `nsm`, `kepala_madrasah`, `nip_kepala`, `tahun_ajaran`, `alamat`, `email`, `wa_operator`, `wa_kepala`) VALUES
('MI Sirojul Huda', '60000000', '111232010000', 'H. Ahmad Fauzi, S.Pd.I', '197508242000031002', '2026/2027 Ganjil', 'Jl. Raya Sirojul Huda No. 12, Jawa Barat', 'mi.sirojulhuda@kemenag.go.id', '6281234567890', '6281234567891');

INSERT INTO `users` (`username`, `email`, `password_hash`, `nama`, `role`, `label`, `nip_nuptk`, `status`) VALUES
('rizal.hakim',  'rizal.hakim@sirojulhuda.sch.id',  '$2y$10$dsm2czppURUpYw9BTz6Vx.Hv71FVzKkRZOut0g7yj5b5A.0jzwRmG', 'Rizal Hakim',            'operator', 'Operator TU',      '8234761662200013',   'Aktif'),
('ahmad.fauzi',  'ahmad.fauzi@sirojulhuda.sch.id',  '$2y$10$dsm2czppURUpYw9BTz6Vx.Hv71FVzKkRZOut0g7yj5b5A.0jzwRmG', 'H. Ahmad Fauzi, S.Pd.I', 'kepala',   'Kepala Madrasah',  '197508242000031002', 'Aktif'),
('siti.aminah',  'siti.aminah@sirojulhuda.sch.id',  '$2y$10$dsm2czppURUpYw9BTz6Vx.Hv71FVzKkRZOut0g7yj5b5A.0jzwRmG', 'Siti Aminah, S.Pd',      'guru',     'Guru PAI',         '1234761663200012',   'Aktif'),
('budi.santoso', 'budi.santoso@sirojulhuda.sch.id', '$2y$10$dsm2czppURUpYw9BTz6Vx.Hv71FVzKkRZOut0g7yj5b5A.0jzwRmG', 'Budi Santoso, S.Pd',     'guru',     'Guru Matematika',  '2345761664200014',   'Aktif'),
('umi.kulsum',   'umi.kulsum@sirojulhuda.sch.id',   '$2y$10$dsm2czppURUpYw9BTz6Vx.Hv71FVzKkRZOut0g7yj5b5A.0jzwRmG', 'Umi Kulsum, S.Pd.I',     'guru',     'Guru Bahasa Arab', '3456761665200015',   'Aktif');

INSERT INTO `guru` (`user_id`, `nuptk`, `nama`, `jabatan`, `status_pegawai`, `mapel_ampu`, `aktif`) VALUES
(3, '1234567', 'Siti Aminah, S.Pd',  'Guru Kelas', 'PNS', 'Fiqih, Akidah',    'Aktif'),
(4, '2345678', 'Budi Santoso, S.Pd', 'Guru Mapel', 'GTY', 'Matematika, IPAS', 'Aktif'),
(5, '3456789', 'Umi Kulsum, S.Pd.I', 'Guru Mapel', 'GTT', 'Bahasa Arab',      'Nonaktif');

INSERT INTO `siswa` (`nisn`, `nama`, `lp`, `kelas`) VALUES
('0112345678', 'Ahmad Zaki',    'L', '4'),
('0112345679', 'Nur Aisyah',    'P', '4'),
('0112345680', 'Fatimah Zahra', 'P', '5');

INSERT INTO `mapel` (`kode`, `nama`, `kelompok`, `tingkat`, `guru_id`, `guru_nama`) VALUES
('FQH', 'Fiqih',            'PAI',          'Kelas 1-6', 1, 'Siti Aminah, S.Pd'),
('AKH', 'Akidah Akhlak',    'PAI',          'Kelas 1-6', 1, 'Siti Aminah, S.Pd'),
('ARB', 'Bahasa Arab',      'PAI',          'Kelas 1-6', 3, 'Umi Kulsum, S.Pd.I'),
('MTK', 'Matematika',       'Umum',         'Kelas 1-6', 2, 'Budi Santoso, S.Pd'),
('IPS', 'IPAS',             'Umum',         'Kelas 4-6', 2, 'Budi Santoso, S.Pd'),
('IND', 'Bahasa Indonesia', 'Umum',         'Kelas 1-6', 1, 'Siti Aminah, S.Pd'),
('SND', 'Bahasa Sunda',     'Muatan Lokal', 'Kelas 1-6', 3, 'Umi Kulsum, S.Pd.I');

INSERT INTO `modul_ajar` (`judul`, `mapel_id`, `mapel_nama`, `kelas`, `guru_id`, `guru_nama`, `guru_key`, `status`, `catatan`, `file_name`, `tujuan`, `materi`, `asesmen`) VALUES
('Fiqih: Thaharah',       1, 'Fiqih',         '4', 3, 'Siti Aminah, S.Pd',  'guru', 'Diajukan',  NULL,                            'fiqih-thaharah.pdf',        'Ada',   'Ada',   'Ada'),
('Matematika: Pecahan',   4, 'Matematika',    '5', 4, 'Budi Santoso, S.Pd', 'budi', 'Disetujui', NULL,                            'matematika-pecahan.docx',   'Ada',   'Ada',   'Ada'),
('Akidah Akhlak: Jujur',  2, 'Akidah Akhlak', '3', 3, 'Siti Aminah, S.Pd',  'guru', 'Draft',     NULL,                            'akidah-jujur.pdf',          'Ada',   'Belum', 'Belum'),
('Bahasa Arab: Mufradat', 3, 'Bahasa Arab',   '6', 5, 'Umi Kulsum, S.Pd.I', 'umi',  'Revisi',    'Lengkapi tujuan pembelajaran.', 'bahasa-arab-mufradat.pptx', 'Belum', 'Ada',   'Ada'),
('IPAS: Ekosistem',       5, 'IPAS',          '5', 4, 'Budi Santoso, S.Pd', 'budi', 'Diajukan',  NULL,                            'ipas-ekosistem.pdf',        'Ada',   'Ada',   'Belum');

INSERT INTO `riwayat_modul` (`modul_id`, `judul`, `aksi`, `oleh_user_id`, `oleh_nama`, `catatan`) VALUES
(2, 'Matematika: Pecahan',   'Disetujui', 2, 'H. Ahmad Fauzi, S.Pd.I', ''),
(2, 'Matematika: Pecahan',   'Diajukan',  4, 'Budi Santoso, S.Pd',     ''),
(4, 'Bahasa Arab: Mufradat', 'Revisi',    2, 'H. Ahmad Fauzi, S.Pd.I', 'Lengkapi tujuan pembelajaran.'),
(4, 'Bahasa Arab: Mufradat', 'Diajukan',  5, 'Umi Kulsum, S.Pd.I',     ''),
(1, 'Fiqih: Thaharah',       'Diajukan',  3, 'Siti Aminah, S.Pd',      '');

INSERT INTO `jadwal` (`hari`, `jam`, `kelas`, `mapel_id`, `mapel_nama`, `guru_id`, `guru_nama`) VALUES
('Senin',  '07.00-08.10', '4', 1, 'Fiqih',       1, 'Siti Aminah'),
('Selasa', '08.10-09.20', '5', 4, 'Matematika',  2, 'Budi Santoso'),
('Rabu',   '09.40-10.50', '6', 3, 'Bahasa Arab', 3, 'Umi Kulsum');

INSERT INTO `jurnal` (`tanggal`, `kelas`, `mapel_id`, `mapel_nama`, `guru_id`, `materi`, `hadir`) VALUES
('29 Okt 2026', '4', 1, 'Fiqih',         1, 'Wudhu',   '28/30'),
('28 Okt 2026', '5', 4, 'Matematika',    2, 'Pecahan', '29/30'),
('27 Okt 2026', '3', 2, 'Akidah Akhlak', 1, 'Jujur',   '30/30');

INSERT INTO `nilai` (`siswa_id`, `siswa_nama`, `mapel_id`, `mapel_nama`, `harian`, `tugas`, `uts`, `uas`) VALUES
(1, 'Ahmad Zaki',    1, 'Fiqih',         80, 85, 78, 82),
(1, 'Ahmad Zaki',    2, 'Akidah Akhlak', 85, 88, 84, 86),
(1, 'Ahmad Zaki',    4, 'Matematika',    78, 82, 75, 80),
(1, 'Ahmad Zaki',    3, 'Bahasa Arab',   82, 80, 84, 85),
(2, 'Nur Aisyah',    4, 'Matematika',    90, 88, 85, 90),
(2, 'Nur Aisyah',    1, 'Fiqih',         88, 92, 86, 89),
(2, 'Nur Aisyah',    2, 'Akidah Akhlak', 92, 90, 88, 91),
(2, 'Nur Aisyah',    3, 'Bahasa Arab',   86, 88, 85, 87),
(3, 'Fatimah Zahra', 1, 'Fiqih',         75, 80, 70, 76),
(3, 'Fatimah Zahra', 4, 'Matematika',    82, 85, 80, 84),
(3, 'Fatimah Zahra', 5, 'IPAS',          84, 82, 79, 85),
(3, 'Fatimah Zahra', 3, 'Bahasa Arab',   80, 84, 78, 82);

INSERT INTO `kalender` (`tanggal`, `agenda`, `jenis`) VALUES
('10 Nov 2026', 'Hari Pahlawan',         'Libur'),
('16 Nov 2026', 'Rapat Evaluasi Guru',   'Agenda'),
('25 Nov 2026', 'Hari Guru Nasional',    'Kegiatan'),
('7 Des 2026',  'UAS Ganjil',            'Ujian'),
('19 Des 2026', 'Rapat Pleno Semester',  'Agenda'),
('20 Des 2026', 'Pembagian Rapor',       'Agenda'),
('21 Des 2026', 'Libur Semester Ganjil', 'Libur');

INSERT INTO `notifikasi` (`pesan`, `target_roles`) VALUES
('Modul baru diajukan: Fiqih Thaharah', '["kepala"]'),
('Modul Bahasa Arab perlu revisi',      '["guru"]'),
('Modul Matematika disetujui',          '["guru","operator"]');

INSERT INTO `log_aktivitas` (`user_id`, `username`, `aksi`, `modul`, `ip_address`) VALUES
(3, 'siti.aminah', 'Ajukan modul',  'Modul Ajar', '192.168.1.12'),
(2, 'ahmad.fauzi', 'Setujui modul', 'Verifikasi', '192.168.1.5'),
(1, 'rizal.hakim', 'Tambah guru',   'Guru',       '192.168.1.2');

INSERT INTO `backup_log` (`file_name`, `ukuran`) VALUES
('backup-2026-10-30.json', '2.4 KB'),
('backup-2026-10-23.json', '2.3 KB');
