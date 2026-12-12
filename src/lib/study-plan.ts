export type StudyWeek = {
  week: number;
  phase: number;
  title: string;
  focus: string;
  topics: string[];
  milestone?: {
    title: string;
    description: string;
  };
};

export type StudyPhase = {
  number: number;
  title: string;
  weeks: string;
  start: number;
  end: number;
};

export const phases: StudyPhase[] = [
  { number: 1, title: "Foundations", weeks: "01—03", start: 1, end: 3 },
  { number: 2, title: "Architecture", weeks: "04—06", start: 4, end: 6 },
  { number: 3, title: "Training & alignment", weeks: "07—10", start: 7, end: 10 },
  { number: 4, title: "Inference & systems", weeks: "11—12", start: 11, end: 12 },
  { number: 5, title: "Applied & agents", weeks: "13—16", start: 13, end: 16 },
];

export const studyWeeks: StudyWeek[] = [
  {
    week: 1,
    phase: 1,
    title: "Deep learning & PyTorch essentials",
    focus: "Build the mathematical and hands-on foundations for everything that follows.",
    topics: [
      "Review matrix multiplication and dot products",
      "Understand probability distributions, softmax, and cross-entropy loss",
      "Work through gradient descent and backpropagation",
      "Practice PyTorch tensors, autograd, and nn.Module",
      "Write a small training loop from scratch",
    ],
  },
  {
    week: 2,
    phase: 1,
    title: "Embeddings & sequence modeling",
    focus: "Explore how language becomes vectors and how early models learned sequences.",
    topics: [
      "Compare Word2Vec and GloVe embeddings",
      "Measure semantic similarity with cosine similarity",
      "Build an intuition for recurrent neural networks",
      "Study LSTMs and their gating mechanisms",
      "Explain why sequential bottlenecks limited scaling",
    ],
  },
  {
    week: 3,
    phase: 1,
    title: "Tokenization",
    focus: "Turn raw text into compact, reusable units that language models can learn.",
    topics: [
      "Compare BPE, WordPiece, and SentencePiece",
      "Explore vocabulary-size trade-offs and out-of-vocabulary handling",
      "Design and use special tokens",
      "Train a tokenizer on a small text corpus",
    ],
    milestone: {
      title: "Build a BPE tokenizer",
      description: "Write a Byte-Pair Encoding tokenizer in Python from scratch and train it on a small text corpus.",
    },
  },
  {
    week: 4,
    phase: 2,
    title: "Attention mechanisms",
    focus: "Understand the operation at the heart of the Transformer.",
    topics: [
      "Derive scaled dot-product attention with Q, K, and V",
      "Implement multi-head attention",
      "Apply causal masks so tokens cannot see the future",
      "Trace attention weights through a short sequence",
    ],
  },
  {
    week: 5,
    phase: 2,
    title: "Full Transformer anatomy",
    focus: "Connect attention, position, normalization, and feed-forward layers into a model.",
    topics: [
      "Compare encoder-decoder and decoder-only architectures",
      "Study sinusoidal, learned, and RoPE positional encodings",
      "Compare LayerNorm and RMSNorm",
      "Understand SwiGLU feed-forward networks",
      "Trace a token through a complete Transformer block",
    ],
  },
  {
    week: 6,
    phase: 2,
    title: "Modern architectural scaling",
    focus: "Learn the design choices that make today's large models more efficient.",
    topics: [
      "Explore Grouped-Query Attention (GQA)",
      "Understand Multi-Head Latent Attention (MLA)",
      "Study Mixture-of-Experts routing and load balancing",
      "Compare memory and compute trade-offs across architectures",
    ],
    milestone: {
      title: "Train a small GPT",
      description: "Follow the nanoGPT approach to implement and train a character- or subword-level GPT on Shakespeare or TinyStories.",
    },
  },
  {
    week: 7,
    phase: 3,
    title: "Pretraining & scaling laws",
    focus: "Learn how data, compute, and model size shape pretraining.",
    topics: [
      "Practice data curation, deduplication, and quality filtering",
      "Study Chinchilla compute-optimal parameter and token trade-offs",
      "Compare data parallelism and tensor parallelism",
      "Understand ZeRO and Fully Sharded Data Parallel (FSDP)",
    ],
  },
  {
    week: 8,
    phase: 3,
    title: "Supervised fine-tuning",
    focus: "Turn a pretrained model into a useful assistant with demonstrations.",
    topics: [
      "Format instruction data with ChatML",
      "Mask prompts so loss is computed on assistant responses",
      "Prepare a small instruction-tuning dataset",
      "Explore synthetic data generation and quality checks",
    ],
  },
  {
    week: 9,
    phase: 3,
    title: "Parameter-efficient fine-tuning",
    focus: "Adapt large models efficiently without updating every base parameter.",
    topics: [
      "Understand the low-rank decomposition behind LoRA",
      "Tune rank (r), alpha (α), and target modules",
      "Compare LoRA and QLoRA",
      "Load a 4-bit base model with higher-precision adapters",
    ],
  },
  {
    week: 10,
    phase: 3,
    title: "Post-training & alignment",
    focus: "Explore preference learning and alignment methods for open-weight models.",
    topics: [
      "Study RLHF, reward models, and PPO",
      "Derive the Direct Preference Optimization (DPO) objective",
      "Explore GRPO and group-relative policy optimization",
      "Prepare preference pairs and evaluate model responses",
    ],
    milestone: {
      title: "Fine-tune an open model",
      description: "Use Hugging Face PEFT and TRL (or Unsloth) to fine-tune a 7B–8B open-weight model with QLoRA and DPO.",
    },
  },
  {
    week: 11,
    phase: 4,
    title: "Memory bottlenecks & KV caching",
    focus: "Understand the inference bottlenecks behind fast, efficient generation.",
    topics: [
      "Contrast compute-bound prefill with memory-bound decoding",
      "Implement and inspect key-value (KV) caching",
      "Understand PagedAttention and its memory-management benefits",
      "Learn how FlashAttention reduces IO while preserving exact attention",
    ],
  },
  {
    week: 12,
    phase: 4,
    title: "Quantization & serving engines",
    focus: "Compress and serve models while measuring real-world throughput.",
    topics: [
      "Compare FP8, INT8, INT4, AWQ, GPTQ, and GGUF",
      "Explore speculative decoding for lower latency",
      "Configure vLLM or llama.cpp for local serving",
      "Benchmark tokens per second at different batch sizes",
    ],
    milestone: {
      title: "Deploy a quantized model",
      description: "Serve a quantized model locally with vLLM or llama.cpp and benchmark throughput across batch sizes.",
    },
  },
  {
    week: 13,
    phase: 5,
    title: "Advanced retrieval-augmented generation",
    focus: "Build retrieval pipelines that find relevant evidence, not just nearby text.",
    topics: [
      "Compare semantic chunking strategies",
      "Combine BM25 and dense embeddings with hybrid search",
      "Rerank candidates with a cross-encoder",
      "Use query expansion to improve retrieval coverage",
    ],
  },
  {
    week: 14,
    phase: 5,
    title: "Structured outputs, tool use & MCP",
    focus: "Make model outputs reliable and connect them to useful actions.",
    topics: [
      "Constrain generation with JSON Schema, grammars, or finite-state machines",
      "Implement function calling and validate tool arguments",
      "Connect models to external tools with the Model Context Protocol (MCP)",
      "Handle tool errors and structured responses safely",
    ],
  },
  {
    week: 15,
    phase: 5,
    title: "Reasoning & agentic workflows",
    focus: "Compose multi-step systems that plan, act, and manage state.",
    topics: [
      "Explore test-time compute scaling and reasoning models",
      "Study ReAct loops, planning, and reflection patterns",
      "Build a simple agent with LangGraph or a Python state machine",
      "Persist state across a multi-step task",
    ],
  },
  {
    week: 16,
    phase: 5,
    title: "Evaluation, guardrails & security",
    focus: "Measure whether your system works and make it safer to use.",
    topics: [
      "Build deterministic and LLM-as-a-Judge evaluations",
      "Measure accuracy and latency across representative tasks",
      "Study prompt-injection defenses and PII redaction",
      "Add checks for unsupported claims and hallucinations",
    ],
    milestone: {
      title: "Ship an evaluated agent",
      description: "Build a multi-step research or coding agent with tool access, structured outputs, and an automated evaluation suite.",
    },
  },
];

