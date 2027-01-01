import assert from "node:assert/strict";
import test from "node:test";
import { loginDestination } from "../src/features/auth/loginDestination.ts";

test("login defaults to travels and restores existing internal routes", () => {
  for (const value of [undefined, null, "", {}, "/login", "/register", "/discover", "/missing"]) {
    assert.equal(loginDestination(value), "/travels");
  }
  for (const path of ["/travels", "/travels/new", "/travels/12/edit?tab=plan#details", "/public/travels/12", "/public/travels"]) {
    assert.equal(loginDestination(path), path);
  }
});

test("login rejects external and ambiguous return URLs", () => {
  for (const path of ["https://example.com", "//example.com", "/\\example.com", "/travels/../login", "/travels/%2e%2e/login", "/travels\n", "/travels/%2fexample.com", "javascript:alert(1)"]) {
    assert.equal(loginDestination(path), "/travels");
  }
});
