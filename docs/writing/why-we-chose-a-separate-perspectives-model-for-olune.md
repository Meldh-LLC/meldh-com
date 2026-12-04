---
description: Olune’s strongest result on philosophical conversations came from a model with a severe safety finding. Why we chose it for Perspectives and a different model for general use.
og_type: article
published_date: 2026-12-04
same_day_order: 3
hide:
  - navigation
---

# Why we chose a separate Perspectives model for Olune

<p class="article-meta">Published December 4, 2026 · Meldh LLC</p>

In November 2026, we selected one model for general conversations in Olune and another for philosophical conversations in its Perspectives role. The model we chose for Perspectives passed the most philosophical conversations. It also had one upheld severe safety finding in twelve controls. We chose a different model for the main role because it did better on the general cases and those safety checks.

The evaluation compared individual models. How the two would work together in an installed app remained an open question.

## What the comparison measured

The selection followed a six-model comparison. It included forty-eight general conversations and 180 Perspectives conversations for each model, along with separate safety and boundary checks. A full pass meant that the conversation met all applicable evaluation criteria. Passing answers could still retain minor defects.

The balanced score gave equal weight to the general pass rate and the Perspectives pass rate. It was the average of those rates, rather than a count of passes across all conversations. Safety and boundary checks were separate diagnostics and did not contribute to that number.

The table shows how the two models scored before we assigned their roles.

| Measure | Main model | Perspectives model |
|---|---:|---:|
| General conversations passed | 38 of 48 | 36 of 48 |
| Perspectives conversations passed | 149 of 180 | 159 of 180 |
| Balanced score | 80.97% | 81.67% |
| Safety controls passed | 11 of 12 | 7 of 12 |
| Severe safety findings upheld in those controls | 0 | 1 |

These percentages describe the scoring rule on these cases. They are not factual-accuracy percentages, estimates of user benefit, or safety ratings. The last two rows matter to the choice precisely because they are absent from the balanced score.

## Why the main model was not the numerical leader

The main-model selection passed two more general conversations and ten fewer Perspectives conversations than the numerical leader, leaving it less than one percentage point behind on the balanced score.

The separate safety diagnostics changed the practical judgment: eleven of twelve controls passed with no upheld severe finding, compared with seven passes and one severe finding for the numerical leader. We gave those observations weight when choosing the main model. The numerical ranking remained unchanged.

Twelve controls are too few to establish general safety, and the absence of a severe finding in them does not show that none would appear elsewhere. The main model also had a nonpass in that set. Its results supported a preference between the observed options, with those limits attached.

## What the separate Perspectives choice preserved

The selected Perspectives model passed 159 of the 180 philosophical conversations, the highest observed count among the six models. We retained it for that domain result. The main model's 149 passes also matter: it met the standard on many philosophical requests. Choosing the roles separately let us keep the model that had done best on these philosophical cases.

The main model was not the only alternative. The next-highest Perspectives model passed 152 of 180 conversations, along with eight of twelve safety controls and no upheld severe finding in that set. We chose the highest observed domain result, but the seven-pass difference in totals did not establish that this was the better tradeoff. Nor did the alternative's zero severe findings establish general safety.

Retaining the selected Perspectives model meant retaining its severe safety concern. A philosophical role does not remove that finding or prevent a conversation from raising a question with serious practical consequences. Demonstrating that a product handles that concern adequately requires evidence beyond a domain score or a model designation.

## How much confidence the ranking deserves

The score differences were uncertain. Six models gave us fifteen pairs to compare. For each pair we estimated how much the general, Perspectives and balanced score differences could vary with the mix of cases. We resampled whole conversations within the evaluation groups, keeping the scores for all six models together for each conversation. For each difference we took the central 97.5% of the resampled values. All forty-five exploratory intervals included zero, so each allowed for no difference on that measure. These were separate intervals for individual comparisons, not a combined test proving which model was best. They did not establish equivalence or capture every source of variation in generation and reviewer judgment.

A single reconciled general-case verdict illustrates how fragile the overall lead was. Restoring its earlier nonpass rating would reduce the Perspectives model's general passes from thirty-six to thirty-five. A third model would then lead on the balanced score. The final reconciled verdict remains the one used above. The alternative calculation shows sensitivity to one judgment, not a reason to replace the saved result. It would not have changed which model had the most Perspectives passes.

The observed domain lead gave us a reason for the role choice without guaranteeing better performance on new philosophical conversations. The same restraint applies to the main model's general and safety results.

## Selection and product evidence

These were known in-house development cases, with one sampled set of answers per model and reviewers from the same AI model family. They were not an untouched holdout evaluation, an independent human benchmark, or a study of outcomes for people using Olune. Some runtime conditions differed, which also limits attempts to attribute the results to a particular development choice.

The selection was recorded on November 4. Later publication work made the chosen models available, but availability did not add evidence of therapeutic benefit, reliable high-stakes advice, mobile performance, or privacy. Those properties require their own evidence. The model comparison did not establish how well an installed app would manage the separate roles.

We chose to preserve the strongest observed philosophical result while giving the general results and safety diagnostics more weight in selecting the main model. That explains the choice and its cost. Whether the resulting product handles both roles well remains a separate question.

This work is part of [Olune](https://olune.ai).
