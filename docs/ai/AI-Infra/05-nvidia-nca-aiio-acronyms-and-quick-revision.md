---
title: NVIDIA NCA-AIIO Acronyms & Quick Revision Cheat Sheet
layout: doc-page
parent: AI Infra
parent_url: /docs/ai/AI-Infra/
nav_order: 7
author: Jatin Sharma
permalink: /docs/ai/AI-Infra/nvidia-nca-aiio-acronyms-and-quick-revision/
image: /docs/ai/AI-Infra/assets/nvidia-ai-software-stack.jpg
description: Complete acronym list and quick-revision scenario cheat sheet for the NVIDIA-Certified Associate AI Infrastructure and Operations (NCA-AIIO) exam, grouped by topic in plain English.
type: concept
tags:
- ai
- nvidia
- nca-aiio
- cheat-sheet
- acronyms
- exam-prep
timestamp: '2026-12-25T05:16:43Z'
---

# NVIDIA NCA-AIIO Acronyms & Quick Revision Cheat Sheet

{: .note}
> **Part 5 of 5 · Plain-English AI Infrastructure Series**  
> **You'll learn:** Every key NCA-AIIO acronym grouped by domain, plus a rapid-fire scenario table covering every core exam trap.

For the **NVIDIA-Certified Associate: AI Infrastructure and Operations (NCA-AIIO)** exam, many questions come straight from hardware data sheets, networking specifications, and NVIDIA software stack names.

This page collects **every essential acronym** grouped by topic, plus a **quick scenario recap** for fast last-minute revision.

*(Looking for full study plans and practice questions? Visit the [NVIDIA NCA-AIIO Exam Preparation Guide](/docs/ai/Exams-Prep/nvidia-nca-aiio/), [Exam Crack Buddy](/docs/ai/Exams-Prep/exam-crack-buddy/), or the [200-Question NCA-AIIO Practice Tests](/docs/ai/Exams-Prep/nca-aiio-practice-tests/).)*

---

## 1. Core Certification & General AI (Essential Knowledge)

| Acronym | Full Form |
| :--- | :--- |
| **NCA-AIIO** | NVIDIA-Certified Associate: AI Infrastructure and Operations |
| **AI** | Artificial Intelligence |
| **ML** | Machine Learning |
| **DL** | Deep Learning |
| **NLP** | Natural Language Processing |
| **LLM** | Large Language Model |
| **CNN** | Convolutional Neural Network |
| **RNN** | Recurrent Neural Network |
| **NCCL** | NVIDIA Collective Communications Library |
| **RLHF** | Reinforcement Learning from Human Feedback |

---

## 2. Computing & Hardware Architecture

| Acronym | Full Form / Quick Note |
| :--- | :--- |
| **GPU** | Graphics Processing Unit |
| **CPU** | Central Processing Unit |
| **DPU** | Data Processing Unit |
| **SM** | Streaming Multiprocessor |
| **MIG** | Multi-Instance GPU |
| **vGPU** | Virtual GPU |
| **HBM / HBM3** | High Bandwidth Memory (crucial for H100 / B200 specs) |
| **PCIe** | Peripheral Component Interconnect Express |
| **SXM** | Server PCI Express Module (high-density enterprise GPU form factor) |

---

## 3. NVIDIA Software Stack & Platforms

