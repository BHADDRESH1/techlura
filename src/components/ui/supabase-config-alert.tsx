import React from "react";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function SupabaseConfigAlert({
  missingVars,
}: {
  missingVars: string[];
}) {
  if (!missingVars || missingVars.length === 0) return null;

  return (
    <Alert variant="warning" className="mb-6">
      <AlertTriangle className="h-4 w-4 inline mr-2" />
      <AlertTitle>Supabase Configuration Incomplete</AlertTitle>
      <AlertDescription className="mt-1 space-y-1 text-xs">
        <p>
          The application cannot connect to Supabase yet because the following
          required environment variable{missingVars.length > 1 ? "s are" : " is"}{" "}
          missing or empty in <code className="font-mono font-semibold">.env.local</code>:
        </p>
        <p className="font-mono font-semibold text-amber-950">
          {missingVars.join(", ")}
        </p>
        <p>
          Add your Supabase credentials to <code className="font-mono">.env.local</code>{" "}
          and restart the Next.js dev server.
        </p>
      </AlertDescription>
    </Alert>
  );
}
