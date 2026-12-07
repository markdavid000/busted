import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { sharedCopy } from "./copy";
import { Disclaimer } from "./disclaimer";

describe("Disclaimer", () => {
  it("states the required notice word for word", () => {
    render(<Disclaimer />);
    expect(
      screen.getByText(
        "This project is not audited, endorsed or operated by Zama. Use at your own risk."
      )
    ).toBeInTheDocument();
    expect(sharedCopy.disclaimer).toBe(
      "This project is not audited, endorsed or operated by Zama. Use at your own risk."
    );
  });
});
