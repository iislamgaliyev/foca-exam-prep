"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { generateTemporaryPassword } from "@/lib/temp-password";

import { formInputClass } from "./field";

type TemporaryPasswordInputProps = Omit<React.ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange">;

/**
 * A visible password field with a "Generate" button, for passwords an admin
 * sets for someone else (they need to read and share it).
 */
export function TemporaryPasswordInput({ className, ...props }: TemporaryPasswordInputProps) {
  const [value, setValue] = useState("");

  return (
    <div className="flex gap-2">
      <Input
        {...props}
        type="text"
        autoComplete="new-password"
        spellCheck={false}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className={cn(formInputClass, "font-mono", className)}
      />
      <Button
        type="button"
        variant="outline"
        className="h-10 shrink-0 px-3"
        onClick={() => setValue(generateTemporaryPassword())}
      >
        <RefreshCw aria-hidden />
        Generate
      </Button>
    </div>
  );
}
