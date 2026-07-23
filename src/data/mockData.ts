import { Course, FlashcardDeck, Quiz, StudyNote, UserAnalytics, DailyStreak, UserGoal, CodingAssignment } from '../types';

export const initialStreak: DailyStreak = {
  count: 14,
  lastActiveDate: new Date().toISOString().split('T')[0],
  weeklyHistory: [
    { day: 'Mon', active: true, minutes: 45 },
    { day: 'Tue', active: true, minutes: 60 },
    { day: 'Wed', active: true, minutes: 30 },
    { day: 'Thu', active: true, minutes: 75 },
    { day: 'Fri', active: true, minutes: 50 },
    { day: 'Sat', active: true, minutes: 90 },
    { day: 'Sun', active: true, minutes: 40 },
  ],
};

export const initialGoals: UserGoal[] = [
  { id: 'g1', title: 'Daily Study Habit', targetMinutesPerDay: 60, completedMinutesToday: 45, category: 'General' },
  { id: 'g2', title: 'Master Attention Mechanisms', targetMinutesPerDay: 30, completedMinutesToday: 30, category: 'AI & ML' },
  { id: 'g3', title: 'Practice 20 Flashcards', targetMinutesPerDay: 15, completedMinutesToday: 10, category: 'Review' },
];

export const initialCourses: Course[] = [
  {
    id: 'c1',
    title: 'Transformers & Large Language Models',
    category: 'Artificial Intelligence',
    description: 'Master self-attention mechanism, positional encoding, GPT architectures, and fine-tuning techniques.',
    level: 'Intermediate',
    instructor: 'Dr. Aris Thorne',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80',
    progressPercent: 68,
    totalDurationMinutes: 180,
    modules: [
      {
        id: 'm1',
        title: 'Module 1: Attention Mechanism Deep Dive',
        description: 'Understand Query, Key, Value representations and Scaled Dot-Product Attention.',
        lessons: [
          {
            id: 'l1',
            title: '1.1 Intuition Behind Self-Attention',
            durationMinutes: 20,
            completed: true,
            youtubeId: '4Bdc55j80l8',
            chapters: [
              { title: 'Introduction to Token Vectors', time: '00:00', timestampSeconds: 0 },
              { title: 'Query, Key, and Value Projections', time: '04:15', timestampSeconds: 255 },
              { title: 'Scaled Dot-Product Formula', time: '09:30', timestampSeconds: 570 },
              { title: 'Softmax Normalization & Output', time: '14:20', timestampSeconds: 860 }
            ],
            content: `Self-attention allows tokens in a sequence to dynamically weigh and attend to every other token. Unlike RNNs that process sequentially, Transformers compute contextual relationships in parallel using Query (Q), Key (K), and Value (V) matrices vectors.`,
            summary: `Self-attention processes sequence tokens in parallel by calculating cosine/dot-product similarity between Query and Key vectors to weight Value vectors.`,
            keyTakeaways: [
              'RNNs process sequentially (O(N) time complexity); Transformers compute in parallel O(1) sequential steps.',
              'Attention score = Softmax( (Q * K^T) / sqrt(d_k) ) * V.',
              'Scaling factor sqrt(d_k) prevents gradients from exploding in high dimensions.'
            ]
          },
          {
            id: 'l2',
            title: '1.2 Multi-Head Attention Architecture',
            durationMinutes: 25,
            completed: true,
            youtubeId: 'zxQyTK8quyY',
            chapters: [
              { title: 'Why Single-Head Attention is Limited', time: '00:00', timestampSeconds: 0 },
              { title: 'Splitting Subspaces into Heads', time: '05:10', timestampSeconds: 310 },
              { title: 'Concatenation & Linear Output Projection', time: '12:40', timestampSeconds: 760 }
            ],
            content: `Multi-head attention projects Queries, Keys, and Values into h different subspaces. This allows the model to jointly attend to information from different representation subspaces at different positions.`,
            summary: `Splitting attention into multiple heads enables capturing syntactic, semantic, and relational aspects simultaneously.`,
            keyTakeaways: [
              'Splits d_model dimension into h heads of size d_k = d_model / h.',
              'Concatenates outputs from all heads and applies a linear projection W_O.',
              'Allows attending to different contextual patterns (e.g. subject-verb agreement vs entity references).'
            ]
          },
          {
            id: 'l3',
            title: '1.3 Positional Encodings: Sinusoidal & Rotary (RoPE)',
            durationMinutes: 30,
            completed: false,
            youtubeId: 'dkxYc0dBIxU',
            chapters: [
              { title: 'Permutation Invariance Problem', time: '00:00', timestampSeconds: 0 },
              { title: 'Sinusoidal Positional Embeddings', time: '06:20', timestampSeconds: 380 },
              { title: 'Rotary Position Embeddings (RoPE)', time: '15:10', timestampSeconds: 910 }
            ],
            content: `Since self-attention is permutation-invariant, positional encodings must be added to input embeddings to inject sequence order. Rotary Positional Embeddings (RoPE) rotate Q and K vectors in complex space.`,
            summary: `Injects positional awareness into token representations using sine/cosine functions or complex space rotation (RoPE).`,
            keyTakeaways: [
              'Sinusoidal encodings add fixed geometric series to input embeddings.',
              'RoPE multiplies Query and Key vectors by rotation matrices, maintaining relative distances elegantly.',
              'RoPE is the standard in modern LLMs (LLaMA, Gemini, Mistral).'
            ]
          }
        ]
      },
      {
        id: 'm2',
        title: 'Module 2: Decoder Architecture & Autoregressive Sampling',
        description: 'Masked attention, KV caching, Top-P, Top-K, and Temperature sampling parameters.',
        lessons: [
          {
            id: 'l4',
            title: '2.1 Masked Multi-Head Attention',
            durationMinutes: 20,
            completed: false,
            youtubeId: 'kCc8FmEb1nY',
            chapters: [
              { title: 'Autoregressive Decoder Overview', time: '00:00', timestampSeconds: 0 },
              { title: 'Upper Triangular Causal Masking', time: '08:15', timestampSeconds: 495 },
              { title: 'Softmax Behavior on Negative Infinity', time: '14:00', timestampSeconds: 840 }
            ],
            content: `In decoder-only models (like GPT and Gemini), masked attention prevents attending to future tokens during training by setting future position attention scores to negative infinity prior to Softmax.`,
            summary: `Causal masking ensures the model predicts the next token solely based on preceding context.`,
            keyTakeaways: [
              'Causal mask matrix sets upper triangular elements to -inf.',
              'Softmax(-inf) becomes 0, zeroing out future token weights.'
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'c2',
    title: 'Advanced System Architecture & Distributed Systems',
    category: 'Computer Science',
    description: 'Learn consensus algorithms (Raft, Paxos), eventual consistency, CAP theorem, and event-driven microservices.',
    level: 'Advanced',
    instructor: 'Elena Rostova',
    thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    progressPercent: 35,
    totalDurationMinutes: 240,
    modules: [
      {
        id: 'm2_1',
        title: 'Module 1: Distributed Consensus & Raft',
        description: 'Leader election, log replication, and split-brain resolution.',
        lessons: [
          {
            id: 'l2_1',
            title: '1.1 The Problem of Consensus',
            durationMinutes: 25,
            completed: true,
            youtubeId: 'vYp4LYbnnW8',
            chapters: [
              { title: 'Why Distributed Consensus is Hard', time: '00:00', timestampSeconds: 0 },
              { title: 'Raft States: Leader, Follower, Candidate', time: '05:30', timestampSeconds: 330 },
              { title: 'Leader Election & Randomized Timeouts', time: '12:00', timestampSeconds: 720 }
            ],
            content: `Distributed consensus requires a set of independent nodes to agree on state transitions despite node crashes, network partitions, and message latency.`,
            summary: `Consensus guarantees system fault tolerance in distributed state machines.`,
            keyTakeaways: [
              'FLP Impossibility Theorem: In asynchronous networks, no deterministic consensus algorithm guarantees safety & liveness with 1 crash.',
              'Raft simplifies Paxos by decomposing consensus into Leader Election, Log Replication, and Safety.'
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'c3',
    title: 'Neuroscience of Learning & Cognitive Memory',
    category: 'Cognitive Science',
    description: 'Explore synaptic plasticity, long-term potentiation, memory consolidation, and optimal cognitive strategies.',
    level: 'Beginner',
    instructor: 'Prof. Marcus Vance',
    thumbnail: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=800&q=80',
    progressPercent: 90,
    totalDurationMinutes: 120,
    modules: [
      {
        id: 'm3_1',
        title: 'Module 1: Memory Formation Mechanisms',
        description: 'Hippocampal encoding, neocortical storage, and sleep consolidation.',
        lessons: [
          {
            id: 'l3_1',
            title: '1.1 Synaptic Plasticity & LTP',
            durationMinutes: 20,
            completed: true,
            youtubeId: 'u31-64xRksc',
            chapters: [
              { title: 'Neuron Anatomy & Synapse Structure', time: '00:00', timestampSeconds: 0 },
              { title: 'Long-Term Potentiation (LTP)', time: '01:10', timestampSeconds: 70 },
              { title: 'NMDA and AMPA Receptors', time: '02:00', timestampSeconds: 120 }
            ],
            content: `Neurons that fire together wire together. Long-Term Potentiation (LTP) strengthens synaptic connections through persistent high-frequency stimulation.`,
            summary: `LTP forms the biological foundation of memory and skill acquisition.`,
            keyTakeaways: [
              'NMDA receptor activation requires both glutamate binding and postsynaptic depolarization.',
              'Repeated retrieval (testing effect) accelerates hippocampal-to-neocortical memory consolidation.'
            ]
          }
        ]
      }
    ]
  }
];

export const initialDecks: FlashcardDeck[] = [
  {
    id: 'd1',
    title: 'Transformer Mechanics & LLMs',
    description: 'Essential flashcards covering Query/Key/Value, RoPE, Softmax, KV Cache, and MoE.',
    category: 'AI & ML',
    cardCount: 5,
    cards: [
      {
        id: 'fc1',
        front: 'What is the mathematical formula for Scaled Dot-Product Attention?',
        back: 'Attention(Q, K, V) = Softmax( (Q * K^T) / sqrt(d_k) ) * V',
        category: 'AI & ML',
        difficulty: 'Medium',
        mastered: false
      },
      {
        id: 'fc2',
        front: 'Why do we scale by sqrt(d_k) in Transformer attention?',
        back: 'For large values of d_k, the dot products grow large in magnitude, pushing the Softmax function into regions with extremely small gradients. Dividing by sqrt(d_k) stabilizes gradient flow during backpropagation.',
        category: 'AI & ML',
        difficulty: 'Hard',
        mastered: true
      },
      {
        id: 'fc3',
        front: 'What problem does RoPE (Rotary Positional Embedding) solve compared to absolute positional encodings?',
        back: 'RoPE encodes relative position directly into Query and Key vectors via complex rotation, allowing better context generalization across variable sequence lengths.',
        category: 'AI & ML',
        difficulty: 'Hard',
        mastered: false
      },
      {
        id: 'fc4',
        front: 'What is KV Caching during LLM inference?',
        back: 'KV Caching stores previously calculated Key and Value matrices in GPU memory during autoregressive generation, eliminating redundant recalculation of historical tokens.',
        category: 'AI & ML',
        difficulty: 'Medium',
        mastered: true
      },
      {
        id: 'fc5',
        front: 'What is Mixture of Experts (MoE)?',
        back: 'An architecture that replaces dense Feed-Forward networks with multiple sparse "expert" subnetworks, routing tokens to only 1 or 2 top experts per layer to save FLOPs while increasing capacity.',
        category: 'AI & ML',
        difficulty: 'Hard',
        mastered: false
      }
    ]
  },
  {
    id: 'd2',
    title: 'System Architecture & CAP Theorem',
    description: 'Key distributed systems, consensus algorithms, and database consistency trade-offs.',
    category: 'Distributed Systems',
    cardCount: 4,
    cards: [
      {
        id: 'fc6',
        front: 'State the CAP Theorem.',
        back: 'In a distributed data store, you can only simultaneously guarantee at most two of: Consistency (all nodes see same data), Availability (every request receives non-error response), Partition Tolerance (system operates despite network partition).',
        category: 'Distributed Systems',
        difficulty: 'Easy',
        mastered: true
      },
      {
        id: 'fc7',
        front: 'What is the role of a Leader in Raft Consensus?',
        back: 'The Leader manages the replicated log, accepts client commands, replicates log entries to Followers, and tells Followers when it is safe to commit entries.',
        category: 'Distributed Systems',
        difficulty: 'Medium',
        mastered: false
      },
      {
        id: 'fc8',
        front: 'Difference between Eventual Consistency and Strong Consistency?',
        back: 'Strong consistency guarantees immediate read freshness across all nodes. Eventual consistency guarantees that if no new updates are made, all replicas will eventually converge.',
        category: 'Distributed Systems',
        difficulty: 'Easy',
        mastered: true
      },
      {
        id: 'fc9',
        front: 'What is Split-Brain scenario in a cluster?',
        back: 'When a network partition isolates nodes into two sub-groups, causing both sides to elect their own leader and independently accept writes, corrupting cluster state.',
        category: 'Distributed Systems',
        difficulty: 'Medium',
        mastered: false
      }
    ]
  }
];

export const initialQuizzes: Quiz[] = [
  {
    id: 'q1',
    title: 'Self-Attention & Transformer Architecture Master Quiz',
    topic: 'AI & Machine Learning',
    difficulty: 'Hard',
    timeLimitMinutes: 10,
    questions: [
      {
        id: 'qq1',
        question: 'In Scaled Dot-Product Attention, what happens if the scaling factor sqrt(d_k) is omitted for high-dimensional embeddings?',
        options: [
          'The computational time doubles',
          'Softmax gradients vanish because dot products become very large',
          'Positional encodings lose their orthogonal property',
          'The Query and Key matrices become non-invertible'
        ],
        correctIndex: 1,
        explanation: 'When d_k is large, dot products grow in magnitude, driving the Softmax function into regions with near-zero gradients. Scaling by sqrt(d_k) maintains unit variance.'
      },
      {
        id: 'qq2',
        question: 'Which positional encoding method maintains relative sequence distance through matrix rotation in complex vector space?',
        options: [
          'Sinusoidal Positional Encoding',
          'Absolute Learned Embeddings',
          'Rotary Positional Embeddings (RoPE)',
          'Relative Relative One-Hot Masking'
        ],
        correctIndex: 2,
        explanation: 'RoPE applies a rotation matrix to Query and Key representations, preserving relative distances naturally in attention calculations.'
      },
      {
        id: 'qq3',
        question: 'What is the primary benefit of KV (Key-Value) caching during decoder generation?',
        options: [
          'Reduces model weight memory footprint',
          'Avoids recalculating Key/Value tensors for historical tokens during autoregressive steps',
          'Improves model accuracy by 15%',
          'Replaces Softmax with Linear Attention'
        ],
        correctIndex: 1,
        explanation: 'In autoregressive generation, previous tokens do not change. Caching their K and V projections turns time complexity from O(N^2) to O(N) per step.'
      }
    ]
  }
];

export const initialNotes: StudyNote[] = [
  {
    id: 'n1',
    title: 'Summary: Attention Is All You Need',
    content: `# Attention Is All You Need - Key Synthesis

## Core Innovation
Replaced recurrent (LSTM/GRU) and convolutional architectures with pure self-attention mechanism.

### Key Equations
- **Attention**: $\\text{Softmax}(\\frac{QK^T}{\\sqrt{d_k}})V$
- **Multi-Head**: $\\text{Concat}(head_1, ..., head_h)W^O$

### Key Architecture Strengths
1. **Parallelization**: Removes sequential bottleneck in training.
2. **Short Path Length**: Maximum distance between sequence positions is O(1).
3. **Flexible Context**: Attention weights reflect semantic dependencies directly.`,
    tags: ['AI', 'Paper Notes', 'Transformers'],
    updatedAt: '2026-07-22',
    sourceCourse: 'Transformers & Large Language Models'
  },
  {
    id: 'n2',
    title: 'Raft Consensus Quick Reference',
    content: `# Raft Distributed Consensus

1. **Leader Election**: Uses randomized election timeouts to avoid split-vote scenarios.
2. **Heartbeats**: Leader sends empty \`AppendEntries\` RPCs to maintain authority.
3. **Quorum**: Requires majority vote $(N/2 + 1)$ to commit logs.`,
    tags: ['Distributed Systems', 'Architecture'],
    updatedAt: '2026-07-20',
    sourceCourse: 'Advanced System Architecture'
  }
];

export const initialAnalytics: UserAnalytics = {
  totalHoursStudied: 42.8,
  coursesCompleted: 2,
  quizzesTaken: 8,
  cardsMastered: 48,
  averageQuizScorePercent: 88,
  subjectMastery: [
    { subject: 'AI & Machine Learning', score: 85 },
    { subject: 'Distributed Systems', score: 72 },
    { subject: 'Cognitive Science', score: 94 },
    { subject: 'System Design', score: 68 },
  ],
  weeklyActivity: [
    { day: 'Mon', hours: 1.2 },
    { day: 'Tue', hours: 1.8 },
    { day: 'Wed', hours: 0.8 },
    { day: 'Thu', hours: 2.1 },
    { day: 'Fri', hours: 1.5 },
    { day: 'Sat', hours: 3.2 },
    { day: 'Sun', hours: 1.0 },
  ],
  weakTopics: [
    'Rotary Positional Embeddings (RoPE)',
    'Split-Brain Resolution in Raft',
    'KV Cache Memory Management'
  ],
  recommendedFocus: [
    'Review 1.3 Positional Encodings in LLM Course',
    'Take 5-minute Quiz on Raft Leader Election',
    'Practice 5 unmastered flashcards in AI & ML deck'
  ]
};

export const mockCodingAssignments: CodingAssignment[] = [
  {
    id: 'ca1',
    courseId: 'c1',
    moduleId: 'm1',
    title: 'Implement Scaled Dot-Product Self-Attention',
    difficulty: 'Intermediate',
    language: 'python',
    description: `Complete the function \`scaled_dot_product_attention(Q, K, V, mask=None)\`.
It takes Query ($Q$), Key ($K$), and Value ($V$) numpy matrices of shape (batch, seq_len, d_k).

Steps:
1. Compute scores = $Q \\cdot K^T$
2. Scale scores by $\\frac{1}{\\sqrt{d_k}}$
3. If mask is provided, apply mask by setting masked elements to -1e9 before Softmax.
4. Apply Softmax along the last axis.
5. Compute output = $weights \\cdot V$.
Return (output, weights).`,
    hints: [
      'Remember d_k is Q.shape[-1]. Use math.sqrt(d_k) or np.sqrt(d_k).',
      'Matrix transpose K^T for 3D tensors can be done with np.swapaxes(K, -1, -2) or K.transpose(0, 2, 1).',
      'For Softmax numerical stability: subtract np.max(scores, axis=-1, keepdims=True).'
    ],
    conceptsTested: [
      'Tensor Matrix Multiplication',
      'Scaling Factor (sqrt(d_k))',
      'Causal / Masking Logic',
      'Softmax Normalization'
    ],
    starterCode: `import numpy as np

def softmax(x):
    e_x = np.exp(x - np.max(x, axis=-1, keepdims=True))
    return e_x / np.sum(e_x, axis=-1, keepdims=True)

def scaled_dot_product_attention(Q, K, V, mask=None):
    """
    Q, K, V: numpy arrays of shape (batch_size, seq_len, d_k)
    mask: boolean mask array of shape (batch_size, seq_len, seq_len)
    Returns: (output, attention_weights)
    """
    d_k = Q.shape[-1]
    
    # TODO: Step 1 & 2: Calculate scaled scores Q @ K^T / sqrt(d_k)
    scores = None
    
    # TODO: Step 3: Apply mask if present
    if mask is not None:
        pass
        
    # TODO: Step 4: Softmax to get attention weights
    weights = None
    
    # TODO: Step 5: Compute final weighted context vector (weights @ V)
    output = None
    
    return output, weights
`,
    solutionCode: `import numpy as np

def softmax(x):
    e_x = np.exp(x - np.max(x, axis=-1, keepdims=True))
    return e_x / np.sum(e_x, axis=-1, keepdims=True)

def scaled_dot_product_attention(Q, K, V, mask=None):
    d_k = Q.shape[-1]
    scores = np.matmul(Q, np.swapaxes(K, -1, -2)) / np.sqrt(d_k)
    if mask is not None:
        scores = np.where(mask == 0, -1e9, scores)
    weights = softmax(scores)
    output = np.matmul(weights, V)
    return output, weights
`,
    testCases: [
      {
        id: 'tc1',
        description: 'Output matrix dimensions match V shape (1, 3, 4)',
        input: 'Q = np.ones((1, 3, 4)); K = np.ones((1, 3, 4)); V = np.ones((1, 3, 4))',
        expectedOutput: 'Output shape: (1, 3, 4), Weights shape: (1, 3, 3)'
      },
      {
        id: 'tc2',
        description: 'Attention weights sum to 1.0 along sequence axis',
        input: 'Q = np.random.randn(1, 4, 8); K = np.random.randn(1, 4, 8); V = np.random.randn(1, 4, 8)',
        expectedOutput: 'Weights sum along axis -1 == 1.0'
      }
    ]
  },
  {
    id: 'ca2',
    courseId: 'c2',
    moduleId: 'm1',
    title: 'Raft Consensus State Machine & Heartbeat Timer',
    difficulty: 'Advanced',
    language: 'python',
    description: `Implement the Raft node state transition function \`handle_heartbeat(node_state, current_term, leader_term)\`.

Rules:
- If \`leader_term < current_term\`: Reject heartbeat, remain in current state, return False.
- If \`leader_term >= current_term\`: Accept heartbeat, step down to 'Follower' if Candidate/Leader, update current_term, reset election timer, return True.`,
    hints: [
      'Always compare leader_term against current_term first.',
      'A Leader or Candidate node immediately steps down to Follower if it discovers a higher or equal term.'
    ],
    conceptsTested: [
      'Raft Term Tracking',
      'Leader Heartbeat Validation',
      'Node State Machine Transition',
      'Split-Brain Prevention'
    ],
    starterCode: `class RaftNodeState:
    FOLLOWER = "Follower"
    CANDIDATE = "Candidate"
    LEADER = "Leader"

def handle_heartbeat(state, current_term, leader_term):
    """
    Returns dict: {'accept': bool, 'new_state': str, 'updated_term': int}
    """
    # TODO: Implement heartbeat verification & state update logic
    if leader_term < current_term:
        return {'accept': False, 'new_state': state, 'updated_term': current_term}
    
    # TODO: Handle valid term heartbeat
    return {'accept': True, 'new_state': RaftNodeState.FOLLOWER, 'updated_term': leader_term}
`,
    solutionCode: `def handle_heartbeat(state, current_term, leader_term):
    if leader_term < current_term:
        return {'accept': False, 'new_state': state, 'updated_term': current_term}
    return {'accept': True, 'new_state': "Follower", 'updated_term': leader_term}
`,
    testCases: [
      {
        id: 'tc1_raft',
        description: 'Candidate steps down to Follower on higher term heartbeat',
        input: 'state="Candidate", current_term=2, leader_term=3',
        expectedOutput: 'accept=True, new_state="Follower", updated_term=3'
      }
    ]
  }
];

