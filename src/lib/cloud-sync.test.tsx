// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const backend = vi.hoisted(() => ({
  listener: null as null | ((event: string, session: unknown) => void),
  rpc: vi.fn(),
}));
vi.mock("@/modules/auth/client", () => ({
  supabase: {
    auth: {
      onAuthStateChange: (callback: typeof backend.listener) => {
        backend.listener = callback;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
    },
    rpc: backend.rpc,
  },
}));
import { StoreProvider, useStore } from "./store";
function Probe() {
  const { state, ready, cloudSyncStatus, enableCloudSync, patch } = useStore();
  return (
    <>
      <output>{ready ? cloudSyncStatus : "loading"}</output>
      <button onClick={() => enableCloudSync(0)}>Opt in</button>
      <button
        onClick={() =>
          patch({
            name:
              state.name === "Synthetic learner"
                ? "Synthetic learner 2"
                : "Synthetic learner",
          })
        }
      >
        Edit
      </button>
    </>
  );
}
async function auth(id: string) {
  await act(async () => backend.listener!("SIGNED_IN", { user: { id } }));
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}
beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});
afterEach(cleanup);
it("sync needs explicit per-session consent, serializes edits, and advances the server revision", async () => {
  const first = deferred<unknown>();
  backend.rpc
    .mockReturnValueOnce(first.promise)
    .mockResolvedValue({ data: { status: "saved", revision: 2 }, error: null });
  render(
    <StoreProvider>
      <Probe />
    </StoreProvider>,
  );
  await auth("synthetic-a");
  fireEvent.click(screen.getByText("Edit"));
  expect(backend.rpc).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Opt in"));
  await waitFor(() => expect(backend.rpc).toHaveBeenCalledOnce());
  fireEvent.click(screen.getByText("Edit"));
  // A distinct state change while the first write is in flight must not issue concurrent CAS writes.
  await act(async () =>
    first.resolve({ data: { status: "saved", revision: 1 }, error: null }),
  );
  await waitFor(() => expect(backend.rpc).toHaveBeenCalledTimes(2));
  expect(backend.rpc.mock.calls[1][1].p_expected).toBe(1);
  expect(backend.rpc.mock.calls[1][1].p_payload.name).toBe(
    "Synthetic learner 2",
  );
});
it("a cloud conflict stops automatic writes rather than overwriting another device", async () => {
  backend.rpc.mockResolvedValue({ data: { status: "conflict" }, error: null });
  render(
    <StoreProvider>
      <Probe />
    </StoreProvider>,
  );
  await auth("synthetic-a");
  fireEvent.click(screen.getByText("Opt in"));
  await waitFor(() => expect(screen.getByText("conflict")).toBeTruthy());
  fireEvent.click(screen.getByText("Edit"));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 600)));
  expect(backend.rpc).toHaveBeenCalledOnce();
});
it("switching identity disables consent and ignores an earlier account's successful response", async () => {
  const pending = deferred<unknown>();
  backend.rpc.mockReturnValue(pending.promise);
  render(
    <StoreProvider>
      <Probe />
    </StoreProvider>,
  );
  await auth("synthetic-a");
  fireEvent.click(screen.getByText("Opt in"));
  await waitFor(() => expect(backend.rpc).toHaveBeenCalledOnce());
  await auth("synthetic-b");
  await auth("synthetic-a");
  await act(async () =>
    pending.resolve({ data: { status: "saved", revision: 1 }, error: null }),
  );
  expect(screen.getByText("off")).toBeTruthy();
  fireEvent.click(screen.getByText("Edit"));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 600)));
  expect(backend.rpc).toHaveBeenCalledOnce();
});
