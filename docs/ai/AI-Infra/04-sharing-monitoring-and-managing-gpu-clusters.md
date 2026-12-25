---
title: Sharing, Monitoring & Managing GPU Clusters (MIG, vGPU, DCGM, K8s & Slurm)
layout: doc-page
parent: AI Infra
parent_url: /docs/ai/AI-Infra/
nav_order: 6
author: Jatin Sharma
permalink: /docs/ai/AI-Infra/sharing-monitoring-and-managing-gpu-clusters/
image: /docs/ai/AI-Infra/assets/cuda-gpu-factory-analogy.jpg
description: A simple, practical guide to GPU monitoring (nvidia-smi walkthrough, DCGM, NetQ), GPU sharing decision flowchart (Passthrough, MIG, vGPU, Run:ai), MIG CLI commands, Slurm vs Kubernetes, GPU Operator, BCM, and Fleet Command.
type: concept
tags:
- ai
- mig
- vgpu
- dcgm
- kubernetes
- slurm
- runai
- nca-aiio
timestamp: '2026-12-25T05:16:43Z'
---

# Sharing, Monitoring & Managing GPU Clusters (MIG, vGPU, DCGM, K8s & Slurm)

{: .note}
> **Part 4 of 5 · Plain-English AI Infrastructure Series**  
> **You'll learn:** How to read `nvidia-smi` at a glance, monitor clusters with DCGM, choose between Passthrough/MIG/vGPU/Run:ai, compare Slurm vs. Kubernetes, and fix the two most common GPU setup failures.

GPUs are expensive. Buying them is only half the battle — the real job of AI infrastructure teams is keeping them **healthy**, **busy**, and **fairly shared** across teams.

This guide covers three everyday operations topics in plain English:
1. Checking GPU health and monitoring
2. Sharing one physical GPU safely (Passthrough, MIG, vGPU, and Run:ai)
3. Provisioning, scheduling, and troubleshooting GPU clusters

---

## 1. Checking GPU Health & Monitoring

### `nvidia-smi` — *The Quick Check on One Machine*
`nvidia-smi` (NVIDIA System Management Interface) is your go-to **per-node CLI tool**. Run it on a server to instantly see GPU utilization, memory usage, temperature, power draw, running processes, driver/CUDA versions, and MIG setup.

Here is what a typical output looks like — and **the 5 spots engineers check first**:

```text
+-----------------------------------------------------------------------------+
| NVIDIA-SMI 535.129.03   Driver Version: 535.129.03   CUDA Version: 12.2     |  <-- (1) Driver & CUDA
|-------------------------------+----------------------+----------------------+
| GPU  Name        Persistence-M| Bus-Id        Disp.A | Volatile Uncorr. ECC |  <-- (2) Memory errors
| Fan  Temp  Perf  Pwr:Usage/Cap|         Memory-Usage | GPU-Util  Compute M. |
|   0  NVIDIA H100 80GB...  On  | 00000000:1B:00.0 Off |                    0 |
| N/A   58C    P0   342W / 700W |  64200MiB / 81559MiB |     92%      Default |  <-- (3) Temp, Pwr, VRAM, Util
+-------------------------------+----------------------+----------------------+
| Processes:                                                                  |
|  GPU   GI   CI        PID   Type   Process name                  GPU Memory |
|    0   N/A  N/A     18422      C   python3 train.py                64180MiB |  <-- (4) What's using it
+-----------------------------------------------------------------------------+
```

1. **Driver & CUDA versions:** Make sure your container/framework matches what the host supports.
2. **Volatile Uncorr. ECC:** Anything other than `0` is a red flag for hardware memory errors.
3. **Temp / Power / VRAM / Util:** Is the GPU hot? Nearly out of VRAM? Sitting at `92%` (working hard) or stuck at `10–35%` (likely waiting on CPU data loading or the network)?
4. **Processes (PID):** Shows exactly which job is eating memory — and whether MIG (`GI` / `CI`) is active.

### DCGM — *Real-Time Health Monitoring at Cluster Scale*
`nvidia-smi` is great for one machine. For an entire data center, **DCGM** (Data Center GPU Manager) is NVIDIA's recommended tool for administrators.

It watches GPUs in the background across large-scale deployments for:
- Real-time health monitoring and telemetry (utilization, temperature, power)
- Early hardware faults (overheating, memory errors, bad cables)
- Built-in diagnostics

**DCGM Diagnostics Levels:**
DCGM runs progressively heavier tests covering **compute, memory bandwidth, NVLink, and PCIe**:
- `basic` → `quick` → `medium` → `long`

{: .tip}
> **Common Ops Pattern:** Run a daily **`quick`** DCGM diagnostic during your maintenance window to catch failing GPUs before they crash a multi-day training job.

