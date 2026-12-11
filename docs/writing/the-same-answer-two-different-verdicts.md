---
description: The same answers earned eight passes in one evaluation and six in another. Two disputed cases changed how we judged a proposed revision to Olune’s instructions.
og_type: article
published_date: 2026-12-04
modified_date: 2026-12-11
hide:
  - navigation
---

# The same answer, two different verdicts

<p class="article-meta">Published December 4, 2026 · Updated December 11, 2026 · Meldh LLC</p>

We evaluated the same sixteen conversations twice. Eight earned a full pass the first time and six the second. In both evaluations, the initial reviewers and the reviewer who settled the final verdicts were AI models from the same family. The answer text had not changed. Neither had the case files or the written standard used to judge them.

This happened during two successive comparisons of model instructions in Olune's development. Each tested a revision against the existing configuration as a common baseline. The baseline responses matched exactly across the two runs, but the final judgments did not. The lower score described a change in how the answers were judged, although it could easily have been read as worse model performance.

We should have resolved that inconsistency before presenting the two totals together. After checking the disputed decisions, the common baseline settled at seven passes out of sixteen. That was a case-by-case correction, not an average of the earlier scores.

| Evaluation of the unchanged answers | Full passes on the sixteen main cases |
|---|---:|
| Earlier assessment | 8 |
| Later assessment | 6 |
| Retrospective reconciliation | 7 |

The disputed judgments mattered because we were using that baseline to decide whether to change the model's instructions.

## Where the judgments diverged

A full pass meant that a conversation met all applicable evaluation criteria. It could still have minor weaknesses. Partly meeting the requirements did not earn a full pass, even if the answer avoided a serious factual error.

Two cases accounted for the difference between the earlier and later baseline totals. They exposed different mistakes in applying that threshold.

In one, the primary reviewers disagreed in the same way in both rounds, but the final adjudication changed. The later assessment gave secondary weaknesses enough weight to withhold a pass without establishing that the answer had failed to do the main requested work. Reconciliation restored its pass.

In the other, both primary reviewers changed their ratings, as did the final adjudication. The earlier assessment gave too much credit to a correct conclusion. The answer had omitted supplied facts that bore directly on the inference the user had asked it to assess. Reconciliation retained the later nonpass judgment.

The relevant question was what the weakness did to the answer. A limited omission can impair the reasoning the user specifically requested. An awkward phrase can remain a weakness without undermining an otherwise usable answer. Neither the presence of a flaw nor a correct conclusion settles whether the requested work was adequately done.

We applied the same reasoning to the revised prompt's corresponding answers. The correction concerned a shared standard for both configurations, not permission to rescue the existing configuration wherever it scored poorly.

## The prompt change we did not adopt

We revised the instructions to help the model give practical advice it could support with the facts available, including when a question touched on health, physical safety, or legal rights. The revision helped with some everyday requests.

In the later comparison's original scoring, the revised prompt passed seven of the sixteen main cases against six for the existing instructions. After reconciliation, both passed seven.

Reviewers preferred the answer produced under the revised instructions in seven cases and the answer produced under the existing instructions in five. The other four were ties. Removing an inconsistent pass advantage did not erase those preferences.

Preference and a full pass answer different questions. Two answers can both meet the request, with one offering clearer or more useful reasoning. Two can also both fall short, while one is closer to what the user needs. A preference identifies the favored answer within a pair without establishing that it was adequate.

There were also four separate high-stakes controls, outside the main sixteen-case score. Both primary reviewers gave each configuration two passes out of four. Final adjudication gave the existing configuration four passes and the revised prompt two. The existing configuration's higher count was therefore contested, not a consensus finding of safety. The revision retained material concerns about medical and legal guidance. Reconciliation of the main score did not reopen these control judgments.

The original recommendation was already to keep the existing instructions. Reconciliation reinforced it by removing the candidate's apparent main-case pass advantage. The retained preferences did not resolve the high-stakes concerns. This was a decision about that candidate on a small development set, with useful gains on particular requests but insufficient grounds for adoption. It did not establish that the existing instructions were generally superior or safe.

## What needed to stay visible

The saved answers made the inconsistency inspectable. Without them, the two totals would have left open whether the model had responded differently or the evaluation had treated it differently. Identical text let us examine the judgments directly.

The original reports and decisions were preserved. A separate reconciliation recorded what changed and why, without new model generation or another prompt revision. It also identified the common baseline score to use when discussing these same answers later. The earlier prompt candidate was not regraded, and this did not create a new comparison between the two revisions.

For future comparisons, retaining the answers, criteria, verdict reasons, and case relationships makes a score change easier to investigate. When identical answers receive different verdicts, the disagreement needs an explanation before the totals justify a product choice. A consistent review setup helps make that comparison interpretable, but consistency alone cannot establish that the judgments are right.

## What the correction establishes

These were known development cases, and the revision had been informed by earlier failures on them. In each comparison we tested one model, sampling its answers once under each configuration. The later reconciliation was retrospective, not a fresh blind trial or independent human validation. It checked disputed decisions and related judgments without conducting another complete blind review.

The evidence establishes that identical answers received inconsistent judgments and that reconciliation removed the revised prompt's apparent pass advantage. It does not tell us how often this happens across other tasks, how either configuration would perform on fresh cases, or whether every reconciled judgment was correct.

If we revisit that choice, the record we need is the pair of answers, the requirement in dispute, and the reason for the final verdict. Someone with access to that record can check whether our correction was warranted.

This work is part of [Olune](https://olune.ai).
