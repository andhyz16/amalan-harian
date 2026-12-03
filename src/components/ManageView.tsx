import React, { useRef, useState } from 'react';
import { Database, Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { CATEGORIES } from '../data/defaults';
import { AmalanItem, AmalanType, CategoryId, ScheduleMode } from '../types';

interface ManageViewProps {
  items: AmalanItem[];
  totalRecords: number;
  onAddItem: (item: AmalanItem) => void;
  onToggleItem: (id: string) => void;
  onUpdateTarget: (id: string, target: number) => void;
  onDeleteItem: (id: string) => void;
  onResetDefaults: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onClearAllData: () => void;
}

export const ManageView: React.FC<ManageViewProps> = ({
  items,
  totalRecords,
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
      weight: Math.max(1, Math.min(20, Number(weight) || 5)),
      schedule,
      active: true,
      isCustom: true,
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
      {/* Add Custom Amalan Form */}
      <section className="card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Tambah Amalan Custom</h2>
            <p className="card-subtitle">
              Sesuaikan checklist dengan target ibadah harian atau pekanan Anda sendiri
            </p>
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
                      className="amalan-row"
                      style={{ opacity: item.active ? 1 : 0.55, padding: '11px 14px' }}
                    >
                      <div className="amalan-info">
                        <div>
                          <div className="amalan-name">
                            {item.name}
                            {item.tag && <span className="schedule-tag">{item.tag}</span>}
                            {item.isCustom && <span className="schedule-tag">Custom</span>}
                            {item.schedule !== 'daily' && (
                              <span className="schedule-tag">
                                {item.schedule === 'jumat' ? 'Jumat' : 'Senin/Kamis'}
                              </span>
                            )}
                          </div>
                          <div className="amalan-sub">
                            Bobot: {item.weight} poin
                            {item.type === 'counter'
                              ? ` · Target: ${item.target} ${item.unit}`
                              : ''}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {item.type === 'counter' && (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              Target:
                            </span>
                            <input
                              type="number"
                              min={1}
                              className="form-input"
                              style={{ width: 68, padding: '5px 8px', fontSize: '0.8rem' }}
                              value={item.target ?? 1}
                              onChange={(e) =>
                                onUpdateTarget(item.id, Math.max(1, Number(e.target.value) || 1))
                              }
                            />
                          </div>
                        )}

                        <button
                          type="button"
                          className={`btn btn-sm ${item.active ? 'btn-outline' : 'btn-primary'}`}
                          onClick={() => onToggleItem(item.id)}
                        >
                          {item.active ? 'Aktif' : 'Nonaktif'}
                        </button>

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
        <div className="card-header-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Database size={19} style={{ color: 'var(--primary)' }} />
            <div>
              <h2 className="card-title">Backup & Data Browser</h2>
              <p className="card-subtitle">
                Tersimpan <strong>{totalRecords} hari</strong> riwayat amalan secara lokal di perangkat ini
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onExportJson}>
            <Download size={15} />
            Export Backup (JSON)
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            Import Backup (JSON)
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
            className="btn btn-danger btn-sm"
            style={{ marginLeft: 'auto' }}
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
            <Trash2 size={14} />
            Hapus Semua Data
          </button>
        </div>
      </section>
    </div>
  );
};