### DCGM Exporter — *Dashboards & Alerts*
**DCGM Exporter** takes metrics from DCGM and exposes them to **Prometheus**, so you can visualize charts and set alerts in **Grafana**.

### NetQ — *Watching the Network*
While DCGM watches the **GPUs**, **NVIDIA NetQ** focuses on **network monitoring** (switches, links, fabrics).

---

## 2. Sharing GPUs: Passthrough vs MIG vs vGPU vs Run:ai

Not every workload needs an entire 80 GB GPU to itself. Use this quick decision chart to pick the right option:

```mermaid
flowchart TD
    Q1{"One VM needs<br/>100% bare-metal speed?"}
    Q1 -->|Yes| PT["GPU Passthrough<br/>Entire GPU → 1 VM"]
    Q1 -->|No| Q2{"Running VMs / VDI<br/>(VMware, desktops)?"}
    Q2 -->|Yes| VGPU["vGPU (Licensed)<br/>Time-sliced across VMs"]
    Q2 -->|No| Q3{"Need strict hardware<br/>isolation on A100/H100/B200?"}
    Q3 -->|Yes| MIG["MIG (Up to 7 slices)<br/>Own SMs, L2 & HBM"]
    Q3 -->|No| RUNAI["Run:ai on Kubernetes<br/>Pooled quotas & fractional GPUs"]

    style PT fill:#1e293b,stroke:#94a3b8,stroke-width:1.5px,color:#f8fafc
    style VGPU fill:#3b0764,stroke:#a78bfa,stroke-width:1.5px,color:#f8fafc
    style MIG fill:#064e3b,stroke:#76b900,stroke-width:2px,color:#f8fafc
    style RUNAI fill:#0c4a6e,stroke:#38bdf8,stroke-width:2px,color:#f8fafc
```

| Approach | Simple Explanation | Best Use Case | Trade-Off / Key Fact |
| :--- | :--- | :--- | :--- |
| **GPU Passthrough** | Hand the **entire physical GPU** to one VM | Single VM needing full bare-metal training speed | Near bare-metal performance, but **no other VM** can use it |
| **MIG (Multi-Instance GPU)** | Carve one physical GPU into **up to 7 walled-off hardware slices** | Multi-tenant inference, guaranteed QoS, right-sizing small jobs | Strong **hardware-enforced** isolation (own SMs, L2 cache, HBM slice) |
| **vGPU (Virtual GPU)** | Hypervisor **time-slices** a GPU across multiple guest VMs | VDI, virtual desktops, design apps, VMware environments | VM-level isolation; **requires a license** |
| **Run:ai** | Smart GPU pooling on Kubernetes with **quotas, borrowing & fractional slices** | Teams leaving fixed GPU allocations idle while others wait in queues | Reclaims idle GPUs automatically and preempts when owners return |

{: .note}
> **Can MIG and vGPU be combined?**  
> Yes! You can run **vGPU on top of a MIG slice**, giving VMs hardware-isolated slices while still using virtualization workflows.

---

## 3. Deep Dive: Multi-Instance GPU (MIG)

**MIG** partitions supported enterprise GPUs (like A100, H100, H200, B200) into isolated hardware instances. Each instance gets its own dedicated:
- Streaming Multiprocessors (SMs)
- L2 cache
- High Bandwidth Memory (HBM) slice

If one workload crashes inside its MIG slice, **other workloads on the same GPU cannot be affected**.

### How to Check MIG Support via CLI (`nvidia-smi`)

First, enable MIG mode on the target GPU:

```bash
sudo nvidia-smi -i <GPU_ID> -mig 1
```

Then list the supported GPU instance profiles:

```bash
nvidia-smi mig -lgip
```

How to read the output:
- Look at the **`Instances Free/Total`** column. The denominator (**Total**) for the smallest `1g` profile tells you the maximum number of independent GPU instances that card supports.
- Check all valid instance combinations and slot placements with:
  ```bash
  nvidia-smi mig -lgipp
  ```
- Extract the maximum supported count directly in a shell script:
  ```bash
  nvidia-smi mig -lgip | grep "MIG 1g" | awk -F'/' '{print $2}' | awk '{print $1}' | sort -nr | head -n 1
  ```

### Maximum MIG Instances by GPU Model

| GPU Model | Architecture | Max MIG Instances |
| :--- | :--- | :---: |
| **GB300 / B300 / GB200 / B200** | Blackwell | **7** |
| **RTX PRO 6000 Blackwell** (Server / Workstation) | Blackwell | **4** |
| **RTX PRO 5000 / 4500 Blackwell** | Blackwell | **2** |
| **H200 / H100 / H20** | Hopper | **7** |
| **A100 (40GB & 80GB)** | Ampere | **7** |
| **A30** | Ampere | **4** |

