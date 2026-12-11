import trueEndPages from '../_lib/true-end.js';

const TRUE_END_COOKIE = 'takumi_true_end';
const TRUE_END_PROOF_DIGEST = '08d0a59afa35a139f9a7a288aa04eefeb5869cc11e96d71b6c49a0238aa0c1bd';

export async function onRequestGet({ request }) {
  const cookie = request.headers.get('Cookie') || '';
  const proof = cookie.split(';').map(value => value.trim())
    .find(value => value.startsWith(TRUE_END_COOKIE + '='))?.slice(TRUE_END_COOKIE.length + 1);
  if (!proof || !/^[a-f0-9]{64}$/.test(proof) || await sha256Hex(proof) !== TRUE_END_PROOF_DIGEST) {
    return json({ ok: false }, 403);
  }
  return json({ ok: true, pages: trueEndPages });
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json().catch(() => ({}));
    const answer = String(body?.answer || '');
    const normalized = normalizeAnswer(answer);
    const digest = await sha256Hex(normalized);

    const BAD = 'b170c39af2ac7cf55b7986b05bb797016e00dc3cb371cc4921fdda0cc14d4857';
    const TRUE = '414478b7ad31533f0addd496ae07ca07b60fd9a69cf0f0bc9074a70f81828c86';

    let result = 'invalid';
    if (digest === BAD) result = 'bad';
    if (digest === TRUE) {
      // Store a password-derived proof, never the answer or its existing verifier.
      const proof = await sha256Hex('takumi:true-end:v1\0' + normalized);
      const response = json({ ok: true, result: 'true' });
      response.headers.set('Set-Cookie', `${TRUE_END_COOKIE}=${proof}; Path=/api/check-answer; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`);
      return response;
    }

    return json({ ok: true, result });
  } catch (err) {
    return json({ ok: false, result: 'error' }, 500);
  }
}

function normalizeAnswer(input) {
  let s = String(input || '').normalize('NFKC').trim().toLowerCase();
  s = katakanaToHiragana(s);
  s = s.replace(/[\s　\-－ー_・.。、,，!！?？]/g, '');
  s = s.replace(/兎/g, 'うさぎ');
  s = s.replace(/亀/g, 'かめ');
  s = s.replace(/カメ/g, 'かめ');
  s = s.replace(/山/g, 'やま');
  return s;
}

function katakanaToHiragana(str) {
  return str.replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });
}
