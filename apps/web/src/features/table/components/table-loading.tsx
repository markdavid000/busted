import { TumblingDie } from "@/components/shared/tumbling-die";
import { tableCopy } from "../copy";

export function TableLoading() {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-6 phone:my-auto phone:gap-3 phone:py-4"
    >
      <TumblingDie className="phone:-mt-4 phone:-mb-1 phone:scale-[0.55]" />
      <p className="font-game text-2xl">{tableCopy.loading}</p>
    </div>
  );
}
