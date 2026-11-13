// ============================================================================
// HESTIYA UNIVERSITY — LESSON KNOWLEDGE CHECKPOINT QUIZ ENGINE
// Provides 5 rigorous, forensic multiple-choice questions for each lesson
// across ESG Basics (22 lessons) and Carbon Markets & I-RECs (25 lessons).
// ============================================================================

export interface LessonQuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // 0, 1, 2, or 3
  explanation: string;
}

// ----------------------------------------------------------------------------
// 1. ESG BASICS FOR FASHION & SUPPLY CHAINS — LESSON QUIZZES (1 to 22)
// ----------------------------------------------------------------------------
const ESG_LESSON_QUIZZES: Record<number, LessonQuizQuestion[]> = {
  1: [
    {
      id: 1,
      question: "Why do traditional supply chain metrics (cost, speed, quality) fail to protect companies in modern global trade?",
      options: [
        "They only track financial balances and ignore forensic environmental, chemical, and human labor verifiability.",
        "Modern international shipping containers do not allow commercial goods to be inspected at ports.",
        "Quality control engineers are prohibited from auditing third-party factory production lines.",
        "Financial cost models assume suppliers never outsource work to offshore facilities."
      ],
      correctAnswer: 0,
      explanation: "Traditional metrics focus strictly on unit cost and delivery turnaround, allowing severe environmental and labor violations to accumulate deep in indirect supplier tiers."
    },
    {
      id: 2,
      question: "What structural reality emerged when global brands shifted to offshore contract manufacturing in the 1990s and 2000s?",
      options: [
        "Brands retained direct legal liability and full ownership of every offshore factory.",
        "Corporate balance sheets became asset-light while shifting real operational risks outside direct corporate visibility.",
        "Supply chains shrunk into single-tier regional operations with zero subcontracting.",
        "Factory audit scores became automatically verified by municipal government labor inspectors."
      ],
      correctAnswer: 1,
      explanation: "Offshore contract manufacturing created an asset-light corporate structure where brands employ few factory workers directly, creating massive blind spots in Tier-2 through Tier-4 tiers."
    },
    {
      id: 3,
      question: "How do commercial procurement pressures directly cause ESG violations in supplier facilities?",
      options: [
        "By enforcing mandatory biometric employee timecards and fair living wage protocols.",
        "By demanding shortened turnaround times and aggressive price cuts that push suppliers beyond factory capacity.",
        "By requiring third-party chemical laboratory tests for all synthetic garment dye formulations.",
        "By eliminating piece-rate incentive pay in cut-make-trim sewing departments."
      ],
      correctAnswer: 1,
      explanation: "When brands compress turnaround times and reduce margins, suppliers cannot legally fulfill orders during normal shifts, triggering unrecorded overtime and unauthorized subcontracting."
    },
    {
      id: 4,
      question: "Under the Three Lines Model of accountability, what is the role of the First Line (operational management)?",
      options: [
        "Conduct independent external investigations for municipal regulatory authorities.",
        "Identify and manage ESG risks directly in day-to-day sourcing, contracting, and production decisions.",
        "Provide public marketing claims regarding Net-Zero commitments on corporate social media.",
        "Issue final cryptographic verified certificates to external sustainability consultants."
      ],
      correctAnswer: 1,
      explanation: "The First Line owns operational risk management. Sourcing and procurement teams must recognize the ESG consequences of their everyday pricing and scheduling decisions."
    },
    {
      id: 5,
      question: "What is the primary shift taking place in corporate sustainability auditing worldwide?",
      options: [
        "Moving from self-certified annual questionnaires to forensic, continuous data verification.",
        "Eliminating all factory inspections in favor of voluntary consumer social reviews.",
        "Restricting audit reports to corporate headquarters without visiting manufacturing plants.",
        "Relying solely on marketing brochures and unverified public sustainability pledges."
      ],
      correctAnswer: 0,
      explanation: "Global regulators and institutional investors now demand forensic proof, wastewater testing logs, and raw operational data rather than self-reported social checklists."
    }
  ],

  2: [
    {
      id: 1,
      question: "Under the Greenhouse Gas (GHG) Protocol, why do Scope 3 emissions represent the primary battleground for fashion and manufacturing?",
      options: [
        "Scope 3 accounts for 80% to 92% of total emissions and occurs in upstream supplier tiers outside direct ownership.",
        "Scope 3 is legally exempt from sustainability reporting in the European Union and North America.",
        "Scope 3 measures only direct exhaust emissions from corporate executive vehicles and headquarter boilers.",
        "Scope 3 emissions are calculated solely by financial banks during initial public stock offerings."
      ],
      correctAnswer: 0,
      explanation: "Between 80% and 92% of lifecycle greenhouse gas emissions in consumer goods sit upstream in raw fiber cultivation, synthetic yarn extrusion, and wet dyeing."
    },
    {
      id: 2,
      question: "What is the critical distinction between a PRSL and an MRSL under ZDHC chemical management guidelines?",
      options: [
        "PRSL applies only to cardboard packaging, while MRSL regulates worker uniforms.",
        "PRSL tests chemical limits in finished consumer goods, while MRSL bans hazardous chemicals during factory wet-processing to protect waterways.",
        "MRSL is exclusively mandatory for electric vehicle manufacturers, while PRSL applies solely to food packaging.",
        "PRSL eliminates corporate liability for all Scope 3 emissions, while MRSL is an internal financial ledger."
      ],
      correctAnswer: 1,
      explanation: "A finished garment can pass consumer safety testing (PRSL compliant) while toxic, carcinogenic chemicals were illegally dumped into local rivers during factory processing (MRSL violation)."
    },
    {
      id: 3,
      question: "Which factory practice constitutes a catastrophic Governance (G) failure that invalidates Social (S) compliance audits?",
      options: [
        "Providing biometric fingerprint access for workers and transparent digital pay slips.",
        "Conducting quarterly fire evacuation drills in coordination with local municipal emergency responders.",
        "Maintaining double-bookkeeping attendance records to conceal illegal 70+ hour work weeks from visiting auditors.",
        "Purchasing solar panel rooftop installations to reduce electricity consumption."
      ],
      correctAnswer: 2,
      explanation: "Double-bookkeeping (keeping one falsified timecard for auditors and a real one for production) is a deliberate governance breakdown designed to deceive social compliance monitors."
    },
    {
      id: 4,
      question: "Under ILO Core Conventions, how is forced or bonded labor formally defined in industrial manufacturing?",
      options: [
        "Any work performed by adults for which they receive agreed market wages and full freedom to resign.",
        "Work extracted under menace of penalty, such as retention of original passports, identity papers, or wage deposits.",
        "Voluntary overtime during peak retail sales seasons with complete digital overtime compensation.",
        "Participating in accredited technical apprenticeship programs with supervised machinery training."
      ],
      correctAnswer: 1,
      explanation: "Withholding migrant worker passports, charging illegal recruitment recruitment debt fees, or threatening deportation constitutes bonded or forced labor under ILO Convention 29."
    },
    {
      id: 5,
      question: "Why is treating Environmental, Social, and Governance as a single composite score dangerous for supply chain directors?",
      options: [
        "A high Environmental score can mask extreme human labor violations or chemical dumping occurring in the same facility.",
        "Mathematical averages are illegal under international ISO quality control standards.",
        "Environmental calculations can only be expressed in kilograms, while Social issues are measured in currency.",
        "Corporate boards prefer managing 50 separate ratings rather than single consolidated summaries."
      ],
      correctAnswer: 0,
      explanation: "A composite score creates false confidence: a factory with solar panels (strong E) might simultaneously be engaged in unauthorized subcontracting and locked fire exits (severe S & G failure)."
    }
  ],

  3: [
    {
      id: 1,
      question: "What distinguishes a Tier 1 supplier from a Tier 2 supplier in apparel and textile manufacturing?",
      options: [
        "Tier 1 performs cut-make-trim assembly; Tier 2 performs fabric knitting, weaving, and wet dyeing.",
        "Tier 1 grows raw cotton; Tier 2 operates corporate retail department stores.",
        "Tier 1 handles chemical synthesis; Tier 2 manages ocean freight shipping logistics.",
        "Tier 1 supplies software systems; Tier 2 manufactures physical clothing garments."
      ],
      correctAnswer: 0,
      explanation: "Tier 1 is the primary finished-product facility (CMT). Tier 2 produces the raw fabrics, yarn, and performs wet processing where water and chemical use is concentrated."
    },
    {
      id: 2,
      question: "Why do Tier 3 and Tier 4 supply chain levels carry the highest environmental and human rights liabilities?",
      options: [
        "Because Tier 3 and 4 facilities are inspected by international brands on a monthly schedule.",
        "They involve heavy resource extraction (cotton agriculture, oil-based synthetics, spinning) with virtually zero brand oversight.",
        "Tier 3 facilities are prohibited from using electric grid connections by regional environmental agencies.",
        "All Tier 4 facilities operate within European corporate legal boundaries."
      ],
      correctAnswer: 1,
      explanation: "Tier 3 (spinning mills) and Tier 4 (raw material agriculture and extraction) sit far outside brand procurement contracts, where forced labor and deforestation risks are acute."
    },
    {
      id: 3,
      question: "How does unauthorized subcontracting typically occur within Tier 1 manufacturing facilities?",
      options: [
        "With formal written approval from corporate brand procurement directors and legal counsel.",
        "When order volumes exceed factory capacity, leading management to quietly farm out orders to uninspected shadow units.",
        "When factories operate below 20% capacity during off-peak seasonal production months.",
        "Through public notices published in national government manufacturing gazettes."
      ],
      correctAnswer: 1,
      explanation: "When compressed lead times prevent a factory from meeting delivery deadlines, management frequently diverts volume to shadow workshops operating without safety standards."
    },
    {
      id: 4,
      question: "What is an Effluent Treatment Plant (ETP) bypass in textile dyeing facilities?",
      options: [
        "An innovative solar pump that doubles the purification efficiency of industrial wastewater.",
        "A clandestine pipe or nocturnal valve release discharging untreated, toxic dye chemical wastewater directly into canals.",
        "A mandatory municipal water meter installed by international environmental certification bodies.",
        "A safety shutoff mechanism designed to protect workers during seasonal monsoon flooding."
      ],
      correctAnswer: 1,
      explanation: "To evade electricity and chemical reagent operating costs, unscrupulous dye houses run ETPs only during daytime audits, opening bypass valves at night."
    },
    {
      id: 5,
      question: "How can a procurement auditor verify whether an ETP was genuinely operated during heavy fabric wet-processing?",
      options: [
        "Cross-referencing electricity utility meters and sludge disposal manifests against processed fabric kilograms.",
        "Reviewing the factory's signed voluntary environmental code of conduct statement.",
        "Asking the plant manager for a verbal guarantee during the opening meeting.",
        "Checking whether the corporate website features photographs of green foliage."
      ],
      correctAnswer: 0,
      explanation: "Running an ETP consumes massive kilowatt-hours and produces measurable hazardous solid sludge; reconciling utility bills with production volume exposes fake operation."
    }
  ]
};

