---
title: AWS SSO (IAM Identity Center) CLI Configuration Guide
layout: doc-page
parent: AWS Cloud Platform
parent_url: /docs/devops/Cloud/AWS/
grand_parent: Cloud Projects
grand_parent_url: /docs/devops/Cloud/
nav_order: 6
author: Jatin Sharma
permalink: /docs/devops/Cloud/AWS/aws-sso-iam-identity-center-cli-guide/
description: Step-by-step guide to configuring AWS SSO (IAM Identity Center) with AWS CLI v2, setting up multiple account profiles, creating a quick shell alias, and verifying your active identity.
type: how-to
tags:
- devops
- cloud
- aws
- sso
- iam-identity-center
- cli
timestamp: '2026-12-25T15:53:30Z'
---

# AWS SSO (IAM Identity Center) CLI Configuration Guide

Hardcoding long-lived IAM access keys on your laptop is risky and painful to rotate. **AWS SSO (IAM Identity Center)** replaces static keys with short-lived, browser-approved credentials.

This guide walks you through setting up **AWS SSO** with AWS CLI v2 on your local machine so you can log in with a single shortcut command and switch cleanly between accounts and roles.

---

## Prerequisites

- **AWS CLI v2** or higher installed — [Install AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html)
- **AWS SSO (IAM Identity Center)** enabled in your organization
- Your **SSO Start URL** and **SSO Region** from your AWS administrator

---

## Configure AWS SSO

Run the interactive setup wizard:

```bash
aws configure sso
```

You will be prompted to enter the following details:

| Prompt | Description | Example |
| :--- | :--- | :--- |
| **SSO Start URL** | Your organization's SSO portal link | `https://d-xxxxxxxxxx.awsapps.com/start` |
| **SSO Region** | Region where IAM Identity Center is configured | `ap-southeast-1` |
| **SSO Registration Scopes** | Leave the default value | `sso:account:access` |
| **Select AWS Account / Role** | Pick from the accounts and permission sets shown in the CLI | Account ID: `123456789012`, Role: `AdministratorAccess` |
| **Default Region / Output** | Optional default region and output format | Region: `ap-southeast-1`, Output: `json` |
| **Profile Name** | Friendly local name for this profile | `myorg_login` |

---

## Example `~/.aws/config` File

After setup, your `~/.aws/config` file looks similar to this *(account IDs, directory URL, and profile names below are placeholders — replace them with your own)*:

```ini
[profile myorg_login]
sso_start_url = https://d-xxxxxxxxxx.awsapps.com/start
sso_region = ap-southeast-1

[profile myorg_dev]
sso_start_url = https://d-xxxxxxxxxx.awsapps.com/start
sso_region = ap-southeast-1
sso_account_id = 123456789012
sso_role_name = AdministratorAccess
region = ap-southeast-1

[profile myorg_staging]
sso_start_url = https://d-xxxxxxxxxx.awsapps.com/start
sso_region = ap-southeast-1
sso_account_id = 222233334444
sso_role_name = AdministratorAccess
region = ap-southeast-1

[profile myorg_prod]
sso_start_url = https://d-xxxxxxxxxx.awsapps.com/start
sso_region = ap-southeast-1
sso_account_id = 333344445555
sso_role_name = ReadOnlyAccess
region = ap-southeast-1
```

{: .tip}
> **Multi-account tip:** Because all four profiles share the same `sso_start_url` and `sso_region`, logging into one profile authorizes the rest until the SSO session expires.

---

## Log In Using AWS SSO

To authenticate with your login profile:

```bash
aws sso login --profile myorg_login
```

This will:
1. Open your default browser window.
2. Prompt you to approve the CLI authorization request.
3. Cache temporary credentials locally for AWS CLI access.

---

## Create a Quick Shell Shortcut

Typing the full login command every morning gets old fast. Add a short alias to `~/.bashrc` (Bash) or `~/.zshrc` (Zsh):

```bash
alias sso='aws sso login --profile myorg_login'
```

Reload your shell configuration:

```bash
# Bash
source ~/.bashrc

# Zsh
source ~/.zshrc
```

Now whenever your session expires, simply run:

```bash
sso
```

---

## Verify Your Active Identity

Check which AWS account and role are currently active (pass `--profile` or export `AWS_PROFILE` first):

```bash
aws sts get-caller-identity --profile myorg_dev
```

Or switch profiles for your current terminal session:

```bash
export AWS_PROFILE=myorg_dev
aws sts get-caller-identity
```

Example output:

```json
{
  "UserId": "AROAEXAMPLE1234567890:sso-user",
  "Account": "123456789012",
  "Arn": "arn:aws:sts::123456789012:assumed-role/AWSReservedSSO_AdministratorAccess_example/sso-user"
}
```

{: .note}
> If you get an expired token error later, just run `sso` again to refresh your temporary session credentials.

---

## Summary

- **`aws configure sso`** sets up your local SSO profiles cleanly without static IAM keys.
- **`~/.aws/config`** stores your portal URL, region, accounts, and roles.
- **`aws sso login --profile <name>`** (or the **`sso`** alias) refreshes short-lived credentials through your browser.
- **`aws sts get-caller-identity`** confirms which account and role you are acting as.

---

## Related Reading

- [How to Configure AWS MCP in Cursor with AWS SSO, AssumeRole, Multiple Accounts, and Multiple Regions](/docs/devops/Cloud/AWS/How-to-Configure-AWS-MCP-in-Cursor/)