| Acronym / Name | Full Form / Quick Note |
| :--- | :--- |
| **CUDA** | Compute Unified Device Architecture |
| **cuDNN** | CUDA Deep Neural Network library |
| **NGC** | NVIDIA GPU Cloud (NVIDIA's container registry) |
| **NIM** | NVIDIA Inference Microservice |
| **RAPIDS** | Suite of open-source data science & AI libraries accelerated by CUDA *(not an acronym)* |
| **TensorRT** | Tensor RunTime (NVIDIA's inference optimizer platform) |
| **Triton** | Triton Inference Server |
| **TAO** | Train, Adapt, and Optimize (Toolkit) |

---

## 4. Interconnects & High-Performance Networking

| Acronym | Full Form / Quick Note |
| :--- | :--- |
| **IB** | InfiniBand |
| **RDMA** | Remote Direct Memory Access |
| **RoCE** | RDMA over Converged Ethernet |
| **GPUDirect** | Direct data exchange with GPU memory bypassing CPU memory |
| **GDS** | GPUDirect Storage |
| **NIC** | Network Interface Card |
| **HCA** | Host Channel Adapter (ConnectX InfiniBand HCA / network interface card) |

---

## 5. Data Center Infrastructure & Systems

| Acronym | Full Form / Quick Note |
| :--- | :--- |
| **DGX** | NVIDIA's line of turnkey AI supercomputing servers (e.g., DGX H100) *(often informally expanded as "Deep Graphics Acceleration" in study notes)* |
| **HGX** | Hyperscale Graphics Extension (baseboard hardware used by cloud providers) |
| **OVX** | NVIDIA's reference architecture for industrial Omniverse / Digital Twins |
| **POD** | Point of Delivery (as in DGX BasePOD / SuperPOD) |
| **DLC** | Direct Liquid Cooling |
| **RDHx** | Rear-Door Heat Exchanger |
| **UPS** | Uninterruptible Power Supply |
| **PUE** | Power Usage Effectiveness (`Total Facility Energy / IT Equipment Energy`) |
| **DOCA** | Data Center Infrastructure on a Chip (for programming & managing BlueField DPUs) |

---

## 6. Cluster Operations, Monitoring & Management

| Acronym | Full Form / Quick Note |
| :--- | :--- |
| **DCGM** | Data Center GPU Manager |
| **NV-SMI** | NVIDIA System Management Interface (`nvidia-smi`) |
| **K8s** | Kubernetes |
| **Slurm** | Simple Linux Utility for Resource Management |
| **BCM** | Base Command Manager |
| **SRE** | Site Reliability Engineering |
| **DevOps** | Development and Operations |
| **MLOps** | Machine Learning Operations |

---

## 7. Quick Exam Scenarios & One-Line Answers

Use this table as a rapid-fire self-test right before the exam.

| Scenario / Question | Answer & Why |
| :--- | :--- |
| Model scores **99% on training data** but **71% on new data**. What's happening? | **Overfitting** — it memorized instead of generalizing. *(Underfitting scores poorly on both.)* |
| What does the **KV cache** store during LLM inference? | **Attention keys and values for previous tokens** so they aren't recomputed. Faster generation, but grows with context length and concurrency (uses GPU memory). |
| Which library optimizes LLM inference with **in-flight batching & paged KV cache**? | **TensorRT / TensorRT-LLM** |
| Which framework splits LLM **prefill** and **decode** across machines? | **Dynamo** |
| Which platform builds, customizes, evaluates & guards LLMs with company data? | **NeMo** (and **NeMo Guardrails** for topic/safety control). *TensorRT comes later for inference speed.* |
| Call center needs speech recognition & text-to-speech. Which SDK? | **Riva** |
| Smart cities / streaming vision AI pipelines? | **Metropolis / DeepStream** |
| Robotics simulation & AI-powered robots? | **Isaac** |
| Real-time cybersecurity threat detection? | **Morpheus** |
| Autonomous vehicles / self-driving AI stack? | **DRIVE** |
| Large-scale recommender systems? | **Merlin** |
| Healthcare AI (medical imaging, genomics & drug discovery)? | **Clara & BioNeMo** |
| 3D simulation & digital twins on OpenUSD? | **Omniverse** |
| GPU utilization stuck at **35%** because CPU is decoding JPEGs? | **DALI** — moves image decoding & augmentation onto the GPU. |
| Universal PCIe GPU for inference & graphics in **air-cooled** servers? | **L40S** |
| What does **SXM** offer over **PCIe** H100? | **Higher power limits & full NVLink connectivity** via HGX baseboard + NVSwitch. |
| What is the **GB200 NVL72**? | Liquid-cooled rack with **72 Blackwell GPUs + 36 Grace CPUs** in one NVLink domain. |
| What does **NVLink-C2C** do in Grace Hopper? | Coherent chip-to-chip CPU↔GPU memory link with far higher bandwidth than PCIe. |
| Mid-size DGX cluster blueprint with **partner** storage/networking? | **DGX BasePOD** |
| Full-stack design for **hundreds of DGX nodes**? | **DGX SuperPOD** |
| How many **ConnectX-6 single-port VPI** cards in a DGX A100? | **8** single-port 200 Gb/s HDR cards (+ 1 dual-port for Ethernet/storage). |
| Which InfiniBand generation gives **400 Gb/s** per port? | **NDR** (Quantum-2 switches). *EDR=100, HDR=200, XDR=800 Gb/s.* |
| What creates the heaviest network load in **data-parallel training**? | Combining **gradients** (as large as the model) across all GPUs every step. |
| What does **SHARP** do on InfiniBand? | Performs collective ops (like all-reduce) **inside the switches** to cut network traffic. |
| Two fixes for **RoCE packet loss / congestion**? | **PFC** (Priority Flow Control) and **ECN** (Explicit Congestion Notification). |
| **On-prem vs cloud GPUs** financial difference? | On-prem = **CapEx** (+ power/staff); pay-as-you-go cloud = **OpEx**. |
| Single VM needs full GPU training speed? | **GPU Passthrough** (near bare-metal, exclusive to one VM). |
| Teams have idle GPUs while others queue on K8s? | **NVIDIA Run:ai** (pooling, borrowable quotas, preemption, fractional GPUs). |
| `nvidia-smi` works on host, Docker sees no GPU? | Missing **NVIDIA Container Toolkit**. |
| Pod requesting `nvidia.com/gpu: 1` stays **Pending**? | Check the **NVIDIA device plugin** (advertises GPUs to kubelet). |

---

## Series Navigation

- **Previous (Part 4 of 5):** [← Sharing, Monitoring & Managing GPU Clusters](/docs/ai/AI-Infra/sharing-monitoring-and-managing-gpu-clusters/)
- **Hub:** [AI Infrastructure Guides](/docs/ai/AI-Infra/) · [NVIDIA NCA-AIIO Exam Prep Guide](/docs/ai/Exams-Prep/nvidia-nca-aiio/)

### Read the Full Plain-English Series
1. [CUDA & How NVIDIA GPUs Actually Work (The Factory Analogy)](/docs/ai/AI-Infra/cuda-and-gpu-architecture-explained/)
2. [The NVIDIA AI Software Stack Explained Simply](/docs/ai/AI-Infra/nvidia-ai-software-stack-explained/)
3. [AI Data Center Hardware, Networking & Cooling Explained Simply](/docs/ai/AI-Infra/ai-data-center-hardware-and-networking/)
4. [Sharing, Monitoring & Managing GPU Clusters](/docs/ai/AI-Infra/sharing-monitoring-and-managing-gpu-clusters/)
5. [NVIDIA NCA-AIIO Acronyms & Quick Revision Cheat Sheet](/docs/ai/AI-Infra/nvidia-nca-aiio-acronyms-and-quick-revision/)
