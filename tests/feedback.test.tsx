import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JsAlert } from "../src/components/Alert";
import { JsToast } from "../src/components/Toast";
import { JsToastProvider, useToast } from "../src/context/JsToastContext";
import { toast } from "../src/utils/toastStore";

function ProviderToastTrigger() {
  const localToast = useToast();
  return (
    <button
      type="button"
      onClick={() => localToast.success("Scoped toast!", { title: "Saved" })}
    >
      Trigger Scoped
    </button>
  );
}

describe("Feedback Components (Alert & Toast)", () => {
  afterEach(() => {
    toast.clear();
    vi.useRealTimers();
  });

  it("JsAlert renders semantic roles and dismisses cleanly", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(
      <JsAlert
        type="danger"
        title="Error"
        message="Something failed"
        dismissible
        onDismiss={onDismiss}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Something failed");
    await user.click(screen.getByRole("button", { name: "Dismiss alert" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("JsToast mounts persistent live region, deduplicates IDs, and supports imperative toast helper", async () => {
    const user = userEvent.setup();
    render(<JsToast autoDismiss={false} />);

    // Live region exists before first toast arrives
    expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();

    act(() => {
      toast.info("First version", { id: "dup-id", title: "Heads up" });
      toast.info("Global notification", { id: "dup-id", title: "Heads up" });
    });

    expect(screen.queryByText("First version")).not.toBeInTheDocument();
    expect(screen.getByText("Global notification")).toBeInTheDocument();

    // Inner alert uses role="note" with no aria-live="off" so parent live region announces toasts
    const innerAlert = screen
      .getByText("Global notification")
      .closest(".js-toast-alert") as HTMLElement;
    expect(innerAlert).toHaveAttribute("role", "note");
    expect(innerAlert).not.toHaveAttribute("aria-live");

    await user.click(
      screen.getByRole("button", { name: "Dismiss notification" })
    );
    expect(screen.queryByText("Global notification")).not.toBeInTheDocument();
  });

  it("JsToast auto-dismisses on timer and tracks hover and focus pause independently", () => {
    vi.useFakeTimers();
    render(<JsToast duration={1000} />);

    act(() => {
      toast.info("Timed toast");
    });

    const toastItem = screen.getByText("Timed toast").closest(".js-toast-item") as HTMLElement;
    expect(toastItem).toBeInTheDocument();

    // Hover and focus simultaneously
    fireEvent.mouseEnter(toastItem);
    const closeBtn = screen.getByRole("button", { name: "Dismiss notification" });
    fireEvent.focus(closeBtn);

    // Mouse leaves while still focused -> must stay paused!
    fireEvent.mouseLeave(toastItem);
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByText("Timed toast")).toBeInTheDocument();

    // Blur resumes timer -> dismisses after remaining duration
    fireEvent.blur(closeBtn, { relatedTarget: document.body });
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.queryByText("Timed toast")).not.toBeInTheDocument();
  });

  it("JsToast works isolated inside JsToastProvider with useToast()", async () => {
    const user = userEvent.setup();
    render(
      <JsToastProvider>
        <ProviderToastTrigger />
        <JsToast autoDismiss={false} />
      </JsToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Trigger Scoped" }));
    expect(screen.getByText("Scoped toast!")).toBeInTheDocument();
  });
});
