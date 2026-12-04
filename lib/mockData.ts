import type { Lesson, Quiz, QuizTopic, SearchItem, Simulation, Subject } from "@/lib/types";

export const subjects: Subject[] = [
  { id: "circuit-analysis", name: "Electrical Circuits 1", description: "Current, voltage, resistance, and foundational circuit analysis.", accent: "bg-amber-100 text-amber-700" },
  { id: "advanced-mathematics-ee", name: "Advanced Mathematics for EE", description: "Advanced mathematical methods for electrical engineering.", accent: "bg-emerald-100 text-emerald-700" },
  { id: "electrical-circuits-2", name: "Electrical Circuits 2", description: "Advanced circuit concepts, analysis methods, and applications.", accent: "bg-cyan-100 text-cyan-700" },
  { id: "electrical-machines-1", name: "Electrical Machines 1", description: "Transformers and the fundamentals of electromechanical energy conversion.", accent: "bg-green-100 text-green-700" },
  { id: "electrical-apparatus-devices", name: "Electrical Apparatus and Devices", description: "Electrical equipment, components, and their practical applications.", accent: "bg-pink-100 text-pink-700" },
  { id: "electrical-machines-2", name: "Electrical Machines 2", description: "Advanced electrical machines and rotating machinery.", accent: "bg-sky-100 text-sky-700" },
  { id: "feedback-control-system", name: "Feedback Control System", description: "Feedback principles and control-system analysis for electrical engineering.", accent: "bg-violet-100 text-violet-700" },
  { id: "power-system-analysis", name: "Power System Analysis", description: "Modeling, operation, and analysis of electrical power systems.", accent: "bg-orange-100 text-orange-700" },
  { id: "numerical-methods-ee", name: "Numerical Methods and Analysis for EE", description: "Numerical techniques for solving electrical engineering problems.", accent: "bg-blue-100 text-blue-700" },
  { id: "renewable-energy", name: "Renewable Energy", description: "Explore renewable energy through Electives 1 and 2.", accent: "bg-teal-100 text-teal-700" },
  { id: "electrical-systems-illumination-design", name: "Electrical Systems and Illumination Design", description: "Electrical system planning and illumination design.", accent: "bg-amber-100 text-amber-700" },
  { id: "fundamentals-power-plant-engineering-design", name: "Fundamentals of Power Plant Engineering Design", description: "Fundamentals of engineering design for electrical power plants.", accent: "bg-green-100 text-green-700" },
  { id: "transmission-distribution-substation-design", name: "Transmission, Distribution Systems and Substation Design", description: "Design of electrical transmission, distribution, and substation systems.", accent: "bg-cyan-100 text-cyan-700" },
];

