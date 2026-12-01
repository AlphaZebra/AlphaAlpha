---
title: "Slots to Slotfill, Callbacks to Call"
slug: "slots-to-slotfill-callbacks-to-call"
description: "So, one key challenge to tackle is managing changes to individual PeakZebra deployments without creating variants that can’t be merged back together. My…"
date: "2024-12-09T13:53:04"
author: "robert"
tags: ["Build in Public","WordPress","WP DevOps"]
---

So, one key challenge to tackle is [managing changes](/the-wordpress-version-control-divide/) to individual PeakZebra deployments without creating variants that can’t be merged back together.

My initial thought was the WordPress slotfill capability, probably because I was aware of it but didn’t know all that much about it. I did a little poking around, enough to realize that it’s only relevant in React contexts. In other words, could well be relevant to situations where blocks are going to be rendered, but otherwise not the droids we’re looking for.

## Single file of truth

So we’ll get back to slotfill at some later date when other more pressing versions of the broader problem have been worked out.

So, an initial thought is that, if at all possible, per-client changes to PeakZebra’s base deployment should be stored in separate files, perhaps with there being one agreed-upon file that is always included and executed on every deployment. Think of it as a kind of functions.php file, but for PeakZebra plugins, not themes.

Given the [SaaS nature of PeakZebra](/another-side-of-wordpress-saas/), one could even contemplate just putting client-specific stuff in the actual functions.php file, but that seems like a potential long-term creator of problems.

So the current approach is a file called client.php that will primarily register and hold the code for a bunch of PeakZebra specific callbacks.

## But which callbacks?

So far, I’ve used the facility that’s build into WordPress core for this, but I suspect I really need the callback functions to have an option to completely replace a function within PeakZebra. This of course creates its own problems (how does the replacement function keep synched with code it’s taken over but that has changed in the original version since it was carved away?

One potentially nice benefit of routing everything through client.php is that, for the foreseeable future, each client’s version can be stored as a unique branch in a single git archive. That should be acceptably performant (and it’s performance during dev, so it’s not about top performance in any case) up through several thousand clients, at which point the client.php files may need to live in their own database.

So each client’s series of modifications, at least in actual code (as opposed to configuration and content changes) will be stored throughout its revision history and always retrievable by branch.

This leaves, for another day, a whole lot of questions about which hooks are needed, and so on. We’ll get there.
