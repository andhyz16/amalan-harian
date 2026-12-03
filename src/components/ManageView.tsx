import React, { useRef, useState } from 'react';
import { Calendar, Database, Download, Plus, RotateCcw, Trash2, Type, Upload } from 'lucide-react';
import { CATEGORIES } from '../data/defaults';
import {
  AmalanItem,
  AmalanType,
  ArabicFontId,
  CategoryId,
  FontSettings,
  IslamicCalendarSettings,
  ScheduleMode,
} from '../types';

interface ManageViewProps {
  items: AmalanItem[];
  totalRecords: number;
  fontSettings: FontSettings;
  onChangeFontSettings: (next: FontSettings) => void;
  calendarSettings: IslamicCalendarSettings;
  onChangeCalendarSettings: (next: IslamicCalendarSettings) => void;
  onAddItem: (item: AmalanItem) => void;
  onToggleItem: (id: string) => void;
  onUpdateTarget: (id: string, target: number) => void;
  onDeleteItem: (id: string) => void;
  onResetDefaults: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onClearAllData: () => void;
}

const OPTIONAL_PRESETS: {
  name: string;
  subtitle: string;
  category: CategoryId;
}[] = [
  {
    name: 'Membaca Surah Al-Waqi’ah',
    subtitle: 'Amalan sunnah di malam hari',
    category: 'tilawah',
  },
  {
    name: 'Hafalan / Murojaah Al-Qur’an',
    subtitle: 'Menjaga dan menambah hafalan harian',
    category: 'tilawah',
  },
  {
    name: 'Menyimak Kajian / Baca Buku Islami',
    subtitle: 'Menambah ilmu agama minimal 10–15 menit',
    category: 'amal',
  },
  {
    name: 'Sholat Syuruq / Isyraq',
    subtitle: '2 rakaat setelah matahari terbit',
    category: 'sholat_sunnah',
  },
  {
    name: 'Olahraga Ringan / Jalan Pagi',
    subtitle: 'Menjaga amanah kesehatan jasmani',
    category: 'amal',
  },
];

