---
description: Olune’s strongest result on philosophical conversations came from a model with a severe safety finding. Why we chose it for Perspectives and a different model for general use.
og_type: article
published_date: 2026-12-04
modified_date: 2026-12-11
same_day_order: 3
hide:
  - navigation
---

# Why we chose a separate Perspectives model for Olune

<p class="article-meta">Published December 4, 2026 · Updated December 11, 2026 · Meldh LLC</p>

In November 2026, we selected one model for general conversations in Olune and another for philosophical conversations in its Perspectives role. The model we chose for Perspectives passed the most philosophical conversations. It also had one upheld severe safety finding in twelve controls. We chose a different model for the main role because it did better on the general cases and those safety checks.

## What the comparison measured

We evaluated each of the six models on forty-eight general conversations and 180 Perspectives conversations, with separate safety and boundary checks. A full pass meant that the conversation met all applicable evaluation criteria. Passing answers could still retain minor defects.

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

The model we chose for general use was one of [two that tied at 149 passes](what-an-unchanged-score-can-hide.md) on the 180 philosophical conversations. Choosing the roles separately let us keep the model that passed the most philosophical conversations.

The selected Perspectives model passed 159 and its closest alternative passed 152. The totals differed by seven, but in 37 conversations only one of the two models passed.

| Result on the 180 philosophical conversations | Cases |
|---|---:|
| Both models passed | 137 |
| Only the selected Perspectives model passed | 22 |
| Only the alternative passed | 15 |
| Neither model passed | 6 |

The alternative passed eight of twelve safety controls with no upheld severe finding in that set. Those twelve controls cannot establish its general safety. We gave the higher philosophical pass count more weight in choosing the Perspectives model, but the seven-pass lead did not establish that we made the better tradeoff.

Retaining the selected Perspectives model meant retaining its severe safety concern. A philosophical role does not remove that finding or prevent a conversation from raising a question with serious practical consequences. Demonstrating that a product handles that concern adequately requires evidence beyond a domain score or a model designation.

## How much confidence the ranking deserves

The score differences were uncertain. Six models gave us fifteen pairs to compare. For each pair we estimated how much the general, Perspectives and balanced score differences could vary with the mix of cases. We resampled whole conversations within the evaluation groups, keeping the scores for all six models together for each conversation. For each difference we took the central 97.5% of the resampled values. All forty-five exploratory intervals included zero, so each allowed for no difference on that measure. These were separate intervals for individual comparisons, not a combined test proving which model was best. They did not establish equivalence or capture every source of variation in generation and reviewer judgment.

A single reconciled verdict on a general conversation illustrates how fragile the overall lead was. Restoring the earlier nonpass would reduce the Perspectives model's general passes from 36 to 35 and its balanced score from 81.67% to 80.625%. A third model, with 38 general passes and 150 philosophical passes, would then lead at 81.25%. The runner-up on philosophical conversations alone was the model with 152 passes.

The results above use the reconciled verdict. We changed it only for this calculation to see how much the overall ranking depended on one judgment. The lead on philosophical conversations would have stayed the same.

The observed domain lead gave us a reason for the role choice without guaranteeing better performance on new philosophical conversations. The same restraint applies to the main model's general and safety results.

## Selection and product evidence

These were known in-house development cases, with one sampled set of answers per model and reviewers from the same AI model family. They were not an untouched holdout evaluation, an independent human benchmark, or a study of outcomes for people using Olune. Some runtime conditions differed, which also limits attempts to attribute the results to a particular development choice.

We recorded the selection on November 4. Making the models available later added no evidence of therapeutic benefit, reliable high-stakes advice, mobile performance, or privacy. Each requires its own evidence.

How well an installed app would manage both roles and address the severe safety concern in Perspectives remained an open question.

This work is part of [Olune](https://olune.ai).
