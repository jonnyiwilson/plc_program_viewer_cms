# How to catch a convincing wrong answer

[Back to the viewer](README.md)

## Design decision

A single bit for “valve open” is enough to light an indicator. When it goes low, the operator cannot tell whether the valve is closed, moving, or missing feedback. Two independent limit indications allow the display to distinguish four combinations. The cost is an extra signal and an additional opportunity to map a channel incorrectly.

The selected design keeps both raw inputs, a diagnostic code and the quality of the displayed data separate. A second limit does not prove the mechanical position. That distinction matters when testing the interface.

## Expected behaviour

With fresh data, valid inputs and the scheduled mapping, these are the four acceptance cases.

| Case | Open switch | Closed switch | PLC code | Display | Valve condition |
| --- | --- | --- | --- | --- | --- |
| F01 | Off | Off | 3 | No end position | Not proved |
| F02 | Off | On | 2 | Waiting for XV-101 | Not proved |
| F03 | On | Off | 4 | Open feedback received | Satisfied |
| F04 | On | On | 1 | Limits disagree | Not proved |

**F05 · Invalid input quality.** Code 0 takes priority over either switch. The HMI hides the values and marks the valve condition unknown.

**F06 · Stale display data.** The HMI hides the feedback even if the last code was 4. The freshness flag is a simulated input. No real timer runs in this model.

**F07 · Incorrect mapping.** Repeat F02 and F03 with the mapping reversed. The responses exchange places. F01 and F04 still pass because exchanging two equal bits has no observable effect.

## What the tests establish

A check that exercises only “both off” and “both on” misses this fault. Test each limit separately against the original signal schedule. If the expected results are generated from the same mapping as the PLC, a shared error can pass both checks.

The model test checks 32 combinations of limits, quality, freshness and mapping. The display test repeats those cases against a small simulated DOM. A successful run includes reproducing the deliberately wrong indication in F07. It does not mean the reversed map is acceptable.

| Requirement | Implementation | Check |
| --- | --- | --- |
| R1 · Distinguish four switch states | [ValveStatus](plc/ValveStatus.st) and [model](model.js) | F01–F04 |
| R2 · Suppress uncertain indications | [Display](view.js) | F05–F06 |
| R3 · Trace each field input independently | [Signal schedule](electrical/signals.csv) and display trace | F02, F03, F07 |
| R4 · Define a read-only data path | [Interface review](ot/README.md) | Design review only |

The automated checks do not run a PLC compiler, operate a valve, validate actual wiring, measure communication timeouts or test a live HMI. There is no start sequence, trip handling or safety assessment.
