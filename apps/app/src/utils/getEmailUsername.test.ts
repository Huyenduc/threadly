import { describe, expect, it } from "vitest";
import { getEmailUsername } from "./getEmailUsername";

describe("getEmailUsername", () => {
  it("returns the local part of an email", () => {
    expect(getEmailUsername("john.doe@example.com")).toBe("john.doe");
  });

  it("trims surrounding whitespace", () => {
    expect(getEmailUsername("  john@example.com  ")).toBe("john");
  });

  it("preserves valid local-part characters and casing", () => {
    expect(getEmailUsername("John+threadly@example.com")).toBe("John+threadly");
  });

  it("truncates the username to the default maximum length", () => {
    expect(getEmailUsername("abcdefghijklmnop@example.com")).toBe(
      "abcdefghijklmno",
    );
  });

  it("truncates the username to the provided maximum length", () => {
    expect(getEmailUsername("abcdefghijklmnop@example.com", 8)).toBe(
      "abcdefgh",
    );
  });

  it.each([undefined, null, "", "   "])(
    "returns null for a missing email: %s",
    (email) => {
      expect(getEmailUsername(email)).toBeNull();
    },
  );

  it.each([
    "john.example.com",
    "@example.com",
    "john@",
    "john@@example.com",
    "john@example@com",
  ])("returns null for a malformed email: %s", (email) => {
    expect(getEmailUsername(email)).toBeNull();
  });
});
