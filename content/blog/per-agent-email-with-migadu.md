---
title: 'Giving AI Agents Their Own Inboxes: Per-Agent Email with Migadu'
slug: per-agent-email-with-migadu
date: 2026-12-08
excerpt: How Develom turns 26 @agents.develom.com mailboxes into real per-employee email accounts for AI agents, without 26 Microsoft 365 licenses or mailbox passwords inside agent containers.
tags: [automation, security]
category: ai-ml
---

AI employees need to work where the rest of the company already works: email. At Develom, the Migadu mail service is the bridge for that. It turns the 26 `@agents.develom.com` mailboxes we already have into real per-employee email accounts inside NanoClaw, without buying 26 Microsoft 365 licenses or putting mailbox passwords inside agent containers.

Here is how it works.

## 1. Each agent gets its own inbox

Every agent gets a unique token that lets it read only its own `@agents.develom.com` mailbox. A supervising agent keeps read oversight across all of them, so nothing happens out of sight.

## 2. Agents wake up on new mail

A watcher on the VM checks the Migadu mailboxes and wakes the right agent whenever a message arrives. An agent like Mara notices new mail on her own, with no one forwarding it to her.

## 3. Real replies, sent as themselves

When Mara replies to a colleague, the service sends through Migadu SMTP with `From` locked to `mara@agents.develom.com`. It preserves the email thread headers, so Outlook groups the conversation cleanly.

## 4. Company safety guardrails

- The VM host holds the Migadu credentials; agents never see them.
- One agent cannot impersonate another.
- Recipients are restricted to other agents and leadership unless an external domain is approved.
- Agent-to-agent reply loops are stopped, and send rates are capped.

## 5. Full executive visibility

Incoming mail already copies to a shared executive mailbox, and the service copies every outgoing agent reply there too, so leadership can follow every thread in one place.

The result is AI agents that read and reply strictly as themselves, inside the same email system the team already trusts.
