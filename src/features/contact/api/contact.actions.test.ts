import { beforeEach, describe, expect, it, vi } from "vitest";

const mockHeaders = vi.fn<() => Promise<Headers>>();
const mockDeliver = vi.fn();

vi.mock("next/headers", () => ({
  headers: () => mockHeaders(),
}));

vi.mock("./deliver.server", () => ({
  deliverContactMessage: (...args: unknown[]) => mockDeliver(...args),
}));

function validFormData() {
  const formData = new FormData();
  formData.set("name", "Jane Doe");
  formData.set("email", "jane@example.com");
  formData.set("topic", "support");
  formData.set("message", "Hello! This is a valid test contact message.");
  return formData;
}

describe("submitContact rate limiting", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    delete process.env.TRUST_PROXY;
  });

  it("does not lock callers into a shared bucket when TRUST_PROXY is disabled", async () => {
    mockHeaders.mockResolvedValue(
      new Headers({ "x-forwarded-for": "203.0.113.1" }),
    );
    const { submitContact } = await import("./contact.actions");

    for (let i = 0; i < 6; i++) {
      const result = await submitContact({ status: "idle" }, validFormData());
      expect(result.status).toBe("success");
    }
    expect(mockDeliver).toHaveBeenCalledTimes(6);
  });

  it("rate limits per trusted IP when TRUST_PROXY is enabled", async () => {
    process.env.TRUST_PROXY = "true";
    const { submitContact } = await import("./contact.actions");

    mockHeaders.mockResolvedValue(
      new Headers({ "x-forwarded-for": "203.0.113.50" }),
    );

    for (let i = 0; i < 5; i++) {
      const result = await submitContact({ status: "idle" }, validFormData());
      expect(result.status).toBe("success");
    }

    const blocked = await submitContact({ status: "idle" }, validFormData());
    expect(blocked).toMatchObject({
      status: "error",
      message: expect.stringMatching(/too many messages/i),
    });

    mockHeaders.mockResolvedValue(
      new Headers({ "x-forwarded-for": "203.0.113.51" }),
    );
    const otherIp = await submitContact({ status: "idle" }, validFormData());
    expect(otherIp.status).toBe("success");
  });
});
