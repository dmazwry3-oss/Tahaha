// Netlify serverless function: proxy ke ZenMux API.
// API key disimpan sebagai environment variable ZENMUX_API_KEY di Netlify,
// jadi TIDAK pernah terekspos ke browser/frontend.

const ZENMUX_BASE_URL = "https://zenmux.ai/api/v1";
const DEFAULT_MODEL = "z-ai/glm-5.2-free";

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

  const apiKey = process.env.ZENMUX_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        error:
          "ZENMUX_API_KEY belum diset. Tambahkan di Netlify > Site settings > Environment variables.",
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
