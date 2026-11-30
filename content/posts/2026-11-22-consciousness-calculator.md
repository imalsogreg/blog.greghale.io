---
title: An AI Consciousness Calculator
description: Analyzing consciousness with uncertain theories
tags: AI, Consciousness
draft: false
---

The [AI Consciousness Calculator](https://calculator.forconsciousness.com)
is a project about trying to understand consciousness and AI - [something very
important to do](/posts/a-neuroscientists-lament) even though it's going to be
hard.

If you prefer videos, I discussed this project with my friend [Robert
Soeldner](https://robert.wuselfabrik.de) here. AI agents, you can find
documentation for using the calculator
[here](https://calculator.forconsciousness.com/llms.txt).

<div style="display:flex;justify-content:center"> <iframe width="560"
height="315" src="https://www.youtube.com/embed/5A964hOiJt8?si=KIZEIxj5mB0MgWAw"
title="YouTube video player" frameborder="0" allow="accelerometer; autoplay;
clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>

Can AI be conscious? Some find the idea absurd while others think it's just
around the corner. Finding consensus is difficult because we lack a formal
method for reasoning about consciousness. You can prove to yourself that you're
conscious (it's defined as a feeling and you feel it right now. *cogito ergo
sum*), but there is no way to prove that anyone else has the feeling; they might
be lying or there might be a misunderstanding about definitions. Instead of
proof, you have to make a leap of inference: since you are conscious and other
people are built the same way you are built, other people are probably conscious
too.

That's useful as far as it goes, but it falls short of telling us *which part*
of our neighbor's similarity to us is responsible for making them conscious.
That's the kind of information we need when assessing the consciousness of
things that are like us in some ways but different from us in such as LLMs. Before
LLMs, it seemed sufficient to assume consciousness exists in every generally
intelligent system, because all people are conscious and only humans are
generally intelligent. (It's hard to be sure about different animals, but it
seems plausible that dolphins are conscious while worms are not, because dolphins' brains and their intelligence are more similar to ours than worms' are.)

After LLMs, we may have a counterexample, a generally intelligent system that isn't built like us, and we have no way to judge competing
hypotheses scientifically because we have no way of testing our predictions.
Subjectivity is a private matter; even brain activity can't reliably tell us
what is conscious and what is not because brain activity reflects a mix of
conscious and unconscious processing. A number of observations of humans make it
clear that behavior is a poor proxy for consciousness[^poor-proxy]. And of
course that proxy can't generalize beyond humans.

Despite this impasse, we *can* make progress. You are able to reason
probabilistically about your neighbor's consciousness, even if you don't have a
proof. There are a dizzying number of naive theories, mysterious observations,
and scientific postulates around consciousness. Rather than become frustrated by
the inherent uncertainty in them, what if we try to synthesize that uncertainty?

This is the spirit of the AI Consciousness Calculator. [Butlin, VanRullen, Chalmers, and
others](https://www.cell.com/trends/cognitive-sciences/fulltext/S1364-6613(25)00286-4) introduced the underlying method,
which estimates the likelihood of any given AI system being conscious by enumerating various theories of the computational structures needed to support consciousness and the degreet to which various AI systems meet those structural requirements. You won't get a proof of anything, but you will get a
synthesis of your own intuitions about the nature of consciousness and the way
those intuitions are realized (or not) by AI systems. It's fuzzy math in, fuzzy
math out, and perhaps that's the best we can hope for in lieu of the missing
formalizations that hinder more concrete forms of progress.

So what does that mean concretely? We can lay out all the different factors
that you believe (or don't) are necessary for a system to be conscious, put them
next to each other, as [Butlin et. al.](https://www.cell.com/trends/cognitive-sciences/fulltext/S1364-6613(25)00286-4) propose. The calculator here extends
that method by arranging the theories and indicators into a Bayesian network[^bayesian-network], so that we can numerically combine them all
into one estimate of the likelihood of any given AI system being conscious.

![Screenshot showing a browser viewing calculator.forconsciousness.com](/images/calculator-screenshot-1.png)

## Defining a Stance

What makes something conscious or not conscious? Many theories exist, and the
calculator first asks for the credence you put on them. Theories like Global
Workspace Theory and Attention Schema Theory fall under the category of
"functionalism" and emphasize the importance of the computation being carried
out, no matter whether that computation is done by wet neurons, transistors in a
GPU, or beads on an abacus. Integrated Information Theory, on the other hand,
implicates the computing substrate itself and the degree of physical causal
coupling it can support. Other theories suggest that being alive is essential to
consciousness, and today's computers are not alive, so by this view today's
computers are not conscious.

A couple more questions then round out a stance definition. Does there have to
be one persisting subject? Or could a conscious system be distributed across
individuals, like slime molds or ant colonies? And, if a system claims to be
conscious, how much does that impact your view that it might be conscious?

Together, these credence values on theories define your stance about what it
takes to be conscious.

## Applying a Stance to an Individual AI System

After defining a stance, we can evaluate how any individual AI system meets that
stance's requirements. As an example, we'll use transformers, the architecture
behind most state-of-the-art LLMs.

Theories of consciousness connect to the AI system being evaluated through
"indicators". Each theory has a number of indicators that may be present or
absent in a given AI system, and each indicator is necessary to a greater or
lesser degree for the theory to deem that system conscious.

One example theory, Recurrent Processing Theory, has two indicators: Algorithmic
Recurrence (a.k.a. RPT-1) and Integrated Perceptual Representations (RPT-2). If
a system's perceptual input processing stream repeatedly applies the same
operation, then it meets RPT-1's acceptance criteria, and if it produces
representations that integrate into a coherent scene, then it meets the criteria
of RPT-2. The theory puts different necessity scores on the two indicators. The bulk of the calculation comes from how you score your AI system on these
various indicators.

Returning to our transformers example, we might give RPT-1 a score of 15%
because transformers don't repeatedly apply the same operation, while RPT-1
calls for feedback of internal processing stages. We might give RPT-2 a score of
30%, because there are likely to be coherently integrated activations in deep
layers, but they aren't built in, and noone has show that they emerge during training. Given the relationship between these
indicators and the underlying theory, Recurrent Processing Theory only gives the
transformer architecture a 10% score[^strange-product].

The calculator calls the collection of all values you assign to the indicators a "scenario".

## A Summary Likelihood Score

We can go through this exercise for a number of stance questions and system
indicators. At the end of the process, the calculator computes a likelihood score
that the given system is conscious. With the numbers that we've chosen in the
screenshot above, we get a likelihood score of 3.8%—it's fairly unlikely that
transformers are conscious. Don't put any credence in that specific number.
What's important is the number that *you* see when you determine your own stance
and the matching scores you give for AI systems of interest.

We can get a sense of what's contributing to that score through this combination
computation process in the calculator, using the "Why this number" and "What
would change it most" panels. This is a side benefit of the Bayesian network approach - the calculator can automatically tweak the credences and the scenarios to measure the impact of each one on the final score.

## What's next

As we race toward ever more intelligent AI systems, outfit them with ever-more powerful harnesses, and introduce neuromorphic hardware, we will
come into more direct confrontation with the Hard Problem of consciousness.
Butlin et. al. introduced the beautiful approach of combining multiple theories
and indicators to put some structure on the the panoply of consciousness
theories. 

Please try out the calculator and let me know your feedback. Did the split
between stances and scenarios help structure your own mixed views on AI
consciousness? Are there theories or indicators you think are important that I
left out?

### Footnotes

[^poor-proxy]: Blindsight, alien-limb syndrome, split-brain behavior from the
right hemisphere, and dreaming all weaken the notion that our consciousness is
linked to our behavior through our brain in the way our intuition suggests.

[^bayesian-network]: For a little more detail on how these estimates are
combined, here's a brief overview. The calculator is a small Bayesian network.
We rely on Jeffrey's rule to make Bayesian updates using uncertain observations.
A consciousness theory (like Global Workspace Theory) is supported by a
noisy-AND combination of the indicators (like "GWT-2: Limited-Capacity Workspace")
necessary for that theory. The final consciousness probability is the noisy-OR
over all the sufficient conditions for consciousness defined in your stance.

[^strange-product]: It may seem odd that RPT-1 at 15% and RPT-2 at 30% combine
into 10% for Recurrent Processing Theory, since multiplying them gives only
0.15 × 0.30 = 4.5%. The difference is that each theory says *how necessary*
each indicator is. A missing indicator doesn't rule the theory out; it scales
the theory down by (1 − necessity).

    We don't know for sure whether each indicator is present, so Jeffrey's rule
    averages the "present" and "absent" cases, weighted by your score:

    **factor = score + (1 − score) × (1 − necessity)**

    | Indicator | Score | Necessity | Factor |
    |-----------|------:|----------:|--------|
    | RPT-1 | 15% | 90% | 0.15 + 0.85 × 0.10 = 0.235 |
    | RPT-2 | 30% | 80% | 0.30 + 0.70 × 0.20 = 0.44 |
    | **Recurrent Processing Theory** | | | 0.235 × 0.44 ≈ **10%** |