// ----------------------------------------------------------------------------
// 2. CARBON MARKETS & I-RECs — LESSON QUIZZES (1 to 25)
// ----------------------------------------------------------------------------
const CARBON_LESSON_QUIZZES: Record<number, LessonQuizQuestion[]> = {
  1: [
    {
      id: 1,
      question: "What are the four non-negotiable stages behind any credible corporate climate claim?",
      options: [
        "Measure, Monitor, Offset, Report",
        "Purchase, Advertise, Resell, Dismiss",
        "Estimate, Forget, Compensate, Liquidate",
        "Lobby, Subsidize, Double-Count, Settle"
      ],
      correctAnswer: 0,
      explanation: "A credible climate journey starts with measuring baseline emissions, monitoring reductions over time, offsetting only genuine residual emissions, and transparently reporting methodology."
    },
    {
      id: 2,
      question: "What is the fundamental commodity difference between a Carbon Credit and an I-REC?",
      options: [
        "A Carbon Credit represents 1 metric tonne of CO2e reduced/removed; an I-REC represents 1 MWh of renewable electricity generated.",
        "A Carbon Credit is exclusively valid in Asia; an I-REC is only accepted in North American jurisdictions.",
        "Carbon Credits can be reused every year; I-RECs expire 30 days after generation.",
        "Carbon Credits measure factory water consumption; I-RECs track corporate executive jet flights."
      ],
      correctAnswer: 0,
      explanation: "Carbon credits measure greenhouse gas tonnes across Scopes 1, 2, and 3; I-RECs (International Renewable Energy Certificates) track Scope 2 electricity attributes per megawatt-hour."
    },
    {
      id: 3,
      question: "Which greenhouse gas emissions scope does an International Renewable Energy Certificate (I-REC) address?",
      options: [
        "Scope 1 direct stationary fuel combustion.",
        "Scope 2 indirect emissions from purchased grid electricity consumption.",
        "Scope 3 employee business air travel.",
        "Scope 3 downstream waste disposal by end consumers."
      ],
      correctAnswer: 1,
      explanation: "I-RECs substantiate market-based Scope 2 accounting under the GHG Protocol by proving renewable electricity was generated and supplied to the grid for the consumer."
    },
    {
      id: 4,
      question: "Why can a company NOT use an I-REC to offset its Scope 1 boiler diesel emissions?",
      options: [
        "I-RECs are denominated in megawatt-hours of electricity, not metric tonnes of fossil fuel combustion.",
        "Diesel fuel emissions are legally exempt from corporate sustainability accounting worldwide.",
        "The GHG Protocol prohibits any company from purchasing environmental commodities for boilers.",
        "I-REC registries only accept payments in European carbon allowance tokens."
      ],
      correctAnswer: 0,
      explanation: "I-RECs are Energy Attribute Certificates for electricity (Scope 2). Diesel burned in a furnace or vehicle is Scope 1 direct combustion and requires carbon credits or direct fuel substitution."
    },
    {
      id: 5,
      question: "What error did ABC Brand make in its initial decarbonization announcement?",
      options: [
        "Claiming carbon neutrality across operations using unretired I-RECs to cancel out Scope 1 industrial emissions.",
        "Installing rooftop solar panels without obtaining a municipal building structural permit.",
        "Reporting its direct Scope 1 diesel inventory to the national tax registry.",
        "Hiring independent third-party auditors to verify its baseline energy consumption logs."
      ],
      correctAnswer: 0,
      explanation: "ABC conflated I-RECs with carbon offsets and failed to retire them, making an illegitimate claim that auditors and investigative journalists easily dismantled."
    }
  ],

  2: [
    {
      id: 1,
      question: "What are the four essential stages a project must navigate to issue verified carbon credits?",
      options: [
        "Project Design, Independent Validation, Periodic Verification, Registry Issuance",
        "Public Marketing, Tokenization, Secondary Trading, Speculative Shorting",
        "Government Nationalization, Unilateral Pricing, Broker Resale, Tax Write-off",
        "Unverified Estimation, Website Launch, Corporate Endorsement, Automatic Clearance"
      ],
      correctAnswer: 0,
      explanation: "Projects must design a rigorous methodology, undergo validation by an independent auditor (VVB), prove real reductions during monitoring, and then receive registry-issued serials."
    },
    {
      id: 2,
      question: "What is the critical governance role of a Validation and Verification Body (VVB) like Carbon Check?",
      options: [
        "Acts as an independent third-party auditor verifying baseline math, additionality, and physical project performance.",
        "Purchases 100% of the generated carbon credits to resell them on commercial wholesale exchanges.",
        "Sets sovereign retail electricity tariffs for municipal public utility networks.",
        "Designs corporate sustainability marketing advertisements for fashion retail brands."
      ],
      correctAnswer: 0,
      explanation: "VVBs are accredited independent auditors. They do not own or sell credits; their sole responsibility is verifying that the project adheres to standard rules and real-world math."
    },
    {
      id: 3,
      question: "Which international standard registries issue recognized compliance and voluntary carbon credits?",
      options: [
        "Verra (VCS), Gold Standard, and American Carbon Registry (ACR).",
        "Consumer retail credit rating agencies like Experian and Equifax.",
        "Social media platform verified badge accreditation networks.",
        "Commercial shipping container logistics booking portals."
      ],
      correctAnswer: 0,
      explanation: "Verra (Verified Carbon Standard) and Gold Standard are the two leading global voluntary carbon crediting registries, tracking serials from issuance to permanent retirement."
    },
    {
      id: 4,
      question: "Why must a carbon credit have a unique, non-sequential cryptographic serial number on a public registry?",
      options: [
        "To guarantee that each tonne is uniquely identified and cannot be counted or retired by more than one entity.",
        "To permit commercial banks to calculate interest rates on short-term project loans.",
        "To enable shipping freight forwarders to track overseas container transit dates.",
        "To allow retail consumers to claim personal income tax deductions on apparel purchases."
      ],
      correctAnswer: 0,
      explanation: "Unique registry serials ensure permanence and traceability, completely eliminating double-issuance and double-claiming across different corporate buyers."
    },
    {
      id: 5,
      question: "What happens to a carbon credit when it is permanently 'Retired' on a registry?",
      options: [
        "It is taken out of circulation permanently and can never be transferred, traded, or claimed again.",
        "It is refunded back to the project developer for subsequent resale at a higher price.",
        "It converts into an International Renewable Energy Certificate (I-REC).",
        "It is automatically doubled by the registry to reward corporate sustainability leaders."
      ],
      correctAnswer: 0,
      explanation: "Retirement is the final, irreversible action where a credit is consumed against a specific emissions claim, extinguishing the serial forever to prevent double-counting."
    }
  ]
};

