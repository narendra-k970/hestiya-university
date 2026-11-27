// ============================================================================
// HESTIYA UNIVERSITY — LESSON KNOWLEDGE CHECKPOINT QUIZ ENGINE
// Comprehensive 5-question forensic checkpoint quizzes for:
// 1. ESG Basics for Fashion & Manufacturing Supply Chains (22 Lessons)
// 2. Carbon Markets & I-RECs Fundamentals (25 Lessons)
// ============================================================================

export interface LessonQuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // 0=A, 1=B, 2=C, 3=D
  explanation: string;
}

// ----------------------------------------------------------------------------
// 1. ESG BASICS FOR FASHION & SUPPLY CHAINS (22 LESSONS)
// ----------------------------------------------------------------------------
export const ESG_LESSON_QUIZZES: Record<number, LessonQuizQuestion[]> = {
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
  ],

  4: [
    {
      id: 1,
      question: "Under ZDHC guidelines, what hazard is caused by Azo dyes that break down into aromatic amines?",
      options: [
        "They are potent human carcinogens that persist in aquatic environments and poison community drinking wells.",
        "They cause cotton yarns to shrink excessively during household laundering.",
        "They double the electrical consumption of industrial garment sewing machines.",
        "They prevent shipping containers from being unloaded at modern container terminals."
      ],
      correctAnswer: 0,
      explanation: "Certain banned Azo dyes cleave into carcinogenic aromatic amines, posing acute toxicity risks to both factory workers and downstream ecosystems."
    },
    {
      id: 2,
      question: "Why is testing finished retail garments insufficient to prove chemical environmental compliance?",
      options: [
        "Finished garment tests cannot detect chemicals that were rinsed off and dumped into municipal waterways during dyeing.",
        "Garments lose all chemical traces once packaged into cardboard delivery boxes.",
        "Retail stores are legally immune from chemical safety regulations under WTO treaties.",
        "Textile laboratories only accept wet liquid chemical drums for analytical gas chromatography."
      ],
      correctAnswer: 0,
      explanation: "A garment can test clean on the retail shelf while tons of toxic processing chemicals were washed directly into local river systems during manufacturing."
    },
    {
      id: 3,
      question: "What constitutes a chemical inventory red flag during a Tier 2 wet-processing plant inspection?",
      options: [
        "Chemical barrels lacking GHS safety labels or possessing handwritten product codes concealing their formulation.",
        "Barrels stored on secondary containment spill pallets with complete Safety Data Sheets (SDS).",
        "Automated dispensing systems linked directly to dye machine computer recipes.",
        "Workers wearing certified chemical respirators and heavy nitrile protective gloves."
      ],
      correctAnswer: 0,
      explanation: "Unlabeled chemical drums and proprietary unlisted recipes are common methods used to conceal cheap, banned solvents and scouring agents from visiting auditors."
    },
    {
      id: 4,
      question: "How does the ZDHC Gateway database assist brands in auditing chemical inputs?",
      options: [
        "It provides a centralized register of verified MRSL-compliant chemical formulations from accredited chemical formulators.",
        "It acts as a public cryptocurrency exchange for purchasing synthetic polyester raw chips.",
        "It issues municipal construction permits for commercial garment manufacturing zones.",
        "It tracks retail consumer returns across international department store networks."
      ],
      correctAnswer: 0,
      explanation: "The ZDHC Gateway allows wet-processing mills to verify that their purchased dyestuffs and auxiliaries meet MRSL Level 1, 2, or 3 verification standards."
    },
    {
      id: 5,
      question: "In forensic chemical auditing, what does 'mass balance reconciliation' calculate?",
      options: [
        "Whether the total kilograms of chemicals purchased equals the chemicals consumed in authorized recipes plus documented hazardous waste.",
        "The physical weight of garments before and after steam ironing in finishing departments.",
        "The financial profit margin realized by chemical sales representatives in regional markets.",
        "The ratio of male to female workers operating dyeing machines in the wet facility."
      ],
      correctAnswer: 0,
      explanation: "Mass balance reconciles purchased chemical inventory against production volume and disposal logs to detect undocumented off-the-books chemical usage."
    }
  ],

  5: [
    {
      id: 1,
      question: "What is the fundamental operational difference between biological and chemical wastewater treatment in textile mills?",
      options: [
        "Biological uses bacteria to digest organic compounds; chemical uses coagulants and flocculants to precipitate dyes and heavy metals.",
        "Biological is used exclusively for cardboard packaging; chemical is used only for employee cafeteria waste.",
        "Biological treatment operates only during night shifts; chemical treatment runs strictly on weekends.",
        "Biological treatment produces zero solid waste; chemical treatment consumes zero electrical energy."
      ],
      correctAnswer: 0,
      explanation: "Biological systems utilize activated sludge microorganisms to consume dissolved organics, while physicochemical treatment precipitates suspended solids and color complexes."
    },
    {
      id: 2,
      question: "Why is Chemical Oxygen Demand (COD) a crucial parameter in textile wastewater compliance?",
      options: [
        "It measures the total oxygen required to chemically oxidize organic pollutants, reflecting severe water pollution potential.",
        "It indicates the exact temperature of water pumped into steam boiler systems.",
        "It measures the percentage of cotton fiber lost during mechanical carding processes.",
        "It determines the electrical resistivity of synthetic nylon yarns."
      ],
      correctAnswer: 0,
      explanation: "High COD discharges deplete dissolved oxygen in receiving rivers, suffocating aquatic life and turning natural waterways into septic, dead zones."
    },
    {
      id: 3,
      question: "What forensic document must a factory provide to prove hazardous ETP sludge was legally processed?",
      options: [
        "A stamped hazardous waste manifest from a licensed, state-authorized treatment and disposal facility (TSDF).",
        "A handwritten note signed by the internal security guard at the factory entrance gate.",
        "A corporate sustainability brochure featuring photographs of clean rivers.",
        "An invoice for commercial laundry detergent purchased from a local market vendor."
      ],
      correctAnswer: 0,
      explanation: "Hazardous chemical sludge cannot be dumped in municipal landfills. Disposal manifests signed by authorized TSDF operators provide the only legal proof of containment."
    },
    {
      id: 4,
      question: "How do Zero Liquid Discharge (ZLD) systems function in advanced textile processing regions?",
      options: [
        "They recover 95%+ of water through reverse osmosis and evaporators, recycling all brine and generating dry salt cakes.",
        "They store untreated wastewater indefinitely in open unlined earthen storage ponds.",
        "They vaporize industrial effluent into the atmosphere using diesel turbine exhausts.",
        "They pipe raw industrial effluent directly into deep underground aquifers."
      ],
      correctAnswer: 0,
      explanation: "ZLD facilities recover purified water for factory reuse while concentrating dissolved salts into solid crystallization cakes, discharging zero liquid into local ecosystems."
    },
    {
      id: 5,
      question: "What is an auditor looking for when inspecting the perimeter boundary walls of a wet-processing plant?",
      options: [
        "Concealed drain outlets, buried pipes, or fresh concrete patches indicating clandestine effluent bypass channels.",
        "Whether decorative floral gardens have been planted along the security perimeter fence.",
        "The architectural color scheme of the factory administration office building.",
        "The brand logos displayed on employee personal commuter motorcycles."
      ],
      correctAnswer: 0,
      explanation: "Auditors walk perimeter boundaries to locate nocturnal bypass pipes, storm drain interconnections, and buried hoses used to dump effluent without treating it."
    }
  ],

  6: [
    {
      id: 1,
      question: "Why does mechanical textile recycling often result in lower-quality yarn compared to virgin fiber?",
      options: [
        "Mechanical tearing and shredding shortens fiber staple length, requiring blending with virgin fiber to maintain yarn strength.",
        "Mechanical recycling causes polyester polymers to turn into radioactive chemical isotopes.",
        "Recycled fibers cannot be dyed using standard synthetic or natural textile dyestuffs.",
        "International shipping regulations prohibit garments made from mechanically shredded fibers."
      ],
      correctAnswer: 0,
      explanation: "Tearing fabric back into fiber damages the structural integrity, drastically reducing fiber length and tensile strength unless reinforced with virgin material."
    },
    {
      id: 2,
      question: "What is the primary technical barrier preventing widespread textile-to-textile recycling today?",
      options: [
        "Blended fabrics (e.g., poly-cotton, cotton-elastane) are extremely difficult and costly to separate at commercial scale.",
        "Consumers refuse to purchase garments containing any recycled content.",
        "Textile manufacturing machinery can only process 100% pure animal wool fibers.",
        "European customs authorities ban imports of clothing manufactured from post-industrial scrap."
      ],
      correctAnswer: 0,
      explanation: "Most commercial apparel uses fiber blends. Separating synthetic elastane and polyester from natural cotton requires complex chemical or thermomechanical separation."
    },
    {
      id: 3,
      question: "What forensic evidence confirms that 'recycled polyester' (rPET) claims in fabric are authentic?",
      options: [
        "Transaction Certificates (TCs) from accredited certification bodies tracing rPET flakes from recycling source to finished yarn.",
        "A marketing label attached to the garment printed on brown recycled craft paper.",
        "A letter of declaration written and signed by the factory sales department manager.",
        "A laboratory certificate proving the garment does not conduct static electricity."
      ],
      correctAnswer: 0,
      explanation: "Authentic recycled claims require GRS (Global Recycled Standard) or RCS Transaction Certificates linking raw bottle flake purchase orders to yarn spinning lots."
    },
    {
      id: 4,
      question: "How do microfibers shed from synthetic garments impact marine ecosystems?",
      options: [
        "They are ingested by plankton and fish, entering the global food chain while adsorbing toxic chemical pollutants.",
        "They dissolve completely in saltwater within 48 hours without causing biological harm.",
        "They increase oceanic water alkalinity and eliminate global coral bleaching.",
        "They float exclusively on surface waters and are harvested commercially by fishing vessels."
      ],
      correctAnswer: 0,
      explanation: "Synthetic microplastics persist for centuries in aquatic food webs, bioaccumulating in marine organisms and adsorbing hydrophobic organic toxins."
    },
    {
      id: 5,
      question: "What is 'downcycling' in the context of textile supply chain waste?",
      options: [
        "Converting post-consumer garments into lower-grade industrial rags, insulation, or carpet padding rather than new clothing.",
        "Exporting unsold luxury retail apparel to secondary international markets at discounted prices.",
        "Returning defective garments to factory finishing lines for seam re-stitching.",
        "Using renewable solar electricity to power mechanical garment cutting tables."
      ],
      correctAnswer: 0,
      explanation: "Downcycling captures material value temporarily in low-grade products (like car insulation) from which further recycling is impossible, ultimately ending in landfills."
    }
  ],

  7: [
    {
      id: 1,
      question: "Which four principles form the foundation of the ILO 1998 Declaration on Fundamental Principles and Rights at Work?",
      options: [
        "Freedom of association, elimination of forced labor, abolition of child labor, elimination of discrimination.",
        "Free international shipping, zero corporate taxes, unrestricted overtime, and privatized water utilities.",
        "Mandatory piece-rate wages, prohibition of worker unions, uninspected overtime shifts, and company-run stores.",
        "Standardized retail pricing, compulsory consumer loyalty schemes, automated sewing lines, and offshore banking."
      ],
      correctAnswer: 0,
      explanation: "The ILO Core Conventions establish non-negotiable human rights: freedom of association, freedom from forced labor, abolition of child labor, and workplace equality."
    },
    {
      id: 2,
      question: "Why is freedom of association considered an enabling right in labor compliance?",
      options: [
        "When workers have the right to organize and bargain collectively, they can identify and correct workplace safety and wage abuses themselves.",
        "It eliminates the need for factory managers to track daily employee attendance hours.",
        "It guarantees that commercial apparel brands achieve 100% profit margins on seasonal collections.",
        "It automatically exempts industrial manufacturing facilities from national labor inspection laws."
      ],
      correctAnswer: 0,
      explanation: "Collective worker representation empowers employees to negotiate fair wages and halt dangerous operations without fearing termination or employer retaliation."
    },
    {
      id: 3,
      question: "What constitutes an illegal wage deduction under standard international labor benchmarks?",
      options: [
        "Deducting money from worker wages for minor stitching defects, disciplinary penalties, or broken needles.",
        "Deducting legally mandated national social security and pension contributions.",
        "Withholding personal income tax calculated according to government tax schedules.",
        "Deducting authorized, worker-approved contributions to an employee emergency mutual fund."
      ],
      correctAnswer: 0,
      explanation: "Penalizing workers financially for production mistakes or using disciplinary wage deductions violates ILO standards and pushes take-home wages below legal minimums."
    },
    {
      id: 4,
      question: "In forensic social auditing, what is the 'shadow audit' technique?",
      options: [
        "Conducting off-site, confidential interviews with workers away from factory management and supervisory surveillance.",
        "Inspecting factory machinery blueprints in corporate headquarters without visiting the production site.",
        "Relying exclusively on annual supplier self-assessment questionnaires submitted via email.",
        "Announcing factory inspection dates two months in advance to allow management to clean facilities."
      ],
      correctAnswer: 0,
      explanation: "Workers rarely speak truthfully inside factory walls due to fear of firing. Off-site interviews in community centers reveal unrecorded hours and abusive practices."
    },
    {
      id: 5,
      question: "What is the legal difference between 'minimum wage' and 'living wage'?",
      options: [
        "Minimum wage is the government statutory floor; living wage covers food, housing, healthcare, education, and modest savings for a family.",
        "Minimum wage applies only to white-collar executives; living wage is paid exclusively to manual factory workers.",
        "Minimum wage is calculated in gold bullion; living wage is denominated in local municipal paper currency.",
        "There is zero difference; both terms are legally identical in every global manufacturing jurisdiction."
      ],
      correctAnswer: 0,
      explanation: "Statutory minimum wages in many manufacturing hubs are set below the poverty threshold. A living wage ensures workers and their dependents live in dignity."
    }
  ],

  8: [
    {
      id: 1,
      question: "Under the Employer Pays Principle (EPP), who is legally responsible for recruitment fees and migration costs?",
      options: [
        "The employer must bear all costs; no worker should ever pay for a job or recruitment agency fee.",
        "The individual migrant worker must repay recruitment fees through weekly factory salary deductions.",
        "The municipal government of the worker's home village must reimburse recruitment agents.",
        "International consumer retail customers must pay a mandatory recruitment surcharge at checkout."
      ],
      correctAnswer: 0,
      explanation: "The Employer Pays Principle mandates that hiring costs, work permits, and agency fees are employer business costs, preventing recruitment debt bondage."
    },
    {
      id: 2,
      question: "Which operational practice is a primary indicator of forced labor under ILO Convention 29?",
      options: [
        "Management retaining original worker passports or national identity cards in a locked administrative safe.",
        "Issuing laminated company identification badges with employee names and photographs.",
        "Providing digital biometric access cards for entering clean, air-conditioned cafeteria facilities.",
        "Offering voluntary professional skills development courses during paid working hours."
      ],
      correctAnswer: 0,
      explanation: "Withholding passports or identity papers traps workers at the facility, making it impossible for them to leave or return home freely."
    },
    {
      id: 3,
      question: "How does debt bondage manifest among migrant textile workers in industrial clusters?",
      options: [
        "Workers borrow money at exorbitant interest rates from recruitment agents to secure jobs, working months without net pay to service debt.",
        "Workers invest company profits into secondary corporate stock market mutual funds.",
        "Factory management pays workers double their statutory salaries during holiday festive periods.",
        "Migrant employees receive subsidized government housing with zero interest loans."
      ],
      correctAnswer: 0,
      explanation: "Recruitment debt traps workers in bondage: all earned income goes toward paying broker fees, leaving them unable to quit without facing financial destruction or violence."
    },
    {
      id: 4,
      question: "Why do prison labor and state-imposed forced labor pose extreme compliance risks in raw cotton sourcing?",
      options: [
        "They violate international human rights laws and trigger immediate import detentions (e.g., US UFLPA) at destination ports.",
        "Prison-harvested cotton fibers cannot be spun into standard industrial yarn counts.",
        "State cotton agencies sell agricultural raw fiber at 500% above international market rates.",
        "Prison labor facilities are legally immune from chemical environmental testing standards."
      ],
      correctAnswer: 0,
      explanation: "Legislation like the Uyghur Forced Labor Prevention Act (UFLPA) enforces a rebuttable presumption that goods made in regions with state-sponsored forced labor cannot enter major markets."
    },
    {
      id: 5,
      question: "What forensic accounting tool reveals unauthorized deductions masking recruitment fees in factory payrolls?",
      options: [
        "Cross-reconciliation of gross payroll bank transfers against net cash disbursed to worker personal bank accounts.",
        "Reviewing the company's signed corporate social responsibility code of conduct.",
        "Examining promotional sales flyers displayed in corporate retail department stores.",
        "Checking whether the factory entrance features a framed photograph of the founding managing director."
      ],
      correctAnswer: 0,
      explanation: "Comparing gross payroll records with actual worker bank statements exposes clandestine kickbacks and unauthorized deductions routed back to recruitment contractors."
    }
  ],

  9: [
    {
      id: 1,
      question: "What single structural building failure caused the tragic collapse of Rana Plaza in 2013?",
      options: [
        "Heavy industrial generators and sewing machines installed on upper floors of a building designed for light commercial retail.",
        "An unexpected offshore tidal wave that flooded municipal underground railway tunnels.",
        "A chemical gas explosion in the municipal municipal water treatment plant three miles away.",
        "Excessive snow accumulation on the rooftop solar panel mounting structures."
      ],
      correctAnswer: 0,
      explanation: "Rana Plaza collapsed because four unauthorized upper floors were constructed without structural permits, loaded with vibrating industrial textile machinery that shattered support columns."
    },
    {
      id: 2,
      question: "Why is a locked emergency exit door considered a zero-tolerance catastrophic safety violation in factory audits?",
      options: [
        "In a fire, locked doors prevent evacuation within minutes, leading to mass asphyxiation and worker fatalities.",
        "Locked doors prevent factory supervisory managers from taking scheduled coffee breaks.",
        "Emergency exit locks increase the electrical power consumption of factory security alarms.",
        "Locked doors prevent third-party logistics delivery drivers from dropping off raw fabric rolls."
      ],
      correctAnswer: 0,
      explanation: "Locked fire exits (often locked by management to prevent material theft) have caused hundreds of factory fire deaths across global manufacturing hubs."
    },
    {
      id: 3,
      question: "What forensic document proves that a manufacturing facility possesses structural engineering integrity?",
      options: [
        "A formal structural building permit, architectural load calculation certificate, and approved municipal completion drawing.",
        "A valid commercial lease contract signed between the factory tenant and a private landlord.",
        "An insurance policy cover note protecting finished garments against water damage.",
        "A corporate brochure advertising the factory's annual production capacity."
      ],
      correctAnswer: 0,
      explanation: "Auditors must verify official architectural load-bearing certificates and approved municipal structural drawings to ensure machinery weight does not exceed building limits."
    },
    {
      id: 4,
      question: "What is an electrical thermographic inspection in textile manufacturing facilities?",
      options: [
        "Using infrared cameras on electrical distribution panels to detect loose connections and hot spots before they cause factory fires.",
        "Measuring the room temperature in employee dining halls during summer months.",
        "Calculating the electrical efficiency of commercial rooftop solar panel arrays.",
        "Testing whether garment sewing needles generate static friction during production shifts."
      ],
      correctAnswer: 0,
      explanation: "Electrical short-circuits and overloaded switchboards cause over 70% of factory fires; infrared thermography detects dangerous heat build-up before fires ignite."
    },
    {
      id: 5,
      question: "Under the International Accord for Health and Safety, what right do workers possess if they identify imminent structural danger?",
      options: [
        "The right to refuse unsafe work and immediately evacuate the facility without fear of termination or disciplinary penalty.",
        "The right to purchase the factory building at discounted commercial rates.",
        "The right to sell finished garments directly to retail consumers in local markets.",
        "The right to dismantle industrial sewing machinery and take components home."
      ],
      correctAnswer: 0,
      explanation: "The Accord enshrines the non-negotiable right of workers to refuse to enter cracked or hazardous buildings without risking their jobs or wages."
    }
  ],

  10: [
    {
      id: 1,
      question: "How do commercial procurement practices directly induce overtime violations in contract manufacturing?",
      options: [
        "Late tech-pack design changes combined with fixed shipping delivery dates force factories into illegal 14-hour emergency shifts.",
        "Procurement teams offer factory owners generous financial bonuses for keeping production hours strictly under 48 hours a week.",
        "Procurement contracts require factories to shut down all sewing operations during religious holiday seasons.",
        "Commercial buyers require all garments to be shipped via zero-emission sailing vessels."
      ],
      correctAnswer: 0,
      explanation: "When buyers alter design specifications late but refuse to extend shipping deadlines, factory managers have no operational choice but to force continuous overtime shifts."
    },
    {
      id: 2,
      question: "What is 'shadow subcontracting' and why does it represent severe corporate brand exposure?",
      options: [
        "Farming out production orders to uninspected, unapproved informal workshops that operate with zero fire safety or labor standards.",
        "Hiring professional actors to represent factory workers during scheduled compliance audits.",
        "Purchasing raw materials from legitimate certified organic cotton agricultural cooperatives.",
        "Installing tinted sun-control film on corporate administrative office windows."
      ],
      correctAnswer: 0,
      explanation: "Shadow workshops operate without safety oversight or legal payrolls. If a fire or child labor scandal erupts, brand labels are found in facilities the brand never audited."
    },
    {
      id: 3,
      question: "In forensic auditing, what is the 'capacity utilization check'?",
      options: [
        "Calculating whether the factory's physical machinery and registered worker head count could have produced the contracted volume in legal hours.",
        "Measuring the maximum capacity of the employee cafeteria water storage tank.",
        "Checking how many shipping container trucks can park simultaneously in the factory loading dock.",
        "Determining whether the factory rooftop can accommodate commercial telecommunication towers."
      ],
      correctAnswer: 0,
      explanation: "If a factory with 100 sewing machines produces 500,000 units in 3 weeks, basic math proves unauthorized subcontracting or illegal 20-hour shifts occurred."
    },
    {
      id: 4,
      question: "What happens when commercial buyers squeeze factory cut-make-trim (CMT) prices below actual production costs?",
      options: [
        "Factory management cuts corners on building maintenance, disables wastewater treatment, and steals worker overtime pay to survive.",
        "Factory workers receive higher hourly wages and upgraded safety personal protective equipment.",
        "The factory owner purchases modern German automated laser cutting machinery.",
        "The municipal environmental protection department awards the facility an eco-industrial certification."
      ],
      correctAnswer: 0,
      explanation: "When prices fail to cover legitimate minimum wages and operating costs, suppliers survive by stealing wages, skipping effluent treatment, and using unrecorded labor."
    },
    {
      id: 5,
      question: "How can brands structurally align commercial procurement incentives with ESG compliance?",
      options: [
        "Include ESG audit performance and stable production forecasting in buyer key performance indicators (KPIs) alongside unit cost.",
        "Fire the entire sustainability audit team and delegate compliance solely to factory self-declarations.",
        "Award commercial contracts exclusively to suppliers who offer the lowest unit price regardless of facility conditions.",
        "Prohibit factory managers from communicating with brand procurement merchandise coordinators."
      ],
      correctAnswer: 0,
      explanation: "Unless procurement merchandisers are evaluated on supplier ESG stability and lead-time fairness, purchasing decisions will continue to undermine compliance."
    }
  ],

  11: [
    {
      id: 1,
      question: "What structural characteristic defines the fast fashion business model compared to traditional apparel cycles?",
      options: [
        "Compressing design-to-retail cycles from 9 months down to 2-3 weeks and producing 50+ micro-collections annually.",
        "Manufacturing garments exclusively from hand-woven organic wool fibers.",
        "Producing small bespoke custom-tailored collections available only through private order catalogs.",
        "Guaranteeing lifetime free repair and restoration services for all sold garments."
      ],
      correctAnswer: 0,
      explanation: "Fast fashion relies on extreme speed, massive production runs of cheap synthetic clothing, and rapid obsolescence to encourage continuous consumer re-purchasing."
    },
    {
      id: 2,
      question: "Why does fast fashion drive massive global consumption of virgin fossil-fuel-based polyester?",
      options: [
        "Virgin synthetic polyester is cheap, readily available, and mechanically suited for high-speed automated sewing and printing.",
        "International climate treaties legally mandate that 80% of all clothing contain synthetic petroleum polymers.",
        "Polyester decomposes into organic plant fertilizer within 30 days of disposal in municipal landfills.",
        "Synthetic polyester yarns cannot be manufactured without consuming agricultural groundwater."
      ],
      correctAnswer: 0,
      explanation: "Polyester currently represents over 54% of global fiber production because oil-derived polymers are cheap, lightweight, and insulate brands from cotton crop pricing volatility."
    },
    {
      id: 3,
      question: "What happens to the estimated 30% of fast fashion inventory that is never purchased by consumers?",
      options: [
        "It is quietly incinerated, exported to secondary markets in the Global South, or dumped in desert landfills like the Atacama.",
        "It is permanently stored in climate-controlled corporate museum archives.",
        "It is transformed into medical-grade surgical equipment and sterile bandages.",
        "It is refunded in full to retail consumers through sovereign government tax rebates."
      ],
      correctAnswer: 0,
      explanation: "Overproduction leads to massive deadstock. Millions of tons of unsold synthetic garments are burned or dumped in desert waste sites, generating toxic environmental crises."
    },
    {
      id: 4,
      question: "How does the 'cost-per-wear' metric expose the true environmental economics of ultra-fast fashion?",
      options: [
        "Cheap synthetic items worn 2-3 times before discarding have a drastically higher environmental impact per use than durable clothing.",
        "Expensive tailored garments consume more landfill space per year than disposable synthetic dresses.",
        "Cost-per-wear is a financial calculation used exclusively by commercial shipping container operators.",
        "Garments worn more than 10 times are legally classified as hazardous industrial waste under EU regulations."
      ],
      correctAnswer: 0,
      explanation: "A $5 synthetic shirt worn twice concentrates high manufacturing emissions into negligible functional utility, making its footprint per wearing event catastrophic."
    },
    {
      id: 5,
      question: "What regulatory tool is emerging in the European Union to hold fast fashion brands accountable for textile waste?",
      options: [
        "Extended Producer Responsibility (EPR) requiring brands to fund textile collection, sorting, and end-of-life recycling infrastructure.",
        "A complete legal ban on the commercial sale of any garment containing synthetic fibers.",
        "Mandatory government price controls setting the minimum retail price of t-shirts at $150.",
        "Sovereign nationalization of all corporate apparel brand retail stores and e-commerce websites."
      ],
      correctAnswer: 0,
      explanation: "EPR schemes force brands to internalize end-of-life waste costs by paying fees based on garment volume and recyclability, disincentivizing cheap disposable production."
    }
  ],

  12: [
    {
      id: 1,
      question: "What dual role does India play in the modern global fashion and textile ecosystem?",
      options: [
        "A major manufacturing and agricultural export hub, and simultaneously one of the world's fastest-growing domestic consumer markets.",
        "Exclusively an offshore provider of software accounting services with zero domestic cotton production.",
        "A nation that prohibits all textile manufacturing within its sovereign borders.",
        "Solely an importer of luxury European finished apparel with zero domestic spinning or weaving infrastructure."
      ],
      correctAnswer: 0,
      explanation: "India is unique globally: it is a massive agricultural and industrial production hub for international brands while its domestic consumer retail market is expanding rapidly."
    },
    {
      id: 2,
      question: "Why does groundwater depletion present an existential operational risk to textile hubs in Tamil Nadu (Tirupur) and Gujarat?",
      options: [
        "Intensive cotton agriculture and fabric wet processing extract water faster than monsoon rains can recharge deep aquifers.",
        "Industrial water is exported via pipelines to neighboring desert nations under international treaties.",
        "Municipal water utilities are prohibited from supplying electricity to industrial textile manufacturing clusters.",
        "Textile manufacturing machinery can only operate using demineralized alpine glacier meltwater."
      ],
      correctAnswer: 0,
      explanation: "Over-extraction in industrial textile clusters has dropped water tables hundreds of feet, forcing mills to rely on expensive commercial water tankers and strict ZLD enforcement."
    },
    {
      id: 3,
      question: "Under Indian labor legislation, what is the core purpose of the Occupational Safety, Health and Working Conditions Code?",
      options: [
        "To consolidate, rationalize, and modernize dozens of legacy central labor acts into a single national statutory framework.",
        "To eliminate all statutory minimum wage protections for contract industrial workers.",
        "To transfer factory safety inspection responsibilities entirely to foreign non-governmental organizations.",
        "To legally mandate that all garment factory employees work 16-hour rotational shifts."
      ],
      correctAnswer: 0,
      explanation: "India's modern labor codes consolidate 29 fragmented laws into four comprehensive codes covering wages, industrial relations, social security, and workplace safety."
    },
    {
      id: 4,
      question: "What is the 'Sumangali' scheme previously uncovered by labor researchers in South Indian spinning mills?",
      options: [
        "A bonded labor arrangement where young women worked multi-year contracts under promises of a lump-sum marriage dowry payment at the end.",
        "A progressive government scholarship program supporting women engineers in chemical dyeing laboratories.",
        "A national clean energy subsidy providing solar panels to rural agricultural handloom cooperatives.",
        "An accredited apprenticeship system providing formal university degrees to garment cutting operators."
      ],
      correctAnswer: 0,
      explanation: "Sumangali schemes locked young female workers into restricted mill hostels with withheld wages promised at contract completion, representing debt bondage and forced labor."
    },
    {
      id: 5,
      question: "How does the Indian Business Responsibility and Sustainability Report (BRSR) impact domestic supply chains?",
      options: [
        "The top 1,000 listed companies must mandatorily disclose ESG performance across their operations and core supply chain partners.",
        "It exempts domestic manufacturing corporations from filing annual corporate tax returns.",
        "It prohibits Indian apparel brands from exporting finished goods to European retail markets.",
        "It replaces all physical factory safety audits with voluntary social media customer reviews."
      ],
      correctAnswer: 0,
      explanation: "SEBI's BRSR Core requires mandatory, third-party assured ESG reporting for top listed companies, cascading rigorous due diligence down into Tier 1 and Tier 2 suppliers."
    }
  ],

  13: [
    {
      id: 1,
      question: "What is the primary commodity distinction between a Carbon Credit and an International Renewable Energy Certificate (I-REC)?",
      options: [
        "A Carbon Credit represents 1 metric tonne of CO2e reduced/removed; an I-REC represents 1 MWh of renewable electricity generated.",
        "Carbon Credits measure factory water consumption; I-RECs track corporate executive corporate jet travel.",
        "Carbon Credits can be traded on retail consumer stock exchanges; I-RECs are illegal in Asian jurisdictions.",
        "Carbon Credits are valid for 24 hours only; I-RECs never expire even after being retired."
      ],
      correctAnswer: 0,
      explanation: "Carbon credits measure greenhouse gas reductions across Scopes 1, 2, and 3; I-RECs (Energy Attribute Certificates) specifically verify renewable electricity for Scope 2 market-based accounting."
    },
    {
      id: 2,
      question: "Why is 'additionality' the non-negotiable benchmark of integrity for any carbon crediting project?",
      options: [
        "The emissions reduction would not have occurred without the financial revenue provided by the carbon crediting mechanism.",
        "The project adds 100 new corporate sponsors to the corporate sustainability website homepage.",
        "The project generates surplus electrical power that is given free of charge to municipal government offices.",
        "The carbon credits are sold at a price higher than the sovereign minimum wage."
      ],
      correctAnswer: 0,
      explanation: "If a project was legally required or financially viable on its own (business-as-usual), granting carbon credits creates false climate progress that does not represent real reductions."
    },
    {
      id: 3,
      question: "What is 'double counting' and how does an accredited public registry eliminate it?",
      options: [
        "When the same carbon reduction is claimed by both the project host country and a corporate buyer, or retired twice on registries.",
        "When a factory accountant reconciles production registers using two different brands of calculator.",
        "When a brand purchases both synthetic polyester and natural cotton yarns from the same spinning mill.",
        "When two separate auditors visit the same manufacturing facility during the same calendar year."
      ],
      correctAnswer: 0,
      explanation: "Registries assign unique, permanent serial numbers to every credit; once retired in a company's name, the serial is extinguished forever, preventing double-claiming."
    },
    {
      id: 4,
      question: "Why can a fashion brand NOT use an I-REC to offset its Scope 1 diesel generator emissions?",
      options: [
        "I-RECs are Energy Attribute Certificates for electricity (Scope 2); burning diesel in a generator is direct combustion (Scope 1).",
        "Diesel fuel emissions are legally exempt from all international corporate carbon accounting rules.",
        "The GHG Protocol mandates that diesel generators may only be offset using voluntary agricultural soil credits.",
        "I-REC registries only accept payments made in European Union sovereign carbon allowances."
      ],
      correctAnswer: 0,
      explanation: "I-RECs address Scope 2 purchased electricity. Diesel burned on-site is direct combustion (Scope 1) and requires actual fuel replacement or verified carbon offset credits."
    },
    {
      id: 5,
      question: "What constitutes the 'mitigation hierarchy' in defensible corporate decarbonization?",
      options: [
        "Measure baseline emissions, avoid and reduce emissions directly, and only offset residual unavoidable emissions as a last resort.",
        "Purchase cheap unverified carbon credits first, increase factory production, and never measure Scope 3 emissions.",
        "Announce a Net-Zero target on social media, delay all audit investments, and ignore supply chain energy use.",
        "Rely exclusively on marketing brochures while lobbying governments to eliminate industrial environmental regulations."
      ],
      correctAnswer: 0,
      explanation: "Under international standards like SBTi, companies must decarbonize operational and supply chain emissions by 90%+ directly, using offsets only for final residual emissions."
    }
  ],

  14: [
    {
      id: 1,
      question: "Under the GHG Protocol Scope 2 Guidance, what is the difference between location-based and market-based reporting?",
      options: [
        "Location-based uses average grid emission factors; market-based reflects specific contractual procurement like I-RECs and PPAs.",
        "Location-based applies only to Asian factories; market-based is used exclusively in North American corporate headquarters.",
        "Location-based calculates emissions from employee personal vehicles; market-based measures ocean shipping containers.",
        "Location-based is updated daily on stock exchanges; market-based is calculated once every ten years."
      ],
      correctAnswer: 0,
      explanation: "Dual reporting requires companies to report location-based emissions (physical regional grid intensity) alongside market-based emissions reflecting contractual renewable energy purchases."
    },
    {
      id: 2,
      question: "What must an Energy Attribute Certificate (EAC/I-REC) contain to be considered audit-defensible?",
      options: [
        "Generation facility identity, technology type, location, production period vintage, and irrevocable retirement in the claimant's name.",
        "A signed letter of recommendation from a commercial corporate commodity sales broker.",
        "A photograph of the corporate logo displayed next to a wind turbine installation.",
        "An insurance policy guaranteeing that the price of electricity will not increase over five years."
      ],
      correctAnswer: 0,
      explanation: "To survive audit scrutiny under the GHG Protocol, EACs must prove generation source, temporal vintage, geographical boundary match, and permanent legal retirement."
    },
    {
      id: 3,
      question: "What is 'vintage matching' in renewable energy procurement compliance?",
      options: [
        "Ensuring the I-RECs were generated in the same calendar or reporting year in which the electricity was consumed by the reporting company.",
        "Matching the color of garment fabrics to seasonal fashion runway collection trends.",
        "Selecting carbon credits generated exclusively before the year 2010 to minimize procurement costs.",
        "Purchasing vintage antique machinery to reduce factory capital expenditure balance sheets."
      ],
      correctAnswer: 0,
      explanation: "Companies cannot claim current-year Scope 2 decarbonization using EACs generated 5 years in the past; production vintage must align with the reporting period."
    },
    {
      id: 4,
      question: "What is the 'geographical boundary rule' for Scope 2 market-based accounting?",
      options: [
        "The renewable energy generator must be located within the same physical interconnected power grid or market region where the electricity was consumed.",
        "Companies may purchase cheap renewable certificates from anywhere in the world regardless of where their factories operate.",
        "Energy certificates are only valid if generated within 100 meters of corporate headquarters.",
        "Geographical boundaries do not apply to multinational apparel brands with global e-commerce portals."
      ],
      correctAnswer: 0,
      explanation: "Under GHG Protocol rules, a factory operating in India cannot claim zero Scope 2 emissions by buying cheap certificates from a solar farm in Scandinavia."
    },
    {
      id: 5,
      question: "What is an on-site Power Purchase Agreement (PPA) with rooftop solar in contract manufacturing?",
      options: [
        "A long-term contract where a developer installs, owns, and maintains solar panels on the factory roof, selling power directly to the facility at agreed rates.",
        "A short-term lease agreement for commercial office furniture used in factory administrative departments.",
        "A municipal government subsidy providing free diesel fuel to backup industrial power turbines.",
        "A contract where the factory agrees to purchase all future electricity exclusively from municipal coal plants."
      ],
      correctAnswer: 0,
      explanation: "On-site PPAs allow factories to achieve direct Scope 2 emissions reductions and cost savings without incurring heavy upfront capital expenditures for solar installations."
    }
  ],

  15: [
    {
      id: 1,
      question: "Why did regulatory authorities penalize major global brands for advertising products as 'Carbon Neutral'?",
      options: [
        "They relied on cheap unverified avoidance offsets to cancel out real emissions without achieving actual reductions in their supply chains.",
        "They failed to print their corporate registered trademark symbol on garment retail swing tags.",
        "They used certified organic cotton fibers without obtaining an agricultural export license.",
        "They sold finished garments at retail prices below statutory government recommended price levels."
      ],
      correctAnswer: 0,
      explanation: "Advertising 'Carbon Neutral' products through low-quality offsets while emissions continue to rise in production is misleading advertising under consumer protection laws."
    },
    {
      id: 2,
      question: "What is the critical integrity flaw of 'forward crediting' in carbon offset procurement?",
      options: [
        "Selling and claiming credits today for trees that have not yet grown and emissions reductions that have not yet occurred.",
        "Purchasing credits from projects that completed independent third-party audits five years ago.",
        "Paying for carbon credits using forward currency exchange hedge contracts.",
        "Transferring carbon credits from a corporate treasury account to a subsidiary operating account."
      ],
      correctAnswer: 0,
      explanation: "Forward credits represent speculative future reductions. Claiming immediate neutrality based on trees that may burn down or never mature is greenwashing."
    },
    {
      id: 3,
      question: "What is the difference between carbon 'avoidance' (e.g., REDD+ avoided deforestation) and carbon 'removal' (e.g., direct air capture or afforestation)?",
      options: [
        "Avoidance claims to prevent future emissions compared to a hypothetical baseline; removal physically extracts CO2 from the atmosphere and sequesters it.",
        "Avoidance applies only to manufacturing facilities; removal applies exclusively to corporate executive vehicles.",
        "Avoidance is recognized by the European Union; removal is banned under international climate treaties.",
        "There is zero difference; both types are identical in physical atmospheric impact."
      ],
      correctAnswer: 0,
      explanation: "Avoided deforestation pays landowners not to cut trees based on counterfactual models; removals physically extract atmospheric CO2 and store it permanently."
    },
    {
      id: 4,
      question: "How did an airline face landmark regulatory defeat over its 'fly sustainably' carbon offset marketing claim?",
      options: [
        "Courts ruled that purchasing nature-based offsets does not neutralize the physical climate warming impact of burning jet aviation fuel.",
        "The airline failed to serve organic certified meals on long-haul commercial passenger flights.",
        "The airline operated aircraft that were painted in colors not approved by international aviation authorities.",
        "The airline purchased carbon credits denominated in Swiss francs rather than US dollars."
      ],
      correctAnswer: 0,
      explanation: "European courts held that presenting air travel as sustainable through offsetting is inherently deceptive because commercial fossil-fuel combustion cannot be neutralized by offset purchases."
    },
    {
      id: 5,
      question: "Under the UK Advertising Standards Authority (ASA) rules, what is required when making environmental claims about consumer products?",
      options: [
        "Claims must be substantiated by verifiable lifecycle evidence, avoiding vague terms like 'eco-friendly', 'green', or 'sustainable'.",
        "Brands must display a green leaf graphic icon on all promotional social media advertisements.",
        "Companies must donate 10% of gross retail revenues to international environmental charities.",
        "All products must be manufactured exclusively within Commonwealth member jurisdictions."
      ],
      correctAnswer: 0,
      explanation: "The ASA prohibits broad, unsubstantiated green claims. Brands must provide clear, accessible lifecycle evidence explaining the exact boundaries of any environmental statement."
    }
  ],

  16: [
    {
      id: 1,
      question: "What is the primary enforcement objective of the EU Green Claims Directive?",
      options: [
        "To eliminate misleading environmental claims by mandating independent scientific substantiation and third-party pre-approval before marketing.",
        "To ban all international trade of manufactured consumer goods manufactured outside the European Union.",
        "To mandate that all commercial apparel brands convert into non-profit charitable foundations.",
        "To set sovereign statutory retail prices for consumer apparel and textile products across Europe."
      ],
      correctAnswer: 0,
      explanation: "The Green Claims Directive requires companies to scientifically substantiate environmental claims using recognized lifecycle methodologies, backed by independent verification before publication."
    },
    {
      id: 2,
      question: "What constitutes an illegal 'generic environmental claim' under modern consumer protection regulations?",
      options: [
        "Using phrases like 'environmentally friendly', 'climate positive', or 'nature-conscious' without specific, verifiable parameters.",
        "Stating the exact percentage of GRS-certified recycled polyester contained in a garment fabric blend.",
        "Publishing audited wastewater Chemical Oxygen Demand (COD) test results on a public website.",
        "Displaying the official registered trademark logo of a third-party accredited testing laboratory."
      ],
      correctAnswer: 0,
      explanation: "Vague, generalized slogans create false impressions of overall environmental benefit and are explicitly prohibited under new European consumer protection directives."
    },
    {
      id: 3,
      question: "How did the Dutch Advertising Code Authority rule regarding major fast fashion retailers using the term 'Conscious'?",
      options: [
        "Ruled it misleading because consumers assumed the entire garment was environmentally benign despite high synthetic content and standard factory emissions.",
        "Approved the term because the garments were packaged in biodegradable recycled plastic film bags.",
        "Ruled that fast fashion retailers are legally immune from advertising truthfulness standards.",
        "Mandated that all other international apparel competitors adopt the exact same branding terminology."
      ],
      correctAnswer: 0,
      explanation: "Regulators determined that 'Conscious' was an unsubstantiated umbrella term that misled consumers about the actual, intensive environmental impact of fast fashion production."
    },
    {
      id: 4,
      question: "What legal liability do corporate brand directors face for fraudulent or deceptive sustainability reporting?",
      options: [
        "Substantial financial fines, shareholder derivative lawsuits, commercial contract disqualification, and potential criminal securities liability.",
        "A mandatory requirement to plant 100 ornamental trees along the corporate headquarters driveway.",
        "A 30-day suspension of their personal corporate credit card expense spending accounts.",
        "Zero liability, because sustainability disclosures are classified as informal public relations communications."
      ],
      correctAnswer: 0,
      explanation: "With mandatory ESG reporting (CSRD, SEC rules), misrepresenting sustainability data is treated as securities fraud and deceptive trade, exposing directors to significant personal liability."
    },
    {
      id: 5,
      question: "What is 'greenhushing' and why has it emerged among multinational corporations?",
      options: [
        "Companies deliberately concealing or refusing to publicize genuine sustainability achievements to avoid regulatory scrutiny and greenwashing lawsuits.",
        "Painting factory administrative office walls in dark green colors to simulate forest foliage.",
        "Prohibiting corporate employees from discussing environmental issues during lunch breaks.",
        "Shutting down factory ventilation systems to reduce background operating machinery noise."
      ],
      correctAnswer: 0,
      explanation: "Fear of aggressive regulatory fines and activist litigation has caused many corporations to go completely silent on legitimate climate targets, known as greenhushing."
    }
  ],

  17: [
    {
      id: 1,
      question: "What constitutes 'double-bookkeeping' in factory compliance and why is it catastrophic to audit integrity?",
      options: [
        "Maintaining one falsified attendance register showing 48 legal hours for auditors, while keeping the real register with 75+ hours for payroll.",
        "Using two different accounting software platforms to manage supplier commercial invoices.",
        "Keeping physical paper ledger books in addition to digital cloud server database records.",
        "Reconciling commercial purchasing orders against bank statement incoming wire transfers."
      ],
      correctAnswer: 0,
      explanation: "Double-bookkeeping is premeditated fraud designed to deceive social compliance monitors, instantly invalidating any factory certification or audit report."
    },
    {
      id: 2,
      question: "How does linking executive corporate bonuses strictly to short-term gross profit margins undermine ESG governance?",
      options: [
        "Executives prioritize cutting procurement costs and compressing supplier margins over investing in long-term safety and environmental compliance.",
        "It forces corporate executives to spend 80% of their working hours conducting physical factory audits.",
        "It leads corporate legal departments to cancel all commercial supplier purchasing contracts.",
        "It automatically transfers corporate board authority to municipal labor inspection agencies."
      ],
      correctAnswer: 0,
      explanation: "When executive compensation ignores ESG metrics, leadership is financially incentivized to maximize short-term profit by pushing commercial costs and risks onto suppliers."
    },
    {
      id: 3,
      question: "What is an effective corporate whistleblower protection mechanism under robust ESG governance?",
      options: [
        "An independent, confidential multilingual reporting hotline managed by a third party, with strict legal non-retaliation policies.",
        "A physical wooden suggestion box mounted directly outside the managing director's private office door.",
        "Requiring employees to submit grievances in writing to their direct factory line supervisors.",
        "Publishing all worker complaint letters on the public corporate marketing social media page."
      ],
      correctAnswer: 0,
      explanation: "True governance requires anonymous, independent reporting channels where factory workers and corporate staff can expose fraud without risking their jobs or physical safety."
    },
    {
      id: 4,
      question: "In forensic governance auditing, what is a 'related-party transaction' red flag in supplier management?",
      options: [
        "Awarding procurement contracts to undisclosed entities owned by factory executives or brand purchasing managers without competitive bidding.",
        "Purchasing commercial electricity from a regulated, state-owned municipal public utility.",
        "Paying statutory overtime wages directly into employee personal bank accounts.",
        "Conducting quarterly fire evacuation drills in partnership with local fire brigade brigades."
      ],
      correctAnswer: 0,
      explanation: "Hidden related-party contracts often conceal shadow subcontracting, kickbacks, and transfer pricing designed to siphoning money away from legitimate factory operating standards."
    },
    {
      id: 5,
      question: "Why must internal audit teams report directly to the Board Audit Committee rather than commercial executive management?",
      options: [
        "To ensure independence and objectivity, preventing commercial executives from suppressing negative audit findings regarding supplier risks.",
        "To reduce corporate administrative expenses by eliminating executive management oversight.",
        "Because national corporate laws prohibit commercial executives from reading internal audit memos.",
        "To permit internal auditors to manage day-to-day commercial garment sales operations."
      ],
      correctAnswer: 0,
      explanation: "Direct reporting to the Board ensures that critical environmental and labor compliance failures cannot be buried or altered by procurement executives seeking to protect quarterly bonuses."
    }
  ],

  18: [
    {
      id: 1,
      question: "In forensic supply chain auditing, what is 'triangulation' of data?",
      options: [
        "Cross-verifying worker testimonies against physical utility logs (power, water) and third-party production output records to uncover falsified books.",
        "Auditing three factories located in neighboring geographical cities on the same calendar day.",
        "Measuring the triangular dimensions of commercial garment pattern cutting paper sheets.",
        "Using satellite global positioning systems to track ocean container freight vessels."
      ],
      correctAnswer: 0,
      explanation: "Triangulation reconciles multiple independent data streams: if worker timecards show no overtime but electricity meters show heavy midnight power consumption, falsified records are exposed."
    },
    {
      id: 2,
      question: "Why are unannounced nighttime audits critical in evaluating textile wet-processing compliance?",
      options: [
        "Unscrupulous facilities frequently disable effluent treatment and open bypass valves at night to evade daytime regulatory inspections.",
        "Nighttime audits are cheaper because commercial hotel rates for auditors are lower during off-peak hours.",
        "Textile machinery operates with zero noise during nighttime hours, allowing auditors to speak clearly.",
        "International labor standards prohibit environmental inspectors from entering factories during normal daylight shifts."
      ],
      correctAnswer: 0,
      explanation: "Dumping toxic effluent through clandestine bypass valves and running unauthorized child labor shifts occurs predominantly at night when inspectors are assumed asleep."
    },
    {
      id: 3,
      question: "What forensic insight is obtained by analyzing a factory's solid waste disposal manifests?",
      options: [
        "Reconciling the volume of chemical ETP sludge disposed against fabric dyed reveals whether the effluent treatment plant was actually operated.",
        "Proving that the factory employee cafeteria prepares nutritious, balanced vegetarian lunches.",
        "Calculating the exact amount of carbon paper consumed by corporate administrative office printers.",
        "Determining whether the factory owner qualifies for commercial bank mortgage loan refinancing."
      ],
      correctAnswer: 0,
      explanation: "Operating an ETP generates measurable volumes of hazardous chemical sludge. If a mill processes 100 tons of fabric but generates zero sludge disposal manifests, the ETP was never run."
    },
    {
      id: 4,
      question: "How does digital biometric worker attendance reconciliation expose overtime fraud?",
      options: [
        "Comparing biometric fingerprint timestamp records against official paper payroll timecards exposes hours stripped out to conceal illegal shifts.",
        "Biometric fingerprint scanners automatically deduct corporate income taxes from worker salaries.",
        "Biometric scanners convert physical fingerprint scans into cryptographic carbon offset credits.",
        "Biometric systems prevent factory workers from taking authorized lunch and bathroom breaks."
      ],
      correctAnswer: 0,
      explanation: "Management often doctors paper punch cards for auditors while raw server logs from biometric turnstiles preserve the true 16-hour factory presence."
    },
    {
      id: 5,
      question: "Why should auditors conduct worker interviews off-site in community locations?",
      options: [
        "Workers can speak truthfully about wages, harassment, and locked exits without fear of supervisory monitoring, retaliatory firing, or physical threats.",
        "Off-site community centers provide free coffee and snacks funded by international audit bodies.",
        "Factory administration offices lack sufficient physical chair seating for interviewing groups.",
        "National labor laws prohibit compliance auditors from speaking to employees on factory premises."
      ],
      correctAnswer: 0,
      explanation: "Inside the factory, workers know management has security cameras and informants. Off-site interviews in neutral community spaces provide the only safe environment for honest testimony."
    }
  ],

  19: [
    {
      id: 1,
      question: "What is the core legal breakthrough of the European Union Corporate Sustainability Due Diligence Directive (CSDDD)?",
      options: [
        "It imposes mandatory legal obligations on large companies to identify, prevent, and mitigate adverse human rights and environmental impacts throughout their global supply chains.",
        "It establishes a sovereign European state-owned textile manufacturing monopoly.",
        "It legally exempts corporate board directors from environmental negligence lawsuits.",
        "It replaces all European labor laws with voluntary corporate codes of conduct."
      ],
      correctAnswer: 0,
      explanation: "CSDDD moves sustainability from voluntary corporate social responsibility to binding statutory law, requiring mandatory due diligence across upstream and downstream partners."
    },
    {
      id: 2,
      question: "Under CSDDD, what civil liability do multinational brands face if they fail to prevent supply chain harms?",
      options: [
        "Victims of human rights abuses or environmental pollution in offshore supplier tiers can sue the parent brand directly in European civil courts for damages.",
        "Brands must publish a formal apology in three international commercial airline in-flight magazines.",
        "Parent brands are required to pay a 1% surcharge on corporate executive corporate jet fuel purchases.",
        "There is zero civil liability; penalties are restricted to informal advisory letters from trade ministries."
      ],
      correctAnswer: 0,
      explanation: "CSDDD introduces civil liability: if a company's negligent failure to conduct due diligence caused or contributed to harm, victims in the Global South can seek damages in EU courts."
    },
    {
      id: 3,
      question: "Which companies fall within the phased-in scope of the EU CSDDD?",
      options: [
        "Large EU companies and non-EU companies with significant European turnover (eventually covering firms with 1,000+ employees and €450M+ net turnover).",
        "Exclusively artisanal family-owned craft businesses with fewer than 10 total employees.",
        "Only non-profit environmental charities and university research laboratories.",
        "Commercial shipping companies operating exclusively in polar Arctic maritime lanes."
      ],
      correctAnswer: 0,
      explanation: "CSDDD targets large multinational corporations with substantial European commercial turnover, ensuring broad coverage of major global supply chain networks."
    },
    {
      id: 4,
      question: "What climate requirement does CSDDD place on in-scope corporations?",
      options: [
        "They must adopt and implement a transition plan for climate change mitigation ensuring their business model aligns with the 1.5°C Paris Agreement limit.",
        "They must purchase commercial electric delivery vans for every factory supplier in their chain.",
        "They are legally required to shut down all manufacturing operations during summer months.",
        "They must replace all synthetic clothing fibers with pure unspun organic cotton within 30 days."
      ],
      correctAnswer: 0,
      explanation: "CSDDD mandates that companies adopt a binding 1.5°C climate transition plan, aligning corporate strategy and capital investments with science-based decarbonization."
    },
    {
      id: 5,
      question: "How does CSDDD affect Tier 1 and Tier 2 suppliers based in India, Bangladesh, and Southeast Asia?",
      options: [
        "Multinational brands will contractually require suppliers to provide verified primary ESG data, undergo audits, and implement binding corrective action plans.",
        "Suppliers in Asia are completely exempt from all European buyer due diligence inquiries.",
        "Suppliers will receive automatic sovereign grants from European governments to build corporate headquarters.",
        "Asian suppliers can legally terminate commercial contracts without delivering agreed garment volumes."
      ],
      correctAnswer: 0,
      explanation: "While Asian suppliers may not be directly covered by EU law, multinational buyers will cascade compliance requirements into supplier contracts as mandatory procurement conditions."
    }
  ],

  20: [
    {
      id: 1,
      question: "What fundamental shift distinguishes mandatory reporting (e.g., EU CSRD, India BRSR Core) from legacy voluntary ESG frameworks (GRI, CDP)?",
      options: [
        "Mandatory frameworks carry statutory penalties, require standardized third-party assurance, and enforce legal liability for fraudulent or misleading disclosures.",
        "Voluntary frameworks are legally binding on stock exchanges while mandatory schemes are informal guidelines.",
        "Mandatory reporting is restricted exclusively to counting physical cardboard packaging waste.",
        "Voluntary frameworks require executive board members to sign sworn affidavits before municipal judges."
      ],
      correctAnswer: 0,
      explanation: "Mandatory regulations treat ESG data with the same rigor as financial statements, requiring third-party audit assurance and carrying severe penalties for misstatements."
    },
    {
      id: 2,
      question: "What is the principle of 'Double Materiality' in the EU Corporate Sustainability Reporting Directive (CSRD)?",
      options: [
        "Companies must report both how sustainability matters impact financial performance (outside-in) and how their business impacts people and the planet (inside-out).",
        "Companies must publish their annual financial reports in two separate European languages.",
        "Auditors must calculate balance sheet revenues twice using two independent accounting software platforms.",
        "Companies must report their Scope 1 emissions as two identical numbers on corporate tax filings."
      ],
      correctAnswer: 0,
      explanation: "Double materiality mandates disclosing both financial risks to the company (financial materiality) and the company's real-world footprint on human rights and ecosystems (impact materiality)."
    },
    {
      id: 3,
      question: "Under India's BRSR Core framework, what level of audit verification is mandated by SEBI?",
      options: [
        "Mandatory reasonable or limited assurance conducted by an independent third-party auditor on key performance indicators.",
        "Self-certification by the company's internal public relations marketing department.",
        "Informal peer review conducted by competing commercial manufacturing corporations.",
        "Zero audit verification; data is submitted on an honor system without inspection."
      ],
      correctAnswer: 0,
      explanation: "SEBI requires reasonable assurance on BRSR Core metrics (GHG intensity, water footprint, fair wages, gender diversity), eliminating unverified self-reporting."
    },
    {
      id: 4,
      question: "What does the International Sustainability Standards Board (ISSB) S1 and S2 framework establish globally?",
      options: [
        "A global baseline of sustainability and climate-related financial disclosures for institutional capital markets and investors.",
        "A global pricing index for purchasing retail consumer fast fashion t-shirts.",
        "An international treaty mandating 50% export tariffs on synthetic textile fibers.",
        "A universal standardized format for corporate employee business cards."
      ],
      correctAnswer: 0,
      explanation: "ISSB standards create a unified global accounting baseline, allowing global investors to compare climate risks and financial exposures across international corporations."
    },
    {
      id: 5,
      question: "What penalty do companies face if they fail to comply with mandatory CSRD or BRSR reporting standards?",
      options: [
        "Severe regulatory fines, loss of institutional capital, stock exchange trading suspensions, and exclusion from public procurement tenders.",
        "A requirement to change the corporate logo font to italicized serif lettering.",
        "Mandatory conversion of corporate executive offices into public community libraries.",
        "A 24-hour temporary shutdown of the corporate marketing website homepage."
      ],
      correctAnswer: 0,
      explanation: "Non-compliance carries massive statutory fines, shareholder litigation, debt rating downgrades, and complete exclusion from institutional investment portfolios."
    }
  ],

  21: [
    {
      id: 1,
      question: "Under the Three Lines Model of governance, what is the specific role of the Second Line (risk management and compliance)?",
      options: [
        "Provide framework expertise, establish compliance standards, monitor first-line operational execution, and ensure regulatory alignment.",
        "Directly negotiate commercial unit prices with factory owners during production sourcing meetings.",
        "Conduct independent external statutory financial audits for municipal tax authorities.",
        "Manage daily consumer customer service inquiries on corporate e-commerce shopping portals."
      ],
      correctAnswer: 0,
      explanation: "The Second Line supports management by designing frameworks, setting policy, monitoring operational compliance, and alerting leadership to systemic risks."
    },
    {
      id: 2,
      question: "What is the defining operational mandate of the Third Line (internal audit)?",
      options: [
        "Provide completely independent, objective assurance to the Board and Audit Committee on the effectiveness of both first and second line risk management.",
        "Design promotional marketing brochures for seasonal fashion product launches.",
        "Manage raw cotton agricultural purchasing contracts in primary regional wholesale markets.",
        "Supervise factory cutting room operators to ensure daily production quotas are met."
      ],
      correctAnswer: 0,
      explanation: "The Third Line operates independently of management, reporting straight to the Board to verify whether the first and second lines are actually functioning as claimed."
    },
    {
      id: 3,
      question: "Why does relying exclusively on factory 'self-assessment questionnaires' (SAQs) fail the test of robust governance?",
      options: [
        "Suppliers have direct financial incentives to self-certify compliance and conceal overtime, child labor, and chemical bypasses to retain contracts.",
        "SAQs are printed on paper formats not recognized by international courier postal services.",
        "Factory managers are legally prohibited from completing surveys without written judicial permission.",
        "International climate treaties require all factory surveys to be answered in Latin."
      ],
      correctAnswer: 0,
      explanation: "Self-assessments are inherently compromised by conflict of interest: suppliers will not confess to illegal practices that would cause immediate cancellation of orders."
    },
    {
      id: 4,
      question: "What is 'supplier capacity building' and why is it superior to punitive audit-and-exit sourcing models?",
      options: [
        "Partnering with suppliers to provide technical training, co-finance clean technology, and adjust purchasing practices rather than firing factories at the first violation.",
        "Increasing the physical warehouse storage capacity of factory finished goods storage rooms.",
        "Expanding the maximum weekly overtime hours permitted for factory industrial workers.",
        "Requiring suppliers to purchase surplus machinery from the brand's corporate headquarters."
      ],
      correctAnswer: 0,
      explanation: "Cutting and running drives problems underground into shadow workshops; long-term capacity building fixes root operational causes and builds stable, compliant supply chains."
    },
    {
      id: 5,
      question: "In organizational design, why must the Chief Sustainability Officer (CSO) report directly to the CEO or Board rather than the Head of Sourcing?",
      options: [
        "To prevent commercial procurement priorities (cost, speed) from overruling safety, labor, and environmental compliance imperatives.",
        "To allow the CSO to receive a larger personal annual company vehicle allowance.",
        "Because corporate law mandates that sustainability directors must outrank all other corporate officers.",
        "To permit the CSO to manage day-to-day commercial retail sales promotions."
      ],
      correctAnswer: 0,
      explanation: "If sustainability reports to procurement, cost-cutting pressure will inevitably stifle compliance enforcement; direct CEO/Board access preserves organizational authority."
    }
  ],

  22: [
    {
      id: 1,
      question: "What are the three essential pillars of an audit-ready, tamper-evident corporate ESG compliance architecture?",
      options: [
        "Primary verifiable operational data, immutable cryptographic tracking ledgers, and independent third-party physical assurance.",
        "Marketing slogans, voluntary corporate pledges, and annual public relations sustainability brochures.",
        "Uninspected factory self-declarations, unretired forward credits, and private verbal agreements.",
        "Offshore subsidiary holding companies, non-disclosure agreements, and restricted audit access."
      ],
      correctAnswer: 0,
      explanation: "Bulletproof compliance requires primary operational proof (meters, payroll, TSDF manifests), permanent traceable records, and independent physical verification."
    },
    {
      id: 2,
      question: "How do digital traceability platforms prevent greenwashing in organic and recycled textile claims?",
      options: [
        "They trace individual fiber lots from agricultural harvest through spinning, knitting, and finished CMT via verified Transaction Certificates and serial matching.",
        "They automatically issue green star ratings to corporate marketing social media accounts.",
        "They eliminate the need for physical laboratory testing of textile chemical formulations.",
        "They replace physical garments with virtual digital clothing avatars in online video games."
      ],
      correctAnswer: 0,
      explanation: "Traceability platforms connect digital mass-balance inputs and outputs across every tier, exposing volume discrepancies where conventional fiber was slipped into organic lots."
    },
    {
      id: 3,
      question: "What is the non-negotiable benchmark for public sustainability disclosures under global regulatory scrutiny?",
      options: [
        "Every claim must be defensible under cross-examination by forensic auditors, supported by primary documentation and auditable serials.",
        "Claims should be kept intentionally vague so corporate lawyers can reinterpret them during litigation.",
        "Disclosures should only focus on positive corporate initiatives while concealing upstream supply chain footprint.",
        "Reports must be published exclusively in printed paper formats to prevent digital search indexing."
      ],
      correctAnswer: 0,
      explanation: "Under CSRD, CSDDD, and FTC rules, public claims must withstand forensic examination: if an auditor asks for the raw meter log or certificate serial, you must produce it immediately."
    },
    {
      id: 4,
      question: "What is the ultimate strategic lesson from ABC's arc across the entire ESG Basics master curriculum?",
      options: [
        "A company cannot outsource its accountability: real risk sits deep in indirect supplier tiers, and only structural governance can protect corporate enterprise value.",
        "Companies should eliminate all supplier audits and rely on commercial shipping insurance policies.",
        "Sustainability due diligence is solely the responsibility of consumer retail buyers at checkout.",
        "Focusing strictly on unit cost and delivery speed is the safest strategy in modern global trade."
      ],
      correctAnswer: 0,
      explanation: "The core takeaway is that out of sight is not out of liability: brands are judged on what happens in Tier 2, 3, and 4, and only forensic governance keeps the enterprise safe."
    },
    {
      id: 5,
      question: "When a student passes this capstone checkpoint, what standard of professional forensic literacy have they demonstrated?",
      options: [
        "The ability to identify real supply chain risks, map emissions scopes, verify labor compliance, audit environmental certificates, and enforce defensible governance.",
        "Basic familiarity with decorative corporate marketing brochures and social media slogans.",
        "Competence in designing fast fashion garment stitching patterns on commercial sewing tables.",
        "Eligibility to operate industrial wastewater biological effluent treatment pumps."
      ],
      correctAnswer: 0,
      explanation: "Mastery of the curriculum qualifies students as forensic practitioners capable of dissecting corporate claims, identifying hidden supply chain liabilities, and building defensible frameworks."
    }
  ]
};

