import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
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

  it("JsToast supports imperative global toast helper", async () => {
    const user = userEvent.setup();
    render(<JsToast autoDismiss={false} />);

    act(() => {
      toast.info("Global notification", { title: "Heads up" });
    });

    expect(screen.getByText("Global notification")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Dismiss notification" })
    );
    expect(screen.queryByText("Global notification")).not.toBeInTheDocument();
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