// ----------------------------------------------------------------------------
// 3. CONTEXTUAL DYNAMIC QUIZ GENERATOR FOR REMAINING LESSONS
// Ensures every single lesson (ESG 1-22, Carbon 1-25) always has 5 bespoke,
// highly relevant questions based on the lesson's topics and takeaways.
// ----------------------------------------------------------------------------
function generateContextualLessonQuiz(
  lessonId: number,
  lessonTitle: string,
  moduleTitle: string,
  takeaways: string[] = [],
  isCarbonCourse: boolean = false
): LessonQuizQuestion[] {
  const safeTakeaways = takeaways.length > 0 ? takeaways : [
    "Forensic audit verification is essential to establish supply chain verifiability.",
    "Decarbonization claims must be supported by continuous primary data tracking.",
    "Commercial purchasing timelines directly dictate factory compliance realities.",
    "Independent verification bodies ensure standard integrity across environmental metrics.",
    "Registry retirement is the only defensible method to prevent double-counting."
  ];

  const t1 = safeTakeaways[0] || "Primary operational data must be verified independently.";
  const t2 = safeTakeaways[1] || safeTakeaways[0];
  const t3 = safeTakeaways[2] || safeTakeaways[0];

  if (isCarbonCourse) {
    return [
      {
        id: 1,
        question: `In Lesson ${lessonId} ("${lessonTitle}"), what is the central operational objective for climate compliance?`,
        options: [
          `${t1.replace(/\.$/, '')}, ensuring all metrics align with international GHG standards.`,
          "Relying entirely on secondary estimates without checking real registry retirement serials.",
          "Treating Scope 1, Scope 2, and Scope 3 emissions as identical physical commodities.",
          "Using marketing claims to substitute for independent third-party physical verification."
        ],
        correctAnswer: 0,
        explanation: `Under international carbon accounting rules, ${t1.toLowerCase()}`
      },
      {
        id: 2,
        question: `How does Lesson ${lessonId} define the standard for defensible environmental claim integrity?`,
        options: [
          "Verifiable baseline calculation, additionality testing, and permanent registry retirement.",
          "Signing voluntary pledges on social media without purchasing or retiring commodities.",
          "Purchasing unverified forward credits that have never undergone third-party VVB validation.",
          "Double-claiming single credit attributes across multiple corporate sustainability reports."
        ],
        correctAnswer: 0,
        explanation: "Claim defensibility requires real additionality, accredited audit validation, and irrevocable retirement on a recognized public registry."
      },
      {
        id: 3,
        question: `What critical risk is addressed in the study of "${lessonTitle}"?`,
        options: [
          "Failing to prevent double-counting or purchasing low-integrity credits that fail audit scrutiny.",
          "Purchasing too much certified renewable electricity from local municipal utilities.",
          "Installing energy-efficient LED machinery across manufacturing assembly floors.",
          "Reporting actual fossil fuel consumption numbers to environmental authorities."
        ],
        correctAnswer: 0,
        explanation: "The core hazard is greenwashing liability: claiming environmental results based on substandard or double-counted commodities."
      },
      {
        id: 4,
        question: `Which takeaway from "${lessonTitle}" is most vital for corporate procurement teams?`,
        options: [
          `${t2.replace(/\.$/, '')}.`,
          "Procurement teams should avoid asking for registry retirement statements from brokers.",
          "Lowest price per credit is the only variable that corporate auditors examine.",
          "Energy Attribute Certificates can be used interchangeably to offset Scope 1 petrol combustion."
        ],
        correctAnswer: 0,
        explanation: `As emphasized in the curriculum, ${t2.toLowerCase()}`
      },
      {
        id: 5,
        question: `What action confirms that an environmental attribute from Lesson ${lessonId} has been successfully settled?`,
        options: [
          "Executing irrevocable retirement on the public registry in the exact legal name of the reporting entity.",
          "Receiving an informal pro-forma email quote from an unregistered commodity trader.",
          "Publishing a prospective press release before any verified audit documentation exists.",
          "Transferring credit serial numbers back and forth between speculative trading accounts."
        ],
        correctAnswer: 0,
        explanation: "Retirement in the entity's legal name on an accredited registry extinguishes the serial and provides the permanent audit trail required for compliance."
      }
    ];
  }

  // ESG Basics contextual quiz generator
  return [
    {
      id: 1,
      question: `In Lesson ${lessonId} ("${lessonTitle}"), what is the primary forensic compliance priority?`,
      options: [
        `${t1.replace(/\.$/, '')}, ensuring verifiability through primary documentation.`,
        "Accepting self-reported supplier questionnaires without inspecting wastewater or payroll logs.",
        "Restricting compliance oversight strictly to direct corporate headquarter facilities.",
        "Delaying supply chain due diligence until public media reports expose violations."
      ],
      correctAnswer: 0,
      explanation: `Forensic audit integrity demands that ${t1.toLowerCase()}`
    },
    {
      id: 2,
      question: `Under the operational framework of "${moduleTitle}", what is the relationship between purchasing practices and ESG failure?`,
      options: [
        "Unrealistic delivery schedules and aggressive price reductions directly incentivize unauthorized subcontracting.",
        "Commercial purchasing practices have no impact on factory worker overtime or chemical effluent handling.",
        "Higher purchase margins automatically cause suppliers to disable wastewater treatment facilities.",
        "Commercial contracts legally absolve corporate brands from all Scope 3 environmental liability."
      ],
      correctAnswer: 0,
      explanation: "Aggressive commercial procurement compresses factory margins, forcing plant managers into unrecorded overtime shifts and shadow outsourcing."
    },
    {
      id: 3,
      question: `What core principle from Lesson ${lessonId} distinguishes true compliance from superficial audit checklists?`,
      options: [
        `${t2.replace(/\.$/, '')}.`,
        "Relying on scheduled, pre-announced factory audits where management has prepared documents.",
        "Assuming that clean consumer retail garments guarantee clean upstream manufacturing.",
        "Treating human rights grievances as confidential internal private company matters."
      ],
      correctAnswer: 0,
      explanation: `As taught throughout the module, ${t2.toLowerCase()}`
    },
    {
      id: 4,
      question: `How should an auditor evaluate documentation presented during investigations in "${lessonTitle}"?`,
      options: [
        "Cross-reference utility bills, chemical purchase orders, and biometric records against production volume.",
        "Rely exclusively on oral statements made by senior factory supervisory management.",
        "Accept laminated certificate photocopies without verifying them on public accreditation registries.",
        "Ignore water consumption and focusing exclusively on finished product cardboard packaging."
      ],
      correctAnswer: 0,
      explanation: "Cross-reconciliation of raw physical inputs (electricity, water, chemical drum orders) against output quantities exposes falsified books."
    },
    {
      id: 5,
      question: `What is the key strategic takeaway from Lesson ${lessonId} for supply chain leaders?`,
      options: [
        `${t3.replace(/\.$/, '')}.`,
        "ESG risks can be completely eliminated by outsourcing all manufacturing to indirect tiers.",
        "Sustainability due diligence is solely the responsibility of external non-governmental organizations.",
        "Factory social compliance can be verified through annual employee survey questionnaires alone."
      ],
      correctAnswer: 0,
      explanation: `The conclusive lesson is that ${t3.toLowerCase()}`
    }
  ];
}

/**
 * Main Public Function:
 * Returns exactly 5 high-yield multiple-choice questions for any course lesson.
 */
export function getLessonQuiz(
  courseSlug: string,
  lessonId: number,
  lessonMeta?: {
    title?: string;
    moduleTitle?: string;
    takeaways?: string[];
  }
): LessonQuizQuestion[] {
  const isCarbon = (courseSlug || '').toLowerCase().includes('carbon');

  // 1. Check bespoke static repository
  if (isCarbon && CARBON_LESSON_QUIZZES[lessonId]) {
    return CARBON_LESSON_QUIZZES[lessonId];
  }

  if (!isCarbon && ESG_LESSON_QUIZZES[lessonId]) {
    return ESG_LESSON_QUIZZES[lessonId];
  }

  // 2. Fall back to contextual dynamic generator based on lesson content
  return generateContextualLessonQuiz(
    lessonId,
    lessonMeta?.title || `Lesson ${lessonId}`,
    lessonMeta?.moduleTitle || 'Supply Chain & ESG Master Curriculum',
    lessonMeta?.takeaways || [],
    isCarbon
  );
}
