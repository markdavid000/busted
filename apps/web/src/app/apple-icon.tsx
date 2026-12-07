import { renderBrandIcon } from "./brand-icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return renderBrandIcon(size, { radius: 40, pip: 32 });
}
