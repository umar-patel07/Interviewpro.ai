/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuestionItem, InterviewField, Difficulty } from '../types';

export const REAL_INTERVIEW_QUESTIONS: Record<InterviewField, Record<Difficulty, QuestionItem[]>> = {
  'Computer Engineering': {
    'Easy': [
      {
        id: 'comp-e1',
        question: 'Explain the difference between stack and heap memory allocation in a standard C++/Java program.',
        idealPoints: [
          'Stack is used for static allocation and local variables, managed automatically.',
          'Heap is used for dynamic memory allocation, managed manually or via garbage collection.',
          'Stack is faster and has a fixed size; Heap is slower, more flexible, but prone to fragmentation/memory leaks.'
        ]
      },
      {
        id: 'comp-e2',
        question: 'What is a binary search tree, and what is its worst-case time complexity for search operations?',
        idealPoints: [
          'A node-based binary tree where the left subtree contains keys less than the parent and the right contains keys greater.',
          'The average time complexity for searching is O(log N).',
          'The worst-case complexity is O(N) when the tree is unbalanced/skewed (resembles a linked list).'
        ]
      },
      {
        id: 'comp-e3',
        question: 'What is the purpose of the HTTP/HTTPS protocol, and what does the "S" stand for?',
        idealPoints: [
          'HTTP is the foundation of data communication on the web, transferring hypertext documents.',
          'The "S" stands for Secure, meaning communication is encrypted using SSL/TLS.',
          'It protects sensitive data like passwords and session tokens from man-in-the-middle attacks.'
        ]
      }
    ],
    'Medium': [
      {
        id: 'comp-m1',
        question: 'How do you design a database schema to support scaling and fast lookups for an application like Twitter?',
        idealPoints: [
          'Use database normalization for user profiles to avoid redundancy, and denormalization for fast retrieval of timeline tweets.',
          'Implement efficient indexing on frequently queried columns like user_id and timestamp.',
          'Utilize database sharding (partitioning data across multiple databases) and caching layers like Redis.'
        ]
      },
      {
        id: 'comp-m2',
        question: 'Explain how virtual memory works and what is meant by "thrashing" in an operating system.',
        idealPoints: [
          'Virtual memory maps virtual addresses used by programs to physical addresses in RAM or swap space on disk.',
          'It uses paging and page tables to load active memory pages on demand.',
          'Thrashing occurs when the system spends more time swapping pages in and out of disk than executing instructions, severely degrading performance.'
        ]
      },
      {
        id: 'comp-m3',
        question: 'Describe the difference between optimistic and pessimistic locking when designing a multi-user concurrent system.',
        idealPoints: [
          'Pessimistic locking locks data before editing, preventing any other transactions from reading/writing until released.',
          'Optimistic locking allows concurrent reads and writes, checking for conflicts (using a version column) only before committing.',
          'Use optimistic locking for high-read, low-write concurrency; use pessimistic locking for high-contention, high-value operations.'
        ]
      }
    ],
    'Hard': [
      {
        id: 'comp-h1',
        question: 'Explain the mechanism of cache invalidation in microservices. How do you maintain eventual consistency when updating a database with a Redis cache?',
        idealPoints: [
          'Implement cache-aside, write-through, or write-behind patterns depending on read/write intensity.',
          'Use strategies like Cache-Aside: update DB first, then delete cache key to avoid race conditions.',
          'Utilize message queues (like Kafka) or Change Data Capture (CDC) to reliably sync data and invalidate cache keys asynchronously.'
        ]
      },
      {
        id: 'comp-h2',
        question: 'How would you identify, profile, and resolve a severe memory leak in a highly active production Node.js process?',
        idealPoints: [
          'Generate heap dumps at regular intervals using chrome-devtools, v8-profiler, or Node CLI.',
          'Compare snapshots to identify accumulating objects (e.g., closures, unclosed database sockets, growing arrays).',
          'Audit and fix missing event listener cleanups, infinite timers, or global variable leaks.'
        ]
      },
      {
        id: 'comp-h3',
        question: 'Design a highly available distributed ID generator (like Snowflake) that creates 64-bit unique IDs without a central database.',
        idealPoints: [
          'Allocate bits for timestamp (e.g., 41 bits), datacenter/node ID (10 bits), and a local auto-incrementing sequence (12 bits).',
          'Use bitwise operators to shift and concatenate these components into a single 64-bit integer.',
          'Handle clock drift securely by rejecting requests or waiting if the current clock is behind the last generated ID timestamp.'
        ]
      }
    ]
  },
  'AI/ML Specialization': {
    'Easy': [
      {
        id: 'aiml-e1',
        question: 'What is overfitting in machine learning models, and what are two standard techniques to prevent it?',
        idealPoints: [
          'Overfitting is when a model learns the training noise too well, failing to generalize to unseen test data.',
          'Use Regularization techniques (L1/L2 ridge/lasso) to penalize extremely large weights.',
          'Apply cross-validation, reduce model complexity, or implement early stopping / dropout.'
        ]
      },
      {
        id: 'aiml-e2',
        question: 'What is the role of an activation function in artificial neural networks, and why is ReLU popular?',
        idealPoints: [
          'Activation functions introduce non-linearity, allowing the network to learn complex non-linear patterns.',
          'Without them, a multi-layer neural network is just equivalent to a single linear regression model.',
          'ReLU (Rectified Linear Unit) is popular because it is computationally efficient (max(0, x)) and mitigates the vanishing gradient problem.'
        ]
      }
    ],
    'Medium': [
      {
        id: 'aiml-m1',
        question: 'Describe the self-attention mechanism in Transformer models. How does it differ from traditional recurrent architectures?',
        idealPoints: [
          'Self-attention calculates attention weights using Query, Key, and Value vectors to weigh how words relate to each other.',
          'It allows parallel processing of the entire sequence, unlike RNNs which must process tokens sequentially.',
          'It captures long-range dependencies directly in O(1) step complexity rather than suffering from vanishing gradients over time.'
        ]
      },
      {
        id: 'aiml-m2',
        question: 'Explain the difference between L1 (Lasso) and L2 (Ridge) regularization and how they affect model coefficients.',
        idealPoints: [
          'L1 adds the absolute sum of weights to the loss, driving some coefficients exactly to zero (creates sparse models).',
          'L2 adds the squared sum of weights, shrinking coefficients towards zero but never making them exactly zero.',
          'L1 acts as automatic feature selection; L2 is better for handling collinearity among many predictive variables.'
        ]
      }
    ],
    'Hard': [
      {
        id: 'aiml-h1',
        question: 'Describe the training pipeline and optimization steps involved in Reinforcement Learning from Human Feedback (RLHF) for LLMs.',
        idealPoints: [
          'Step 1: Supervised Fine-Tuning (SFT) on high-quality demonstration data.',
          'Step 2: Collect human comparison data to train a Reward Model predicting which response humans prefer.',
          'Step 3: Fine-tune the SFT model using Proximal Policy Optimization (PPO) based on the reward model, incorporating a KL penalty.'
        ]
      },
      {
        id: 'aiml-h2',
        question: 'How do you handle severe class imbalance in a production fraud-detection classification model?',
        idealPoints: [
          'Use sampling techniques: SMOTE (synthetic minority oversampling) or downsampling the majority class.',
          'Adjust loss function using class weights (focal loss) to heavily penalize errors on minority class predictions.',
          'Evaluate model using F1-score, Precision-Recall AUC, or Matthews Correlation Coefficient rather than basic accuracy.'
        ]
      }
    ]
  },
  'Civil Engineering': {
    'Easy': [
      {
        id: 'civil-e1',
        question: 'What is the main function of reinforcing steel (rebar) in reinforced concrete structural elements?',
        idealPoints: [
          'Concrete is strong in compression but very weak in tension.',
          'Rebar provides high tensile strength to prevent structural cracking under bending or stretching loads.',
          'The thermal expansion coefficients of steel and concrete are nearly identical, preventing internal stresses.'
        ]
      },
      {
        id: 'civil-e2',
        question: 'Explain the significance of the water-cement ratio in preparing concrete mixes.',
        idealPoints: [
          'The water-cement ratio is the weight of mixing water divided by the weight of cement.',
          'A lower ratio increases concrete strength and durability but reduces its workability.',
          'An excessive ratio creates high porosity, leading to structural weaknesses and easier cracking.'
        ]
      }
    ],
    'Medium': [
      {
        id: 'civil-m1',
        question: 'Describe the primary structural differences and use-cases for shallow vs. deep pile foundations.',
        idealPoints: [
          'Shallow foundations (spread footings, rafts) transfer loads to soil near the surface; used when near-surface soil is stable.',
          'Deep pile foundations (driven piles, bored caissons) transfer loads to deeper, stronger bedrock or bearing soil layers.',
          'Deep foundations are mandatory for heavy high-rise structures, bridges, or areas with weak, expansive surface soils.'
        ]
      },
      {
        id: 'civil-m2',
        question: 'What is the liquid limit, plastic limit, and plasticity index of soil, and why are they evaluated in geotechnical engineering?',
        idealPoints: [
          'Liquid limit (LL) is the water content where soil behaves like a liquid; plastic limit (PL) is where it behaves like a plastic solid.',
          'Plasticity Index (PI = LL - PL) indicates the range of water content over which the soil exhibits plasticity.',
          'These limits (Atterberg limits) are critical for soil classification and assessing clay swelling/shrinkage potential.'
        ]
      }
    ],
    'Hard': [
      {
        id: 'civil-h1',
        question: 'How do you analyze structural load distribution, bending moments, and shear forces in a multi-span seismic-resistant bridge?',
        idealPoints: [
          'Utilize dynamic response spectrum analysis and finite element modeling to simulate seismic ground motion.',
          'Apply moment distribution methods or stiffness matrix formulations to compute redundant reactions across continuous spans.',
          'Incorporate seismic dampers, base isolators, and ductile reinforcement detailing to safely absorb energy during shaking.'
        ]
      },
      {
        id: 'civil-h2',
        question: 'Explain the concept of Prestressed Concrete. What is the difference between Pre-tensioning and Post-tensioning?',
        idealPoints: [
          'Prestressed concrete introduces internal compressive stresses to counteract tensile forces experienced under loading.',
          'Pre-tensioning: Steel tendons are tensioned before concrete is poured. Once concrete cures, tendons are cut, transferring stress via bond.',
          'Post-tensioning: Concrete is poured with ducts inside; once cured, tendons are threaded through, tensioned with jacks, and anchored.'
        ]
      }
    ]
  },
  'Finance & Banking': {
    'Easy': [
      {
        id: 'fin-e1',
        question: 'What is the difference between equity financing and debt financing for a corporate entity?',
        idealPoints: [
          'Equity involves selling ownership stakes (shares) without repayment obligations; debt involves borrowing money to be repaid with interest.',
          'Equity dilutes voting control; debt maintains control but introduces strict repayment default risks.',
          'Interest on debt is tax-deductible, whereas dividend payouts to equity holders are not.'
        ]
      },
      {
        id: 'fin-e2',
        question: 'Can you explain the difference between commercial banking and investment banking services?',
        idealPoints: [
          'Commercial banks take deposits and provide personal or business loans, focusing on interest margins.',
          'Investment banks facilitate corporate actions like IPOs, mergers and acquisitions (M&A), and trade complex securities.',
          'Commercial banking is highly regulated and retail-facing; investment banking is corporate-facing and transactional.'
        ]
      }
    ],
    'Medium': [
      {
        id: 'fin-m1',
        question: 'How do you evaluate the overall financial health of a company using its three primary financial statements?',
        idealPoints: [
          'Assess the Balance Sheet for liquidity, assets, and debt leverage (debt-to-equity ratio).',
          'Evaluate the Income Statement to check profit margins, revenues, and operating expenses over a period.',
          'Check the Cash Flow Statement to confirm actual operating cash generation, separating it from paper non-cash earnings.'
        ]
      },
      {
        id: 'fin-m2',
        question: 'What is the Capital Asset Pricing Model (CAPM), and what does the "Beta" coefficient signify?',
        idealPoints: [
          'CAPM calculates the expected return of an asset: E(R) = Rf + Beta * (Rm - Rf).',
          'Beta measures the systematic risk or volatility of the asset relative to the wider market.',
          'A Beta of 1 matches market volatility; >1 is more volatile (high risk/return); <1 is less volatile (defensive).'
        ]
      }
    ],
    'Hard': [
      {
        id: 'fin-h1',
        question: 'Explain the mathematical foundation of the Black-Scholes option pricing model and its primary Greek risk parameters.',
        idealPoints: [
          'It is a differential equation pricing European-style options based on constant volatility, risk-free rate, and log-normal stock prices.',
          'Greeks: Delta measures rate of change of option price vs stock price; Gamma measures rate of change of Delta.',
          'Theta measures time decay; Vega measures sensitivity to implied volatility; Rho measures sensitivity to interest rates.'
        ]
      },
      {
        id: 'fin-h2',
        question: 'Describe how a Leveraged Buyout (LBO) is structured. What makes a target company a suitable candidate for an LBO?',
        idealPoints: [
          'An LBO is an acquisition of a company funded primarily with borrowed debt, using the target\'s assets as collateral.',
          'Suitable candidate: Stable, predictable cash flows to service the heavy interest payments.',
          'Requires low existing debt, strong tangible asset base, clear cost-reduction avenues, and an experienced management team.'
        ]
      }
    ]
  },
  'Marketing & Strategy': {
    'Easy': [
      {
        id: 'mkt-e1',
        question: 'What are the traditional 4 Ps of the marketing mix, and how do they apply to a product launch?',
        idealPoints: [
          'Product (design, features, quality), Price (pricing model, margins, discounts).',
          'Place (distribution channels, logistics, retail location), Promotion (advertising, PR, sales outreach).',
          'Aligning all 4 Ps creates a cohesive marketing strategy that target demographics find compelling.'
        ]
      }
    ],
    'Medium': [
      {
        id: 'mkt-m1',
        question: 'How do you define and calculate Customer Acquisition Cost (CAC) and Customer Lifetime Value (LTV)? What is the ideal ratio for a healthy SaaS business?',
        idealPoints: [
          'CAC = total marketing and sales costs / number of customers acquired over a given timeframe.',
          'LTV = average revenue per user (ARPU) * gross margin / customer churn rate.',
          'The ideal healthy ratio for a scaling SaaS company is 3:1 (LTV is three times CAC), with payback period under 12 months.'
        ]
      }
    ],
    'Hard': [
      {
        id: 'mkt-h1',
        question: 'How would you build a multi-touch attribution model for a B2B SaaS product with a complex, 6-month buying cycle involving multiple stakeholders?',
        idealPoints: [
          'Avoid single-touch models (first/last-touch) as they fail to capture intermediate nurture touchpoints.',
          'Use multi-touch models like W-Shaped (attributes 30% each to first-touch, lead creation, and opportunity, 10% distributed).',
          'Integrate marketing automation systems (HubSpot/Marketo) with CRM tracking to map stakeholder actions to a unified account.'
        ]
      }
    ]
  },
  'UI/UX Design': {
    'Easy': [
      {
        id: 'ux-e1',
        question: 'What is the difference between UI and UX design in a product development context?',
        idealPoints: [
          'UI (User Interface) focuses on visual aesthetics, typography, color palettes, and interactive components like buttons.',
          'UX (User Experience) focuses on the overall feel, usability, information architecture, and the user\'s journey through the product.',
          'UI is about how a product looks; UX is about how easily the user can accomplish their tasks.'
        ]
      }
    ],
    'Medium': [
      {
        id: 'ux-m1',
        question: 'What are design patterns, and why is it crucial to follow established native platform guidelines (like Apple Human Interface Guidelines or Google Material Design)?',
        idealPoints: [
          'Design patterns are repeatable, standard solutions to common user interface design problems.',
          'Following guidelines ensures consistency, reducing the learning curve for users on a specific operating system.',
          'It leverages pre-existing muscle memory (e.g., swipe to delete on iOS, floating buttons on Android) for higher usability.'
        ]
      }
    ],
    'Hard': [
      {
        id: 'ux-h1',
        question: 'How do you approach designing a scalable, accessible, multi-theme design system for a complex enterprise web application?',
        idealPoints: [
          'Define robust Design Tokens for foundational values like colors, typography scales, line-heights, and spacing.',
          'Adhere strictly to WCAG 2.1 AA or AAA standards, ensuring sufficient contrast ratios and keyboard-accessible focus outlines.',
          'Create a single source of truth library (e.g., in Figma) that maps directly to reusable React components styled with utility states.'
        ]
      }
    ]
  },
  'Electronics Engineering': {
    'Easy': [
      {
        id: 'elec-e1',
        question: 'What is Ohm\'s Law, and how do you calculate power dissipation across a resistor?',
        idealPoints: [
          'Ohm\'s Law states that Voltage (V) equals Current (I) multiplied by Resistance (R): V = I * R.',
          'Power dissipation is calculated using P = V * I or P = I^2 * R.',
          'Power is converted directly into heat, so component power limits must be monitored to prevent thermal damage.'
        ]
      }
    ],
    'Medium': [
      {
        id: 'elec-m1',
        question: 'Explain how an RC low-pass filter operates, and how you compute its cutoff frequency.',
        idealPoints: [
          'An RC low-pass filter uses a resistor in series and a capacitor in parallel to block high frequencies while passing low frequencies.',
          'The capacitor offers high reactance at low frequencies and acts as a short-circuit to ground at high frequencies.',
          'The cutoff frequency is computed as: fc = 1 / (2 * pi * R * C).'
        ]
      }
    ],
    'Hard': [
      {
        id: 'elec-h1',
        question: 'How do you manage electromagnetic interference (EMI), trace cross-talk, and impedance matching in a high-speed multilayer PCB design?',
        idealPoints: [
          'Utilize solid ground reference planes directly adjacent to critical signal routing layers to minimize return current loops.',
          'Follow the 3W rule for trace spacing to reduce capacitive and inductive cross-talk between high-speed parallel lines.',
          'Incorporate microstrip or stripline routing with controlled impedance (usually 50 ohm), matching source/load to eliminate reflections.'
        ]
      }
    ]
  },
  'Healthcare & Medicine': {
    'Easy': [
      {
        id: 'hc-e1',
        question: 'What is HIPAA compliance, and why is it critical in the development of modern healthcare applications?',
        idealPoints: [
          'HIPAA regulates the security and privacy of Protected Health Information (PHI) in the United States.',
          'It mandates strict role-based access controls, complete audit logs, and encryption of health data both at rest and in transit.',
          'Violations lead to severe legal penalties and compromise patient trust and system safety.'
        ]
      }
    ],
    'Medium': [
      {
        id: 'hc-m1',
        question: 'How do electronic health record (EHR) systems ensure secure, standardized data exchange across different hospital systems?',
        idealPoints: [
          'They use universal interoperability standards like FHIR (Fast Healthcare Interoperability Resources) and HL7 protocols.',
          'They implement secure REST APIs to exchange clinical records, patient histories, and diagnostic data.',
          'Data is verified, parsed, and sanitized to prevent injection attacks and ensure record integrity.'
        ]
      }
    ],
    'Hard': [
      {
        id: 'hc-h1',
        question: 'Describe the regulatory and software validation steps required for Class III medical software (Software as a Medical Device - SaMD).',
        idealPoints: [
          'Adhere strictly to ISO 13485 quality management systems and IEC 62304 software life cycle standards.',
          'Perform extensive Hazard Analysis and FMEA (Failure Mode and Effects Analysis) to identify and mitigate safety risks.',
          'Maintain complete traceability matrix linking all user needs, software specifications, unit tests, and clinical evaluation validations.'
        ]
      }
    ]
  },
  'Human Resources': {
    'Easy': [
      {
        id: 'hr-e1',
        question: 'What are structured interviews, and why are they considered superior to unstructured or conversational ones?',
        idealPoints: [
          'Structured interviews ask the exact same questions to all candidates in the same order.',
          'They grade responses against a standardized, objective rubric rather than relying on gut feelings.',
          'This practice significantly reduces recruiter bias, improves hiring predictive validity, and protects against legal claims.'
        ]
      }
    ],
    'Medium': [
      {
        id: 'hr-m1',
        question: 'How do you structure and execute a Performance Improvement Plan (PIP) to ensure it is supportive but legally protective?',
        idealPoints: [
          'Identify specific, documented performance gaps with clear, historical objective evidence.',
          'Set SMART (Specific, Measurable, Achievable, Relevant, Time-bound) goals for the 30/60/90-day period.',
          'Schedule weekly feedback check-ins, clearly document all progress, and outline explicit consequences of non-compliance.'
        ]
      }
    ],
    'Hard': [
      {
        id: 'hr-h1',
        question: 'How do you design a comprehensive Talent Retention strategy during a major corporate restructuring or merger?',
        idealPoints: [
          'Conduct transparent, proactive communication loops to reduce anxiety and rumor mills.',
          'Identify key talent early and offer customized retention bonuses or accelerated equity vesting contracts.',
          'Perform clear, personalized future career mapping showing individual opportunities and growth paths in the merged structure.'
        ]
      }
    ]
  },
  'Mechanical Engineering': {
    'Easy': [
      {
        id: 'mech-e1',
        question: 'What is the physical difference between stress and strain in structural material evaluation?',
        idealPoints: [
          'Stress is the internal resistive force per unit cross-sectional area generated inside a material when an external load is applied.',
          'Strain is the physical deformation or change in dimensions of the material relative to its original dimensions.',
          'Within the elastic limit, stress and strain are linearly proportional as defined by Hooke\'s Law (Young\'s Modulus).'
        ]
      }
    ],
    'Medium': [
      {
        id: 'mech-m1',
        question: 'Explain the difference between conduction, convection, and radiation heat transfer mechanisms.',
        idealPoints: [
          'Conduction is heat transfer via direct physical contact, where kinetic thermal energy transfers between colliding atoms.',
          'Convection is heat transfer due to bulk fluid movement (liquid or gas) carrying heat away from a surface.',
          'Radiation is heat transfer through electromagnetic waves, requiring no physical medium (can travel through a vacuum).'
        ]
      }
    ],
    'Hard': [
      {
        id: 'mech-h1',
        question: 'Explain how you perform a Finite Element Analysis (FEA) on a vibrating load-bearing component to avoid fatigue failure due to resonance.',
        idealPoints: [
          'Perform a Modal Analysis to compute the natural frequencies and mode shapes of the structure.',
          'Verify that operating excitation frequencies do not coincide with natural frequencies (avoid resonant amplification).',
          'Optimize component mass/stiffness distribution or introduce passive dampers to shift natural frequencies away from excitation.'
        ]
      }
    ]
  }
};
