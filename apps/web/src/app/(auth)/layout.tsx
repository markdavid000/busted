import { TurnCard } from "@/components/shared/turn-card";
import { Providers } from "../providers";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <Providers>
      <main id="main" className="flex h-dvh flex-col overflow-hidden phone:overflow-y-auto">
        {children}
      </main>
      <TurnCard />
    </Providers>
  );
}
