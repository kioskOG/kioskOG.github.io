---
title: AI Data Center Hardware, Networking & Cooling Explained Simply
layout: doc-page
parent: AI Infra
parent_url: /docs/ai/AI-Infra/
nav_order: 5
author: Jatin Sharma
permalink: /docs/ai/AI-Infra/ai-data-center-hardware-and-networking/
image: /docs/ai/AI-Infra/assets/cpu-vs-gpu-vs-dpu-vs-tpu-vs-lpu-vs-npu.png
description: Plain-English guide to AI data center hardware, power, PUE, air vs liquid cooling, the 4 AI networks, GPU form factors (PCIe vs SXM), DGX/HGX/BasePOD/SuperPOD, GB200 NVL72, NVLink, InfiniBand vs RoCE, SHARP, GPUDirect, and BlueField DPUs.
type: concept
tags:
- ai
- data-center
- networking
- infiniband
- roce
- nvlink
- pue
- nca-aiio
timestamp: '2026-12-25T05:16:43Z'
---

# AI Data Center Hardware, Networking & Cooling Explained Simply

{: .note}
> **Part 3 of 5 · Plain-English AI Infrastructure Series**  
> **You'll learn:** The 4 pillars of an AI data center, how PUE and liquid cooling work, why AI clusters use 4 separate networks, the difference between PCIe/SXM and BasePOD/SuperPOD, and how InfiniBand, RoCE, SHARP, and DPUs move data fast.

Running a handful of GPUs on one server is easy. Running **hundreds or thousands of GPUs** that act like a single brain is a completely different game.

This guide breaks down the hardware, cables, networking, power, and cooling that power modern AI data centers — in plain, simple language.

---

## 1. Inside an AI-Centric Data Center

Every AI-centric data center comes down to **four core pillars**:

1. **Compute** (GPUs, CPUs, DPUs, servers)
2. **Networking** (ultra-fast cables, switches, and NICs connecting servers)
3. **Storage** (feeding huge datasets without starving GPUs — see [NVMe vs NFS vs Distributed vs Parallel File Systems](/docs/ai/AI-Infra/NVMe-vs-NFS-vs-Distributed-vs-Parallel-File-Systems/))
4. **Power supply & cooling systems** (keeping dense, hot racks alive)

And the **two biggest physical constraints** you hit almost immediately are:
- **Electricity** (power availability and delivery)
- **Cooling systems** (getting massive amounts of heat out of the racks)

---

## 2. Power Usage Effectiveness (PUE) & Cooling

Because AI servers draw huge amounts of power, data centers track energy efficiency with one simple ratio: **PUE**.

**Definition:** PUE compares the **total energy** consumed by the entire data center facility (servers + cooling + lighting + power losses) to the energy consumed by the **IT equipment alone** (servers, storage, networking).

```text
          Total Facility Energy
  PUE  =  ─────────────────────
           IT Equipment Energy
```

**Why it matters:**
- It measures how efficiently a data center uses power.
- It guides optimizations in cooling, power distribution, and facility design.

**How to read the number (lower = better & cheaper to run):**
- **1.2** → **Highly efficient**, close to ideal (very little overhead wasted on cooling/power loss).
- **2.0** → **Inefficient** — the building uses *twice* as much total energy as the IT hardware actually needs.