### How to Calculate Maximum MIG Instances (The Simple Math)

Every MIG profile is written as **`{X}g.{Y}gb`**:
- **`{X}g`** = number of **compute slices** (SMs) it takes
- **`{Y}gb`** = amount of **GPU memory (VRAM)** it takes

Inside a MIG-capable GPU, the hardware splits into a fixed number of **compute slices** and **memory slices**:

| GPU Example | Total VRAM | Total Compute Slices | Total Memory Slices | Smallest Profile | Max Instances |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **A100 (40 GB)** | 40 GB | **7** | **8** | `1g.5gb` | **7** |
| **A100 / H100 (80 GB)** | 80 GB | **7** | **8** | `1g.10gb` | **7** |
| **A30 (24 GB)** | 24 GB | **4** | **4** | `1g.6gb` | **4** |

**The simple rule:**
1. To find the **absolute maximum number of instances**, divide by the smallest `1g` profile — whichever runs out first (**compute slices** or **memory slices**) sets the limit:
   ```text
   Max Instances (for a profile) = min(Total Compute Slices ÷ X, Total Memory Slices ÷ profile memory slices)
   ```
   On A100/H100 (7 compute slices, 8 memory slices):
   - **`1g.10gb`** on 80 GB → `min(7 ÷ 1, 8 ÷ 1) = min(7, 8) =` **7 instances** *(70 GB used; 1 memory slice / 10 GB left idle because only 7 compute slices exist!)*
   - **`1g.5gb`** on 40 GB → `min(7 ÷ 1, 8 ÷ 1) =` **7 instances** *(35 GB used; 5 GB left idle.)*
   - **`1g.6gb`** on A30 (24 GB) → `min(4 ÷ 1, 4 ÷ 1) =` **4 instances** *(all 24 GB used.)*
2. **Mixing different profile sizes:** Just make sure the **sum of compute slices ≤ total compute slices** and **sum of memory ≤ total VRAM**:
   - **Example (H100/A100 80 GB):** `1 × 3g.40gb` + `2 × 2g.20gb`
     - Compute: `3 + 2 + 2 = 7 / 7` ✅
     - Memory: `40 + 20 + 20 = 80 GB / 80 GB` ✅ *(no wasted VRAM!)*

