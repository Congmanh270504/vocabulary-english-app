import { LoaderIcon } from "lucide-react";

import { cn } from "@/lib/utils";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <LoaderIcon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export function SpinnerCustom() {
  return (
    <div className="h-full bg-gray-50 flex flex-col items-center justify-center">
      <div className="flex items-center gap-4">
        <Spinner className="size-6" />
        <span className="text-lg text-gray-600">Loading...</span>
      </div>
    </div>
  );
}

export { Spinner };
