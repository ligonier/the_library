"use client";

import { useActionState } from "react";
import { Button, FieldError, Input, Label, TextField } from "@heroui/react";
import { sendMagicLink, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(sendMagicLink, { status: "idle" });

  if (state.status === "sent") {
    return <p role="status" className="rounded bg-cream px-3 py-3 text-sm">{state.message}</p>;
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <TextField name="email" type="email" isRequired isInvalid={state.status === "error"}>
        <Label>Work email</Label>
        <Input placeholder="you@ligonier.org" autoComplete="email" />
        <FieldError>{state.message}</FieldError>
      </TextField>
      <Button type="submit" isPending={pending} fullWidth>Email me a sign-in link</Button>
    </form>
  );
}
