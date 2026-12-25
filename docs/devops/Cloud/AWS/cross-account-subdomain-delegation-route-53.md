---
title: Cross-Account Subdomain Delegation with Amazon Route 53
layout: doc-page
parent: AWS Cloud Platform
parent_url: /docs/devops/Cloud/AWS/
grand_parent: Cloud Projects
grand_parent_url: /docs/devops/Cloud/
nav_order: 7
author: Jatin Sharma
permalink: /docs/devops/Cloud/AWS/cross-account-subdomain-delegation-route-53/
image: /docs/devops/Cloud/AWS/images/cross-account-subdomain-delegation.jpg
description: Step-by-step guide to delegating Route 53 subdomains (dev, qa, stage) from a central Parent AWS account to child AWS accounts using NS records, with architecture diagrams and benefits.
type: how-to
tags:
- devops
- cloud
- aws
- route53
- dns
- multi-account
timestamp: '2026-12-25T15:55:26Z'
---

# Cross-Account Subdomain Delegation with Amazon Route 53

**Amazon Route 53** directs user requests to the right servers by resolving DNS queries. In enterprise organizations using **AWS Organizations**, applications typically live across multiple AWS accounts (for example, `dev`, `qa`, `stage`, and `prod`). Managing every DNS record inside one giant account quickly turns into a bottleneck and security risk.

A cleaner pattern is **cross-account subdomain delegation**:

- The **Parent (DNS) account** owns the root domain hosted zone: **`myapp.com`**.
- Each **child account** (`dev`, `qa`, `stage`) owns and manages its **own subdomain hosted zone**: `dev.myapp.com`, `qa.myapp.com`, and `stage.myapp.com`.

---

## How the Architecture Works

<p align="center">
  <img src="/docs/devops/Cloud/AWS/images/cross-account-subdomain-delegation.jpg" alt="Cross-account Route 53 subdomain delegation from Parent account to Dev, QA, and Stage accounts" width="900">
</p>

---

## Step-by-Step Setup

### Step 1: Create the Root Hosted Zone in the Parent Account

Create a Route 53 hosted zone for **`myapp.com`** in your **Parent DNS account**.

Route 53 automatically generates two records inside this zone:
- **`NS`** (Name Server records)
- **`SOA`** (Start of Authority record)

<p align="center">
  <img src="/docs/devops/Cloud/AWS/images/route53-parent-account.png" alt="Parent AWS account Route 53 hosted zone for myapp.com showing NS and SOA records" width="800">
</p>

{: .tip}
> Use **public hosted zones** if your applications are internet-facing. For internal workloads, use **private hosted zones** and associate them with the correct VPCs.

---

### Step 2: Create a Subdomain Hosted Zone in the Dev Account

Switch to the **Dev AWS account** and create a new Route 53 hosted zone for **`dev.myapp.com`**.

Route 53 generates a fresh set of **`NS`** and **`SOA`** records specifically for `dev.myapp.com`.

Copy the **4 `NS` record values** from this new Dev hosted zone (they look like `ns-xxxx.awsdns-xx.org.`).

<p align="center">
  <img src="/docs/devops/Cloud/AWS/images/route53-dev-account.png" alt="Dev AWS account Route 53 hosted zone for dev.myapp.com showing NS and SOA records" width="800">
</p>

---

### Step 3: Delegate the Subdomain from the Parent Account

Go back to the **Parent DNS account** and open the **`myapp.com`** hosted zone.

1. Click **Create record**.
2. Set **Record name** to `dev` (forming **`dev.myapp.com`**).
3. Set **Record type** to **`NS`**.
4. Paste the **4 `NS` values** you copied from the Dev account's hosted zone (one per line).
5. Save the record.

<p align="center">
  <img src="/docs/devops/Cloud/AWS/images/route53-parent-dev-delegation.jpg" alt="Copying NS records from the Dev child account hosted zone into the Parent account myapp.com hosted zone" width="800">
</p>

{: .note}
> **Only copy `NS` records** to the parent zone. **Do not copy `SOA` records.**

---

### Step 4: Repeat for QA and Stage Accounts

Repeat Steps 2 and 3 for your **`qa`** (`qa.myapp.com`) and **`stage`** (`stage.myapp.com`) AWS accounts.

Once those `NS` delegation records are in place, any DNS query for `*.dev.myapp.com`, `*.qa.myapp.com`, or `*.stage.myapp.com` that reaches the parent zone is automatically forwarded to the matching child account's hosted zone to resolve.

---

## Quick Verification

You can confirm delegation is working right from your terminal:

```bash
dig NS dev.myapp.com +short
```

The returned name servers should match the **4 `NS` records** shown inside the **Dev account's** `dev.myapp.com` hosted zone.

---

## Benefits of Subdomain Delegation

- **Safer root domain control:** Teams own and manage their own subdomain records inside their respective accounts while the root domain stays locked down inside a more secure **Parent account**.
- **Fine-grained access control & monitoring:** Giving each environment its own hosted zone enables precise IAM permissions, auditing, and monitoring per team.
- **Clear environment boundaries:** Separates `dev`, `qa`, and `stage` DNS cleanly with better visibility and zero risk of one environment accidentally breaking another's records.
