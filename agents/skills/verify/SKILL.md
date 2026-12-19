---
name: verify
description: Use to exercise a change for real and save proof for `pr`, across UI, API, CLI, jobs and data.
---

1. **Run the head commit** and confirm that is what is being served.
2. **Exercise** every path the change reaches the way its user would, including failures, empty and large inputs and least-privileged access. For UI, follow [ui.md](references/ui.md).
3. **Save proof** in one folder, before on the target branch and after on the head, from the same real input: captures and recordings for UI, requests and responses for APIs, output and exit codes for commands, effects and data for jobs.
4. **Fix** bugs through `implement`, then redo the affected flows and their proof on the new head.
5. **Report** the folder, the head SHA, what each item proves and any gap, such as an iPhone or Mac you cannot drive.
