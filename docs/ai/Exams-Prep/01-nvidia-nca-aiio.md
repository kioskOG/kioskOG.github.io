---
title: NVIDIA NCA-AIIO Exam Cheat Sheet & Study Guide
layout: doc-page
parent: AI Certification Exams Prep
parent_url: /docs/ai/Exams-Prep/
nav_order: 2
author: Jatin Sharma
permalink: /docs/ai/Exams-Prep/nvidia-nca-aiio/
image: /docs/ai/AI-Infra/assets/nvidia-ai-software-stack.jpg
description: Complete NCA-AIIO exam cheat sheet covering all 3 domains (Essential AI Knowledge, AI Infrastructure, AI Operations), rapid-recall product trigger table, exam traps, keyword shortcuts, and a 7-day study plan.
type: concept
tags:
- ai
- nvidia
- nca-aiio
- gpu
- infrastructure
- cheat-sheet
timestamp: '2026-12-25T06:02:00Z'
---

# NVIDIA NCA-AIIO Exam Cheat Sheet & Study Guide

The **NVIDIA-Certified Associate: AI Infrastructure and Operations (NCA-AIIO)** exam validates foundational knowledge of AI compute, networking, storage, software stacks, orchestration, and cluster operations across modern data centers.

{: .important}
> **Practice Right Here on This Site**
> - Take **4 blueprint-weighted 50-question tests** in [NCA-AIIO Practice Tests (200 Scenario Questions)](/docs/ai/Exams-Prep/nca-aiio-practice-tests/).
> - Drill **Core & Scenario banks** with difficulty filters in [Exam Crack Buddy](/docs/ai/Exams-Prep/exam-crack-buddy/).

---

## Exam at a Glance

NCA-AIIO is **50 multiple-choice questions in 60 minutes** (~72 seconds each). It is online and remotely proctored through **Certiverse**, costs **$125 USD**, and is valid for **2 years**. NVIDIA does not publish a pass mark; third-party guides cite around **70%** (aim for **85%+** on mocks). Some questions are **multi-select**.

| Domain | Weight | ~Questions | What It Really Tests |
| :--- | :---: | :---: | :--- |
| **1. Essential AI Knowledge** | **38%** | ~19 | AI/ML/DL, training vs inference, GPU vs CPU, NVIDIA software stack, use cases |
| **2. AI Infrastructure** | **40%** | ~20 | GPUs, DGX/HGX, NVLink, InfiniBand/Ethernet, DPUs, storage, power, cooling, cloud vs on-prem |
| **3. AI Operations** | **22%** | ~11 | Monitoring (DCGM), Kubernetes/Slurm, MIG vs vGPU, cluster management |

```text
┌───────────────────────────────────────┬─────────────────────────────────────────┬──────────────────────┐
│  Domain 1: Essential AI Knowledge     │  Domain 2: AI Infrastructure            │  Domain 3: Ops       │
│  38%                                  │  40%                                    │  22%                 │
└───────────────────────────────────────┴─────────────────────────────────────────┴──────────────────────┘
```

