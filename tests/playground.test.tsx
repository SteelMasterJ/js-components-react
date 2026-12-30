import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { App } from "../playground/App";
import { COMPONENT_DOCS } from "../playground/data/componentRegistry";

describe("Playground Living Documentation", () => {
  it("renders semantic landmarks and the home component directory", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );

    expect(container.querySelector("header.site-header")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(container.querySelector("footer.site-footer")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: /js-components-react Playground/i })
    ).toBeInTheDocument();
    expect(COMPONENT_DOCS).toHaveLength(25);
  });

  it("renders all 25 component documentation routes with zero console errors", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    for (const doc of COMPONENT_DOCS) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[`/components/${doc.slug}`]}>
          <App />
        </MemoryRouter>
      );

      expect(
        screen.getByRole("heading", { level: 1, name: new RegExp(doc.name) })
      ).toBeInTheDocument();
      unmount();
    }

    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("renders NotFoundView for unknown routes", () => {
    render(
      <MemoryRouter initialEntries={["/components/does-not-exist"]}>
        <App />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /Page Not Found/i })
    ).toBeInTheDocument();
  });
});