<div class="mt-card" id="pue-calc" aria-label="Interactive PUE and Cooling Cost Estimator">
  <div class="mt-head">
    <div>
      <span class="mt-eyebrow"><i class="fas fa-bolt" aria-hidden="true"></i> Interactive Tool</span>
      <h3 class="mt-title">PUE &amp; Cooling Cost Estimator</h3>
    </div>
    <span class="mt-badge" id="pue-rating">Efficient</span>
  </div>

  <div class="mt-presets">
    <button type="button" class="mt-pill" data-kw="12">1 DGX Node (12 kW)</button>
    <button type="button" class="mt-pill" data-kw="120">1 GB200 NVL72 Rack (120 kW)</button>
    <button type="button" class="mt-pill" data-kw="500">AI Pod (500 kW)</button>
  </div>

  <div class="mt-grid-3" style="margin-bottom:16px">
    <div class="mt-field">
      <label for="pue-kw">IT Load <span id="pue-kw-val">120 kW</span></label>
      <input class="mt-range" id="pue-kw" type="range" min="10" max="2000" step="10" value="120" />
    </div>
    <div class="mt-field">
      <label for="pue-ratio">PUE <span id="pue-ratio-val">1.60</span></label>
      <input class="mt-range" id="pue-ratio" type="range" min="1.05" max="2.50" step="0.05" value="1.60" />
    </div>
    <div class="mt-field">
      <label for="pue-rate">Rate <span id="pue-rate-val">$0.10 / kWh</span></label>
      <input class="mt-range" id="pue-rate" type="range" min="0.04" max="0.30" step="0.01" value="0.10" />
    </div>
  </div>

  <div class="mt-bars">
    <div class="mt-bar-row">
      <div class="mt-bar-meta">
        <span id="pue-split-it">IT Compute: 62.5%</span>
        <span id="pue-split-oh">Cooling &amp; Overhead: 37.5%</span>
      </div>
      <div class="mt-bar-track">
        <div class="mt-bar-fill" id="pue-bar-it" style="width:62.5%"></div>
        <div class="mt-bar-fill is-overhead" id="pue-bar-oh" style="width:37.5%"></div>
      </div>
    </div>
  </div>

  <div class="mt-grid-4">
    <div class="mt-stat">
      <div class="mt-stat-label">Total Facility Load</div>
      <div class="mt-stat-val" id="pue-total-kw">192 kW</div>
      <div class="mt-stat-sub" id="pue-overhead-kw">+72 kW overhead</div>
    </div>
    <div class="mt-stat">
      <div class="mt-stat-label">Annual Power Cost</div>
      <div class="mt-stat-val" id="pue-total-cost">$168,192</div>
      <div class="mt-stat-sub">8,760 hrs / year</div>
    </div>
    <div class="mt-stat">
      <div class="mt-stat-label">Cooling &amp; Overhead</div>
      <div class="mt-stat-val is-accent" id="pue-waste-cost">$63,072</div>
      <div class="mt-stat-sub">non-IT energy / yr</div>
    </div>
    <div class="mt-stat">
      <div class="mt-stat-label">Savings at PUE 1.2</div>
      <div class="mt-stat-val is-accent" id="pue-savings">$42,048</div>
      <div class="mt-stat-sub" id="pue-savings-sub">per year</div>
    </div>
  </div>
</div>

<script>
(function () {
  var kwEl = document.getElementById('pue-kw');
  var pueEl = document.getElementById('pue-ratio');
  var rateEl = document.getElementById('pue-rate');
  if (!kwEl || !pueEl || !rateEl) return;

  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }

  function update() {
    var kw = parseFloat(kwEl.value);
    var pue = parseFloat(pueEl.value);
    var rate = parseFloat(rateEl.value);
    var totalKw = kw * pue;
    var ohKw = totalKw - kw;
    var hrs = 8760;
    var annualTotal = totalKw * hrs * rate;
    var annualWaste = ohKw * hrs * rate;
    var annualAt12 = kw * 1.2 * hrs * rate;
    var savings = Math.max(0, annualTotal - annualAt12);

    var itPct = (1 / pue) * 100;
    var ohPct = 100 - itPct;

    document.getElementById('pue-kw-val').textContent = kw + ' kW';
    document.getElementById('pue-ratio-val').textContent = pue.toFixed(2);
    document.getElementById('pue-rate-val').textContent = '$' + rate.toFixed(2) + ' / kWh';
    document.getElementById('pue-split-it').textContent = 'IT Compute: ' + itPct.toFixed(1) + '%';
    document.getElementById('pue-split-oh').textContent = 'Cooling & Overhead: ' + ohPct.toFixed(1) + '%';
    document.getElementById('pue-bar-it').style.width = itPct.toFixed(1) + '%';
    document.getElementById('pue-bar-oh').style.width = ohPct.toFixed(1) + '%';
    document.getElementById('pue-total-kw').textContent = Math.round(totalKw).toLocaleString('en-US') + ' kW';
    document.getElementById('pue-overhead-kw').textContent = '+' + Math.round(ohKw).toLocaleString('en-US') + ' kW overhead';
    document.getElementById('pue-total-cost').textContent = usd(annualTotal);
    document.getElementById('pue-waste-cost').textContent = usd(annualWaste);
    document.getElementById('pue-savings').textContent = usd(savings);
    document.getElementById('pue-savings-sub').textContent = pue <= 1.2 ? 'Already beating 1.2' : 'if lowered to 1.2';

    var badge = document.getElementById('pue-rating');
    if (pue <= 1.25) { badge.textContent = 'Highly Efficient'; badge.className = 'mt-badge'; }
    else if (pue <= 1.55) { badge.textContent = 'Good'; badge.className = 'mt-badge'; }
    else { badge.textContent = 'Needs Optimization'; badge.className = 'mt-badge is-warn'; }
  }

  kwEl.addEventListener('input', update);
  pueEl.addEventListener('input', update);
  rateEl.addEventListener('input', update);
  document.querySelectorAll('#pue-calc [data-kw]').forEach(function (b) {
    b.addEventListener('click', function () {
      kwEl.value = b.dataset.kw;
      update();
    });
  });
  update();
})();
</script>