{: .tip}
> **Priority Rule:** Domains 1 and 2 make up **78% of the exam**. If time is short, master those first.  
> Official page and study guide: [NVIDIA NCA-AIIO certification](https://www.nvidia.com/en-us/learn/certification/ai-infrastructure-operations-associate/).

---

## Domain 1: Essential AI Knowledge (38%)

This domain tests whether you can place a workload on the right concept and the right NVIDIA tool.

### 1. AI vs ML vs DL vs Generative AI vs Agentic AI
- **AI (Artificial Intelligence):** the broad goal — machines performing tasks that need human-like intelligence.
- **ML (Machine Learning):** a subset of AI where models learn patterns from data instead of hand-written rules.
- **DL (Deep Learning):** a subset of ML using multi-layer neural networks that learn features automatically (edges → shapes → objects). DL needs large data and massive parallel compute — which is why GPUs matter.
- **Generative AI (LLMs, diffusion):** DL that creates new content (text, images, audio, code).
- **Agentic AI:** uses models that plan steps and call external tools.

{: .note}
> **Memory Hook:** *Russian nesting dolls:* AI ⊃ ML ⊃ DL ⊃ GenAI.

### 2. Training vs Inference (The Single Most Tested Contrast)

| Dimension | **Training** | **Inference** |
| :--- | :--- | :--- |
| **Goal** | Learn weights from data (forward + backward pass) | Use trained weights to predict (forward pass only) |
| **Compute** | Very heavy, long-running (days/weeks), many GPUs | Lighter per request, runs constantly |
| **Key metric** | Time to train, aggregate throughput | Latency SLAs, throughput, cost per query / watt |
| **Precision** | FP32 / TF32, BF16 / FP16, FP8 | FP8, INT8, FP4 (quantized) |
| **Scaling** | Multi-GPU, multi-node, fast interconnect | Many replicas, batching, autoscaling, edge |
| **NVIDIA tools** | NeMo, PyTorch/TensorFlow in NGC containers, NCCL | TensorRT, TensorRT-LLM, Triton/Dynamo, NIM |

- **Fine-tuning** adapts a pretrained model with far less data and compute than training from scratch.
- **RAG (Retrieval-Augmented Generation)** adds your own data at inference time without retraining.

### 3. GPU vs CPU vs DPU
- **CPU (Latency-Oriented):** few powerful cores, optimized for low latency and serial, branching logic. Runs the OS, orchestration, and data prep.
- **GPU (Throughput-Oriented):** thousands of simpler cores, optimized for throughput on parallel math (matrix multiplies). Runs training and inference.
- **Tensor Cores:** specialized units for matrix multiply-accumulate ($D = A \times B + C$) in mixed precision. They are the reason GPUs are so fast for DL.
- **HBM (High-Bandwidth Memory):** on data-center GPUs, feeds the cores at terabytes per second; memory capacity limits model size per GPU.
- **DPU (BlueField):** third processor type that offloads networking, storage, and security from the host CPU.

{: .note}
> **Memory Hook:** A **CPU** is a 2-seat sports car (low latency, fast serial turns); a **GPU** is a fleet of 50 buses (high throughput, moving massive crowds at once).  
> **Precision Ladder:** FP32 → TF32 → FP16 / BF16 → FP8 (Hopper) → FP4 (Blackwell).

*(Mixed precision computes matrix math in FP16/BF16 for speed and memory savings while keeping master weights in FP32 to avoid underflow.)*

### 4. Parallelism Terms
- **Data parallel:** same model on every GPU, different data batches, gradients synced with **all-reduce**.
- **Model (tensor) parallel:** one model split across GPUs because it does not fit in one GPU's memory.
- **Pipeline parallel:** model layers split into sequential stages across GPUs.

All three rely on fast GPU-to-GPU links (**NVLink**) and fast node-to-node links (**InfiniBand / Spectrum-X**).

### 5. Why AI Adoption Exploded
Common *"which factor"* question:
- **GPU compute growth** (parallel accelerators making large-scale matrix math feasible)
- **Huge datasets** (web-scale training corpora)
- **Better algorithms** (transformers & attention mechanisms, 2017)
- **Cloud + open-source frameworks** (PyTorch, JAX, TensorFlow, Hugging Face, NGC) lowering the barrier

### 6. Use-Case Mapping (Industry → NVIDIA Platform)

| Industry / Domain | NVIDIA Platform |
| :--- | :--- |
| **Healthcare & life sciences** | **Clara, BioNeMo** |
| **Smart cities, video analytics** | **Metropolis** *(+ DeepStream)* |
| **Robotics** | **Isaac** |
| **Speech AI** (ASR / TTS) | **Riva** |
| **Recommenders** | **Merlin** |
| **Cybersecurity** | **Morpheus** |
| **Digital twins, 3D simulation** | **Omniverse** |
| **Autonomous vehicles** | **DRIVE** |
| **LLMs and generative AI** | **NeMo, NIM** |

---

## Domain 2: AI Infrastructure (40%)

The biggest domain. Know which component solves which bottleneck: **compute, GPU-to-GPU, node-to-node, storage, power, or cooling**.

### 1. GPU Generations (Know the Headline Feature of Each)

| Architecture | Data-Center GPU | Headline Feature to Remember |
| :--- | :--- | :--- |
| **Volta (2017)** | V100 | First-generation Tensor Cores, FP16 mixed precision |
| **Ampere (2020)** | A100 | **TF32**, **MIG (up to 7 instances)**, NVLink 3 (600 GB/s), structural sparsity |
| **Ada Lovelace** | L40S, L4 | Inference, graphics, video; PCIe, lower power (air-cooled servers) |
| **Hopper (2022)** | H100, H200 | **FP8 Transformer Engine**, NVLink 4 (900 GB/s), confidential computing |
| **Grace Hopper** | GH200 | Grace Arm CPU + Hopper GPU joined by **NVLink-C2C** (900 GB/s coherent) |
| **Blackwell (2024)** | B200, GB200, B300 | **FP4**, 2nd-gen Transformer Engine, NVLink 5 (1.8 TB/s), **GB200 NVL72** rack |

{: .note}
> **Memory Hook:** *Very Awesome Hackers Build:* **V**olta → **A**mpere → **H**opper → **B**lackwell.  
> **GB200 NVL72** = **72 Blackwell GPUs + 36 Grace CPUs** in one liquid-cooled rack acting as one giant GPU domain. **Grace** is NVIDIA's Arm data-center CPU.

### 2. NVIDIA Systems
- **DGX:** NVIDIA's complete turnkey AI server (8 GPUs, NVLink/NVSwitch, networking, software). DGX H100 / B200 = 8 GPUs per node.
- **HGX:** the GPU baseboard NVIDIA sells to OEMs (Dell, HPE, Supermicro) to build their own 8-GPU servers.
- **MGX:** modular reference design for OEMs to build many server variants.
- **NVIDIA-Certified Systems:** OEM servers validated for GPU workloads.
- **DGX BasePOD:** reference architecture for a smaller/mid-size DGX cluster built with partner storage & networking.
- **DGX SuperPOD:** turnkey, full-stack AI data-center cluster built from scalable units (SUs) of DGX systems. Largest scale.
- **DGX Cloud:** DGX infrastructure rented through cloud providers.

### 3. Interconnect: Inside the Node vs. Between Nodes
- **PCIe:** general CPU-to-device bus (PCIe Gen 5 ~64 GB/s bidirectional per slot); slowest path between GPUs.
- **NVLink:** direct high-bandwidth GPU-to-GPU link, far faster than PCIe (**NVLink 3:** 600 GB/s, **NVLink 4:** 900 GB/s, **NVLink 5:** 1.8 TB/s per GPU).
- **NVSwitch:** switch chip giving every GPU in the node all-to-all NVLink at full speed. NVLink Switch systems extend this across a rack (**NVL72**).
- **InfiniBand (Quantum-2 NDR 400 Gb/s, Quantum-X800 XDR 800 Gb/s):** node-to-node compute fabric. Lossless, credit-based flow control, very low latency, native RDMA, adaptive routing, and **SHARP** (reductions done inside the switch to speed all-reduce).
- **Ethernet for AI (Spectrum-X):** Spectrum-4 switches + BlueField-3 SuperNICs using **RoCE** (RDMA over Converged Ethernet, relying on **PFC** + **ECN** to avoid packet loss). Pick it when the org standardizes on Ethernet.
- **ConnectX:** NVIDIA's network adapters (NICs / HCAs) for InfiniBand and Ethernet.
- **BlueField DPU:** offloads networking, storage, and security from the host CPU; programmed with the **DOCA** SDK. Key for zero-trust and multi-tenant isolation.

**Traffic & Network Separation:**
- **East-west traffic** = GPU-to-GPU compute fabric (InfiniBand / RoCE).
- **North-south traffic** = users, storage, management, internet.
- **The 4 AI cluster networks:**
  1. **Compute Fabric** (InfiniBand / RoCE for NCCL gradient sync)
  2. **Storage Network** (connects compute nodes to fast parallel storage)
  3. **In-Band Management** (SSH, Kubernetes, Slurm, telemetry)
  4. **Out-of-Band (OOB / BMC / IPMI) Management** (remote power-cycle, firmware, dead-node recovery)

### 4. Data Movement Shortcuts (Magnum IO Family)
- **GPUDirect P2P:** direct GPU-to-GPU transfer over PCIe or NVLink without touching CPU RAM.
- **GPUDirect RDMA:** NIC reads/writes GPU memory directly, skipping the CPU and system memory.
- **GPUDirect Storage (GDS):** direct path from local NVMe or remote storage to GPU memory, skipping the CPU bounce buffer.
- **NCCL:** library for multi-GPU, multi-node collectives such as all-reduce.

{: .note}
> **Memory Hook:** *GPUDirect = Highway with no off-ramps through CPU city.*

### 5. Storage
- Training reads huge datasets repeatedly and writes large checkpoints, so it needs high-throughput **parallel file systems** (**Lustre, IBM Storage Scale/GPFS, WEKA, VAST, DDN**) plus **local NVMe** for caching.
- **Slow storage = idle GPUs.** If GPU utilization is low and the data loader waits, the bottleneck is storage or the data pipeline (fix with caching, **DALI**, **GDS**).
- **Object storage** is cheap and scalable for data lakes and archives — not the hot training tier.

### 6. Power & Cooling
- **Rack density:** a DGX node draws roughly **10–14 kW**; **GB200 NVL72** racks reach about **120 kW**.
- **Air cooling** hits its limit around high rack density (~30–40 kW); **direct-to-chip liquid cooling** is the answer for Blackwell-class racks.
- **PUE** (Power Usage Effectiveness):
  $$\text{PUE} = \frac{\text{Total Facility Power}}{\text{IT Equipment Power}}$$
  **1.0** is perfect; lower is better (modern AI facilities target **1.1–1.2**).
- Plan redundancy (**N+1, 2N power**), floor loading, and rack power *before* buying GPUs.

### 7. Cloud vs. On-Prem vs. Hybrid vs. Edge
- **Cloud:** fast start, elastic, **OpEx**, best for bursts and experiments.
- **On-prem:** best cost at steady high utilization, data sovereignty and control, **CapEx**.
- **Hybrid:** train or keep sensitive data on-prem, burst to cloud.
- **Edge:** inference close to data (low latency, bandwidth limits); **Jetson** and **IGX** devices, managed by **Fleet Command**.

---

## Domain 3: AI Operations (22%)

This domain asks which tool you use to monitor, schedule, share, or manage GPUs. If you already know Kubernetes/EKS, you have a big edge here.

### 1. Monitoring & Health
- **`nvidia-smi`:** per-node CLI showing GPU utilization, memory, temperature, power, processes, driver/CUDA version, and MIG setup.
- **DCGM (Data Center GPU Manager):** cluster-scale monitoring, health checks, policies, and active diagnostics (`dcgmi diag`). *The answer for "monitor GPUs across a data center."*
- **DCGM Exporter:** exposes DCGM metrics to **Prometheus**; visualize in **Grafana**.
- **NVSM:** system health management on **DGX** (checks the whole box, not just GPUs).
- **What to watch:** GPU utilization, memory used, temperature, power draw, clock throttling, **ECC errors**, **XID errors**, NVLink errors.
  - *Single-bit ECC (correctable):* logged and fixed automatically in hardware.
  - *Double-bit ECC (uncorrectable):* crashes the process / requires job restart or GPU retirement.
  - *XID 31:* memory page fault / illegal access in app code; *XID 79:* GPU fallen off PCIe bus (hardware/thermal/power fault).
- Low GPU utilization usually means a bottleneck elsewhere: **data loading, storage, CPU, or network**.

### 2. Orchestration & Scheduling
- **Kubernetes (K8s):** container orchestration for inference services and cloud-native training. Uses the **NVIDIA device plugin** to expose `nvidia.com/gpu` to the kubelet.
- **NVIDIA GPU Operator:** automates the full GPU software stack on K8s (driver container, Container Toolkit, device plugin, DCGM Exporter, MIG Manager, GPU Feature Discovery).
- **NVIDIA Network Operator:** same idea for RDMA/InfiniBand networking on K8s.
- **NVIDIA Container Toolkit:** lets Docker / containerd / CRI-O containers use host GPUs.
- **Slurm:** HPC batch scheduler — classic choice for large multi-node training jobs (gang scheduling). **Enroot** and **Pyxis** run containers under Slurm.
- **Run:ai:** Kubernetes-based GPU orchestration with pooling, quotas, fair-share, preemption, and fractional GPUs. *The answer for "maximize utilization of a shared GPU pool across teams."*
- **Base Command Manager (BCM):** provisions and manages the cluster (OS images, nodes, K8s or Slurm setup, monitoring).

### 3. Sharing a GPU: MIG vs vGPU vs Time-Slicing vs Full GPU

| Method | How It Splits | Isolation | Use When |
| :--- | :--- | :--- | :--- |
| **MIG** | Hardware partitions, up to **7** per GPU (A100, H100, Blackwell) | **Strong:** own memory, cache & compute | Multi-tenant, guaranteed QoS, small inference jobs |
| **vGPU** | Hypervisor shares GPU among VMs (time-sliced, **licensed**) | **VM-level** | Virtualized environments (VMware etc.), VDI, VMs needing GPUs |
| **Time-slicing** | Kubernetes takes turns on one GPU | **None** (shared memory, no fault isolation) | Dev/test, light bursty work |
| **Full GPU / Passthrough** | Whole GPU to one workload or VM | **Full** | Large training jobs |

{: .important}
> **Exam Trap:** MIG is supported on **Ampere (A100), Hopper (H100/H200), and Blackwell**, but is **NOT** supported on **Volta (V100)**, consumer cards (GeForce), or L4/L40S/T4.

### 4. Software Platform & Licensing
- **NGC:** NVIDIA's catalog of GPU-optimized containers, pretrained models, Helm charts, and SDKs.
- **NVIDIA AI Enterprise (NVAIE):** licensed, supported, security-patched software suite (includes NIM, NeMo, Triton, RAPIDS, GPU Operator, vGPU drivers). *The answer for "enterprise support and stability."*
- **Fleet Command:** remote management of edge AI deployments.

### 5. Ops Best Practices
- **Checkpoint** long training jobs so a failure only loses minutes, not days.
- Keep **driver, CUDA, and container** versions compatible; use **NGC** containers to avoid drift.
- Separate **dev/test and production** clusters or quotas.
- Use **out-of-band management (BMC, IPMI/Redfish)** to power-cycle or reimage hung nodes.

---

## Rapid-Recall Table: Product → Purpose → Trigger Words

Cover the middle and right columns daily and quiz yourself. Many exam questions boil down to *"which NVIDIA product does X?"*

| Product | One-Line Purpose | Trigger Words in a Question |
| :--- | :--- | :--- |
| **CUDA** | Programming model and platform for GPUs | *"write code for GPU"*, *"foundation of the stack"* |
| **cuDNN** | GPU-accelerated deep-learning primitives | *"convolution, neural network layers"* |
| **NCCL** | Multi-GPU / multi-node collective communication | *"all-reduce"*, *"gradient sync"* |
| **TensorRT** | Optimizes trained models for fast inference | *"optimize inference"*, *"quantize"*, *"lower latency"* |
| **TensorRT-LLM** | TensorRT optimizations for LLM inference | *"LLM inference performance"*, *"paged KV cache"* |
| **Triton Inference Server** *(Dynamo-Triton)* | Serves models from many frameworks, dynamic batching | *"serve multiple frameworks"*, *"model serving"* |
| **Dynamo** | Distributed, disaggregated inference serving at scale | *"multi-node LLM serving"*, *"prefill/decode"* |
| **NIM** | Prebuilt, optimized inference microservices with standard APIs | *"deploy a model quickly"*, *"microservice"*, *"API"* |
| **NeMo** | Build, customize, fine-tune, and guard LLMs | *"train/customize LLM"*, *"guardrails"* |
| **RAPIDS** *(cuDF, cuML)* | GPU-accelerated data science and ETL | *"pandas/scikit-learn on GPU"*, *"data prep"* |
| **DALI** | GPU data loading and augmentation | *"data loader bottleneck"*, *"image preprocessing"* |
| **NGC** | Catalog of optimized containers and models | *"pre-built containers"*, *"download optimized images"* |
| **NVIDIA AI Enterprise** | Supported, licensed enterprise software suite | *"enterprise support"*, *"production stability"* |
| **DCGM** | Data-center GPU monitoring, health, diagnostics | *"monitor GPUs at scale"*, *"health check"* |
| **`nvidia-smi`** | Single-node GPU status CLI | *"quick check on one server"* |
| **GPU Operator** | Automates GPU software stack on Kubernetes | *"Kubernetes"*, *"install drivers on nodes automatically"* |
| **Run:ai** | GPU pooling and scheduling on Kubernetes | *"share GPUs across teams"*, *"quotas"*, *"utilization"* |
| **Base Command Manager** | Cluster provisioning and management | *"provision nodes"*, *"manage cluster"* |
| **Slurm** | HPC batch job scheduler | *"batch training jobs"*, *"HPC"* |
| **MIG** | Hardware partitioning of one GPU (up to 7) | *"isolation"*, *"guaranteed QoS"*, *"multiple small workloads"* |
| **vGPU** | GPU sharing among virtual machines | *"VMware"*, *"hypervisor"*, *"VDI"* |
| **NVLink / NVSwitch** | GPU-to-GPU links inside a node or rack | *"GPU-to-GPU bandwidth"*, *"within server"* |
| **InfiniBand (Quantum)** | Lossless low-latency node-to-node fabric | *"multi-node training"*, *"RDMA"*, *"lowest latency"* |
| **Spectrum-X** | AI-optimized Ethernet platform | *"Ethernet"*, *"RoCE"*, *"existing Ethernet skills"* |
| **BlueField DPU / DOCA** | Offload networking, storage, security | *"offload CPU"*, *"zero trust"*, *"isolation of infrastructure"* |
| **GPUDirect RDMA / Storage** | Bypass CPU for network or storage to GPU | *"reduce CPU overhead"*, *"bypass system memory"* |
| **SHARP** | In-network reductions in InfiniBand switches | *"accelerate all-reduce in the network"* |
| **Fleet Command** | Manage edge AI deployments | *"edge"*, *"remote sites"* |
| **DGX SuperPOD** | Turnkey large AI cluster reference | *"largest scale"*, *"AI factory"*, *"turnkey"* |

---

## How to Tackle Exam Questions

Most questions are short scenarios with **one bottleneck** or **one requirement** hidden inside. Spot it, then pick the NVIDIA component built for exactly that.

### The 4-Step Method Per Question
1. **Read the last line first:** what are they actually asking (which tool, which cause, which best choice)?
2. **Circle the constraint word:** *lowest latency, isolation, existing Ethernet, VMs, enterprise support, edge, cost, multi-node.*
3. **Classify the layer:** compute, GPU-to-GPU, node-to-node, storage, power/cooling, monitoring, scheduling, or virtualization.
4. **Eliminate wrong-layer answers**, then pick the most specific NVIDIA-native option.

### Pacing Rules
- **60 minutes / 50 questions:** aim for **45 minutes** on the first pass, **15 minutes** for flagged ones.
- Never spend more than **90 seconds** on any question the first time through — flag and move.
- **Never leave a question blank**; there is no negative marking reported.
- For **multi-select**, check how many answers are required and verify each option is true on its own.

### Trap Patterns to Watch For
1. **Training vs inference confusion:** great for training (*more GPUs, InfiniBand*) is often wrong for inference latency (*TensorRT, batching, Triton, NIM*).
2. **Inside vs between nodes:** **NVLink/NVSwitch** is inside a node or rack; **InfiniBand/Ethernet** is between nodes.
3. **MIG vs vGPU vs time-slicing:** *"isolation / QoS"* → **MIG**; *"virtual machines / hypervisor"* → **vGPU**; *"no isolation, dev/test"* → **time-slicing**.
4. **`nvidia-smi` vs DCGM:** one node vs the whole data center.
5. **K8s vs Slurm vs Run:ai vs BCM:** containers/services vs HPC batch vs GPU pooling/quotas vs cluster provisioning.
6. **Low GPU utilization** is rarely solved by adding more GPUs — look for storage, data loading, or network bottlenecks.
7. **Absolute words** (*"always"*, *"only"*, *"never"*) are usually wrong; NVIDIA questions favor the *best fit*.
8. **Generic vs NVIDIA answer:** when both sound right, the NVIDIA-specific purpose-built product is usually intended.
9. **Double-bit ECC:** single-bit errors are corrected automatically; **double-bit uncorrectable ECC** crashes processes.
10. **PUE math:** total facility energy is always in the numerator (`> 1.0`). Eliminate any option `< 1.0`.

### Keyword → Answer Shortcuts
- *"Lowest latency, lossless, multi-node"* → **InfiniBand**
- *"Already standardized on Ethernet"* → **Spectrum-X / RoCE**
- *"Offload from CPU, security, isolation of infrastructure"* → **BlueField DPU**
- *"Bypass CPU for storage"* → **GPUDirect Storage (GDS)**
- *"Deploy an optimized model fast as an API"* → **NIM**
- *"Optimize a trained model for inference"* → **TensorRT**
- *"Customize an LLM"* → **NeMo**
- *"Rack too hot / too dense for air"* → **Liquid cooling**
- *"Measure data-center energy efficiency"* → **PUE**
- *"Steady 24/7 utilization, data sovereignty"* → **On-prem**; *"bursty, fast start"* → **Cloud**

---

## Fast-Track 7-Day Study Plan (~2 hrs/day)

Book the exam for **Day 8** now — a fixed date keeps the pace honest.

| Day | Focus | Done When |
| :---: | :--- | :--- |
| **1** | Domain 1: AI/ML/DL, training vs inference, GPU vs CPU | You can explain the training vs inference table from memory |
| **2** | Domain 1: software stack + use cases; drill the rapid-recall table | You score **25/30** covering the right column |
| **3** | Domain 2: GPU generations, DGX/HGX/SuperPOD, NVLink vs InfiniBand vs Ethernet | You can draw a DGX cluster with its 4 networks |
| **4** | Domain 2: DPUs, GPUDirect, storage, power, cooling, PUE, cloud vs on-prem | You can name the fix for 5 different bottlenecks |
| **5** | Domain 3: DCGM, GPU Operator, Slurm vs K8s vs Run:ai, MIG vs vGPU | You can fill the GPU-sharing table blank |
| **6** | Full timed practice test (50 Q / 60 min); review every wrong & guessed answer | Above **85%** |
| **7** | Second practice test; reread trap patterns & keyword shortcuts | Above **90%**, then rest |

{: .tip}
> **Free Official Course:** Take NVIDIA's *AI Infrastructure and Operations Fundamentals* on the NVIDIA Academy, linked from the [certification page](https://www.nvidia.com/en-us/learn/certification/ai-infrastructure-operations-associate/). Use practice tests to **find gaps**, not to memorize answers.

---

## Plain-English Deep-Dive Series

Want simpler analogies behind the concepts? Read the 5-part AI Infrastructure series:

1. [CUDA & How NVIDIA GPUs Actually Work (The Factory Analogy)](/docs/ai/AI-Infra/cuda-and-gpu-architecture-explained/)
2. [The NVIDIA AI Software Stack Explained Simply](/docs/ai/AI-Infra/nvidia-ai-software-stack-explained/)
3. [AI Data Center Hardware, Networking & Cooling Explained Simply](/docs/ai/AI-Infra/ai-data-center-hardware-and-networking/)
4. [Sharing, Monitoring & Managing GPU Clusters (MIG, vGPU, DCGM, K8s & Slurm)](/docs/ai/AI-Infra/sharing-monitoring-and-managing-gpu-clusters/)
5. [NVIDIA NCA-AIIO Acronyms & Quick Revision Cheat Sheet](/docs/ai/AI-Infra/nvidia-nca-aiio-acronyms-and-quick-revision/)

---

## Test Your Knowledge

Ready to practice? Pick either simulator below:

[Launch 200-Question Practice Tests →](/docs/ai/Exams-Prep/nca-aiio-practice-tests/){: .btn .btn-primary } [Launch Exam Crack Buddy Simulator →](/docs/ai/Exams-Prep/exam-crack-buddy/){: .btn }