export const ManageView: React.FC<ManageViewProps> = ({
  items,
  totalRecords,
  fontSettings,
  onChangeFontSettings,
  calendarSettings,
  onChangeCalendarSettings,
  onAddItem,
  onToggleItem,
  onUpdateTarget,
  onDeleteItem,
  onResetDefaults,
  onExportJson,
  onImportJson,
  onClearAllData,
}) => {
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<CategoryId>('amal');
  const [isOptional, setIsOptional] = useState<boolean>(true);
  const [type, setType] = useState<Exclude<AmalanType, 'prayer'>>('boolean');
  const [target, setTarget] = useState(10);
  const [unit, setUnit] = useState('kali');
  const [step, setStep] = useState(1);
  const [weight, setWeight] = useState(5);
  const [schedule, setSchedule] = useState<ScheduleMode>('daily');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    const newItem: AmalanItem = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      subtitle: subtitle.trim() || undefined,
      category,
      type,
      weight: isOptional ? 0 : Math.max(1, Math.min(20, Number(weight) || 5)),
      schedule,
      active: true,
      isCustom: true,
      isOptional,
      ...(type === 'counter'
        ? {
            target: Math.max(1, Number(target) || 1),
            unit: unit.trim() || 'kali',
            step: Math.max(1, Number(step) || 1),
          }
        : {}),
    };

    onAddItem(newItem);
    setName('');
    setSubtitle('');
  };

  return (
    <div className="section-stack">
      {/* Islamic Calendar & Maghrib Boundary Settings */}
      <section className="card">
        <div className="card-header-row" style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calendar size={19} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            <div>
              <h2 className="card-title">Kalender Hijriah & Waktu Maghrib</h2>
              <p className="card-subtitle">
                Hari baru dalam Islam dimulai saat masuk Maghrib — atur jam Maghrib kota Anda dan
                penyesuaian tanggal Hijriah bila diperlukan
              </p>
            </div>
          </div>
        </div>

        <div className="font-settings-stack">
          <div className="font-setting-row">
            <label className="form-label" htmlFor="maghrib-time">
              Jam Masuk Maghrib (Awal Hari Baru)
            </label>
            <input
              id="maghrib-time"
              type="time"
              className="form-input"
              style={{ width: 130 }}
              value={calendarSettings.maghribTime}
              onChange={(e) => {
                if (e.target.value) {
                  onChangeCalendarSettings({ ...calendarSettings, maghribTime: e.target.value });
                }
              }}
            />
          </div>

          <div className="font-setting-row">
            <span className="form-label">Penyesuaian Tanggal Hijriah</span>
            <div className="pill-toggle">
              {[
                { label: '-1 hari', val: -1 },
                { label: 'Otomatis', val: 0 },
                { label: '+1 hari', val: 1 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={calendarSettings.hijriOffset === opt.val ? 'active' : ''}
                  onClick={() =>
                    onChangeCalendarSettings({ ...calendarSettings, hijriOffset: opt.val })
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Font & Typography Settings */}
      <section className="card">
        <div className="card-header-row" style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Type size={19} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            <div>
              <h2 className="card-title">Pengaturan Huruf & Kenyamanan Baca</h2>
              <p className="card-subtitle">
                Atur ukuran teks aplikasi dan jenis huruf Arab untuk Dzikir, Sholat, dan Al-Qur’an
              </p>
            </div>
          </div>
        </div>

        <div className="font-settings-stack">
          <div className="font-setting-row">
            <span className="form-label">Ukuran Teks Aplikasi</span>
            <div className="pill-toggle">
              {[
                { label: 'Kecil', val: 0.92 },
                { label: 'Normal', val: 1 },
                { label: 'Besar', val: 1.08 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={fontSettings.uiScale === opt.val ? 'active' : ''}
                  onClick={() => onChangeFontSettings({ ...fontSettings, uiScale: opt.val })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="font-setting-row">
            <span className="form-label">Ukuran Huruf Arab</span>
            <div className="pill-toggle">
              {[
                { label: 'Kecil', val: 0.9 },
                { label: 'Normal', val: 1 },
                { label: 'Besar', val: 1.15 },
                { label: 'Sangat Besar', val: 1.32 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={fontSettings.arabicScale === opt.val ? 'active' : ''}
                  onClick={() => onChangeFontSettings({ ...fontSettings, arabicScale: opt.val })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="font-setting-row">
            <span className="form-label">Jenis Huruf Arab</span>
            <div className="pill-toggle">
              {(
                [
                  { id: 'amiri', label: 'Amiri (Klasik)' },
                  { id: 'scheherazade', label: 'Scheherazade (Tegas)' },
                  { id: 'noto', label: 'Noto Naskh' },
                ] as { id: ArabicFontId; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={fontSettings.arabicFont === opt.id ? 'active' : ''}
                  onClick={() => onChangeFontSettings({ ...fontSettings, arabicFont: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="font-preview-box">
            <div
              className="arabic-text"
              dir="rtl"
              lang="ar"
              style={{
                fontSize: `calc(1.45rem * var(--arabic-scale, 1))`,
                lineHeight: 2,
                textAlign: 'right',
              }}
            >
              سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              Pratinjau ukuran teks aplikasi & huruf Arab yang sedang aktif.
            </div>
          </div>
        </div>
      </section>

      {/* Add Optional / Custom Amalan Form */}
      <section className="card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Tambah Amalan Harian (Opsional)</h2>
            <p className="card-subtitle">
              Tambahkan amalan tambahan sesuai kebutuhan Anda. Amalan opsional tidak mengurangi
              skor harian bila belum sempat dikerjakan.
            </p>
          </div>
        </div>

        {/* Quick Preset Suggestions */}
        <div className="preset-block">
          <div className="preset-label">Pilih cepat contoh amalan opsional:</div>
          <div className="preset-chips">
            {OPTIONAL_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className="preset-chip"
                onClick={() => {
                  setName(preset.name);
                  setSubtitle(preset.subtitle);
                  setCategory(preset.category);
                  setIsOptional(true);
                  setType('boolean');
                }}
              >
                + {preset.name}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="amalan-name">
              Nama Amalan *
            </label>
            <input
              id="amalan-name"
              className="form-input"
              placeholder="Contoh: Hafalan 3 Ayat / Baca Buku Islami"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="amalan-sub">
              Keterangan Singkat (Opsional)
            </label>
            <input
              id="amalan-sub"
              className="form-input"
              placeholder="Contoh: Setelah sholat Maghrib"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="amalan-cat">
              Kategori
            </label>
            <select
              id="amalan-cat"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
            >
              {CATEGORIES.filter((c) => c.id !== 'sholat_wajib').map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="amalan-type">
              Tipe Pengukuran
            </label>
            <select
              id="amalan-type"
              className="form-select"
              value={type}
              onChange={(e) => setType(e.target.value as Exclude<AmalanType, 'prayer'>)}
            >
              <option value="boolean">Checklist Ya / Tidak</option>
              <option value="counter">Target Angka (halaman / kali / menit)</option>
            </select>
          </div>

          {type === 'counter' && (
            <>
              <div className="form-field">
                <label className="form-label" htmlFor="amalan-target">
                  Target Harian
                </label>
                <input
                  id="amalan-target"
                  type="number"
                  min={1}
                  className="form-input"
                  value={target}
                  onChange={(e) => setTarget(Number(e.target.value))}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="amalan-unit">
                  Satuan & Kelipatan (+/-)
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="amalan-unit"
                    className="form-input"
                    placeholder="halaman / menit / kali"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                  />
                  <input
                    type="number"
                    min={1}
                    className="form-input"
                    style={{ width: 90 }}
                    title="Kelipatan tombol tambah/kurang"
                    value={step}
                    onChange={(e) => setStep(Number(e.target.value))}
                  />
                </div>
              </div>
            </>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="amalan-schedule">
              Jadwal Kemunculan
            </label>
            <select
              id="amalan-schedule"
              className="form-select"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value as ScheduleMode)}
            >
              <option value="daily">Setiap Hari</option>
              <option value="senin_kamis">Khusus Senin & Kamis</option>
              <option value="jumat">Khusus Hari Jumat</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="amalan-optional">
              Sifat Amalan
            </label>
            <select
              id="amalan-optional"
              className="form-select"
              value={isOptional ? 'optional' : 'scored'}
              onChange={(e) => setIsOptional(e.target.value === 'optional')}
            >
              <option value="optional">Opsional (tidak mengurangi skor jika terlewat)</option>
              <option value="scored">Target Utama (dihitung dalam skor harian)</option>
            </select>
          </div>

          {!isOptional && (
            <div className="form-field">
              <label className="form-label" htmlFor="amalan-weight">
                Bobot Poin (1 – 15)
              </label>
              <input
                id="amalan-weight"
                type="number"
                min={1}
                max={15}
                className="form-input"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
              />
            </div>
          )}

          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
              Tambah ke Checklist
            </button>
          </div>
        </form>
      </section>

      {/* Active & Inactive Items List */}
      <section className="card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Daftar Semua Amalan ({items.length})</h2>
            <p className="card-subtitle">
              Aktifkan atau nonaktifkan amalan sesuai kebutuhan. Riwayat lama tetap aman tersimpan.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              if (
                window.confirm(
                  'Kembalikan daftar amalan ke setelan bawaan? Riwayat harian Anda tidak akan dihapus.'
                )
              ) {
                onResetDefaults();
              }
            }}
          >
            <RotateCcw size={14} />
            Reset Daftar Bawaan
          </button>
        </div>

        <div className="section-stack" style={{ gap: 14 }}>
          {CATEGORIES.map((cat) => {
            const catItems = items.filter((i) => i.category === cat.id);
            if (catItems.length === 0) return null;

            return (
              <div
                key={cat.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '10px 14px',
                    background: 'var(--bg-subtle)',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span className="category-dot" style={{ backgroundColor: cat.accent }} />
                  {cat.label}
                </div>
                <div>
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      className={`manage-row ${item.active ? '' : 'inactive'}`}
                    >
                      <div className="manage-row-info">
                        <div className="amalan-name">
                          {item.name}
                          {item.isOptional && <span className="optional-tag">Opsional</span>}
                          {item.tag && <span className="schedule-tag">{item.tag}</span>}
                          {item.isCustom && !item.isOptional && (
                            <span className="schedule-tag">Custom</span>
                          )}
                          {item.schedule !== 'daily' && (
                            <span className="schedule-tag">
                              {item.schedule === 'jumat' ? 'Jumat' : 'Senin/Kamis'}
                            </span>
                          )}
                        </div>
                        <div className="manage-row-meta">
                          <span>
                            {item.isOptional ? 'Amalan tambahan opsional' : `Bobot ${item.weight} poin`}
                          </span>
                          {item.type === 'counter' && (
                            <label className="inline-target-editor">
                              <span>· Target:</span>
                              <input
                                type="number"
                                min={1}
                                className="inline-target-input"
                                value={item.target ?? 1}
                                onChange={(e) =>
                                  onUpdateTarget(
                                    item.id,
                                    Math.max(1, Number(e.target.value) || 1)
                                  )
                                }
                              />
                              <span>{item.unit}</span>
                            </label>
                          )}
                        </div>
                      </div>

                      <div className="manage-row-actions">
                        {item.isCustom && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            aria-label={`Hapus ${item.name}`}
                            onClick={() => onDeleteItem(item.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}

                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.active}
                          aria-label={`${item.active ? 'Nonaktifkan' : 'Aktifkan'} ${item.name}`}
                          className={`ios-switch ${item.active ? 'on' : ''}`}
                          onClick={() => onToggleItem(item.id)}
                        >
                          <span className="ios-switch-thumb" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Local Backup Section */}
      <section className="card">
        <div className="card-header-row" style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Database size={19} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            <div>
              <h2 className="card-title">Backup & Data Browser</h2>
              <p className="card-subtitle">
                Tersimpan <strong>{totalRecords} hari</strong> riwayat amalan secara lokal di perangkat ini
              </p>
            </div>
          </div>
        </div>

        <div className="backup-actions-grid">
          <button type="button" className="btn btn-outline" onClick={onExportJson}>
            <Download size={15} />
            Export JSON
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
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
            className="btn btn-danger backup-danger-btn"
            onClick={() => {
              if (
                window.confirm(
                  'Hapus seluruh catatan amalan di perangkat ini? Pastikan Anda sudah export backup terlebih dahulu.'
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