### Air Cooling vs. Liquid Cooling

| Cooling Type | How It Works | Best Fit | Trade-Off |
| :--- | :--- | :--- | :--- |
| **Air Cooling** | Fans push cool air through server racks | Standard mainstream servers (e.g., PCIe **L40S**) | Simple and familiar, but struggles with ultra-dense AI racks |
| **RDHx (Rear-Door Heat Exchanger)** | A cooled door mounted on the back of a rack absorbs heat from exhaust air | Upgrading existing data centers without plumbing every chip | Better than plain air; still limited compared to direct liquid |
| **DLC (Direct Liquid Cooling)** | Liquid circulates straight onto cold plates sitting on GPUs/CPUs | Dense training racks like **GB200 NVL72** | Highest heat removal & better PUE, but needs facility plumbing |

- **UPS (Uninterruptible Power Supply):** backup battery power keeping equipment safe during power dips or outages.

---

## 3. Compute: GPU Form Factors & NVIDIA Systems

### PCIe vs SXM — What's the Difference?
- **PCIe** GPUs plug into standard server slots — flexible and common in mainstream air-cooled servers.
- **SXM** (Server PCI Express Module) GPUs mount directly onto an **HGX baseboard** with **NVSwitch**. Compared to PCIe, SXM offers **higher power limits** and **full NVLink connectivity** for maximum training performance.

### Which System Fits Which Need?

| System / GPU | What It Is (In Plain English) | Best Fit |
| :--- | :--- | :--- |
| **L40S** | Universal **PCIe** data center GPU | Inference, fine-tuning, graphics, and visualization in standard **air-cooled** servers |
| **Grace Hopper Superchip** | CPU + GPU connected by **NVLink-C2C** | Chip-to-chip coherent memory link giving much higher bandwidth than PCIe |
| **GB200 NVL72** | Rack-scale system: **72 Blackwell GPUs + 36 Grace CPUs** in one NVLink domain | Liquid-cooled rack where 72 GPUs act like **one giant GPU** via NVLink switches |
| **DGX** | Turnkey AI supercomputing servers (e.g., DGX H100, DGX A100) | Ready-to-deploy full systems straight from NVIDIA |
| **HGX** | Baseboard hardware with SXM GPUs & NVSwitch | Used by cloud providers and OEM server makers |
| **OVX** | Reference architecture for industrial **Omniverse / Digital Twins** | 3D simulation & industrial workloads |
| **DGX BasePOD** | Tested mid-size DGX cluster blueprint | Mid-size clusters using **partner storage & networking** options |
| **DGX SuperPOD** | Pre-designed, pre-wired full-stack AI supercomputer | Large-scale deployments of **hundreds of DGX nodes** covering compute, network, storage & software |

