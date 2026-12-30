import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Link } from "react-router-dom";
import { JsProvider } from "../src/context/JsProvider";
import { JsNavItem } from "../src/components/NavItem";
import type { JsLinkComponentProps } from "../src/types";

function CustomAdapterLink({ to, children, ...rest }: JsLinkComponentProps) {
  return (
    <Link to={typeof to === "string" ? to : "#"} data-custom-link="yes" {...rest}>
      {children}
    </Link>
  );
}

describe("JsProvider & Router-Agnostic Link Integration", () => {
  it("falls back to native <a> when no JsProvider linkComponent is set", () => {
    render(<JsNavItem item={{ label: "About", link: "/about" }} />);
    const link = screen.getByRole("link", { name: "About" });
    expect(link).toHaveAttribute("href", "/about");
    expect(link).not.toHaveAttribute("data-custom-link");
  });

  it("uses JsProvider linkComponent when configured", () => {
    render(
      <MemoryRouter>
        <JsProvider linkComponent={CustomAdapterLink}>
          <JsNavItem item={{ label: "Dashboard", link: "/dashboard" }} active />
        </JsProvider>
      </MemoryRouter>
    );

    const link = screen.getByRole("link", { name: "Dashboard" });
    expect(link).toHaveAttribute("data-custom-link", "yes");
    expect(link).toHaveAttribute("href", "/dashboard");
    expect(link).toHaveAttribute("aria-current", "page");
  });
});
