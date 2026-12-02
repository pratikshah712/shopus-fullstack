import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveSessionAccess } from "./authSession.js";

describe("storefront protected session access", () => {
  it("treats 401 as anonymous and 403 or other failures as forbidden", () => {
    assert.equal(resolveSessionAccess(401, "User", ["User"]), "anonymous");
    assert.equal(resolveSessionAccess(403, "User", ["User"]), "forbidden");
    assert.equal(resolveSessionAccess(500, "User", ["User"]), "forbidden");
  });

  it("uses the current backend role rather than the browser's claimed role", () => {
    assert.equal(resolveSessionAccess(200, "Seller", ["Admin"]), "forbidden");
    assert.equal(resolveSessionAccess(200, "Admin", ["admin"]), "authenticated");
  });
});
