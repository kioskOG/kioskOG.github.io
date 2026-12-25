---
layout: full-bleed-glass
title: ☁️ Cloud Projects
parent: Devops
nav_order: 6
permalink: /docs/devops/Cloud/
hero_tag: Cloud
hero_title: Cloud Projects
hero_intro: '<p>AWS, GCP, Oracle Cloud, and multi-cloud architecture patterns. IaC,
  cross-cloud identity, workload identity, VPC comparisons, and cost optimization
  guides.</p>

  '
nav_buttons:
- href: /docs/devops/
  label: All DevOps Topics
  icon: fas fa-th-large
- href: /docs/about/contact/
  label: Get in Touch
  icon: fas fa-envelope
type: concept
tags:
- devops
- cloud
timestamp: '2026-06-30T11:56:08Z'
---

<section class="projects-section reveal" aria-labelledby="cloud-gcp">
  <h2 id="cloud-gcp"><span class="ic-badge" aria-hidden="true"><i class="fas fa-globe"></i></span> GCP Projects</h2>

  <article class="project-card card-teal reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">SAP HANA — Save 40L/year</h3>
        <a class="project-open" href="/docs/devops/Cloud/Gcp/Sap-Hana-Problem-Solution/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Architectural solution that saved a client ₹40L/year in SAP HANA cloud costs using GCP.</p>
      <div class="tags">
        <a class="tag" href="/docs/devops/Cloud/Gcp/Sap-Hana-Problem-Solution/">Problem & Architecture</a>
        <a class="tag" href="/docs/devops/Cloud/Gcp/Implementation-SAP-HANA-PCE-Access-via-GCP/">Implementation Guide</a>
      </div>
    </div>
  </article>

  <article class="project-card card-purple reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">Cross-Cloud Identity — GCP ↔ AWS</h3>
        <a class="project-open" href="/docs/devops/Cloud/Gcp/Cross-cloud-identities-between-GCP-and-AWS/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Setting up Workload Identity Federation for cross-cloud identity between GCP and AWS.</p>
      <div class="tags"><span class="tag">GCP</span><span class="tag">AWS</span><span class="tag">OIDC</span><span class="tag">Workload Identity</span></div>
    </div>
  </article>

  <article class="project-card card-gold reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">GKE Workload Identity</h3>
        <a class="project-open" href="/docs/devops/Cloud/Gcp/Accessing-GCS-from-GKE-Pods-using-Workload-Identity/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Accessing GCS and AWS services from GKE pods using Workload Identity without static credentials.</p>
      <div class="tags">
        <a class="tag" href="/docs/devops/Cloud/Gcp/Accessing-GCS-from-GKE-Pods-using-Workload-Identity/">GCS from GKE</a>
        <a class="tag" href="/docs/devops/Cloud/Gcp/Accessing-AWS-Services-from-GKE-using-Workload-Identity-and-Aws-oidc/">AWS from GKE (OIDC)</a>
      </div>
    </div>
  </article>

  <article class="project-card card-coral reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">AWS vs GCP VPC Comparison</h3>
        <a class="project-open" href="/docs/devops/Cloud/Gcp/Aws-and-GCP-vpc-comparision/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Side-by-side comparison of AWS and GCP networking concepts and VPC architecture.</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">GCP</span><span class="tag">VPC</span><span class="tag">Networking</span></div>
    </div>
  </article>
</section>

