---
layout: full-bleed-glass
title: 🐳 Docker Projects
parent: Devops
nav_order: 1
permalink: /docs/devops/docker/
hero_tag: Docker
hero_title: Docker Projects
hero_intro: '<p>Containerization technology for packaging and running applications
  in isolated environments. Guides cover real-world deployments, VPN setups, auth
  stacks, monitoring, and storage.</p>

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
- docker
timestamp: '2026-04-16T18:17:09Z'
---

<section class="projects-section reveal" aria-labelledby="docker-guides">
  <h2 id="docker-guides"><span class="ic-badge" aria-hidden="true"><i class="fas fa-book-open"></i></span> Available Guides</h2>

  {% assign docker_guides = site.pages | where: "parent", "Docker Projects" | sort: "nav_order" | reverse %}
  {% assign card_colors = "card-coral,card-teal,card-gold,card-purple,card-orange,card-red" | split: "," %}
  <div class="bento-projects-grid">
    {% for g in docker_guides %}
      {% assign color_idx = forloop.index0 | modulo: card_colors.size %}
      {% assign words = g.content | strip_html | number_of_words %}
      {% assign mins = words | divided_by: 200 %}
      {% if mins < 1 %}{% assign mins = 1 %}{% endif %}
    <article class="project-card {{ card_colors[color_idx] }} reveal">
      <div class="card-link">
        <div class="project-head">
          <h3 class="project-title">{{ g.title }}</h3>
          <a class="project-open" href="{{ g.url | relative_url }}">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
        </div>
        <p class="project-desc">{{ g.description | default: g.title }}</p>
        {% if g.tags and g.tags.size > 0 %}
        <div class="tags">
          {% for t in g.tags limit:4 %}
          <span class="tag">{{ t }}</span>
          {% endfor %}
        </div>
        {% endif %}
        <div class="project-meta-row">
          <span><i class="fas fa-clock" aria-hidden="true"></i> {{ mins }} min read</span>
          {% if g.timestamp %}
          <span><i class="fas fa-calendar-alt" aria-hidden="true"></i> {{ g.timestamp | date: "%b %-d, %Y" }}</span>
          {% endif %}
        </div>
      </div>
    </article>
    {% endfor %}
  </div>

</section>
