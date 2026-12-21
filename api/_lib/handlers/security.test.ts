import assert from "node:assert/strict";
import { test } from "node:test";
import presets from "../../../config/presets.config.json";
import { conversationGet } from "./conversation-get.js";
import { conversationEnd } from "./conversation-end.js";
import { conversationCreate } from "./conversation-create.js";
import { personaGuardrails } from "./persona-guardrails.js";
import { personaObjectives } from "./persona-objectives.js";
import { personaTools } from "./persona-tools.js";

test("unowned conversation reads and ends never reach Tavus", async () => {
  const original = globalThis.fetch;
  const oldKey = process.env.TAVUS_API_KEY;
  process.env.TAVUS_API_KEY = "test-only-key";
  globalThis.fetch = async () => { throw new Error("Unexpected provider request"); };
  try {
    assert.equal((await conversationGet({ method: "GET", query: { conversation_id: "c1234567" } })).status, 403);
    assert.equal((await conversationEnd({ method: "POST", body: { conversation_id: "c1234567" } })).status, 403);
  } finally {
    globalThis.fetch = original;
    if (oldKey === undefined) delete process.env.TAVUS_API_KEY;
    else process.env.TAVUS_API_KEY = oldKey;
  }
});

test("only configured persona and face may reach Tavus", async () => {
  const original = globalThis.fetch;
  const oldKey = process.env.TAVUS_API_KEY;
  process.env.TAVUS_API_KEY = "test-only-key";
  let requests = 0;
  let sent: Record<string, unknown> = {};
  globalThis.fetch = async (_input, init) => {
    requests++;
    sent = JSON.parse(String(init?.body));
    return Response.json({ conversation_id: "c1234567" });
  };
  try {
    for (const handler of [personaGuardrails, personaObjectives, personaTools]) {
      assert.equal((await handler({ method: "GET", query: { persona_id: "../documents" } })).status, 403);
    }
    assert.equal((await conversationCreate({ method: "POST", body: { persona_id: "other-persona" } })).status, 403);
    assert.equal((await conversationCreate({ method: "POST", body: { persona_id: presets.presets[0].persona_id, replica_id: "other-face" } })).status, 403);
    assert.equal(requests, 0);
    const preset = presets.presets[0];
    assert.equal((await conversationCreate({ method: "POST", body: { persona_id: preset.persona_id, replica_id: preset.replica_id, properties: { custom: "untrusted" } } })).status, 200);
    assert.equal(requests, 1);
    assert.deepEqual(sent.properties, { enable_closed_captions: true, max_call_duration: 600 });
  } finally {
    globalThis.fetch = original;
    if (oldKey === undefined) delete process.env.TAVUS_API_KEY;
    else process.env.TAVUS_API_KEY = oldKey;
  }
});