export const circuitLessons: Lesson[] = [
  { id: "ohms-law", subject: "Electrical Circuits 1", title: "Ohm's Law", difficulty: "Beginner", duration: "12 min", explanation: "Ohm's law connects voltage, current, and resistance in a simple relationship that is the foundation of circuit analysis.", keyConcepts: ["Voltage", "Current", "Resistance"], equations: ["V = I × R", "I = V / R", "R = V / I"], examples: ["A 12V source across a 100Ω resistor produces 0.12A."], challenge: "Set the resistance so current reaches 0.2A from a 12V supply." },
  { id: "current-power-energy", subject: "Electrical Circuits 1", title: "Current, Power, and Energy", difficulty: "Beginner", duration: "16 min", explanation: "Electric current is the rate of charge flow. Voltage transfers energy per unit charge, while power measures the rate of energy transfer. Electrical energy use can be calculated from power and time, and useful output can be compared with input using efficiency.", keyConcepts: ["Charge flow", "Electrical power", "Energy use", "Efficiency"], equations: ["I = Q / t", "P = V × I", "E = P × t", "E = I² × R × t", "Efficiency = useful output energy / input energy"], examples: ["A 600 W appliance used for 14 hours consumes 0.600 kW × 14 h = 8.4 kWh."], challenge: "Estimate the energy used by an appliance from its power rating and operating time." },
  { id: "kcl", subject: "Electrical Circuits 1", title: "Kirchhoff's Current Law", difficulty: "Beginner", duration: "14 min", explanation: "KCL says the algebraic sum of currents entering and leaving a node is zero.", keyConcepts: ["Node analysis", "Current balance"], equations: ["ΣI_in = ΣI_out"], examples: ["At a junction, incoming currents equal outgoing currents."], challenge: "Balance the junction currents in a simple node example." },
  { id: "kvl", subject: "Electrical Circuits 1", title: "Kirchhoff's Voltage Law", difficulty: "Intermediate", duration: "15 min", explanation: "KVL states that the sum of voltage rises and drops around a closed loop is zero.", keyConcepts: ["Closed loop", "Voltage drops"], equations: ["ΣV = 0"], examples: ["In a series loop, source voltage equals the sum of all voltage drops."], challenge: "Solve for the missing voltage in a single-loop circuit." },
  { id: "series-parallel", subject: "Electrical Circuits 1", title: "Series and Parallel Circuits", difficulty: "Intermediate", duration: "18 min", explanation: "Series and parallel connections change total resistance and current distribution in different ways.", keyConcepts: ["Series paths", "Parallel branches"], equations: ["R_total = R1 + R2 + ...", "1/R_total = 1/R1 + 1/R2 + ..."], examples: ["Two 100Ω resistors in series total 200Ω."], challenge: "Compare the current in a series and parallel arrangement with the same supply voltage." },
  { id: "nodal-analysis", subject: "Electrical Circuits 1", title: "Nodal Analysis", difficulty: "Intermediate", duration: "20 min", explanation: "Nodal analysis applies KCL at nodes to solve for unknown node voltages.", keyConcepts: ["Nodal voltage", "KCL"], equations: ["node equation = Σ conductance × voltage"], examples: ["Use node equations to solve a voltage divider network."], challenge: "Solve the node voltage for a two-node network." },
  { id: "mesh-analysis", subject: "Electrical Circuits 1", title: "Mesh Analysis", difficulty: "Intermediate", duration: "22 min", explanation: "Mesh analysis assigns loop currents and uses KVL to solve complex networks.", keyConcepts: ["Mesh currents", "Loop equations"], equations: ["ΣV_loop = 0"], examples: ["A mesh current simplifies a network by reducing unknown branch currents."], challenge: "Set up the mesh equation for a two-loop circuit." },
  { id: "thevenins-theorem", subject: "Electrical Circuits 1", title: "Thevenin's Theorem", difficulty: "Advanced", duration: "17 min", explanation: "Any linear circuit can be reduced to a single source and equivalent resistance.", keyConcepts: ["Equivalent circuit", "Terminal behavior"], equations: ["V_th = open-circuit voltage", "R_th = equivalent resistance"], examples: ["A complex network can be simplified for load calculation."], challenge: "Find the Thevenin equivalent of a simple source-resistor network." },
  { id: "nortons-theorem", subject: "Electrical Circuits 1", title: "Norton's Theorem", difficulty: "Advanced", duration: "16 min", explanation: "Norton's theorem represents a network as an equivalent current source and parallel resistance.", keyConcepts: ["Current source", "Equivalent resistance"], equations: ["I_N = V_th / R_th"], examples: ["A source network can be analyzed from the load-current perspective."], challenge: "Convert a Thevenin model into a Norton model." },
  { id: "superposition", subject: "Electrical Circuits 1", title: "Superposition", difficulty: "Advanced", duration: "19 min", explanation: "Superposition lets you analyze circuits with multiple sources one source at a time and sum the results.", keyConcepts: ["Source isolation", "Linear systems"], equations: ["response = response(source 1) + response(source 2)"], examples: ["One source is turned off while solving for the effect of another."], challenge: "Solve the total output caused by two independent sources." },
  { id: "ac-circuit-analysis", subject: "Electrical Circuits 1", title: "AC Circuit Analysis", difficulty: "Advanced", duration: "25 min", explanation: "AC analysis introduces impedance, phase shift, and frequency-dependent behavior.", keyConcepts: ["Impedance", "Phase angle"], equations: ["Z = R + jX"], examples: ["Impedance varies with frequency in reactive circuits."], challenge: "Compute the impedance for a resistor-capacitor network." },
];

export const quizTopicLabels: Record<QuizTopic, string> = {
  "current-and-charge": "Current and charge",
  "ohms-law": "Ohm's law",
  "power-and-energy": "Power and energy",
  efficiency: "Efficiency",
};

export function getWeakestQuizTopic(
  results: { topic: QuizTopic; lessonId: string; isCorrect: boolean }[],
) {
  const topicResults = new Map<QuizTopic, { lessonId: string; correct: number; total: number }>();
  for (const result of results) {
    const topic = topicResults.get(result.topic) ?? { lessonId: result.lessonId, correct: 0, total: 0 };
    topic.total += 1;
    if (result.isCorrect) topic.correct += 1;
    topicResults.set(result.topic, topic);
  }

  return [...topicResults.entries()]
    .map(([topic, result]) => ({ topic, ...result }))
    .sort((left, right) => (
      left.correct / left.total - right.correct / right.total
      || right.total - left.total
      || left.topic.localeCompare(right.topic)
    ))
    .find((result) => result.correct < result.total) ?? null;
}

