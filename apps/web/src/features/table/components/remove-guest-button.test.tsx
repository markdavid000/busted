import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { tableCopy } from "../copy";
import { RemoveGuestButton } from "./remove-guest-button";

vi.mock("@/hooks/use-sound", () => ({ useSound: () => ({ play: vi.fn(), stop: vi.fn() }) }));

const onRemove = vi.fn();

function show({ disabled = false, compact = false } = {}) {
  render(
    <RemoveGuestButton name="Kola" disabled={disabled} onRemove={onRemove} compact={compact} />
  );
}

afterEach(() => {
  vi.clearAllMocks();
});

describe("RemoveGuestButton", () => {
  it("asks before removing a guest, and removes them when the host confirms", () => {
    show();
    const button = screen.getByRole("button", { name: tableCopy.removeGuest("Kola") });
    expect(button).toHaveTextContent(tableCopy.removeButton);
    fireEvent.click(button);
    expect(onRemove).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveTextContent(tableCopy.removeConfirmTitle("Kola"));
    expect(screen.getByText(tableCopy.removeWarning)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: tableCopy.removeConfirm }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps the guest when the host changes their mind", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: tableCopy.removeGuest("Kola") }));
    fireEvent.click(screen.getByRole("button", { name: tableCopy.keepGuest }));
    expect(onRemove).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows only an icon when compact, still named for screen readers", () => {
    show({ compact: true });
    const button = screen.getByRole("button", { name: tableCopy.removeGuest("Kola") });
    expect(button).not.toHaveTextContent(tableCopy.removeButton);
  });

  it("can't be pressed while disabled", () => {
    show({ disabled: true });
    expect(screen.getByRole("button", { name: tableCopy.removeGuest("Kola") })).toBeDisabled();
  });
});
