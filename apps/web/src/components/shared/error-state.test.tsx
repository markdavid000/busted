import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { actionCopy } from "@/lib/copy";
import { ErrorState } from "./error-state";

vi.mock("@/hooks/use-sound", () => ({ useSound: () => ({ play: vi.fn(), stop: vi.fn() }) }));

describe("ErrorState", () => {
  it("says what went wrong and offers to try again", () => {
    const onRetry = vi.fn();
    render(<ErrorState message="We could not find your games." onRetry={onRetry} />);
    expect(screen.getByText("We could not find your games.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: actionCopy.tryAgain }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("can fill a whole screen", () => {
    const onRetry = vi.fn();
    render(<ErrorState size="large" message="That table could not load." onRetry={onRetry} />);
    expect(screen.getByText("That table could not load.")).toHaveClass("text-2xl");
    fireEvent.click(screen.getByRole("button", { name: actionCopy.tryAgain }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