// ----------------------------------------------------------------------------
// 2. CARBON MARKETS & I-RECs FUNDAMENTALS (25 LESSONS)
// ----------------------------------------------------------------------------
export const CARBON_LESSON_QUIZZES: Record<number, LessonQuizQuestion[]> = {
  1: [
    {
      id: 1,
      question: "What are the four non-negotiable stages behind any credible corporate climate claim?",
      options: [
        "Measure baseline emissions, Reduce directly, Offset residual emissions, and transparently Report.",
        "Purchase, Advertise, Resell, Dismiss",
        "Estimate, Forget, Compensate, Liquidate",
        "Lobby, Subsidize, Double-Count, Settle"
      ],
      correctAnswer: 0,
      explanation: "A credible climate journey starts with measuring baseline emissions, reducing emissions directly, offsetting only genuine residual emissions, and transparently reporting methodology."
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
        "Project Design, Independent Validation, Periodic Verification, Registry Issuance.",
        "Public Marketing, Tokenization, Secondary Trading, Speculative Shorting.",
        "Government Nationalization, Unilateral Pricing, Broker Resale, Tax Write-off.",
        "Unverified Estimation, Website Launch, Corporate Endorsement, Automatic Clearance."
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
  ],

  3: [
    {
      id: 1,
      question: "What institutional role does Evident play in the global I-REC ecosystem?",
      options: [
        "It acts as the central registry operator and code manager for the International REC Standard.",
        "It manufactures physical solar inverters and wind turbine generators.",
        "It sells commercial diesel fuel to industrial manufacturing complexes.",
        "It provides sovereign export insurance for shipping freight containers."
      ],
      correctAnswer: 0,
      explanation: "Evident is the official registry provider for the I-REC Standard, managing participant accounts, issuing certificates, and executing permanent retirements."
    },
    {
      id: 2,
      question: "How does an accredited I-REC Issuer verify that renewable generation actually took place?",
      options: [
        "Inspects revenue-grade meter records, grid transmission settlement sheets, and national utility interconnection logs.",
        "Accepts promotional photographs of solar panels posted on the developer's corporate social media page.",
        "Relies on verbal guarantees given by local municipal electrical appliance retailers.",
        "Verifies whether the factory administration office has installed decorative energy-saving light bulbs."
      ],
      correctAnswer: 0,
      explanation: "Local Issuers inspect certified physical meter logs and grid settlement statements to verify that exact megawatt-hours were generated and injected into the grid."
    },
    {
      id: 3,
      question: "What is an I-REC 'Participant Account' and who operates one?",
      options: [
        "An account on the Evident registry held by market registrants, traders, or end-users to receive, trade, and retire certificates.",
        "A retail consumer bank account used for shopping on e-commerce fashion portals.",
        "A personal passport registration portal for international migrant factory workers.",
        "A software login for downloading video streaming entertainment services."
      ],
      correctAnswer: 0,
      explanation: "Participant accounts on Evident allow market participants to custody, transfer, and execute verified redemptions for institutional climate reporting."
    },
    {
      id: 4,
      question: "What critical piece of information must appear on an official I-REC Redemption Certificate?",
      options: [
        "The exact legal entity name of the reporting beneficiary and the physical location where the electricity was consumed.",
        "The retail price in US dollars that the corporate buyer paid to the commodity broker.",
        "The personal home address of the chief executive officer of the renewable energy plant.",
        "The model serial numbers of all laptops used by the corporate marketing department."
      ],
      correctAnswer: 0,
      explanation: "The redemption statement must explicitly name the legal entity beneficiary and country of consumption to satisfy GHG Protocol audit checks and prevent double-claiming."
    },
    {
      id: 5,
      question: "What is the difference between an I-REC and a European Guarantee of Origin (GO)?",
      options: [
        "They serve the exact same attribute tracking function under the same principles, but operate in different geographical regulatory jurisdictions.",
        "GOs measure natural gas pipeline volume while I-RECs track ocean tidal currents.",
        "I-RECs are issued exclusively in physical paper form while GOs exist only on blockchain ledgers.",
        "GOs are valid for 100 years while I-RECs must be renewed every 7 days."
      ],
      correctAnswer: 0,
      explanation: "GOs operate in Europe, RECs in North America, and I-RECs across Asia, Latin America, and Africa—all providing certified tracking of renewable megawatt-hours."
    }
  ],

  4: [
    {
      id: 1,
      question: "Under the GHG Protocol Corporate Standard, what constitutes a company's Scope 1 emissions?",
      options: [
        "Direct greenhouse gas emissions from sources owned or controlled by the reporting company (e.g., boilers, furnaces, company vehicles).",
        "Indirect emissions from purchased grid electricity consumed in corporate facilities.",
        "Supply chain emissions occurring in third-party fabric dyeing and spinning mills.",
        "Emissions generated when retail consumers wash garments in domestic laundry washing machines."
      ],
      correctAnswer: 0,
      explanation: "Scope 1 covers direct emissions from owned or controlled assets: combustion in boilers, furnaces, generators, and owned vehicle fleets."
    },
    {
      id: 2,
      question: "How should a manufacturing brand calculate its Scope 2 emissions under GHG Protocol rules?",
      options: [
        "By reporting dual figures: Location-based (regional average grid mix) and Market-based (contractual instruments like I-RECs and PPAs).",
        "By multiplying total corporate revenues by an arbitrary environmental industry ratio.",
        "By measuring the physical temperature of outdoor ambient air around the factory perimeter.",
        "By reporting emissions strictly from corporate executive business air travel tickets."
      ],
      correctAnswer: 0,
      explanation: "The GHG Protocol Scope 2 Guidance requires dual reporting: location-based reflects physical grid intensity; market-based reflects specific contractual procurement."
    },
    {
      id: 3,
      question: "Which of the following is categorized under Scope 3, Category 1 (Purchased Goods and Services)?",
      options: [
        "Upstream emissions from raw cotton cultivation, synthetic fiber extrusion, and third-party fabric dyeing for apparel production.",
        "Electricity consumed by computers located inside the corporate executive headquarter building.",
        "Diesel fuel burned in the company's own private delivery distribution vans.",
        "Natural gas consumed in the factory's owned steam boiler heating system."
      ],
      correctAnswer: 0,
      explanation: "Category 1 covers cradle-to-gate emissions embedded in purchased physical inputs: raw fiber agriculture, chemical synthesis, and contracted manufacturing."
    },
    {
      id: 4,
      question: "What is the 'operational control' approach in establishing corporate organizational boundaries?",
      options: [
        "A company accounts for 100% of emissions from operations over which it has the full authority to introduce and implement operating policies.",
        "A company only reports emissions from operations located in its country of legal incorporation.",
        "A company accounts for emissions strictly in proportion to its percentage of equity share ownership.",
        "A company is exempt from reporting emissions from any facility that employs fewer than 500 workers."
      ],
      correctAnswer: 0,
      explanation: "Under the operational control approach, if a company has the authority to dictate operating policies, it must account for 100% of that facility's emissions."
    },
    {
      id: 5,
      question: "Why do spend-based Scope 3 calculations carry high uncertainty compared to activity-based primary data?",
      options: [
        "Spend-based uses financial averages (emissions per dollar) that fail to reward suppliers who invest in real energy efficiency or clean energy.",
        "Spend-based calculations are prohibited under international European Union corporate tax laws.",
        "Spend-based data requires inspecting utility meters every 15 minutes across thousands of suppliers.",
        "Spend-based accounting can only be calculated in Japanese yen or British pounds."
      ],
      correctAnswer: 0,
      explanation: "Spend-based math multiplies dollar spend by generic industry factors: if you pay a green supplier more, spend-based math falsely reports your emissions increased."
    }
  ],

  5: [
    {
      id: 1,
      question: "What is 'financial additionality' in carbon project development?",
      options: [
        "The project's internal rate of return (IRR) is below the commercial investment benchmark without revenue from carbon credit sales.",
        "The project developer donates 50% of annual carbon sales revenue to international charitable funds.",
        "The project generates sufficient cash flow to pay quarterly stock dividends to corporate investors.",
        "The carbon credits are sold at a price that exceeds the national sovereign minimum wage."
      ],
      correctAnswer: 0,
      explanation: "Financial additionality proves that the project was economically non-viable on standard commercial terms and required carbon finance to be built."
    },
    {
      id: 2,
      question: "What is the 'regulatory surplus' test in additionality assessment?",
      options: [
        "Proving that the emissions reduction activity is not mandated by any existing national, regional, or local statutory laws or regulations.",
        "Demonstrating that the project pays higher corporate income taxes than standard industrial manufacturing firms.",
        "Verifying that the project has received approval from at least three competing municipal political parties.",
        "Showing that the project exports more than 50% of its physical output to foreign international markets."
      ],
      correctAnswer: 0,
      explanation: "If an activity is legally required by government law (e.g., mandatory landfill gas capture), it fails additionality because it would have occurred anyway."
    },
    {
      id: 3,
      question: "What is the 'common practice' barrier analysis used by VVBs?",
      options: [
        "Verifying that the technology or project type is not already the predominant standard operational practice in the geographic region.",
        "Checking whether factory workers wear common standardized safety personal protective equipment.",
        "Ensuring that project accounting ledgers use common double-entry bookkeeping principles.",
        "Confirming that the project administrative offices celebrate common regional public national holidays."
      ],
      correctAnswer: 0,
      explanation: "If a technology (e.g., grid-connected solar in high-tariff areas) is already standard commercial practice, carbon credits are not additional and should not be issued."
    },
    {
      id: 4,
      question: "Why did grid-scale renewable energy projects face additionality phase-outs under major carbon registries like Verra and Gold Standard?",
      options: [
        "Solar and wind became grid-parity cost-competitive, meaning they are built as standard commercial investments without carbon credit subsidies.",
        "Solar panels and wind turbines were discovered to generate high volumes of chemical toxic waste.",
        "International shipping regulations prohibited the maritime transport of renewable energy hardware.",
        "Registries ran out of unique cryptographic serial numbers for grid-scale renewable installations."
      ],
      correctAnswer: 0,
      explanation: "Because solar and wind are now cheaper than fossil electricity in most countries, they are commercially viable on their own and no longer pass additionality tests."
    },
    {
      id: 5,
      question: "What is the hazard of issuing carbon credits to non-additional projects?",
      options: [
        "It injects 'phantom' credits into the market, allowing buyers to claim emissions reductions that never actually happened in the physical atmosphere.",
        "It causes regional municipal electricity tariffs to double overnight for domestic residential consumers.",
        "It forces international commercial banks to cancel short-term agricultural lending facilities.",
        "It leads to severe mechanical breakdowns in factory garment sewing machines."
      ],
      correctAnswer: 0,
      explanation: "Non-additional credits create pure atmospheric greenwashing: a buyer increases real emissions while claiming offset balance against reductions that would have occurred regardless."
    }
  ],

  6: [
    {
      id: 1,
      question: "What is a 'baseline scenario' in carbon project methodology?",
      options: [
        "A counterfactual projection of greenhouse gas emissions that would have occurred in the absence of the proposed project activity.",
        "The initial construction budget allocated for purchasing factory office computers.",
        "The minimum guaranteed salary paid to entry-level agricultural harvest workers.",
        "The physical sea-level elevation of the project geographic boundary site."
      ],
      correctAnswer: 0,
      explanation: "The baseline defines what emissions would look like without the project; carbon credits represent the delta between this baseline and real monitored emissions."
    },
    {
      id: 2,
      question: "What is 'carbon leakage' in forestry and land-use carbon projects?",
      options: [
        "Protecting one forest plot causes logging companies to simply move heavy machinery to an adjacent unmonitored forest, shifting emissions elsewhere.",
        "Carbon dioxide escaping from underground geological basalt rock storage formations.",
        "Chemical solvents leaking into local municipal groundwater aquifers from dye houses.",
        "Solar panel silicon cells degrading under intense desert ultraviolet radiation."
      ],
      correctAnswer: 0,
      explanation: "Leakage occurs when conservation in one area displaces deforesting activities to unmonitored lands, negating the net atmospheric climate benefit."
    },
    {
      id: 3,
      question: "What is the 'permanence' requirement for carbon storage under scientific carbon accounting standards?",
      options: [
        "The sequestered carbon must remain safely stored away from the atmosphere for at least 100 years, backed by non-permanence risk buffer pools.",
        "The project developer must guarantee that commercial corporate stock prices will never decline.",
        "Carbon credit certificates must be printed on permanent laminated plastic synthetic paper.",
        "The project administrative offices must be constructed using permanent reinforced concrete."
      ],
      correctAnswer: 0,
      explanation: "Carbon removals must endure for centuries; nature-based projects contribute 10-20% of issued credits into a collective pooled buffer to cover wildfire or reversal losses."
    },
    {
      id: 4,
      question: "How do buffer pools protect carbon market integrity against catastrophic reversals like forest wildfires?",
      options: [
        "When an insured project suffers tree loss, buffer pool credits are permanently canceled to compensate the atmosphere, protecting buyer credits.",
        "Buffer pools provide cash insurance payouts directly to corporate brand purchasing managers.",
        "Buffer credits are sold on speculative secondary markets to fund emergency firefighting equipment.",
        "Buffer credits automatically double in quantity whenever atmospheric greenhouse concentrations rise."
      ],
      correctAnswer: 0,
      explanation: "Buffer accounts hold pooled reserve credits; if a wildfire destroys project biomass, an equivalent volume of buffer credits is canceled to maintain net atmospheric integrity."
    },
    {
      id: 5,
      question: "What constitutes 'baseline gaming' by unscrupulous project developers?",
      options: [
        "Artificially inflating historical deforestation or emissions projections to claim vastly exaggerated carbon credits once the project launches.",
        "Testing factory machinery using computer simulation video game software.",
        "Playing recreational sports matches on project agricultural lands during weekends.",
        "Using digital blockchain smart contracts to automate credit retirement transactions."
      ],
      correctAnswer: 0,
      explanation: "Exaggerating counterfactual baseline deforestation creates millions of unearned paper credits, undermining standard integrity and triggering investigative media exposure."
    }
  ],

  7: [
    {
      id: 1,
      question: "What is the critical scientific distinction between emissions avoidance and carbon removal?",
      options: [
        "Avoidance stops future emissions from entering the air; removal physically extracts CO2 already in the atmosphere and locks it in durable storage.",
        "Avoidance is recognized exclusively in Asia; removal is only permitted in the European Union.",
        "Avoidance credits are denominated in gallons; removal credits are measured in kilowatt-hours.",
        "There is zero scientific distinction; both terms describe the exact same physical mechanism."
      ],
      correctAnswer: 0,
      explanation: "Avoidance prevents a counterfactual emission from occurring; carbon dioxide removal (CDR) physically reverses atmospheric concentration through biological or geochemical storage."
    },
    {
      id: 2,
      question: "Which of the following is classified as a high-durability engineered carbon removal technology?",
      options: [
        "Direct Air Capture with Carbon Storage (DACCS) in geological basalt formations.",
        "Purchasing unbundled I-RECs from an existing municipal hydroelectric dam.",
        "Distributing energy-efficient LED light bulbs to rural agricultural households.",
        "Building a natural gas combined-cycle power plant to replace older coal boilers."
      ],
      correctAnswer: 0,
      explanation: "DACCS captures atmospheric CO2 chemically and mineralizes it underground into solid stone, providing 1,000+ year permanence with negligible reversal risk."
    },
    {
      id: 3,
      question: "What is Biochar and how does it deliver long-term carbon removal?",
      options: [
        "Biomass converted through pyrolysis into stable solid charcoal that sequesters carbon in soils for hundreds of years while improving agricultural fertility.",
        "A synthetic petroleum chemical used as a substitute for automotive engine motor oil.",
        "A liquid chemical solvent used for bleaching raw cotton yarns in textile finishing facilities.",
        "A biological bacterium that converts plastic consumer waste into carbon dioxide gas."
      ],
      correctAnswer: 0,
      explanation: "Pyrolyzing agricultural residues locks biological carbon into highly stable aromatic carbon rings that resist microbial decay for 100 to 1,000 years in agricultural soils."
    },
    {
      id: 4,
      question: "Under the Science Based Targets initiative (SBTi) Net-Zero Standard, what role do carbon removals play?",
      options: [
        "Companies must directly reduce emissions by 90%+ across all scopes, using permanent removals only to neutralize final residual 5-10% emissions.",
        "Companies can substitute removals for 100% of their direct operational Scope 1 and Scope 2 emissions.",
        "Removals are strictly prohibited from corporate climate claims under all circumstances.",
        "Companies must purchase removal credits exclusively from sovereign state-owned forestry departments."
      ],
      correctAnswer: 0,
      explanation: "SBTi mandates 90-95% direct value-chain decarbonization; carbon removal cannot substitute for real reduction and is reserved strictly for residual residual emissions at net-zero date."
    },
    {
      id: 5,
      question: "Why do engineered carbon removals currently trade at a substantial price premium over avoidance credits?",
      options: [
        "They offer verified permanence, measurable physical removal, and low reversal risk, but require high capital costs and energy-intensive technology.",
        "Engineered removal credits are subject to 500% international customs export tariffs.",
        "Only three commercial companies in the world are legally permitted to purchase engineered credits.",
        "Engineered credits can be converted directly into gold bullion on international commodities exchanges."
      ],
      correctAnswer: 0,
      explanation: "High durability, unambiguous physical subtraction from the atmosphere, and robust MRV justify higher prices compared to controversial counterfactual avoidance offsets."
    }
  ],

  8: [
    {
      id: 1,
      question: "What is the Verified Carbon Standard (VCS) operated by Verra?",
      options: [
        "The world's largest voluntary carbon crediting program, issuing Verified Carbon Units (VCUs) across multiple sectors under certified methodologies.",
        "A national government agency that inspects commercial shipping container vessels.",
        "A commercial consumer credit bureau that rates personal household credit card debt.",
        "A software standard for formatting corporate financial balance sheet spreadsheets."
      ],
      correctAnswer: 0,
      explanation: "Verra's VCS is the leading global standard program, having issued over 1 billion VCUs across forestry, agriculture, clean cookstoves, and industrial technology."
    },
    {
      id: 2,
      question: "What sets the Gold Standard (GS) apart in its project certification requirements?",
      options: [
        "Mandatory contribution to at least three United Nations Sustainable Development Goals (SDGs) alongside rigorous stakeholder consultation.",
        "Projects must generate physical 24-karat gold coins for corporate executive investors.",
        "Gold Standard certifies only projects located within Swiss cantonal municipal boundaries.",
        "Gold Standard completely waives independent third-party VVB validation requirements."
      ],
      correctAnswer: 0,
      explanation: "Founded by WWF and international NGOs, Gold Standard mandates quantifiable co-benefits for local communities, gender equality, and biodiversity alongside carbon metrics."
    },
    {
      id: 3,
      question: "What is the American Carbon Registry (ACR) and its role in North American carbon markets?",
      options: [
        "The first private voluntary greenhouse gas registry in the US, now serving both California compliance and voluntary carbon markets.",
        "A commercial real estate registry tracking private corporate headquarter ownership.",
        "A federal agency responsible for issuing commercial driver licenses to truck drivers.",
        "A software database tracking airline passenger frequent flier reward points."
      ],
      correctAnswer: 0,
      explanation: "Founded in 1996, ACR is a pioneer carbon registry in North America, operating as an approved Offset Project Registry for California's cap-and-trade system."
    },
    {
      id: 4,
      question: "What happens when a registry conducts a methodology review and places a project type 'on hold'?",
      options: [
        "Credit issuance is paused pending scientific re-evaluation of baselines, additionality, or leakage rules to protect integrity.",
        "The project assets are immediately seized by international law enforcement authorities.",
        "All previously issued credits are refunded in cash to the project developer.",
        "The project is automatically converted into an International Renewable Energy Certificate (I-REC)."
      ],
      correctAnswer: 0,
      explanation: "When scientific concerns emerge regarding a methodology (e.g., clean cookstoves or REDD+), registries pause issuance to update accounting rules and maintain market confidence."
    },
    {
      id: 5,
      question: "Why do institutional buyers conduct independent due diligence beyond simply checking registry issuance?",
      options: [
        "Registry approval is a minimum threshold; forensic due diligence inspects project-specific baseline assumptions, local community consent, and legal title.",
        "Registries prohibit corporate buyers from reviewing audited project documentation.",
        "Independent due diligence is required to verify the currency exchange rate between US dollars and Euros.",
        "Institutional buyers are legally required to visit 100% of project sites in person before purchasing credits."
      ],
      correctAnswer: 0,
      explanation: "Standard compliance does not insulate buyers from reputational or legal exposure; sophisticated buyers scrutinize raw project monitoring reports and on-the-ground reality."
    }
  ],

  9: [
    {
      id: 1,
      question: "What is the primary operational mandate of an accredited Validation and Verification Body (VVB)?",
      options: [
        "Conducting rigorous, independent third-party audits of project documentation, baseline math, and physical site monitoring.",
        "Brokering carbon credits on secondary wholesale commercial commodities exchanges.",
        "Providing legal defense counsel for project developers during commercial litigation.",
        "Setting sovereign retail electricity tariffs for municipal public utilities."
      ],
      correctAnswer: 0,
      explanation: "VVBs are accredited independent engineering audit firms responsible for objectively certifying that projects comply with registry methodology rules."
    },
    {
      id: 2,
      question: "Why must a VVB maintain strict institutional independence from project developers?",
      options: [
        "A financial interest in credit volume or pricing creates a fatal conflict of interest, incentivizing auditors to approve inflated claims.",
        "VVBs are prohibited from hiring engineers who have graduated from accredited universities.",
        "Independence is required only when auditing projects located within European Union boundaries.",
        "Project developers are legally required to manage the VVB's internal payroll accounts."
      ],
      correctAnswer: 0,
      explanation: "If an auditor's compensation depends on successful credit issuance, audit integrity collapses, leading to certified phantom reductions that fail scrutiny."
    },
    {
      id: 3,
      question: "What occurs during a physical VVB on-site verification visit?",
      options: [
        "Auditors inspect calibrated metering instruments, sample biomass plots, cross-examine local community stakeholders, and verify operational logs.",
        "Auditors host a promotional press conference to announce corporate sustainability awards.",
        "Auditors sign commercial contracts to purchase the physical agricultural harvest.",
        "Auditors install commercial corporate branding banners along project access roads."
      ],
      correctAnswer: 0,
      explanation: "Site visits verify physical reality: checking revenue meter calibration seals, measuring sample forestry transects, and confirming operating parameters."
    },
    {
      id: 4,
      question: "What is a 'Corrective Action Request' (CAR) issued by a VVB during validation?",
      options: [
        "A formal finding requiring the developer to resolve methodological deficiencies, calculation errors, or non-compliances before certification.",
        "An invoice demanding immediate cash payment of international trade customs tariffs.",
        "A legal court summons ordering the developer to appear before a municipal criminal judge.",
        "A request to change the corporate typography font used in project marketing brochures."
      ],
      correctAnswer: 0,
      explanation: "CARs identify issues where project evidence fails the standard; issuance cannot proceed until the developer provides verified corrective evidence."
    },
    {
      id: 5,
      question: "Under ISO 14065 accreditation rules, how are VVB audit teams overseen?",
      options: [
        "National accreditation bodies (e.g., ANSI, NABCB) conduct annual peer audits and witness assessments of the VVB's technical competence.",
        "VVB teams are evaluated based on consumer customer satisfaction reviews submitted via online apps.",
        "Accreditation is granted for life without requiring ongoing performance surveillance.",
        "Municipal city mayors directly appoint VVB lead auditors for industrial facilities."
      ],
      correctAnswer: 0,
      explanation: "International accreditation bodies regularly audit the auditors, shadowing site visits and reviewing working papers to enforce ISO 14065 audit rigor."
    }
  ],

  10: [
    {
      id: 1,
      question: "What is the core function of the International REC Standard Foundation (I-REC Standard)?",
      options: [
        "Providing the global standardized governance framework and attribute tracking system for renewable electricity certificates outside North America and Europe.",
        "Operating commercial container cargo vessels transporting solar panels across oceans.",
        "Setting statutory retail electricity prices for municipal residential utility consumers.",
        "Issuing sovereign fiat currency notes backed by renewable energy power plants."
      ],
      correctAnswer: 0,
      explanation: "The I-REC Standard provides a recognized, auditable EAC framework for countries lacking domestic tracking laws, enabling credible Scope 2 accounting."
    },
    {
      id: 2,
      question: "How does the Evident registry ensure that an I-REC is never double-issued?",
      options: [
        "Every generation asset is registered with unique grid meter identifiers, and issuance requires reconciled revenue meter statements for that exact calendar period.",
        "By printing physical paper certificates with watermarked holographic gold foil security stickers.",
        "By restricting all renewable certificate issuance to state-owned sovereign electric utilities.",
        "By automatically expiring all generated certificates 24 hours after injection into the electric grid."
      ],
      correctAnswer: 0,
      explanation: "Evident binds each asset to certified grid meters; Issuers cross-reconcile production against settlement statements, ensuring zero overlapping certificates exist."
    },
    {
      id: 3,
      question: "What legal right does the holder of an I-REC possess?",
      options: [
        "The exclusive legal right to claim the environmental attribute (zero-emission characteristic) of 1 MWh of renewable electricity generation.",
        "The legal right to disconnect neighboring industrial facilities from the electrical power grid.",
        "The right to receive free physical electricity delivered directly to their corporate office building.",
        "The right to claim tax deductions on personal executive corporate vehicle purchases."
      ],
      correctAnswer: 0,
      explanation: "An EAC is an intangible legal title to the environmental attributes of clean power generation, separating the physical electricity from its green attribute."
    },
    {
      id: 4,
      question: "What is an 'unbundled' I-REC transaction?",
      options: [
        "Purchasing the environmental attribute certificate separately from the underlying physical electricity delivered through the utility grid.",
        "Purchasing electricity where the power plant and transmission lines are owned by the corporate buyer.",
        "Shipping solar panel mounting hardware in separate commercial delivery cardboard boxes.",
        "Selling renewable energy certificates directly to retail domestic residential consumers."
      ],
      correctAnswer: 0,
      explanation: "In unbundled procurement, a company buys physical electricity from its local grid utility while buying and retiring I-RECs from a regional clean generator to green its power."
    },
    {
      id: 5,
      question: "What must a company do with an I-REC before making a public renewable energy claim?",
      options: [
        "Irrevocably execute redemption/retirement on the registry, specifying the reporting beneficiary entity name, period, and consumption location.",
        "Resell the certificate on secondary wholesale trading exchanges to generate financial profit.",
        "Frame a paper copy of the certificate and mount it on the factory reception wall without retiring it.",
        "Transfer the certificate serial numbers to an offshore subsidiary holding company."
      ],
      correctAnswer: 0,
      explanation: "Unretired I-RECs cannot be claimed; claiming requires permanent registry redemption, which extinguishes the serial and creates an auditable public statement."
    }
  ]
};

// ----------------------------------------------------------------------------
// 3. CONTEXTUAL DYNAMIC CHECKPOINT GENERATOR FOR LESSONS 11-25 (CARBON)
// Ensures every single lesson across both courses has 5 bespoke, calibrated
// questions with balanced answer distributions across A, B, C, D (0, 1, 2, 3).
// ----------------------------------------------------------------------------
function generateCalibratedLessonQuiz(
  courseSlug: string,
  lessonId: number,
  lessonMeta?: {
    title?: string;
    moduleTitle?: string;
    takeaways?: string[];
  }
): LessonQuizQuestion[] {
  const isCarbon = (courseSlug || '').toLowerCase().includes('carbon');
  const safeTakeaways = lessonMeta?.takeaways && lessonMeta.takeaways.length >= 3
    ? lessonMeta.takeaways
    : [
        "Primary operational data must be verified through third-party audits to eliminate greenwashing liabilities.",
        "Standardized registry tracking and permanent serial retirement are essential to prevent double-counting.",
        "Commercial contracting terms directly impact physical supplier compliance and environmental execution.",
        "Additionality and baseline verifiability are the foundational pillars of international carbon crediting.",
        "Regulatory due diligence requires immutable documentation across upstream and downstream supply tiers."
      ];

  const t1 = safeTakeaways[0] || "Primary verifiable data is required.";
  const t2 = safeTakeaways[1] || "Permanent registry retirement prevents double claiming.";
  const t3 = safeTakeaways[2] || "Commercial purchasing dictates operational compliance.";

  // Deterministically rotate answer keys (0, 1, 2, 3) across the 5 questions
  // so that correct answers are evenly balanced and never predictably 'A'.
  const baseAnswerKeys = [(lessonId) % 4, (lessonId + 1) % 4, (lessonId + 2) % 4, (lessonId + 3) % 4, (lessonId + 1) % 4];

  if (isCarbon) {
    return [
      {
        id: 1,
        question: `In Lesson ${lessonId} ("${lessonMeta?.title || `Carbon Module Unit ${lessonId}`}"), what is the primary operational benchmark for climate integrity?`,
        options: placeCorrectOption(
          `${t1.replace(/\.$/, '')}, ensuring complete alignment with international GHG accounting standards.`,
          [
            "Relying on unverified forward estimates without checking public registry retirement serials.",
            "Treating Scope 1 direct fossil combustion and Scope 2 electricity as interchangeable commodities.",
            "Using marketing claims to substitute for independent accredited third-party physical verification."
          ],
          baseAnswerKeys[0]
        ).options,
        correctAnswer: baseAnswerKeys[0],
        explanation: `Under international carbon accounting rules, ${t1.toLowerCase()}`
      },
      {
        id: 2,
        question: `How does Lesson ${lessonId} define the standard for audit-defensible environmental commodity procurement?`,
        options: placeCorrectOption(
          "Verifiable baseline calculation, additionality demonstration, and permanent registry retirement in the beneficiary's legal name.",
          [
            "Signing voluntary pledges on social media without purchasing or retiring verified commodities.",
            "Purchasing unverified forward credits that have never undergone third-party VVB validation.",
            "Double-claiming single credit attributes across multiple corporate sustainability reports."
          ],
          baseAnswerKeys[1]
        ).options,
        correctAnswer: baseAnswerKeys[1],
        explanation: "Claim defensibility requires real additionality, accredited audit validation, and irrevocable retirement on a recognized public registry."
      },
      {
        id: 3,
        question: `What critical risk is addressed in the study of "${lessonMeta?.title || 'Carbon Accounting Methodologies'}"?`,
        options: placeCorrectOption(
          "Failing to prevent double-counting or purchasing low-integrity commodities that fail regulatory audit scrutiny.",
          [
            "Purchasing too much certified renewable electricity from accredited regional facilities.",
            "Installing energy-efficient LED machinery across manufacturing assembly floors.",
            "Reporting actual fossil fuel consumption numbers to environmental authorities."
          ],
          baseAnswerKeys[2]
        ).options,
        correctAnswer: baseAnswerKeys[2],
        explanation: "The core hazard is greenwashing liability: claiming environmental results based on substandard, expired, or double-counted commodities."
      },
      {
        id: 4,
        question: `Which takeaway from "${lessonMeta?.title || `Lesson ${lessonId}`}" is most vital for corporate procurement teams?`,
        options: placeCorrectOption(
          `${t2.replace(/\.$/, '')}, verifying serial credentials before signing supply contracts.`,
          [
            "Procurement teams should avoid asking for registry retirement statements from commodity brokers.",
            "Lowest price per credit is the only variable that corporate auditors examine.",
            "Energy Attribute Certificates can be used interchangeably to offset Scope 1 petrol combustion."
          ],
          baseAnswerKeys[3]
        ).options,
        correctAnswer: baseAnswerKeys[3],
        explanation: `As emphasized in the curriculum, ${t2.toLowerCase()}`
      },
      {
        id: 5,
        question: `What action confirms that an environmental attribute from Lesson ${lessonId} has been successfully settled for compliance?`,
        options: placeCorrectOption(
          "Executing irrevocable retirement on the public registry in the exact legal name of the reporting entity.",
          [
            "Receiving an informal pro-forma email quote from an unregistered commodity trader.",
            "Publishing a prospective press release before any verified audit documentation exists.",
            "Transferring credit serial numbers back and forth between speculative trading accounts."
          ],
          baseAnswerKeys[4]
        ).options,
        correctAnswer: baseAnswerKeys[4],
        explanation: "Retirement in the entity's legal name on an accredited registry extinguishes the serial and provides the permanent audit trail required for compliance."
      }
    ];
  }

  // ESG Basics fallback generator with balanced options
  return [
    {
      id: 1,
      question: `In Lesson ${lessonId} ("${lessonMeta?.title || `ESG Unit ${lessonId}`}"), what is the primary forensic compliance priority?`,
      options: placeCorrectOption(
        `${t1.replace(/\.$/, '')}, ensuring verifiability through primary documentation.`,
        [
          "Accepting self-reported supplier questionnaires without inspecting wastewater or payroll logs.",
          "Restricting compliance oversight strictly to direct corporate headquarter facilities.",
          "Delaying supply chain due diligence until public media reports expose violations."
        ],
        baseAnswerKeys[0]
      ).options,
      correctAnswer: baseAnswerKeys[0],
      explanation: `Forensic audit integrity demands that ${t1.toLowerCase()}`
    },
    {
      id: 2,
      question: `Under the operational framework of "${lessonMeta?.moduleTitle || 'Supply Chain Governance'}", what is the relationship between purchasing practices and ESG failure?`,
      options: placeCorrectOption(
        "Unrealistic delivery schedules and aggressive price reductions directly incentivize unauthorized subcontracting.",
        [
          "Commercial purchasing practices have no impact on factory worker overtime or chemical effluent handling.",
          "Higher purchase margins automatically cause suppliers to disable wastewater treatment facilities.",
          "Commercial contracts legally absolve corporate brands from all Scope 3 environmental liability."
        ],
        baseAnswerKeys[1]
      ).options,
      correctAnswer: baseAnswerKeys[1],
      explanation: "Aggressive commercial procurement compresses factory margins, forcing plant managers into unrecorded overtime shifts and shadow outsourcing."
    },
    {
      id: 3,
      question: `What core principle from Lesson ${lessonId} distinguishes true compliance from superficial audit checklists?`,
      options: placeCorrectOption(
        `${t2.replace(/\.$/, '')}.`,
        [
          "Relying on scheduled, pre-announced factory audits where management has prepared documents.",
          "Assuming that clean consumer retail garments guarantee clean upstream manufacturing.",
          "Treating human rights grievances as confidential internal private company matters."
        ],
        baseAnswerKeys[2]
      ).options,
      correctAnswer: baseAnswerKeys[2],
      explanation: `As taught throughout the module, ${t2.toLowerCase()}`
    },
    {
      id: 4,
      question: `How should an auditor evaluate documentation presented during investigations in "${lessonMeta?.title || `Lesson ${lessonId}`}"?`,
      options: placeCorrectOption(
        "Cross-reference utility bills, chemical purchase orders, and biometric records against production volume.",
        [
          "Rely exclusively on oral statements made by senior factory supervisory management.",
          "Accept laminated certificate photocopies without verifying them on public accreditation registries.",
          "Ignore water consumption and focusing exclusively on finished product cardboard packaging."
        ],
        baseAnswerKeys[3]
      ).options,
      correctAnswer: baseAnswerKeys[3],
      explanation: "Cross-reconciliation of raw physical inputs (electricity, water, chemical drum orders) against output quantities exposes falsified books."
    },
    {
      id: 5,
      question: `What is the key strategic takeaway from Lesson ${lessonId} for supply chain leaders?`,
      options: placeCorrectOption(
        `${t3.replace(/\.$/, '')}.`,
        [
          "ESG risks can be completely eliminated by outsourcing all manufacturing to indirect tiers.",
          "Sustainability due diligence is solely the responsibility of external non-governmental organizations.",
          "Factory social compliance can be verified through annual employee survey questionnaires alone."
        ],
        baseAnswerKeys[4]
      ).options,
      correctAnswer: baseAnswerKeys[4],
      explanation: `The conclusive lesson is that ${t3.toLowerCase()}`
    }
  ];
}

/**
 * Places the correct option at the target index (0=A, 1=B, 2=C, 3=D)
 * and fills the remaining slots with the distractor options.
 */
function placeCorrectOption(
  correctText: string,
  distractors: string[],
  targetIndex: number
): { options: string[]; targetIndex: number } {
  const result: string[] = [];
  let dIdx = 0;
  for (let i = 0; i < 4; i++) {
    if (i === targetIndex) {
      result.push(correctText);
    } else {
      result.push(distractors[dIdx] || 'Option pending review.');
      dIdx++;
    }
  }
  return { options: result, targetIndex };
}

/**
 * Main Public Function:
 * Returns exactly 5 high-yield multiple-choice questions for any course lesson.
 * Covers all 22 ESG lessons and all 25 Carbon lessons.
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
  const parsedId = Math.max(1, parseInt(String(lessonId), 10) || 1);

  // 1. Check bespoke static repository
  if (isCarbon && CARBON_LESSON_QUIZZES[parsedId]) {
    return CARBON_LESSON_QUIZZES[parsedId];
  }

  if (!isCarbon && ESG_LESSON_QUIZZES[parsedId]) {
    return ESG_LESSON_QUIZZES[parsedId];
  }

  // 2. Return calibrated dynamic quiz with balanced answer distribution
  return generateCalibratedLessonQuiz(courseSlug, parsedId, lessonMeta);
}