{: .note}
> **Quick Hardware Fact — DGX A100 Networking Cards**  
> A **DGX A100** system includes **8 single-port Mellanox ConnectX-6 VPI cards** (200 Gb/s HDR InfiniBand) for high-speed node clustering and scaling — one dedicated high-speed link per GPU — plus 1 dual-port ConnectX-6 VPI card for Ethernet storage and networking.

### Cloud vs On-Premises GPUs: The Money Question
- **On-premises hardware** = **CapEx (Capital Expenditure):** big upfront purchase cost, *plus* ongoing operating costs like power, cooling, and staff.
- **Pay-as-you-go cloud GPUs** = **OpEx (Operating Expenditure):** no big upfront purchase; you pay as you use.

---

## 4. The 4 Networks Inside an AI Cluster

A real AI data center doesn't dump everything onto one Ethernet cable. It separates traffic into **four purpose-built networks**:

```mermaid
flowchart TD
    NODE["AI GPU Server"]
    N1["1. Compute Fabric<br/>GPU↔GPU training traffic (InfiniBand / Spectrum-X)"]
    N2["2. Storage Network<br/>Reads datasets & writes checkpoints fast"]
    N3["3. In-Band Management<br/>OS, SSH, Kubernetes, Slurm & metrics"]
    N4["4. Out-of-Band (OOB) Management<br/>BMC / IPMI — power cycle & rescue dead nodes"]

    NODE --- N1
    NODE --- N2
    NODE --- N3
    NODE --- N4

    style NODE fill:#0f172a,stroke:#76b900,stroke-width:2px,color:#f8fafc
    style N1 fill:#0c4a6e,stroke:#38bdf8,stroke-width:1.5px,color:#f8fafc
    style N2 fill:#3b0764,stroke:#a78bfa,stroke-width:1.5px,color:#f8fafc
    style N3 fill:#1e293b,stroke:#94a3b8,stroke-width:1.5px,color:#f8fafc
    style N4 fill:#451a03,stroke:#f59e0b,stroke-width:1.5px,color:#f8fafc
```

Keeping these lanes separate stops a giant dataset copy or SSH session from slowing down gradient syncs — and lets you reboot a frozen server over **OOB** even when Linux is completely hung.

---

## 5. Ultra-Fast Cables & AI Networking

Why does the **Compute Fabric** matter so much?

In **data-parallel training across nodes**, every single step requires all GPUs to **combine gradients** — and those gradients can be **as large as the model itself**. That creates the heaviest network load in distributed training. If the network is slow or congested, expensive GPUs just sit around waiting.

```mermaid
flowchart LR
    subgraph SameServer["Inside One Server"]
        G1["GPU 1"] <-->|"NVLink / NVSwitch"| G2["GPU 2"]
    end

    subgraph AcrossRacks["Across Server Racks"]
        S1["Node / Rack A"] <-->|"InfiniBand (Quantum)<br/>or Spectrum-X Ethernet"| S2["Node / Rack B"]
    end

    G2 <-->|"GPUDirect RDMA / Storage<br/>(Bypasses CPU)"| S1

    style G1 fill:#064e3b,stroke:#76b900,stroke-width:1.5px,color:#f8fafc
    style G2 fill:#064e3b,stroke:#76b900,stroke-width:1.5px,color:#f8fafc
    style S1 fill:#0c4a6e,stroke:#38bdf8,stroke-width:1.5px,color:#f8fafc
    style S2 fill:#0c4a6e,stroke:#38bdf8,stroke-width:1.5px,color:#f8fafc
```

### Key Networking Technologies Explained Simply

