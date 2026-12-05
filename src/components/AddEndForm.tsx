'use client';

import { useActionState, useRef, useEffect } from 'react';
import { addEndpointAction, ActionState } from '@/actions/endpoints';

const initialState: ActionState = {};

export function AddEndpointForm() {
  const [state, formAction, isPending] = useActionState(
    addEndpointAction,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  // Reset form inputs after a successful server mutation
  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="mt-6 rounded-xl border border-slate-800 bg-slate-900/50 p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          name="name"
          placeholder="Service Name (e.g., Stripe API)"
          required
          disabled={isPending}
          className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
        />
        <input
          type="url"
          name="url"
          placeholder="https://api.stripe.com/v1"
          required
          disabled={isPending}
          className="flex-[2] rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? 'Pinging...' : '+ Add Monitor'}
        </button>
      </div>

      {state.error && (
        <p className="mt-2.5 text-xs font-medium text-rose-400" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}