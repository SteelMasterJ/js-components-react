import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JsInput } from "../src/components/Input";
import { JsInputCheckbox } from "../src/components/InputCheckbox";
import { JsInputRadio } from "../src/components/InputRadio";
import { JsForm } from "../src/components/Form";

describe("Form & Input Components (Batch 2D)", () => {
  it("JsInput supports text, ref forwarding, error role='alert', and custom select combobox", async () => {
    const user = userEvent.setup();
    const inputRef = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();

    const { rerender } = render(
      <JsInput
        ref={inputRef}
        name="email"
        type="email"
        label="Email"
        defaultValue=""
        error="Required field"
        onValueChange={onValueChange}
      />
    );

    const emailField = screen.getByLabelText("Email");
    expect(inputRef.current).toBe(emailField);
    expect(screen.getByRole("alert")).toHaveTextContent("Required field");

    await user.type(emailField, "a@b.co");
    expect(onValueChange).toHaveBeenLastCalledWith("a@b.co");

    const onSelectChange = vi.fn();
    rerender(
      <JsInput
        type="select"
        label="Role"
        placeholder="Choose role"
        items={[
          { label: "Admin", value: "admin" },
          { label: "Editor", value: "editor" },
        ]}
        onValueChange={onSelectChange}
      />
    );

    const trigger = screen.getByRole("combobox", { name: /Role/ });
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: "Editor" }));
    expect(onSelectChange).toHaveBeenCalledWith("editor");
  });

  it("JsInputCheckbox supports single boolean and multi-option fieldset modes", async () => {
    const user = userEvent.setup();
    const onSingle = vi.fn();

    const { rerender } = render(
      <JsInputCheckbox
        label="Accept terms"
        defaultValue={false}
        onValueChange={onSingle}
      />
    );

    const singleCb = screen.getByRole("checkbox", { name: "Accept terms" });
    await user.click(singleCb);
    expect(onSingle).toHaveBeenCalledWith(true);

    const onMulti = vi.fn();
    rerender(
      <JsInputCheckbox
        label="Frameworks"
        defaultValue={[]}
        items={[
          { label: "React", value: "react" },
          { label: "Vue", value: "vue" },
        ]}
        onValueChange={onMulti}
      />
    );

    await user.click(screen.getByRole("checkbox", { name: "React" }));
    expect(onMulti).toHaveBeenCalledWith(["react"]);
  });

  it("JsInputRadio supports standard and dots swatch modes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <JsInputRadio
        label="Accent Color"
        dots
        defaultValue="blue"
        items={[
          { label: "Blue", value: "blue", color: "#1d6f90" },
          { label: "Green", value: "green", color: "#1e7e34" },
        ]}
        onValueChange={onChange}
      />
    );

    await user.click(screen.getByRole("radio", { name: "Green" }));
    expect(onChange).toHaveBeenCalledWith("green");
  });

  it("JsForm validates steps, shows error summary, advances steps, and submits", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onStepChange = vi.fn();

    render(
      <JsForm
        defaultSchema={{
          steps: [
            { label: "Step 1: Account", end: 1 },
            { label: "Step 2: Confirm" },
          ],
          items: [
            { name: "email", type: "email", label: "Work Email", value: "" },
            { name: "agree", type: "checkbox", label: "I agree", value: false },
          ],
        }}
        onSubmit={onSubmit}
        onStepChange={onStepChange}
      />
    );

    // Try Next while empty -> triggers validation summary
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText(/Please fix the following issue/i)).toBeInTheDocument();

    // Fill valid email -> advance to step 2
    await user.type(screen.getByLabelText("Work Email"), "dev@example.com");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onStepChange).toHaveBeenCalledWith(1);
    expect(
      screen.getByRole("heading", { level: 3, name: "Step 2: Confirm" })
    ).toBeInTheDocument();

    // Check agree and submit
    await user.click(screen.getByRole("checkbox", { name: "I agree" }));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onSubmit).toHaveBeenCalledWith([
      { name: "email", value: "dev@example.com" },
      { name: "agree", value: true },
    ]);
  });
});
