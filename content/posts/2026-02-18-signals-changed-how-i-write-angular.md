---
title: Signals changed how I write Angular
date: 2026-02-18
tags: [angular, signals, state]
excerpt: Moving a real feature from observables to signals removed more code than it added, and made the remaining code easier to defend in review.
---

Most Angular state I have written over the years was a stream. That was the right
answer for a long time, and for genuinely asynchronous work it still is. But a lot
of component state was never asynchronous. It was a value that changed, and a
template that needed to know.

## What actually improved

The first thing I noticed was how much plumbing disappeared. No subscription
management, no `async` pipe on values that were never asynchronous in the first
place, and no manual change detection nudges.

The second was derived state. A `computed` is honest about what it depends on. A
field that was quietly recalculated in three places becomes one expression with
one dependency list, and the compiler keeps me honest about the rest.

## What did not change

Signals are not a replacement for RxJS. Anything with time in it — debouncing,
retries, cancellation, a websocket — is still a stream, and pretending otherwise
produces worse code than the version it replaced.

The rule I settled on: if the value has a current answer, it is a signal. If the
value is a sequence of answers over time, it is a stream.
