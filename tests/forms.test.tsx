import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JsInput } from "../src/components/Input";
import { JsInputCheckbox } from "../src/components/InputCheckbox";
import { JsInputRadio } from "../src/components/InputRadio";
import { JsForm } from "../src/components/Form";

describe("Form & Input Components (Batch 2D)", () => {
  it("JsInput supports text, ref forwarding, dark+disabled classes, combobox keyboard nav, and attr forwarding", async () => {
    const user = userEvent.setup();
    const inputRef = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();

    const { container, rerender } = render(
      <JsInput
        ref={inputRef}
        name="email"
        type="email"
        label="Email"
        theme="dark"
        disabled
        defaultValue=""
        error="Required field"
        onValueChange={onValueChange}
      />
    );

    // Disabled preserves --dark modifier
    const root = container.querySelector(".js-input");
    expect(root).toHaveClass("js-input--dark", "js-input--disabled");

    const emailField = screen.getByLabelText("Email");
    expect(inputRef.current).toBe(emailField);
    expect(screen.getByRole("alert")).toHaveTextContent("Required field");

    rerender(
      <JsInput
        ref={inputRef}
        name="email"
        type="email"
        label="Email"
        defaultValue=""
        onValueChange={onValueChange}
      />
    );
    await user.type(screen.getByLabelText("Email"), "a@b.co");
    expect(onValueChange).toHaveBeenLastCalledWith("a@b.co");

    const onSelectChange = vi.fn();
    rerender(
      <JsInput
        type="select"
        label="Role"
        data-testid="role-select"
        placeholder="Choose role"
        items={[
          { label: "Admin", value: "admin" },
          { label: "Editor", value: "editor" },
        ]}
        onValueChange={onSelectChange}
      />
    );

    const trigger = screen.getByRole("combobox", { name: /Role/ });
    expect(trigger).toHaveAttribute("data-testid", "role-select");
    // aria-controls is omitted while listbox is unmounted
    expect(trigger).not.toHaveAttribute("aria-controls");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onSelectChange).toHaveBeenCalledWith("editor");

    // Autocomplete with 0 matches: pressing Escape from suffix button should not steal focus
    rerender(
      <JsInput
        type="text"
        label="Search"
        defaultValue="zzz"
        suffix={<button type="button">Run search</button>}
        items={[{ label: "Alpha", value: "alpha" }]}
      />
    );
    const searchInput = screen.getByRole("combobox", { name: "Search" });
    await user.click(searchInput);
    const actionBtn = screen.getByRole("button", { name: "Run search" });
    actionBtn.focus();
    expect(document.activeElement).toBe(actionBtn);
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(actionBtn);
  });

  it("JsInputCheckbox supports single/group modes, dark+disabled, native required, and input-level aria-invalid", async () => {
    const user = userEvent.setup();
    const onSingle = vi.fn();

    const { container, rerender } = render(
      <JsInputCheckbox
        label="Accept terms"
        theme="dark"
        disabled
        required
        defaultValue={false}
        onValueChange={onSingle}
      />
    );

    expect(container.querySelector(".js-input-checkbox")).toHaveClass(
      "js-input-checkbox--dark",
      "js-input-checkbox--disabled"
    );
    expect(container.querySelector(".js-input-checkbox__option")).toHaveClass(
      "js-input-checkbox__option--disabled"
    );

    rerender(
      <JsInputCheckbox
        label="Accept terms"
        required
        defaultValue={false}
        onValueChange={onSingle}
      />
    );
    const singleCb = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(singleCb).toBeRequired();
    await user.click(singleCb);
    expect(onSingle).toHaveBeenCalledWith(true);

    const onMulti = vi.fn();
    rerender(
      <JsInputCheckbox
        label="Frameworks"
        aria-label="Framework choices"
        data-testid="fw-group"
        required
        error="Pick one"
        defaultValue={[]}
        items={[
          { label: "React", value: "react" },
          { label: "Vue", value: "vue" },
        ]}
        onValueChange={onMulti}
      />
    );

    const fieldset = screen.getByTestId("fw-group");
    expect(fieldset.tagName).toBe("FIELDSET");
    expect(fieldset).toHaveAttribute("aria-label", "Framework choices");
    expect(fieldset).not.toHaveAttribute("aria-invalid");
    const reactCb = screen.getByRole("checkbox", { name: "React" });
    expect(reactCb).toHaveAttribute("aria-invalid", "true");
    expect(reactCb).not.toBeRequired();
    await user.click(reactCb);
    expect(onMulti).toHaveBeenCalledWith(["react"]);
  });

  it("JsInputRadio exposes role='radiogroup', preserves dark+disabled, scopes group attrs, and renders swatch readout", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { container, rerender } = render(
      <JsInputRadio
        label="Accent Color"
        aria-label="Accent color choices"
        aria-required="true"
        data-testid="accent-group"
        dots
        theme="dark"
        disabled
        defaultValue="blue"
        items={[
          { label: "Blue", value: "blue", color: "#1d6f90" },
          { label: "Green", value: "green", color: "#1e7e34" },
        ]}
        onValueChange={onChange}
      />
    );

    const group = screen.getByTestId("accent-group");
    expect(group).toHaveAttribute("role", "radiogroup");
    expect(group).toHaveAttribute("aria-required", "true");
    expect(group).toHaveClass("js-input-radio--dark", "js-input-radio--disabled");
    const blueRadio = screen.getByRole("radio", { name: "Blue" });
    expect(blueRadio).toBeDisabled();
    expect(blueRadio).not.toHaveAttribute("aria-required");

    rerender(
      <JsInputRadio
        label="Accent Color"
        dots
        theme="dark"
        defaultValue="blue"
        items={[
          { label: "Blue", value: "blue", color: "#1d6f90" },
          { label: "Green", value: "green", color: "#1e7e34" },
        ]}
        onValueChange={onChange}
      />
    );

    expect(container.querySelector(".js-input-radio__selected-label")).toHaveTextContent(
      ": Blue"
    );

    await user.click(screen.getByRole("radio", { name: "Green" }));
    expect(onChange).toHaveBeenCalledWith("green");
    expect(container.querySelector(".js-input-radio__selected-label")).toHaveTextContent(
      ": Green"
    );
  });

  it("JsForm validates steps, prevents premature Enter submit on non-final step, resets cleanly, and submits", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onStepChange = vi.fn();

    const { container } = render(
      <JsForm
        headingLevel={2}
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

    expect(container.querySelector("form")).toHaveAttribute("novalidate");

    // Try Next while empty -> triggers validation summary
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText(/Please fix the following issue/i)).toBeInTheDocument();

    // Fill valid email and press Enter on step 1 -> advances to step 2 instead of submitting
    const emailInput = screen.getByLabelText("Work Email");
    await user.type(emailInput, "dev@example.com{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onStepChange).toHaveBeenCalledWith(1);
    expect(
      screen.getByRole("heading", { level: 2, name: "Step 2: Confirm" })
    ).toBeInTheDocument();

    // Check agree and submit
    await user.click(screen.getByRole("checkbox", { name: "I agree" }));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onSubmit).toHaveBeenCalledWith([
      { name: "email", value: "dev@example.com" },
      { name: "agree", value: true },
    ]);

    // Reset returns to step 0 and notifies onStepChange(0)
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(onStepChange).toHaveBeenLastCalledWith(0);
  });

  it("JsForm honors React camelCase noValidate prop", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <JsForm
        noValidate
        defaultSchema={{
          items: [{ name: "requiredField", label: "Required Field", value: "" }],
        }}
        onSubmit={onSubmit}
      />
    );

    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onSubmit).toHaveBeenCalledWith([{ name: "requiredField", value: "" }]);
  });
});