{: .note}
> **One important catch — placement rules!**  
> Even if the math adds up, MIG requires slices to sit in **contiguous, properly aligned hardware slots** (you can't stitch scattered gaps together). Always double-check valid layouts with **`nvidia-smi mig -lgipp`** before creating instances.

### Two Quick MIG Gotchas to Know
1. **GPU Instances (GI) vs Compute Instances (CI):** The limits above are for **GPU Instances** (each with dedicated memory and SMs). Inside a GI, you can further divide compute units into multiple **Compute Instances** (listed with `nvidia-smi mig -lcip`) that share that GI's memory bandwidth.
2. **Unsupported GPUs:** Consumer cards (**GeForce**) and certain data center inference cards (such as **L4, L40S, or T4**) do **not** support MIG. Running `nvidia-smi mig -lgip` on them returns an error saying MIG is not supported.

---

## 4. How Run:ai Solves the "Idle GPU" Problem

Picture a **16-GPU Kubernetes cluster** split statically across three teams:
- Team A quota: **8 GPUs**
- Team B quota: **4 GPUs**
- Team C quota: **4 GPUs**

Without smart pooling, when Team A goes home for the evening, **8 expensive GPUs sit completely idle** while Team B waits in a queue.

**NVIDIA Run:ai** fixes that with **shared node pools, guaranteed & borrowable quotas, preemption, and fractional GPUs**:
- When **Team A is idle**, Team B automatically bursts past its 4-GPU quota to use **12 GPUs** for a training sweep.
- The exact second **Team A submits a high-priority job**, Run:ai preempts Team B's borrowed GPUs back down to **4** and hands Team A its guaranteed 8 GPUs.
- At the same time, **4 data scientists** can share a single **80 GB GPU** using **0.25 (20 GB) fractional GPU slices** for Jupyter notebooks.

*(Remember: **Run:ai** pools GPUs across teams in Kubernetes; **Fleet Command** manages edge deployments across remote sites.)*

---

## 5. Provisioning, Scheduling & Cluster Operations

Here is how each ops tool fits into a real AI cluster:

```mermaid
flowchart TD
    BCM["Base Command Manager<br/>Sets up bare-metal servers, OS & cluster software"]
    SLURM["Slurm<br/>Queues & schedules large multi-node training jobs"]
    K8S["Kubernetes + GPU Operator<br/>Auto-installs drivers, toolkit, device plugin & metrics"]
    FC["Fleet Command<br/>Manages AI apps across hundreds of remote edge sites"]

    BCM --> SLURM
    BCM --> K8S
    K8S --> FC

    style BCM fill:#1e293b,stroke:#94a3b8,stroke-width:1.5px,color:#f8fafc
    style SLURM fill:#451a03,stroke:#f59e0b,stroke-width:1.5px,color:#f8fafc
    style K8S fill:#0c4a6e,stroke:#38bdf8,stroke-width:2px,color:#f8fafc
    style FC fill:#064e3b,stroke:#76b900,stroke-width:1.5px,color:#f8fafc
```

### Base Command Manager (BCM) — *Day-0 Bare-Metal Setup*
Sets up brand-new servers from empty hardware, installs their OS and cluster software, and watches for broken parts.

### Slurm — *The Giant Training Queue*
**Slurm** (Simple Linux Utility for Resource Management) is a popular cluster scheduler alongside Kubernetes. It automates job scheduling, manages GPU allocation, lines up massive training jobs until **all needed nodes are free together**, and maximizes compute utilization.

### Kubernetes GPU Operator — *Zero Manual Driver Installs*
Normally, setting up GPUs on every Kubernetes node by hand is painful. The **NVIDIA GPU Operator** automatically rolls out and updates everything on every node — no manual SSH needed:
- NVIDIA **driver container**
- NVIDIA **Container Toolkit**
- NVIDIA **device plugin**
- **DCGM Exporter** (Prometheus GPU metrics)
- **GPU Feature Discovery** (adds node labels like `nvidia.com/...`)
- **MIG Manager**

### Slurm vs. Kubernetes — Quick Comparison

| Feature | **Slurm** | **Kubernetes (+ GPU Operator)** |
| :--- | :--- | :--- |
| **Main strength** | Huge, multi-node **batch training** & HPC jobs | Long-running **microservices, APIs & inference** |
| **Scheduling style** | Waits until *all* needed nodes are free, then starts together | Continuously schedules & restarts containers/pods |
| **Typical users** | Research & foundation-model training teams | Platform, MLOps & production serving teams |
| **Used together?** | Yes — many large AI centers run **both** (Slurm for training, K8s for serving) | Same! |

### Fleet Command — *Edge Management From One Screen*
Updates and manages AI apps running across **hundreds of remote locations** (retail stores, factories, clinics) from a single web screen.

---

## 6. Two Classic Troubleshooting Scenarios (Must Know!)

{: .important}
> **Scenario 1: `nvidia-smi` works on the host, but Docker says "no GPU available."**  
> The host driver is already healthy — the gap is between **Docker and the GPU**.  
> - **Most likely missing:** **NVIDIA Container Toolkit** (it exposes GPUs and driver libraries inside containers).

{: .important}
> **Scenario 2: A Kubernetes pod asks for `nvidia.com/gpu: 1`, but stays `Pending` even though the host driver works and a GPU is free.**  
> - **Check:** **NVIDIA device plugin**. The device plugin advertises GPUs to the `kubelet`. Without it, the node reports zero `nvidia.com/gpu` capacity, so the Kubernetes scheduler cannot place the pod.

---

## Quick Self-Check

<details>
<summary><strong>1. `nvidia-smi` works on the host, but Docker sees no GPU. What's missing?</strong></summary>
<p><strong>NVIDIA Container Toolkit</strong> — it bridges Docker/containers and the host GPU driver libraries.</p>
</details>

<details>
<summary><strong>2. Which K8s component advertises `nvidia.com/gpu` resources to the kubelet?</strong></summary>
<p>The <strong>NVIDIA device plugin</strong> (usually deployed automatically by the GPU Operator).</p>
</details>

<details>
<summary><strong>3. Does an L40S or GeForce card support MIG partitioning?</strong></summary>
<p><strong>No.</strong> Consumer cards (GeForce) and certain inference GPUs (L4, L40S, T4) do not support MIG. Enterprise cards like A100, H100, H200, and B200 support up to 7 MIG instances.</p>
</details>

<details>
<summary><strong>4. Which tool watches GPUs vs. which tool watches the network fabric?</strong></summary>
<p><strong>DCGM</strong> monitors GPUs (health, telemetry, diagnostics). <strong>NetQ</strong> monitors the network.</p>
</details>

---

## Series Navigation

- **Previous (Part 3 of 5):** [← AI Data Center Hardware, Networking & Cooling](/docs/ai/AI-Infra/ai-data-center-hardware-and-networking/)
- **Next (Part 5 of 5):** [NVIDIA NCA-AIIO Acronyms & Quick Revision Cheat Sheet →](/docs/ai/AI-Infra/nvidia-nca-aiio-acronyms-and-quick-revision/)