export const essentialResources = [
  {
    category: "Courses",
    items: [
      { title: "Neural Networks: Zero to Hero", detail: "Andrej Karpathy", url: "https://karpathy.ai/zero-to-hero.html" },
      { title: "CS224N: NLP with Deep Learning", detail: "Stanford", url: "https://web.stanford.edu/class/cs224n/" },
      { title: "CS336: Language Modeling from Scratch", detail: "Stanford", url: "https://stanford-cs336.github.io/" },
    ],
  },
  {
    category: "Reading",
    items: [
      { title: "Build a Large Language Model (From Scratch)", detail: "Sebastian Raschka", url: "https://www.manning.com/books/build-a-large-language-model-from-scratch" },
      { title: "Speech and Language Processing", detail: "Jurafsky & Martin", url: "https://web.stanford.edu/~jurafsky/slp3/" },
    ],
  },
  {
    category: "Papers",
    items: [
      { title: "Attention Is All You Need", detail: "2017", url: "https://arxiv.org/abs/1706.03762" },
      { title: "Training Compute-Optimal Large Language Models", detail: "Chinchilla · 2022", url: "https://arxiv.org/abs/2203.15556" },
      { title: "LoRA: Low-Rank Adaptation of Large Language Models", detail: "2021", url: "https://arxiv.org/abs/2106.09685" },
      { title: "Direct Preference Optimization", detail: "2023", url: "https://arxiv.org/abs/2305.18290" },
      { title: "FlashAttention", detail: "2022", url: "https://arxiv.org/abs/2205.14135" },
    ],
  },
];
