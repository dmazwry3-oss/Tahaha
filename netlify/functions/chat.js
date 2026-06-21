// Netlify serverless function: proxy ke ZenMux API.
// Key dibaca dari environment variable ZENMUX_API_KEY (PRIORITAS, lebih aman).
// Jika env var tidak ada, dipakai FALLBACK_API_KEY di bawah.
//
// PERINGATAN: Menaruh key langsung di kode berarti key ikut tersimpan di repo
// GitHub. Pastikan repo PRIVATE. Lebih aman pakai environment variable di Netlify.

const ZENMUX_BASE_URL = "https://zenmux.ai/api/v1";
const DEFAULT_MODEL = "z-ai/glm-5.2-free";

// Ganti dengan API key kamu (sebaiknya key yang sudah di-rotate):
const FALLBACK_API_KEY = "sk-ai-v1-2b9f374e3d3094acad69ed834e5d4fd18f4ca95ff5c4460dac8a0a655001183b";

exports.handler = async (event) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
  };

  // Preflight CORS
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Method not allowed. Gunakan POST." }),
    };
  }

  const apiKey = process.env.ZENMUX_API_KEY || FALLBACK_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        error:
          "API key tidak ditemukan. Set ZENMUX_API_KEY atau isi FALLBACK_API_KEY di chat.js.",
      }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch (e) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Body request tidak valid (bukan JSON)." }),
    };
  }

  const messages = Array.isArray(payload.messages) ? payload.messages : [];
  const model = payload.model || DEFAULT_MODEL;

  if (messages.length === 0) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Field 'messages' kosong." }),
    };
  }

  try {
    const resp = await fetch(`${ZENMUX_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model, messages }),
    });

    const data = await resp.json();

    if (!resp.ok) {
      return {
        statusCode: resp.status,
        headers: corsHeaders,
        body: JSON.stringify({
          error: data?.error?.message || data?.error || "Gagal memanggil ZenMux API.",
          detail: data,
        }),
      };
    }

    const reply =
      data?.choices?.[0]?.message?.content ??
      "(Tidak ada konten balasan dari model.)";

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ reply, model, raw: data }),
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Kesalahan koneksi ke ZenMux: " + err.message }),
    };
  }
};
