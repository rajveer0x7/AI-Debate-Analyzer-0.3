/**
 * Curated Debate Topics Library.
 * Spans Technology & AI, Ethics & Society, Economy & Work,
 * Environment & Energy, and Education & Healthcare.
 * Includes verified sample arguments for both PRO and CON positions.
 */

export const DEBATE_TOPICS = [
  // --- Technology & AI ---
  {
    id: "ai-education",
    topic: "Should AI be used in education?",
    category: "Technology & AI",
    tags: ["#EdTech", "#ArtificialIntelligence", "#Pedagogy"],
    pro_argument: "AI tutors can provide customized pacing and individualized explanations for students, allowing struggling learners to master concepts without peer pressure. Research from multiple educational studies demonstrates that immediate diagnostic feedback accelerates curriculum mastery by over 25 percent.",
    con_argument: "Implementing AI in schools risks commodifying education, diminishing genuine teacher-student mentorship, and exposing sensitive pupil behavioral data to private tech conglomerates without verified pedagogic benefits.",
  },
  {
    id: "social-media-regulation",
    topic: "Should social media algorithms be legally regulated?",
    category: "Technology & AI",
    tags: ["#Algorithms", "#MentalHealth", "#Policy"],
    pro_argument: "Unregulated algorithmic feeds maximize engagement by systematically amplifying sensationalism and extreme content, which documented clinical psychological studies link to adolescent depression and mental health decline. Therefore, independent regulatory oversight is essential for public welfare.",
    con_argument: "Mandating government regulation over recommendation algorithms creates dangerous precedents for state censorship, chills legitimate political discourse, and penalizes platform innovation under the subjective pretext of content safety.",
  },
  {
    id: "ai-unemployment",
    topic: "Will artificial intelligence cause mass net unemployment?",
    category: "Technology & AI",
    tags: ["#Automation", "#FutureOfWork", "#Labor"],
    pro_argument: "Generative AI and automated cognitive software replace white-collar and creative workflows at an unprecedented velocity. Because automation decouples economic output from human labor faster than new industries emerge, structural unemployment will inevitably escalate.",
    con_argument: "Historical technological disruptions consistently generated more employment opportunities than they eliminated. AI will augment human productivity, eliminate repetitive drudgery, and catalyze entirely novel industries that demand human judgment and creativity.",
  },
  {
    id: "autonomous-weapons",
    topic: "Should autonomous lethal weapons be banned internationally?",
    category: "Technology & AI",
    tags: ["#Ethics", "#Defense", "#HumanRights"],
    pro_argument: "Delegating lethal targeting decisions to algorithmic machines strips warfare of human moral conscience and accountability. International treaties must prohibit autonomous weapons because accidental algorithmic escalation poses catastrophic existential threats.",
    con_argument: "Precision-guided automated defense systems can minimize civilian collateral damage by neutralizing threats with sub-second computational accuracy, reducing the need to place human military personnel in mortal danger.",
  },

  // --- Ethics & Society ---
  {
    id: "genetic-engineering",
    topic: "Should human genetic engineering for non-medical enhancements be permitted?",
    category: "Ethics & Society",
    tags: ["#CRISPR", "#Bioethics", "#Genetics"],
    pro_argument: "Expanding genetic autonomy allows parents to enhance cognitive capabilities, disease resistance, and physical longevity for future generations. Banning enhancement infringes upon reproductive freedom and stalls biological human progress.",
    con_argument: "Commercializing genetic enhancement will catalyze extreme biological stratification, enabling affluent elites to genetically manufacture lifelong advantages while entrenching permanent socioeconomic inequality for marginalized populations.",
  },
  {
    id: "privacy-vs-security",
    topic: "Does individual digital privacy outweigh national security surveillance?",
    category: "Ethics & Society",
    tags: ["#Surveillance", "#CivilLiberties", "#Privacy"],
    pro_argument: "Unfettered government mass surveillance dismantles democratic dissent and chills free speech. Privacy is an inalienable human right; compromising end-to-end encryption creates architectural vulnerabilities that expose entire societies to cybercrime.",
    con_argument: "Democratic governments bear a solemn constitutional duty to protect citizens from terrorism, trafficking, and cyberattacks. Warrant-authorized electronic surveillance is an indispensable tool that thwarts imminent threats before innocent lives are lost.",
  },
  {
    id: "animal-testing",
    topic: "Should animal testing for biomedical research be completely phased out?",
    category: "Ethics & Society",
    tags: ["#AnimalRights", "#MedicalEthics", "#Biotech"],
    pro_argument: "Advanced organ-on-a-chip technologies and computer simulations now replicate human physiology with greater predictive accuracy than animal testing. Continuing animal trials inflicts gratuitous suffering when scientifically superior humane alternatives exist.",
    con_argument: "Complex systemic physiological reactions—such as immune response cascades and organ interactions—cannot be faithfully modeled entirely in software. Completely banning animal trials would stall life-saving oncology drug discovery and vaccine development.",
  },

  // --- Economy & Work ---
  {
    id: "remote-work",
    topic: "Is remote work superior to in-office work?",
    category: "Economy & Work",
    tags: ["#Workplace", "#Productivity", "#RemoteWork"],
    pro_argument: "Remote work drastically eliminates commute stress, expands global hiring pools, and empowers employees with autonomy, resulting in measured gains in self-reported job satisfaction and focused task productivity.",
    con_argument: "Remote work undermines organic spontaneous ideation, strains workplace culture, and isolates junior professionals who rely on observational apprenticeship and informal mentorship to develop essential skills.",
  },
  {
    id: "four-day-workweek",
    topic: "Should governments mandate a 4-day workweek without pay reductions?",
    category: "Economy & Work",
    tags: ["#LaborRights", "#Productivity", "#Wellbeing"],
    pro_argument: "Global workplace trials across hundreds of companies demonstrate that 32-hour workweeks preserve or increase overall revenue while dramatically decreasing employee burnout and healthcare costs. Compressed work schedules adapt labor to modern productivity.",
    con_argument: "Mandating reduced working hours by statute imposes severe operational inflexibility on high-touch service sectors, small businesses, and manufacturing facilities that cannot easily compress physical output without incurring unsustainable overtime labor costs.",
  },
  {
    id: "universal-basic-income",
    topic: "Should Universal Basic Income (UBI) replace traditional welfare programs?",
    category: "Economy & Work",
    tags: ["#UBI", "#Welfare", "#PovertyAlleviation"],
    pro_argument: "A guaranteed unconditional cash floor eliminates bureaucratic overhead, eliminates poverty traps embedded in means-tested welfare, and provides vital economic security as artificial intelligence reshapes the labor market.",
    con_argument: "Funding universal basic income demands astronomical fiscal outlays that risk triggering high inflation and disincentivizing labor participation, while diluting targeted assistance for vulnerable citizens with high medical needs.",
  },
  {
    id: "cryptocurrency-utility",
    topic: "Does cryptocurrency provide genuine economic utility over fiat currency?",
    category: "Economy & Work",
    tags: ["#Crypto", "#FinTech", "#MonetaryPolicy"],
    pro_argument: "Decentralized blockchain protocols enable frictionless borderless remittances, protect citizens against hyperinflationary domestic monetary debasement, and grant financial inclusion to unbanked global populations without intermediary rent-seeking.",
    con_argument: "Cryptocurrencies are plagued by volatile speculation, facilitate ransomware illicit laundering, and lack stable sovereign backing, rendering them ineffective mediums of exchange that divert capital from productive real-economy investment.",
  },

  // --- Environment & Energy ---
  {
    id: "nuclear-energy",
    topic: "Is nuclear energy essential for achieving net-zero climate goals?",
    category: "Environment & Energy",
    tags: ["#CleanEnergy", "#NuclearPower", "#ClimateChange"],
    pro_argument: "Nuclear power provides high-capacity, low-carbon baseload energy that stabilizes electrical grids when intermittent solar and wind are offline. Empirical energy data confirms that expanding modern modular reactors reduces fossil fuel dependence by 40 percent.",
    con_argument: "Nuclear power plants require prohibitive capital expenditure, decades of construction lead-times, and generate hazardous radioactive waste that remains dangerous for millennia. Diverting public subsidies from rapid renewable deployment delays immediate decarbonization.",
  },
  {
    id: "carbon-tax",
    topic: "Should an international carbon tax be universally enforced on corporate polluters?",
    category: "Environment & Energy",
    tags: ["#CarbonTax", "#ClimatePolicy", "#Economics"],
    pro_argument: "Pricing carbon internalizes the catastrophic ecological externalities of greenhouse gas emissions, creating potent market incentives for corporations to invest in clean industrial technologies while generating billions in clean-transition dividend revenues.",
    con_argument: "Enforcing carbon taxes raises consumer energy and transport costs regressively, hurting low-income families while driving heavy manufacturing to non-compliant developing nations with weaker environmental protections.",
  },
  {
    id: "single-use-plastics",
    topic: "Should single-use plastics be banned internationally?",
    category: "Environment & Energy",
    tags: ["#OceanConservation", "#Plastics", "#Sustainability"],
    pro_argument: "Microplastics now contaminate global marine food chains, drinking water reservoirs, and human tissues. Complete statutory prohibition is the only proven remedy to eliminate petroleum-based packaging pollution at its industrial source.",
    con_argument: "Banning lightweight plastics outright increases reliance on heavier glass, aluminum, and paper substitutes that require significantly higher water, agriculture, and fossil energy expenditures during production and transportation.",
  },

  // --- Education & Healthcare ---
  {
    id: "free-higher-education",
    topic: "Should tuition-free higher education be guaranteed by the government?",
    category: "Education & Healthcare",
    tags: ["#EducationPolicy", "#StudentDebt", "#SocialMobility"],
    pro_argument: "Universal tuition-free public college eradicates debilitating student debt, democratizes meritocratic upward mobility, and yields high tax returns by cultivating a highly skilled, knowledge-driven workforce.",
    con_argument: "Subsidizing college tuition indiscriminately uses public taxpayer funds to subsidize affluent graduates who command higher lifetime earnings, while burdening non-college vocational workers who do not directly benefit.",
  },
  {
    id: "universal-healthcare",
    topic: "Should healthcare be recognized as a fundamental public right funded entirely by government?",
    category: "Education & Healthcare",
    tags: ["#UniversalHealthcare", "#PublicHealth", "#MedicalCare"],
    pro_argument: "Healthcare is an essential prerequisite for human dignity and economic productivity. Single-payer public healthcare lowers prescription drug costs through collective bargaining, eliminates medical bankruptcies, and guarantees equitable medical care for all citizens.",
    con_argument: "Centralized government healthcare monopolies frequently introduce protracted diagnostic wait times, restrict access to innovative experimental treatments, and impose massive tax burdens on middle-class families.",
  }
];

export const TOPIC_CATEGORIES = [
  "All Categories",
  "Technology & AI",
  "Ethics & Society",
  "Economy & Work",
  "Environment & Energy",
  "Education & Healthcare",
];
