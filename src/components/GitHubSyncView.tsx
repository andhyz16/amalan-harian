import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  CloudDownload,
  CloudUpload,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Github,
  Link2,
  RefreshCw,
  Trash2,
  Unlink,
  Upload,
} from 'lucide-react';
import { AppData, GitHubSyncConfig, SyncStatus } from '../types';

interface GitHubSyncViewProps {
  config: GitHubSyncConfig;
  syncStatus: SyncStatus;
  syncError: string | null;
  data: AppData;
  onConnect: (token: string, gistId: string) => Promise<void>;
  onSyncNow: () => Promise<void>;
  onPullOnly: () => Promise<void>;
  onToggleAutoSync: (enabled: boolean) => void;
  onDisconnect: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onLoadDemoData: () => void;
  onClearAllData: () => void;
}

export const GitHubSyncView: React.FC<GitHubSyncViewProps> = ({
  config,
  syncStatus,
  syncError,
  data,
  onConnect,
  onSyncNow,
  onPullOnly,
  onToggleAutoSync,
  onDisconnect,
  onExportJson,
  onImportJson,
  onLoadDemoData,
  onClearAllData,
}) => {
  const [tokenInput, setTokenInput] = useState(config.token);
  const [gistIdInput, setGistIdInput] = useState(config.gistId);
  const [showToken, setShowToken] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isConnected = Boolean(config.token && config.gistId);
  const isBusy = syncStatus === 'syncing';
  const totalRecords = Object.keys(data.records).length;

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    await onConnect(tokenInput.trim(), gistIdInput.trim());
  };

  return (
    <div className="section-stack">
      {/* GitHub Cloud Sync Card */}
      <section className="card">
        <div className="card-header-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Github size={22} style={{ color: 'var(--primary)' }} />
            <div>
              <h2 className="card-title">Sinkronisasi Data via GitHub Gist (Privat)</h2>
              <p className="card-subtitle">
                Simpan & sinkronkan riwayat amalan Anda lintas perangkat (HP & Laptop) secara aman di akun GitHub Anda sendiri
              </p>
            </div>
          </div>
        </div>

        {syncError && (
          <div className="status-banner error" style={{ marginBottom: 16 }}>
            <span>{syncError}</span>
          </div>
        )}

        {isConnected ? (
          <div className="section-stack" style={{ gap: 16 }}>
            <div className="status-banner success">
              <CheckCircle2 size={20} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, marginBottom: 3 }}>
                  Terhubung ke GitHub {config.username ? `(@${config.username})` : ''}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Gist ID: <code>{config.gistId}</code>
                  {config.lastSyncedAt && (
                    <>
                      {' · '}Terakhir sinkron:{' '}
                      <strong>
                        {new Date(config.lastSyncedAt).toLocaleString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </strong>
                    </>
                  )}
                </div>
                {config.gistUrl && (
                  <a
                    href={config.gistUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      marginTop: 6,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--primary)',
                    }}
                  >
                    Buka Private Gist di GitHub <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={isBusy}
                onClick={onSyncNow}
              >
                <CloudUpload size={16} className={isBusy ? 'spin' : ''} />
                {isBusy ? 'Menyinkronkan...' : 'Sinkronkan (Gabung & Push)'}
              </button>

              <button
                type="button"
                className="btn btn-outline"
                disabled={isBusy}
                onClick={onPullOnly}
              >
                <CloudDownload size={16} />
                Ambil dari GitHub (Pull)
              </button>

              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'var(--bg-subtle)',
                }}
              >
                <input
                  type="checkbox"
                  checked={config.autoSync}
                  onChange={(e) => onToggleAutoSync(e.target.checked)}
                />
                Auto-Sync otomatis saat checklist berubah
              </label>

              <button
                type="button"
                className="btn btn-danger btn-sm"
                style={{ marginLeft: 'auto' }}
                onClick={onDisconnect}
              >
                <Unlink size={14} />
                Putuskan
              </button>
            </div>
          </div>
        ) : (
          <div className="section-stack" style={{ gap: 16 }}>
            <div className="status-banner info">
              <div>
                <strong>Cara menghubungkan akun GitHub Anda (1 menit):</strong>
                <ol className="guide-steps">
                  <li>
                    Buka{' '}
                    <a
                      href="https://github.com/settings/tokens/new?scopes=gist&description=Istiqamah%20Checklist%20Sync"
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--primary)', fontWeight: 700 }}
                    >
                      GitHub Personal Access Token (Classic)
                    </a>
                    .
                  </li>
                  <li>
                    Pastikan hanya mencentang izin <code>gist</code> (cukup itu saja, aman & tidak
                    mengakses repo lain), lalu klik <strong>Generate token</strong>.
                  </li>
                  <li>
                    Tempel token di bawah ini lalu klik <strong>Hubungkan</strong>. Aplikasi akan
                    otomatis mendeteksi Gist lama Anda (jika login dari HP/perangkat baru) atau
                    membuat <strong>Private Gist</strong> baru.
                  </li>
                </ol>
              </div>
            </div>

            <form onSubmit={handleConnectSubmit} className="form-grid">
              <div className="form-field full">
                <label className="form-label" htmlFor="gh-token">
                  GitHub Personal Access Token (scope: gist) *
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="gh-token"
                    type={showToken ? 'text' : 'password'}
                    className="form-input"
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Tampilkan atau sembunyikan token"
                    onClick={() => setShowToken((v) => !v)}
                  >
                    {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Token hanya tersimpan di browser perangkat Anda sendiri (localStorage), tidak dikirim ke server pihak ketiga.
                </span>
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="gh-gist-id">
                  Gist ID (Opsional — kosongkan agar otomatis dibuat / dicari)
                </label>
                <input
                  id="gh-gist-id"
                  className="form-input"
                  placeholder="Biarkan kosong untuk deteksi otomatis"
                  value={gistIdInput}
                  onChange={(e) => setGistIdInput(e.target.value)}
                />
              </div>

              <div className="form-field full" style={{ flexDirection: 'row' }}>
                <button type="submit" className="btn btn-primary" disabled={isBusy}>
                  {isBusy ? (
                    <>
                      <RefreshCw size={16} className="spin" />
                      Menghubungkan...
                    </>
                  ) : (
                    <>
                      <Link2 size={16} />
                      Hubungkan ke GitHub
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* Local Backup, Import & Demo Data */}
      <section className="card">
        <div className="card-header-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Database size={20} style={{ color: 'var(--gold)' }} />
            <div>
              <h2 className="card-title">Backup Lokal & Pratinjau Data</h2>
              <p className="card-subtitle">
                Saat ini tersimpan <strong>{totalRecords} hari</strong> riwayat amalan di browser ini
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={onExportJson}>
            <Download size={16} />
            Export JSON
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJson(file);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              if (
                totalRecords === 0 ||
                window.confirm(
                  'Muat data contoh 70 hari untuk melihat tampilan heatmap dan grafik? Data lokal saat ini akan diganti.'
                )
              ) {
                onLoadDemoData();
              }
            }}
          >
            Muat Data Contoh (70 Hari)
          </button>

          <button
            type="button"
            className="btn btn-danger"
            style={{ marginLeft: 'auto' }}
            onClick={() => {
              if (
                window.confirm(
                  'Hapus seluruh catatan amalan di perangkat ini? Pastikan Anda sudah backup terlebih dahulu.'
                )
              ) {
                onClearAllData();
              }
            }}
          >
            <Trash2 size={15} />
            Hapus Semua Data
          </button>
        </div>
      </section>
    </div>
  );
};
