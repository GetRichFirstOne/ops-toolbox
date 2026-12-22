/* ============================================================
   EdgeOne Pages Edge Function · 零知识加密备忘录云同步接口
   路由：/api/vault
   安全模型：
   - 仅存储前端已用 AES-256-GCM 加密的密文包（vault）与版本号（rev）
   - 服务端永不接触主密码、密保答案或备忘录明文
   - 必须在 EdgeOne 控制台绑定 KV（变量名 VAULT_KV）与环境变量（VAULT_SYNC_KEY）
   - 未配置时 fail-closed（返回 503），口令错误返回 401
============================================================ */

const KV_ITEM_KEY = "vault:v1";
const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2MB 上限

function jsonResp(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json;charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function safeEq(a, b) {
  const sa = String(a || "");
  const sb = String(b || "");
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function resolveKv(context) {
  if (typeof VAULT_KV !== "undefined" && VAULT_KV) return VAULT_KV;
  if (typeof globalThis !== "undefined" && globalThis.VAULT_KV) return globalThis.VAULT_KV;
  if (context && context.env && context.env.VAULT_KV) return context.env.VAULT_KV;
  return null;
}

function resolveSyncKey(context) {
  const fromEnv = context && context.env && context.env.VAULT_SYNC_KEY;
  if (fromEnv != null && String(fromEnv).trim()) return String(fromEnv).trim();
  if (typeof VAULT_SYNC_KEY !== "undefined" && VAULT_SYNC_KEY != null && String(VAULT_SYNC_KEY).trim()) {
    return String(VAULT_SYNC_KEY).trim();
  }
  return "";
}

function isValidEncryptedVault(v) {
  return !!(
    v &&
    typeof v === "object" &&
    typeof v.pwSalt === "string" &&
    v.wrappedDekByPw && typeof v.wrappedDekByPw.iv === "string" && typeof v.wrappedDekByPw.ct === "string" &&
    v.wrappedDekByQa && typeof v.wrappedDekByQa.iv === "string" && typeof v.wrappedDekByQa.ct === "string" &&
    v.payload && typeof v.payload.iv === "string" && typeof v.payload.ct === "string" &&
    Array.isArray(v.questions) && v.questions.length === 3
  );
}

export async function onRequest(context) {
  const req = context && context.request;
  const method = (req && req.method ? req.method : "GET").toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }

  const kv = resolveKv(context);
  const expectedKey = resolveSyncKey(context);
  if (!kv || !expectedKey) {
    return jsonResp({
      ok: false,
      code: "NOT_CONFIGURED",
      error: "云同步尚未配置：请在 EdgeOne 绑定 KV(VAULT_KV) 并设置环境变量(VAULT_SYNC_KEY)"
    }, 503);
  }

  const providedKey = (req.headers && req.headers.get("X-Vault-Sync-Key")) || "";
  if (!providedKey || !safeEq(providedKey.trim(), expectedKey)) {
    return jsonResp({
      ok: false,
      code: "UNAUTHORIZED",
      error: "同步口令不正确"
    }, 401);
  }

  try {
    if (method === "GET") {
      const raw = await kv.get(KV_ITEM_KEY);
      if (!raw) {
        return jsonResp({ ok: true, exists: false, rev: 0, updatedAt: "", vault: null }, 200);
      }
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      return jsonResp({
        ok: true,
        exists: true,
        rev: Number(parsed.rev || 1),
        updatedAt: parsed.updatedAt || "",
        vault: parsed.vault || null
      }, 200);
    }

    if (method === "POST") {
      const rawBody = await req.text();
      if (!rawBody || rawBody.length > MAX_BODY_BYTES) {
        return jsonResp({ ok: false, code: "BAD_SIZE", error: "请求体为空或超过 2MB 限制" }, 400);
      }
      let body;
      try { body = JSON.parse(rawBody); } catch (_) {
        return jsonResp({ ok: false, code: "BAD_JSON", error: "JSON 格式无效" }, 400);
      }
      if (!isValidEncryptedVault(body && body.vault)) {
        return jsonResp({ ok: false, code: "INVALID_VAULT", error: "仅接受合法的 AES-256-GCM 加密金库结构" }, 400);
      }

      const curRaw = await kv.get(KV_ITEM_KEY);
      const cur = curRaw ? (typeof curRaw === "string" ? JSON.parse(curRaw) : curRaw) : null;
      const curRev = cur ? Number(cur.rev || 1) : 0;
      const expectedRev = body.expectedRev;

      if (!body.force && typeof expectedRev === "number" && curRev > 0 && expectedRev !== curRev) {
        return jsonResp({
          ok: false,
          code: "CONFLICT",
          rev: curRev,
          updatedAt: cur.updatedAt || "",
          vault: cur.vault || null,
          error: "云端已有更新版本，请选择拉取或覆盖"
        }, 409);
      }

      const nextRecord = {
        rev: curRev + 1,
        updatedAt: new Date().toISOString(),
        vault: body.vault
      };
      await kv.put(KV_ITEM_KEY, JSON.stringify(nextRecord));
      return jsonResp({ ok: true, rev: nextRecord.rev, updatedAt: nextRecord.updatedAt }, 200);
    }

    if (method === "DELETE") {
      await kv.delete(KV_ITEM_KEY);
      return jsonResp({ ok: true }, 200);
    }

    return jsonResp({ ok: false, code: "METHOD_NOT_ALLOWED", error: "仅支持 GET / POST / DELETE" }, 405);
  } catch (err) {
    return jsonResp({ ok: false, code: "SERVER_ERROR", error: (err && err.message) || "云端存储异常" }, 500);
  }
}

export default onRequest;