export const quiz: Quiz = {
  id: "circuit-analysis-quiz",
  subject: "Electric Circuits 1",
  title: "Electric Current",
  questions: [
    {
      id: "q1",
      prompt: "A current of 3.60 A flows for 15.3 s through a conductor. Calculate the number of electrons that pass a point in the conductor.",
      options: ["3.4 × 10²⁰ electrons", "3.4 × 10¹⁹ electrons", "5.5 × 10²⁰ electrons", "2.2 × 10²¹ electrons"],
      correctAnswer: "3.4 × 10²⁰ electrons",
      explanation: "First find the charge: Q = It = (3.60 A)(15.3 s) = 55.08 C. Each electron has charge e = 1.602 × 10⁻¹⁹ C, so N = Q/e = 55.08/(1.602 × 10⁻¹⁹) ≈ 3.4 × 10²⁰ electrons.",
      topic: "current-and-charge",
      lessonId: "current-power-energy",
      lessonSection: "lesson-equations",
    },
    {
      id: "q2",
      prompt: "How long would it take 2.0 × 10²⁰ electrons to pass a point in a conductor if the current is 10.0 A?",
      options: ["0.32 s", "3.2 s", "32 s", "320 s"],
      correctAnswer: "3.2 s",
      explanation: "The total charge is Q = Ne = (2.0 × 10²⁰)(1.602 × 10⁻¹⁹ C) = 32.04 C. Since I = Q/t, t = Q/I = 32.04/10.0 ≈ 3.2 s.",
      topic: "current-and-charge",
      lessonId: "current-power-energy",
      lessonSection: "lesson-equations",
    },
    {
      id: "q3",
      prompt: "Calculate the current through a conductor if 5.60 C of charge passes a point in 15.4 s.",
      options: ["0.036 A", "0.36 A", "2.75 A", "86.2 A"],
      correctAnswer: "0.36 A",
      explanation: "Current is charge per time: I = Q/t = 5.60 C/15.4 s = 0.3636 A. To two significant figures, I = 0.36 A.",
      topic: "current-and-charge",
      lessonId: "current-power-energy",
      lessonSection: "lesson-equations",
    },
    {
      id: "q4",
      prompt: "What potential difference is required across a 12.0 Ω conductor to produce a current of 8.00 A?",
      options: ["0.667 V", "1.50 V", "96.0 V", "120 V"],
      correctAnswer: "96.0 V",
      explanation: "By Ohm's law, V = IR = (8.00 A)(12.0 Ω) = 96.0 V.",
      topic: "ohms-law",
      lessonId: "ohms-law",
      lessonSection: "lesson-equations",
    },
    {
      id: "q5",
      prompt: "How much heat energy is produced in 25.0 s by a conductor carrying 11.0 A with a resistance of 7.20 Ω?",
      options: ["1,980 J", "2.18 × 10⁴ J", "7.92 × 10³ J", "2.75 × 10⁵ J"],
      correctAnswer: "2.18 × 10⁴ J",
      explanation: "Joule heating is E = I²Rt. Substituting gives E = (11.0 A)²(7.20 Ω)(25.0 s) = 21,780 J ≈ 2.18 × 10⁴ J.",
      topic: "power-and-energy",
      lessonId: "current-power-energy",
      lessonSection: "lesson-equations",
    },
    {
      id: "q6",
      prompt: "A conductor produces 1.50 × 10² J of heat in 5.50 s. If the current is 10.0 A, what is its resistance?",
      options: ["0.027 Ω", "0.27 Ω", "2.7 Ω", "27 Ω"],
      correctAnswer: "0.27 Ω",
      explanation: "Use E = I²Rt and rearrange to R = E/(I²t). Thus R = 150 J/[(10.0 A)²(5.50 s)] = 0.2727 Ω ≈ 0.27 Ω.",
      topic: "power-and-energy",
      lessonId: "current-power-energy",
      lessonSection: "lesson-equations",
    },
    {
      id: "q7",
      prompt: "What current flows through a 4.00 × 10² W appliance connected to a 1.20 × 10² V power line?",
      options: ["0.30 A", "3.3 A", "33 A", "480 A"],
      correctAnswer: "3.3 A",
      explanation: "Electrical power is P = VI, so I = P/V = (4.00 × 10² W)/(1.20 × 10² V) = 3.33 A ≈ 3.3 A.",
      topic: "power-and-energy",
      lessonId: "current-power-energy",
      lessonSection: "lesson-equations",
    },
    {
      id: "q8",
      prompt: "An appliance connected to a 1.20 × 10² V power line draws 18.3 A. What is its resistance, and how much energy does the line give each electron?",
      options: ["6.6 Ω; 1.9 × 10⁻¹⁷ J per electron", "0.15 Ω; 1.9 × 10⁻¹⁹ J per electron", "6.6 Ω; 1.9 × 10⁻¹⁹ J per electron", "2.2 × 10³ Ω; 1.9 × 10⁻¹⁷ J per electron"],
      correctAnswer: "6.6 Ω; 1.9 × 10⁻¹⁷ J per electron",
      explanation: "For (a), Ohm's law gives R = V/I = 120 V/18.3 A = 6.56 Ω ≈ 6.6 Ω. For (b), each electron gains energy equal to eV: ΔE = (1.602 × 10⁻¹⁹ C)(120 V) = 1.92 × 10⁻¹⁷ J ≈ 1.9 × 10⁻¹⁷ J.",
      topic: "ohms-law",
      lessonId: "ohms-law",
      lessonSection: "lesson-equations",
    },
    {
      id: "q9",
      prompt: "An appliance has a resistance of 6.00 Ω and draws 20.0 A. What potential difference is across it, and how many electrons pass through it each minute?",
      options: ["120 V; 7.5 × 10²¹ electrons", "0.30 V; 7.5 × 10²⁰ electrons", "120 V; 7.5 × 10²⁰ electrons", "3.33 V; 1.2 × 10³ electrons"],
      correctAnswer: "120 V; 7.5 × 10²¹ electrons",
      explanation: "For (a), V = IR = (20.0 A)(6.00 Ω) = 120 V. For (b), one minute carries Q = It = (20.0 A)(60 s) = 1,200 C. The number of electrons is N = Q/e = 1,200/(1.602 × 10⁻¹⁹) ≈ 7.5 × 10²¹ electrons.",
      topic: "ohms-law",
      lessonId: "ohms-law",
      lessonSection: "lesson-equations",
    },
    {
      id: "q10",
      prompt: "Electricity costs $0.060 per kilowatt-hour. What does it cost to operate a 1.0 × 10³ W appliance for 5.0 h?",
      options: ["$0.030", "$0.30", "$3.00", "$30.00"],
      correctAnswer: "$0.30",
      explanation: "Convert power to kilowatts: 1.0 × 10³ W = 1.0 kW. Energy used is E = Pt = (1.0 kW)(5.0 h) = 5.0 kWh. Cost = (5.0 kWh)($0.060/kWh) = $0.30.",
      topic: "power-and-energy",
      lessonId: "current-power-energy",
      lessonSection: "lesson-equations",
    },
    {
      id: "q11",
      prompt: "A 6.00 × 10² W car block heater is left on for 14 h. How much electrical energy does it use?",
      options: ["0.84 kWh", "8.4 kWh", "84 kWh", "8,400 kWh"],
      correctAnswer: "8.4 kWh",
      explanation: "Convert power to kilowatts: 6.00 × 10² W = 0.600 kW. Energy is E = Pt = (0.600 kW)(14 h) = 8.4 kWh.",
      topic: "power-and-energy",
      lessonId: "current-power-energy",
      lessonSection: "lesson-equations",
    },
    {
      id: "q12",
      prompt: "A 45 kg object is lifted 9.0 m at constant speed by a 7.5 × 10² W electric motor that is 25% efficient. How long does the lift take?",
      options: ["5.3 s", "21 s", "53 s", "210 s"],
      correctAnswer: "21 s",
      explanation: "The useful lifting energy is gravitational potential energy: E_out = mgh = (45 kg)(9.8 m/s²)(9.0 m) = 3,969 J. At 25% efficiency, useful power is P_out = 0.25(750 W) = 187.5 W. Therefore t = E_out/P_out = 3,969/187.5 = 21.2 s ≈ 21 s.",
      topic: "efficiency",
      lessonId: "current-power-energy",
      lessonSection: "lesson-explanation",
    },
  ],
};

export const searchIndex: SearchItem[] = [
  { id: "search-1", type: "Lesson", title: "Kirchhoff's Voltage Law", description: "Learn loop analysis and voltage relationships in closed circuits." },
  { id: "search-2", type: "Subject", title: "Electrical Circuits 1", description: "A core EE subject with lessons on networks, nodal analysis, and AC systems." },
];

export const simulation: Simulation = {
  id: "demo-circuit",
  name: "Ohm's Law Practice",
  isRunning: true,
  sourceVoltage: 12,
  resistorValue: 100,
  current: 0.12,
  power: 1.44,
  components: [
    { id: "source-1", type: "Voltage Source", label: "V1", value: 12, unit: "V", x: 110, y: 110, rotation: 0 },
    { id: "resistor-1", type: "Resistor", label: "R1", value: 100, unit: "Ω", x: 270, y: 110, rotation: 0 },
    { id: "wire-1", type: "Wire", label: "W1", value: 0, unit: "m", x: 200, y: 110, rotation: 0 },
    { id: "ground-1", type: "Ground", label: "GND", value: 0, unit: "V", x: 310, y: 200, rotation: 0 },
  ],
};
