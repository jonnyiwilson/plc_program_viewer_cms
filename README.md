# Why won’t P-101 start?

**An offline PLC signal viewer for a fictional pump and inlet valve**

The operator sees “waiting for valve”. The valve is already open. Where would you look first?

This example follows two limit switches through the panel, the PLC input map and the HMI. Swap the two inputs and the display can give a perfectly plausible answer that is wrong.

```mermaid
flowchart LR
  A["ZSO-101 · Open"] --> B["X1:11-12 · DI-00"] --> C["OpenFb"]
  D["ZSC-101 · Closed"] --> E["X1:13-14 · DI-01"] --> F["ClosedFb"]
  C --> G["ValveStatus"]
  F --> G
  G --> H["HMI · P-101"]
  I["Data freshness"] --> H
```

## Try it in two minutes

[Download the viewer as a ZIP](https://github.com/jonnyiwilson/plc_program_viewer_cms/archive/refs/heads/main.zip), extract it and open **index.html** in a browser. It runs locally and needs no installation.

1. Start with the closed switch on. The display shows **Waiting for XV-101**.
2. Select **Swap PLC inputs**. The HMI reports **Open feedback received**, although the field switches haven’t changed. Follow DI-01 across the signal trace.
3. Clear **Fresh HMI data**. The display hides the old position. The bench still shows the last logic result so you can see the difference.
4. Reset, then turn on the open switch while the closed switch is still on. Both are asserted, so the display reports **Limits disagree**.

## What the example covers

| Question | Design record |
| --- | --- |
| Which field contact feeds each PLC variable? | [Signal schedule](electrical/signals.csv) |
| Which feedback takes priority? | [Structured Text function](plc/ValveStatus.st) · [Executable JavaScript model](model.js) |
| How would you detect an incorrect mapping? | [Decisions and acceptance tests](verification.md) |
| What happens if the display stops updating? | [OT data flow and assurance](ot/README.md) |
| Can the cases be repeated? | [Model checks](tests/check.js) · [Display checks](tests/display.js) |

From the repository root, run `node tests/check.js` and `node tests/display.js` with a recent version of Node.js. There are no packages to install.

This AI-assisted demonstration uses invented tags and signals. It has no plant connection, equipment commands or safety functions. The browser runs JavaScript. The Structured Text is a reference listing and has not been compiled or tested on a PLC. The results describe this model only.
