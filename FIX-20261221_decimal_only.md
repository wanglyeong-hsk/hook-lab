# Change note: decimal deltas (2026-12-21)

The hook-rate difference between two variants is shown in percentage points with
one decimal place, so a real but small gain is not rounded into a vague win and a
rounded zero stays neutral.

## What changed

1. `src/lib/format.ts` (new) — `fmtDelta` rounds to one decimal and prints `0%p`
   when the rounded value is zero (no sign, no `-0`). `deltaClass` picks the
   colour from the same rounded value, so the number and the colour never
   disagree.
2. `src/App.tsx` — the local `fmtDelta`/`deltaClass` definitions were removed in
   favour of the shared module. No other behaviour changed: deletion still asks
   once, the sample board still resets, no styling was added.
3. `t.ts` — added the decimal cases to the check script.

## Checks run

- `node t.ts`: the nine existing cases still pass, plus six decimal cases
  (`+2.2%p +3.5%p +12%p -12%p -0.3%p 0%p`).
- `tsc --noEmit`: no type errors.
