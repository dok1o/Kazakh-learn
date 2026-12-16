// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "@supabase/supabase-js";

const mocks = vi.hoisted(() => ({
  listeners: new Set<(event: string, session: unknown) => void>(),
  getSession: vi.fn(),
  query: vi.fn(),
  rpc: vi.fn(),
  patch: vi.fn(),
}));
vi.mock("@/lib/store", () => ({
  useStore: () => ({ state: { locale: "en" }, patch: mocks.patch }),
  DEFAULT_STATE: {},
}));
vi.mock("./client", () => ({
  redirectUrl: () => "https://test.invalid/",
  supabase: {
    auth: {
      getSession: mocks.getSession,
      onAuthStateChange: (cb: (event: string, session: unknown) => void) => {
        mocks.listeners.add(cb);
        return {
          data: {
            subscription: { unsubscribe: () => mocks.listeners.delete(cb) },
          },
        };
      },
    },
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: mocks.query, single: mocks.query }),
      }),
    }),
    rpc: mocks.rpc,
  },
}));
import Account from "./Account";
import Live from "../teacher/Live";
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}
const session = (id: string) =>
  ({ user: { id, email: `${id}@synthetic.invalid` } }) as Session;
async function auth(id: string | null) {
  await act(async () => {
    for (const cb of mocks.listeners)
      cb(id ? "SIGNED_IN" : "SIGNED_OUT", id ? session(id) : null);
  });
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.listeners.clear();
  localStorage.clear();
  sessionStorage.clear();
  mocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
});
afterEach(cleanup);
describe("auth boundary response isolation (transport mocked, not cloud acceptance)", () => {
  it("ignores an initial session read arriving after a newer auth event", async () => {
    const pending = deferred<unknown>();
    mocks.getSession.mockReturnValue(pending.promise);
    render(<Account />);
    await auth("new-user");
    await act(async () => {
      pending.resolve({ data: { session: session("old-user") }, error: null });
    });
    expect(screen.queryByText("old-user@synthetic.invalid")).toBeNull();
    expect(screen.getByText("new-user@synthetic.invalid")).toBeTruthy();
  });
  it("discards a late snapshot check even after an A → B → A identity cycle", async () => {
    render(<Account />);
    await auth("user-a");
    const pending = deferred<unknown>();
    mocks.query.mockReturnValue(pending.promise);
    fireEvent.click(
      screen.getByRole("button", { name: "Check cloud history" }),
    );
    await waitFor(() => expect(mocks.query).toHaveBeenCalledOnce());
    await auth("user-b");
    await auth("user-a");
    await act(async () => {
      pending.resolve({ data: { user_id: "user-a" }, error: null });
    });
    expect(
      screen.queryByRole("button", { name: "Restore snapshot to this device" }),
    ).toBeNull();
    expect(mocks.patch).not.toHaveBeenCalled();
  });
  it("does not restore a Live room from a stale join after switching accounts", async () => {
    const pending = deferred<unknown>();
    mocks.rpc.mockReturnValue(pending.promise);
    render(<Live />);
    await auth("user-a");
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "ABCDEF12" },
    });
    fireEvent.submit(screen.getByRole("textbox").closest("form")!);
    await waitFor(() =>
      expect(mocks.rpc).toHaveBeenCalledWith("join_live_room", {
        p_code: "ABCDEF12",
      }),
    );
    await auth("user-b");
    await auth("user-a");
    await act(async () => {
      pending.resolve({
        data: "11111111-1111-4111-8111-111111111111",
        error: null,
      });
    });
    expect(sessionStorage.getItem("til-room-id")).toBeNull();
    expect(mocks.rpc).not.toHaveBeenCalledWith(
      "read_live_room",
      expect.anything(),
    );
  });
});
