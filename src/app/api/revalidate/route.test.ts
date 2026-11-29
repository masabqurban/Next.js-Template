import { beforeEach, describe, expect, it, vi } from "vitest";

const { TEST_SECRET, mockRevalidateTag, mockServerEnv } = vi.hoisted(() => {
  const secret = "test-revalidate-secret-1234";
  return {
    TEST_SECRET: secret,
    mockRevalidateTag: vi.fn(),
    mockServerEnv: {
      REVALIDATE_SECRET: secret as string | undefined,
    },
  };
});

vi.mock("next/cache", () => ({
  revalidateTag: (...args: unknown[]) => mockRevalidateTag(...args),
}));

vi.mock("@/config/env.server", () => ({
  serverEnv: mockServerEnv,
}));

vi.mock("@/features/blog/server", () => ({
  postsCacheTag: "posts",
}));

import { POST } from "./route";

function makeRequest(headers: HeadersInit, body: unknown = { tag: "posts" }) {
  return new Request("http://localhost:3000/api/revalidate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockServerEnv.REVALIDATE_SECRET = TEST_SECRET;
  });

  it("returns 404 when REVALIDATE_SECRET is not configured", async () => {
    mockServerEnv.REVALIDATE_SECRET = undefined;
    const response = await POST(
      makeRequest({ authorization: `Bearer ${TEST_SECRET}` }),
    );
    expect(response.status).toBe(404);
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it("returns 401 when Authorization header is missing", async () => {
    const response = await POST(makeRequest({}));
    expect(response.status).toBe(401);
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it("returns 401 when Bearer prefix is missing", async () => {
    const response = await POST(makeRequest({ authorization: TEST_SECRET }));
    expect(response.status).toBe(401);
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it("returns 401 for malformed Authorization headers", async () => {
    for (const header of [`Basic ${TEST_SECRET}`, "Bearer ", "Bearer"]) {
      const response = await POST(makeRequest({ authorization: header }));
      expect(response.status).toBe(401);
    }
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it("returns 401 for an invalid secret", async () => {
    const response = await POST(
      makeRequest({ authorization: "Bearer wrong-secret-value-1234" }),
    );
    expect(response.status).toBe(401);
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it("revalidates when given a valid Bearer secret", async () => {
    const response = await POST(
      makeRequest({ authorization: `Bearer ${TEST_SECRET}` }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ revalidated: true, tag: "posts" });
    expect(mockRevalidateTag).toHaveBeenCalledWith("posts", "max");
  });
});
