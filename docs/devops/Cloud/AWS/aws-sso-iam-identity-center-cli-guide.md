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

<div class="mt-card" id="aws-sso-gen" aria-label="Interactive AWS SSO config generator">
  <div class="mt-head">
    <div>
      <span class="mt-eyebrow"><i class="fas fa-terminal" aria-hidden="true"></i> Interactive Tool</span>
      <h3 class="mt-title">Live <code>~/.aws/config</code> Generator</h3>
    </div>
    <span class="mt-badge">100% Local · Private</span>
  </div>

  <div class="mt-grid-3">
    <div class="mt-field">
      <label for="sso-url">SSO Start URL</label>
      <input class="mt-input" id="sso-url" type="url" value="https://d-xxxxxxxxxx.awsapps.com/start" />
    </div>
    <div class="mt-field">
      <label for="sso-region">SSO Region</label>
      <input class="mt-input" id="sso-region" type="text" value="ap-southeast-1" />
    </div>
    <div class="mt-field">
      <label for="sso-login-name">Login Profile Name</label>
      <input class="mt-input" id="sso-login-name" type="text" value="myorg_login" />
    </div>
  </div>

  <div class="mt-acct-list" id="sso-accts"></div>
  <div style="margin-top:10px">
    <button type="button" class="mt-pill" id="sso-add-acct">+ Add account profile</button>
  </div>

  <div class="mt-output-wrap">
    <div class="mt-output-head">
      <span>~/.aws/config</span>
      <button type="button" class="mt-copy-btn" data-copy="sso-out-cfg">Copy config</button>
    </div>
    <pre class="mt-output-pre" id="sso-out-cfg"></pre>
  </div>

  <div class="mt-output-wrap">
    <div class="mt-output-head">
      <span>Quick shell alias (~/.zshrc or ~/.bashrc)</span>
      <button type="button" class="mt-copy-btn" data-copy="sso-out-alias">Copy alias</button>
    </div>
    <pre class="mt-output-pre" id="sso-out-alias"></pre>
  </div>
  <p class="mt-note">Runs completely inside your browser — nothing you type is sent anywhere.</p>
</div>

<script>
(function () {
  var urlEl = document.getElementById('sso-url');
  var regEl = document.getElementById('sso-region');
  var loginEl = document.getElementById('sso-login-name');
  var acctsEl = document.getElementById('sso-accts');
  var outCfg = document.getElementById('sso-out-cfg');
  var outAlias = document.getElementById('sso-out-alias');
  if (!urlEl || !acctsEl) return;

  var accts = [
    { name: 'myorg_dev', id: '123456789012', role: 'AdministratorAccess' },
    { name: 'myorg_prod', id: '333344445555', role: 'ReadOnlyAccess' }
  ];

  function escAttr(s) { return String(s || '').replace(/"/g, '&quot;'); }

  function renderAccts() {
    acctsEl.innerHTML = accts.map(function (a, i) {
      return '<div class="mt-acct-row">' +
        '<input class="mt-input" data-idx="' + i + '" data-k="name" placeholder="Profile name" value="' + escAttr(a.name) + '" />' +
        '<input class="mt-input" data-idx="' + i + '" data-k="id" placeholder="12-digit account ID" value="' + escAttr(a.id) + '" />' +
        '<input class="mt-input" data-idx="' + i + '" data-k="role" placeholder="Role / permission set" value="' + escAttr(a.role) + '" />' +
        '<button type="button" class="mt-rm-btn" data-rm="' + i + '" aria-label="Remove profile">×</button>' +
        '</div>';
    }).join('');
  }

  function renderOut() {
    var u = urlEl.value.trim() || 'https://d-xxxxxxxxxx.awsapps.com/start';
    var r = regEl.value.trim() || 'ap-southeast-1';
    var l = loginEl.value.trim() || 'myorg_login';
    var lines = [
      '[profile ' + l + ']',
      'sso_start_url = ' + u,
      'sso_region = ' + r
    ];
    accts.forEach(function (a) {
      if (!a.name.trim()) return;
      lines.push(
        '',
        '[profile ' + a.name.trim() + ']',
        'sso_start_url = ' + u,
        'sso_region = ' + r,
        'sso_account_id = ' + (a.id.trim() || '123456789012'),
        'sso_role_name = ' + (a.role.trim() || 'AdministratorAccess'),
        'region = ' + r
      );
    });
    outCfg.textContent = lines.join('\n');
    outAlias.textContent =
      "alias sso='aws sso login --profile " + l + "'\n" +
      '# Reload shell: source ~/.zshrc  (or ~/.bashrc)';
  }

  acctsEl.addEventListener('input', function (e) {
    var idx = e.target.dataset.idx;
    var k = e.target.dataset.k;
    if (idx == null || !k) return;
    accts[+idx][k] = e.target.value;
    renderOut();
  });

  acctsEl.addEventListener('click', function (e) {
    var rm = e.target.closest('.mt-rm-btn');
    if (!rm) return;
    accts.splice(+rm.dataset.rm, 1);
    renderAccts();
    renderOut();
  });

  document.getElementById('sso-add-acct').addEventListener('click', function () {
    accts.push({ name: 'myorg_stage', id: '222233334444', role: 'PowerUserAccess' });
    renderAccts();
    renderOut();
  });

  [urlEl, regEl, loginEl].forEach(function (el) { el.addEventListener('input', renderOut); });

  document.querySelectorAll('#aws-sso-gen [data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var target = document.getElementById(b.dataset.copy);
      if (target && navigator.clipboard) navigator.clipboard.writeText(target.textContent);
      var orig = b.textContent;
      b.textContent = 'Copied';
      setTimeout(function () { b.textContent = orig; }, 1400);
    });
  });

  renderAccts();
  renderOut();
})();
</script>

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
