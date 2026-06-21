# Tahaha AI 🤖

Web AI chat sederhana yang memakai **ZenMux API**, siap di-deploy ke **Netlify**.

API key disimpan aman sebagai *environment variable* di server (Netlify Function), jadi **tidak pernah terekspos** ke browser.

## Struktur

```
.
├── public/                 # Frontend statis
│   ├── index.html
│   ├── style.css
│   └── app.js
├── netlify/functions/
│   └── chat.js             # Proxy ke ZenMux (pakai env var ZENMUX_API_KEY)
├── netlify.toml
└── package.json
```

## Cara Deploy ke Netlify

1. **Push repo ini ke GitHub** (sudah dilakukan).
2. Buka [netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project** → pilih repo ini.
3. Pengaturan build terisi otomatis dari `netlify.toml`:
   - Publish directory: `public`
   - Functions directory: `netlify/functions`
4. **WAJIB** — tambahkan API key:
   - Buka **Site settings → Environment variables → Add a variable**
   - Key: `ZENMUX_API_KEY`
   - Value: API key kamu dari dashboard ZenMux
5. Klik **Deploy**. Selesai! 🎉

## Menjalankan Secara Lokal (opsional)

```bash
npm install -g netlify-cli
export ZENMUX_API_KEY="sk-ai-v1-..."   # atau buat file .env
netlify dev
```

Buka http://localhost:8888

## Catatan Keamanan

- Jangan pernah menulis API key langsung di kode frontend.
- Jika key pernah bocor (mis. terlihat di chat/screenshot), **rotate/buat ulang** di dashboard ZenMux.

## Ganti Model

Edit daftar `<option>` di `public/index.html`, atau ubah `DEFAULT_MODEL` di `netlify/functions/chat.js`.
