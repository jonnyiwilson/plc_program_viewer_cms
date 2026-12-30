# What does the operator station actually need?

[Back to the viewer](../README.md) · [Acceptance cases](../verification.md)

## Boundary and decision

The fictional control system owns the position calculation. The operator needs current feedback and a reason when the valve condition is missing. A reporting client needs historical status only. Giving both clients the same direct access to the controller would make the reporting service another dependency to assess and maintain.

The proposed design serves history from a separate copy. It adds a component and a potential delay, so every value carries source time and quality. The live display must remain independent of reporting.

```mermaid
flowchart LR
  subgraph Control
    PLC["Controller"] -->|Status and quality| HMI["Operator station"]
    PLC -->|Selected samples| COL["Collector"]
  end
  subgraph Reporting
    HIST["History copy"] -->|Historical data| REP["Reporting client"]
  end
  COL -->|Approved publication| HIST
```

Arrows show information flow. Connection initiation, credentials and services require separate design decisions. This is a fictional review exercise. The viewer has no network client.

| Concern | Design requirement | Proposed evidence | Status |
| --- | --- | --- | --- |
| A stale open indication survives a lost update | Replace the indication with “Data out of date” when freshness is lost | Repeat F06 with the last valid state open | Simulated in the display test |
| Reporting access reaches the control system | Provide history from the reporting copy only | Review the boundary policy and witness authorised isolation tests | Design only |
| A reporting outage affects operators | The live HMI path must remain independent | Compare local updates before and during a controlled reporting outage on a test rig | Design only |
| An old value looks current after recovery | Check source timestamps and quality before restoring the display | Replay delayed samples against an agreed freshness limit | Outside this Boolean model |

**Open decision.** The allowed data age depends on how the operator uses the information, the update interval and observed delay. A numerical limit would require process and communications evidence. The demo exposes a freshness switch so the display response can be examined separately.
