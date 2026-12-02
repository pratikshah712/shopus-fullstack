import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clearStoredCODAttemptKey, getOrCreateCODAttemptKey } from "./codCheckoutAttempt.js";

const makeStorage = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
};

describe("COD checkout attempt keys", () => {
  it("reuses a persisted key for retries and creates a new key only after clearing the attempt", () => {
    const storage = makeStorage();
    const attempt = { current: null };
    let generated = 0;
    const createKey = () => `cod-test-${++generated}`;

    assert.equal(getOrCreateCODAttemptKey(storage, createKey, attempt), "cod-test-1");
    assert.equal(getOrCreateCODAttemptKey(storage, createKey, attempt), "cod-test-1");
    assert.equal(generated, 1);

    clearStoredCODAttemptKey(storage, attempt);
    assert.equal(getOrCreateCODAttemptKey(storage, createKey, attempt), "cod-test-2");
    assert.equal(generated, 2);
  });

  it("still creates a retry-stable in-memory key when storage is unavailable", () => {
    let generated = 0;
    const unavailableStorage = {
      getItem() { throw new Error("storage disabled"); },
      setItem() { throw new Error("storage disabled"); },
    };
    const attempt = { current: null };
    const createKey = () => `cod-fallback-${++generated}`;

    assert.equal(getOrCreateCODAttemptKey(unavailableStorage, createKey, attempt), "cod-fallback-1");
    assert.equal(getOrCreateCODAttemptKey(unavailableStorage, createKey, attempt), "cod-fallback-1");
    assert.equal(generated, 1);
  });
});