<section class="projects-section reveal" aria-labelledby="cloud-aws">
  <h2 id="cloud-aws"><span class="ic-badge" aria-hidden="true"><i class="fas fa-cloud"></i></span> AWS Projects</h2>

  <article class="project-card card-orange reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">AWS Firewall Egress Filtering</h3>
        <a class="project-open" href="/docs/devops/Cloud/AWS/aws-firewall/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Implementing AWS Network Firewall for egress traffic filtering and inspection.</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">Firewall</span><span class="tag">Security</span><span class="tag">Egress</span></div>
    </div>
  </article>

  <article class="project-card card-orange reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">How to Configure AWS MCP in Cursor with AWS SSO, AssumeRole, Multiple Accounts, and Multiple Regions</h3>
        <a class="project-open" href="/docs/devops/Cloud/AWS/aws-firewall/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Implementing AWS Network Firewall for egress traffic filtering and inspection.</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">Firewall</span><span class="tag">Security</span><span class="tag">Egress</span></div>
    </div>
  </article>

  <article class="project-card card-orange reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">AWS Private Link End to End</h3>
        <a class="project-open" href="/docs/devops/Cloud/AWS/aws-privateLink-end-to-end/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Implementing AWS Private Link End to End.</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">Private Link</span><span class="tag">Security</span><span class="tag">Egress</span></div>
    </div>
  </article>

  <article class="project-card card-orange reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">AWS Glue zero-ETL integration with Salesforce</h3>
        <a class="project-open" href="/docs/devops/Cloud/AWS/Setting-up-AWS-Glue-zero-ETL-integration-with-Salesforce/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Setting up AWS Glue zero-ETL integration with Salesforce.</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">Glue</span><span class="tag">Zero-ETL</span><span class="tag">Salesforce</span></div>
    </div>
  </article>

  <article class="project-card card-orange reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">AWS SSO (IAM Identity Center) CLI Guide</h3>
        <a class="project-open" href="/docs/devops/Cloud/AWS/aws-sso-iam-identity-center-cli-guide/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Configure AWS SSO (IAM Identity Center) with AWS CLI v2, manage multi-account profiles, add a quick login alias, and verify your identity.</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">SSO</span><span class="tag">IAM</span><span class="tag">CLI</span></div>
    </div>
  </article>

  <article class="project-card card-orange reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">Cross-Account Subdomain Delegation (Route 53)</h3>
        <a class="project-open" href="/docs/devops/Cloud/AWS/cross-account-subdomain-delegation-route-53/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Delegate dev, qa, and stage subdomains from a central parent AWS account to child accounts with Route 53 NS records.</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">Route 53</span><span class="tag">DNS</span><span class="tag">Multi-Account</span></div>
    </div>
  </article>

  <article class="project-card card-orange reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">AWS DynamoDB Cross Account Glue Zero ETL Integration</h3>
        <a class="project-open" href="/docs/devops/Cloud/AWS/AWS-DynamoDB-Cross-Account-Glue-Zero-ETL-Integration/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">AWS DynamoDB Cross Account Glue Zero ETL Integration.</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">Glue</span><span class="tag">Zero-ETL</span><span class="tag">DynamoDB</span></div>
    </div>
  </article>

</section>

<section class="projects-section reveal" aria-labelledby="cloud-iac">
  <h2 id="cloud-iac"><span class="ic-badge" aria-hidden="true"><i class="fas fa-screwdriver-wrench"></i></span> IaC &amp; Multi-Cloud</h2>

  <article class="project-card card-brown reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">Terraform State Locking</h3>
        <a class="project-open" href="/docs/devops/Cloud/tf-state-locking/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Implementing remote state locking for Terraform to prevent concurrent state corruption.</p>
      <div class="tags"><span class="tag">Terraform</span><span class="tag">IaC</span><span class="tag">S3</span><span class="tag">DynamoDB</span></div>
    </div>
  </article>
</section>

<section class="projects-section reveal" aria-labelledby="cloud-azure">
  <h2 id="cloud-azure">Azure</h2>

  <article class="project-card card-green reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">Secure an AWS Application with Microsoft Entra ID OIDC and Group-Based Access Control</h3>
        <a class="project-open" href="/docs/devops/Cloud/Azure/Secure-Application-with-Microsoft-Entra-ID-OIDC/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Secure an AWS Application with Microsoft Entra ID OIDC and Group-Based Access Control</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">Azure</span><span class="tag">OIDC</span><span class="tag">Entra ID</span><span class="tag">Group-Based Access Control</span></div>
    </div>
  </article>
  
  <article class="project-card card-green reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">Connect Claude Code to MCP with Microsoft Entra ID SSO</h3>
        <a class="project-open" href="/docs/devops/Cloud/Azure/SSO-Internal-MCP-Steps/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Connect Claude Code to MCP with Microsoft Entra ID SSO</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">Azure</span><span class="tag">OIDC</span><span class="tag">Entra ID</span><span class="tag">Group-Based Access Control</span></div>
    </div>
  </article>

  <article class="project-card card-green reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">Company SSO for an Internal MCP Server: Entra ID App Roles, Security Groups and Claude Connectors</h3>
        <a class="project-open" href="/docs/devops/Cloud/Azure/SSO-Internal-MCP/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Put an internal MCP server behind company SSO with one Entra ID app registration, app roles, security groups and "assignment required", then connect it from Claude.</p>
      <div class="tags"><span class="tag">AWS</span><span class="tag">Azure</span><span class="tag">OIDC</span><span class="tag">Entra ID</span><span class="tag">Group-Based Access Control</span></div>
    </div>
  </article>


</section>