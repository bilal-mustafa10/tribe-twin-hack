# Machine Memory — B-12 (Press Line)
**Floor:** 1  
**Last updated:** 2026-05-09

---

## Known failure modes

- **Motor housing blockage → nuisance trips**
  - Nest material, lint, or debris packs against the motor housing air gap
  - Presents as `INV WARN` and/or `OVERTEMP` fault codes
  - Cold weather + warm motor = condensation; debris sticks and accumulates
  - Has been misdiagnosed as inverter failure at least once (unnecessary swap)

## Operator workarounds

- Open motor housing inspection panel (both sides), vacuum thoroughly
- Rotate coupling by hand to check for drag — should be smooth
- Run empty at 25% for ~10 min, step up gradually before full load

## Unusual incidents

- Winter 2026: inverter swapped unnecessarily; actual cause was nest near motor housing (Marco)
- May 2026: same pattern recurred, caught before parts swap by Anna (second shift, Line A)

## Safety

- If `OVERTEMP` is real: smell for hot insulation before blaming the VFD
- Do not assume repeated INV WARN = faulty inverter without inspecting housing first

## Known quirks

- Debris accumulation near motor housing is a **recurring seasonal issue**, particularly winter
- Symptoms can convincingly mimic VFD failure

## Go-to people

- Marco Perini — identified root cause, winter 2026
- Anna — caught repeat event May 2026, second shift

## Source evidence

| Date | File | Notes |
|------|------|-------|
| 2026-01-15 | `operator_stories/marco_2026-01-15.md` | Original winter trip / nest discovery |
| 2026-05-09 | `operator_stories/anna_2026-05-09.md` | Repeat event, May; pre-empted parts swap |
