import { AppData } from '../types';
import { validateImportedData } from './storage';

const GIST_FILENAME = 'istiqamah-amalan-data.json';
const GIST_DESCRIPTION = 'Istiqamah — Backup & Sinkronisasi Checklist Amalan Harian';

interface GitHubUser {
  login: string;
  name?: string;
}

interface GitHubGist {
  id: string;
  html_url: string;
  description: string | null;
  updated_at: string;
  files: Record<
    string,
    {
      filename: string;
      content?: string;
      raw_url?: string;
    }
  >;
}

function authHeaders(token: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'Content-Type': 'application/json',
  };
}

export async function verifyGitHubToken(token: string): Promise<GitHubUser> {
  const res = await fetch('https://api.github.com/user', {
    headers: authHeaders(token),
  });
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Token tidak valid atau sudah kedaluwarsa. Pastikan scope "gist" diaktifkan.');
    }
    throw new Error(`Gagal terhubung ke GitHub (HTTP ${res.status}).`);
  }
  return (await res.json()) as GitHubUser;
}

export async function findExistingSyncGist(token: string): Promise<GitHubGist | null> {
  const res = await fetch('https://api.github.com/gists?per_page=50', {
    headers: authHeaders(token),
  });
  if (!res.ok) {
    throw new Error(`Gagal memeriksa daftar Gist GitHub (HTTP ${res.status}).`);
  }
  const gists = (await res.json()) as GitHubGist[];
  return gists.find((g) => Boolean(g.files && g.files[GIST_FILENAME])) ?? null;
}

export async function createSyncGist(token: string, data: AppData): Promise<GitHubGist> {
  const res = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(data, null, 2),
        },
      },
    }),
  });
  if (!res.ok) {
    if (res.status === 403 || res.status === 401) {
      throw new Error('Token tidak memiliki izin membuat Gist. Pastikan centang izin "gist".');
    }
    throw new Error(`Gagal membuat Gist baru di GitHub (HTTP ${res.status}).`);
  }
  return (await res.json()) as GitHubGist;
}

export async function pushDataToGist(
  token: string,
  gistId: string,
  data: AppData
): Promise<GitHubGist> {
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId.trim())}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(data, null, 2),
        },
      },
    }),
  });
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('Gist tidak ditemukan. Periksa kembali Gist ID Anda.');
    }
    throw new Error(`Gagal menyimpan data ke GitHub (HTTP ${res.status}).`);
  }
  return (await res.json()) as GitHubGist;
}

export async function pullDataFromGist(
  token: string,
  gistId: string
): Promise<{ data: AppData; gistUrl: string }> {
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId.trim())}`, {
    headers: authHeaders(token),
  });
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('Gist tidak ditemukan. Periksa kembali Gist ID Anda.');
    }
    throw new Error(`Gagal mengambil data dari GitHub (HTTP ${res.status}).`);
  }
  const gist = (await res.json()) as GitHubGist;
  const file = gist.files?.[GIST_FILENAME];
  if (!file) {
    throw new Error(`File "${GIST_FILENAME}" tidak ditemukan di dalam Gist ini.`);
  }

  let content = file.content;
  if (!content && file.raw_url) {
    const rawRes = await fetch(file.raw_url);
    content = await rawRes.text();
  }
  if (!content) {
    throw new Error('Isi file Gist kosong.');
  }

  const parsed = validateImportedData(JSON.parse(content));
  if (!parsed) {
    throw new Error('Format data di dalam Gist tidak valid.');
  }
  return { data: parsed, gistUrl: gist.html_url };
}