- **NVLink / NVSwitch:** Connects GPUs *inside the same server* with ultra-fast links so they pass data directly to each other.
- **NVLink-C2C:** The chip-to-chip link in Grace Hopper / Grace Blackwell superchips that lets the CPU and GPU share memory coherently — far faster than PCIe.
- **InfiniBand (Quantum):** Connects *different server racks* over a dedicated, ultra-fast, low-latency network built specifically for massive AI training.
- **Spectrum-X:** Upgrades standard **Ethernet** networking specifically for AI so heavy traffic avoids slowdowns and traffic jams.
- **BlueField DPU / DOCA:** A separate "smart card" (Data Processing Unit) that handles networking, security, and storage tasks so the main server stays free for AI work. **DOCA** is the software framework used to program and manage BlueField DPUs.
- **GPUDirect RDMA / GPUDirect Storage (GDS):** Moves data straight from the network card (or storage drives) into **GPU memory** without stopping at CPU memory first.
- **SHARP:** Adds up / combines training numbers (collective operations like *all-reduce*) **inside the InfiniBand switches on the fly**, instead of bouncing everything back through a server first. That drastically cuts network traffic and speeds up distributed training.

### InfiniBand Speed Ladder (Per Port)

Memorize these numbers — they show up constantly in AI networking specs:

| InfiniBand Generation | Speed per Port | Notes |
| :--- | :--- | :--- |
| **EDR** | **100 Gb/s** | Earlier generation |
| **HDR** | **200 Gb/s** | Used on DGX A100 ConnectX-6 |
| **NDR** | **400 Gb/s** | Delivered by **Quantum-2** switches |
| **XDR** | **800 Gb/s** | Next-gen high speed |
| **GDR** *(IBTA roadmap)* | **1.6 Tb/s** | For a 4X port |
| **LDR** *(IBTA roadmap)* | **3.2 Tb/s** | For a 4X port |

---

## 6. RDMA, RoCE & Fixing Congestion

**RDMA** (Remote Direct Memory Access) lets data move straight from one machine's memory to another's over the network, **bypassing the CPU**.

**RoCE** (RDMA over Converged Ethernet) brings that same CPU-bypassing magic to Ethernet networks.
- It shines most in **CPU-bound scenarios** where high CPU usage would otherwise cap your network bandwidth.
- **The catch:** RoCE does *not* handle high packet loss well — it needs a **reliable, lossless network**.

{: .important}
> **Fixing Packet Loss on a RoCE Network (Memorize These Two!)**  
> If a RoCE network shows **packet loss** and slow training under congestion, configure these **two** mechanisms:  
> 1. **PFC (Priority Flow Control):** temporarily *pauses* selected traffic classes to prevent packet drops when buffers fill up.  
> 2. **ECN (Explicit Congestion Notification):** *signals senders to slow down* early before congestion turns into dropped packets.

---

## Quick Self-Check

<details>
<summary><strong>1. A data center has a PUE of 2.0 vs. 1.2. Which is better and why?</strong></summary>
<p><strong>1.2 is far better.</strong> Lower PUE means less wasted power on cooling/overhead; 2.0 means the facility uses twice as much total power as the IT hardware itself.</p>
</details>

<details>
<summary><strong>2. Which two mechanisms fix packet loss on a congested RoCE network?</strong></summary>
<p><strong>PFC</strong> (Priority Flow Control) and <strong>ECN</strong> (Explicit Congestion Notification).</p>
</details>

<details>
<summary><strong>3. What speed does NDR InfiniBand deliver per port, and which switch family delivers it?</strong></summary>
<p><strong>400 Gb/s</strong>, delivered by <strong>Quantum-2</strong> switches.</p>
</details>

<details>
<summary><strong>4. When would you choose DGX BasePOD over DGX SuperPOD?</strong></summary>
<p>Choose <strong>BasePOD</strong> for a mid-size DGX cluster using partner storage and networking. Choose <strong>SuperPOD</strong> for large-scale turnkey deployments of hundreds of DGX nodes.</p>
</details>

---

## Series Navigation

- **Previous (Part 2 of 5):** [← The NVIDIA AI Software Stack Explained Simply](/docs/ai/AI-Infra/nvidia-ai-software-stack-explained/)
- **Next (Part 4 of 5):** [Sharing, Monitoring & Managing GPU Clusters →](/docs/ai/AI-Infra/sharing-monitoring-and-managing-gpu-clusters/)
