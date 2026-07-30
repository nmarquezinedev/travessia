import { describe, expect, it } from "vitest";
import { AnalyticsRequestError, readAnalyticsBody } from "./request";

const request = (body: string, contentType = "application/json") => new Request("http://localhost/api/analytics", {
  method: "POST",
  headers: { "content-type": contentType },
  body,
});

describe("corpo das APIs de analytics", () => {
  it("aceita JSON e text/plain usado pelo sendBeacon", async () => {
    await expect(readAnalyticsBody(request('{"linkId":"id"}'))).resolves.toEqual({ linkId: "id" });
    await expect(readAnalyticsBody(request('{"linkId":"id"}', "text/plain"))).resolves.toEqual({ linkId: "id" });
  });
  it.each([
    ["", "application/json", 400],
    ["{", "application/json", 400],
    ["{}", "application/x-www-form-urlencoded", 415],
    [`{"x":"${"a".repeat(1100)}"}`, "application/json", 413],
  ])("rejeita condição excepcional sem stack trace", async (body, contentType, status) => {
    await expect(readAnalyticsBody(request(body, contentType))).rejects.toMatchObject({ status } satisfies Partial<AnalyticsRequestError>);
  });
});
