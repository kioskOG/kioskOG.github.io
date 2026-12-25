---
layout: full-bleed-glass
title: AI Infra
parent: AI | Jatin Sharma
nav_order: 6
permalink: /docs/ai/AI-Infra/
hero_tag: AI Infrastructure
hero_title: ⚡ AI Infrastructure
hero_intro: '<p>Plain-English guides to AI processors, storage, CUDA, GPU architecture, the NVIDIA software stack, AI data center networking, and cluster operations.</p>'
nav_buttons:
- href: /docs/ai/
  label: All AI Topics
  icon: fas fa-th-large
- href: /docs/ai/Exams-Prep/nvidia-nca-aiio/
  label: NCA-AIIO Guide
  icon: fas fa-graduation-cap
- href: /docs/about/contact/
  label: Get in Touch
  icon: fas fa-envelope
type: concept
tags:
- ai
- infrastructure
- nvidia
- gpu
- cuda
- nca-aiio
timestamp: '2026-12-25T05:16:43Z'
---

<section class="projects-section reveal" aria-labelledby="AI-Infra-Guides">
  <h2 id="AI-Infra-Guides">AI Infrastructure Guides</h2>

  <article class="project-card card-gold reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">CPU vs GPU vs DPU vs TPU vs LPU vs NPU</h3>
        <a class="project-open" href="/docs/ai/AI-Infra/cpu-vs-gpu-vs-dpu-vs-tpu-vs-lpu-vs-npu/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Learn the differences between CPU, GPU, DPU, TPU, LPU, and NPU — their architectures, workloads, AI use cases, and how to pick the right processor.</p>
      <div class="tags"><span class="tag">Processors</span><span class="tag">GPU</span><span class="tag">TPU</span><span class="tag">DPU</span></div>
    </div>
  </article>

  <article class="project-card card-gold reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">NVMe vs NFS vs Distributed vs Parallel File Systems</h3>
        <a class="project-open" href="/docs/ai/AI-Infra/NVMe-vs-NFS-vs-Distributed-vs-Parallel-File-Systems/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Understand how AI storage scales from fast local NVMe drives to shared NFS, distributed storage, and high-concurrency parallel file systems.</p>
      <div class="tags"><span class="tag">Storage</span><span class="tag">NVMe</span><span class="tag">NFS</span><span class="tag">Parallel FS</span></div>
    </div>
  </article>

  <article class="project-card card-gold reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">CUDA &amp; How NVIDIA GPUs Actually Work</h3>
        <a class="project-open" href="/docs/ai/AI-Infra/cuda-and-gpu-architecture-explained/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Understand CUDA, Kernels, Grids, Blocks, SMs, Warps, Threads, CUDA Cores, and GPU memory using a simple factory floor analogy.</p>
      <div class="tags"><span class="tag">CUDA</span><span class="tag">GPU Architecture</span><span class="tag">Warps</span><span class="tag">Beginners</span></div>
    </div>
  </article>

  <article class="project-card card-gold reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">The NVIDIA AI Software Stack Explained Simply</h3>
        <a class="project-open" href="/docs/ai/AI-Infra/nvidia-ai-software-stack-explained/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">A human-friendly breakdown of CUDA, cuDNN, NCCL, TensorRT, TensorRT-LLM, Triton, Dynamo, NIM, NeMo, RAPIDS, DALI, NGC, and industry SDKs.</p>
      <div class="tags"><span class="tag">Software Stack</span><span class="tag">TensorRT</span><span class="tag">NeMo</span><span class="tag">RAPIDS</span></div>
    </div>
  </article>

  <article class="project-card card-gold reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">AI Data Center Hardware, Networking &amp; Cooling</h3>
        <a class="project-open" href="/docs/ai/AI-Infra/ai-data-center-hardware-and-networking/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Explore power &amp; PUE, PCIe vs SXM, DGX/HGX/BasePOD/SuperPOD, GB200 NVL72, NVLink, InfiniBand vs RoCE, SHARP, GPUDirect, and BlueField DPUs.</p>
      <div class="tags"><span class="tag">Data Center</span><span class="tag">InfiniBand</span><span class="tag">RoCE</span><span class="tag">PUE</span></div>
    </div>
  </article>

  <article class="project-card card-gold reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">Sharing, Monitoring &amp; Managing GPU Clusters</h3>
        <a class="project-open" href="/docs/ai/AI-Infra/sharing-monitoring-and-managing-gpu-clusters/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Practical guide to nvidia-smi, DCGM, NetQ, GPU Passthrough, MIG (with CLI commands &amp; limits), vGPU, Run:ai, Kubernetes GPU Operator, BCM, and Slurm.</p>
      <div class="tags"><span class="tag">MIG</span><span class="tag">DCGM</span><span class="tag">Kubernetes</span><span class="tag">Slurm</span></div>
    </div>
  </article>

  <article class="project-card card-gold wide reveal">
    <div class="card-link">
      <div class="project-head">
        <h3 class="project-title">NVIDIA NCA-AIIO Acronyms &amp; Quick Revision Cheat Sheet</h3>
        <a class="project-open" href="/docs/ai/AI-Infra/nvidia-nca-aiio-acronyms-and-quick-revision/">View Docs <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>
      </div>
      <p class="project-desc">Every essential acronym grouped by exam domain plus a rapid-fire scenario table for quick last-minute NCA-AIIO revision.</p>
      <div class="tags"><span class="tag">NCA-AIIO</span><span class="tag">Acronyms</span><span class="tag">Cheat Sheet</span><span class="tag">Exam Prep</span></div>
    </div>
  </article>

</section>
