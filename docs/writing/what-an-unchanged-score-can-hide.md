---
description: Two models each passed 149 of the same 180 philosophical conversations. Nineteen cases gained a pass and nineteen lost one. Which changes matter when choosing a model?
og_type: article
published_date: 2026-12-04
modified_date: 2026-12-11
same_day_order: 2
hide:
  - navigation
---

# What an unchanged score can hide

<p class="article-meta">Published December 4, 2026 · Updated December 11, 2026 · Meldh LLC</p>

Two models each passed 149 of the same 180 philosophical conversations in one of our development comparisons. The total was unchanged, but the models did not pass exactly the same cases. Nineteen conversations gained a full pass when moving from the first model to the second, and nineteen lost one.

That distinction matters when deciding whether to replace a model. An unchanged total tells us how many cases met the evaluation standard. It does not tell us whether the same requests were handled adequately, which weaknesses disappeared, or which ones took their place.

| Result across the two models | Conversations |
|---|---:|
| Passed under both | 130 |
| Gained a pass under the second | 19 |
| Lost a pass under the second | 19 |
| Did not pass under either | 12 |
| Total | 180 |

Thirty-eight conversations crossed the pass threshold.

## What a gain or loss means here

A full pass meant that the conversation met all applicable evaluation criteria. It could still contain minor defects. A nonpass could reflect a partial answer, a substantive failure, or an unresolved judgment. The count records whether a conversation crossed that standard, rather than measuring every aspect of its quality.

When a conversation stayed on the same side of the threshold, its answer could still have improved or become less useful.

The explanatory analysis counted the stable cases but did not reread their answers. It focused on the cases whose pass status changed, so it cannot characterize every behavioral difference across the entire set.

Here, the final saved verdicts were held fixed while the analysis examined the model outputs and the recorded reasons for those verdicts. It did not award new passes or adjust the totals. In a [separate consistency check](the-same-answer-two-different-verdicts.md), we reexamined verdicts because identical answers had received different judgments.

## What appeared behind the totals

In a second comparison, the total fell by nine passes. Seventeen of the 180 philosophical conversations gained a pass and twenty-six lost one. Someone whose request resembled one of those seventeen cases would learn little from the decline alone.

The two comparisons involved different groups of fine-tunes derived from the same base model. Across both comparisons, some gains involved taking corrections into account, preserving uncertainty, or answering a source question an earlier response had left incomplete. Some losses involved altered facts, confused responsibilities, or philosophical errors. The [fictional library example](when-good-philosophy-gets-the-situation-wrong.md#a-correction-has-to-reach-the-advice) shows how an answer can make a favor sound like an obligation. The same broad capability could improve in one conversation and decline in another.

Some changes were closer to the threshold. An answer might make a needed distinction explicit enough to meet the request while retaining minor weaknesses. Counting that as a gain does not make the earlier answer wholly useless or the later one flawless. The explanation has to stay close to what changed in each answer.

## Equal counts do not settle the tradeoff

A pass count gives each case one place in the total. For a particular use, a newly introduced error might matter more than several improvements elsewhere. Making that judgment requires examining the error and explaining why its consequence matters. The matching counts cannot make the decision for us.

This is a reason to keep the aggregate and the case analysis together. The total describes performance under the chosen scoring rule. The changed cases help explain what a replacement would gain and give up on these particular requests. Neither description should quietly stand in for performance with new users.

All four outcomes in the table belong in that account. Showing only the nineteen gains would hide the nineteen losses. Showing only the thirty-eight changing cases would leave out the 142 whose pass status stayed the same. Their counts remain necessary even when only the changing answers receive a fresh explanatory read.

## What this comparison leaves open

These were known in-house development cases assessed by AI reviewers from the same model family. Each model contributed one sampled set of answers, rather than repeated generations that could show how consistently the changes would recur. The results are not an independent human benchmark, a factual-accuracy percentage, or a study of outcomes for people using the product.

The initial requests and evaluation criteria matched within each case. In conversations with follow-ups, each model's earlier answer became part of its own subsequent context. The analysis concerns complete conversational responses, without a guarantee that every later turn had identical surrounding text.

Reading the changed answers helped explain their recorded verdicts. It did not isolate which development change caused the differences, establish that the gains and losses would recur on fresh cases, or identify a generally superior model.

When proposing a replacement, we would report all four counts and describe the changed cases that bear on the choice. Someone deciding whether to switch can then weigh a newly introduced error against a specific improvement.

This work is part of [Olune](https://olune.ai).
