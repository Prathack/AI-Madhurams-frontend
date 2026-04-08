export interface Topic {
  id: string;
  name: string;
}

export interface Chapter {
  id: string;
  number: number;
  name: string;
  topics: Topic[];
}

export interface SubjectCurriculum {
  chapters: Chapter[];
}

type Curriculum = Record<string, Record<string, SubjectCurriculum>>;

export const curriculum: Curriculum = {
  "10": {
    Maths: {
      chapters: [
        { id: "ch1", number: 1, name: "Real Numbers", topics: [
          { id: "t1", name: "Euclid's Division Lemma" },
          { id: "t2", name: "Fundamental Theorem of Arithmetic" },
          { id: "t3", name: "Irrational Numbers" },
          { id: "t4", name: "Rational Numbers & Decimal Expansions" },
        ]},
        { id: "ch2", number: 2, name: "Polynomials", topics: [
          { id: "t1", name: "Zeros of a Polynomial" },
          { id: "t2", name: "Relationship between Zeros and Coefficients" },
          { id: "t3", name: "Division Algorithm" },
        ]},
        { id: "ch3", number: 3, name: "Pair of Linear Equations in Two Variables", topics: [
          { id: "t1", name: "Graphical Method" },
          { id: "t2", name: "Substitution Method" },
          { id: "t3", name: "Elimination Method" },
          { id: "t4", name: "Cross-Multiplication Method" },
        ]},
        { id: "ch4", number: 4, name: "Quadratic Equations", topics: [
          { id: "t1", name: "Standard Form & Roots" },
          { id: "t2", name: "Factorisation Method" },
          { id: "t3", name: "Completing the Square" },
          { id: "t4", name: "Quadratic Formula & Discriminant" },
        ]},
        { id: "ch5", number: 5, name: "Arithmetic Progressions", topics: [
          { id: "t1", name: "General Term (nth Term)" },
          { id: "t2", name: "Sum of n Terms" },
          { id: "t3", name: "Application Problems" },
        ]},
        { id: "ch6", number: 6, name: "Triangles", topics: [
          { id: "t1", name: "Similar Triangles & Criteria" },
          { id: "t2", name: "Basic Proportionality Theorem" },
          { id: "t3", name: "Areas of Similar Triangles" },
          { id: "t4", name: "Pythagoras Theorem" },
        ]},
        { id: "ch7", number: 7, name: "Coordinate Geometry", topics: [
          { id: "t1", name: "Distance Formula" },
          { id: "t2", name: "Section Formula" },
          { id: "t3", name: "Area of a Triangle" },
        ]},
        { id: "ch8", number: 8, name: "Introduction to Trigonometry", topics: [
          { id: "t1", name: "Trigonometric Ratios (Exercise 8.1)" },
          { id: "t2", name: "Trigonometric Ratios of Specific Angles (Exercise 8.2)" },
          { id: "t3", name: "Trigonometric Ratios of Complementary Angles (Exercise 8.3)" },
          { id: "t4", name: "Trigonometric Identities (Exercise 8.4)" },
        ]},
        { id: "ch9", number: 9, name: "Some Applications of Trigonometry", topics: [
          { id: "t1", name: "Heights and Distances" },
          { id: "t2", name: "Angle of Elevation & Depression" },
        ]},
        { id: "ch10", number: 10, name: "Circles", topics: [
          { id: "t1", name: "Tangent to a Circle" },
          { id: "t2", name: "Number of Tangents from a Point" },
          { id: "t3", name: "Tangent Properties" },
        ]},
        { id: "ch11", number: 11, name: "Areas Related to Circles", topics: [
          { id: "t1", name: "Perimeter & Area of a Circle" },
          { id: "t2", name: "Areas of Sector & Segment" },
          { id: "t3", name: "Areas of Combinations of Figures" },
        ]},
        { id: "ch12", number: 12, name: "Surface Areas and Volumes", topics: [
          { id: "t1", name: "Surface Area of Combinations" },
          { id: "t2", name: "Volume of Combinations" },
          { id: "t3", name: "Conversion of Solid Shapes" },
          { id: "t4", name: "Frustum of a Cone" },
        ]},
        { id: "ch13", number: 13, name: "Statistics", topics: [
          { id: "t1", name: "Mean (Direct, Assumed Mean, Step-Deviation)" },
          { id: "t2", name: "Mode" },
          { id: "t3", name: "Median & Cumulative Frequency" },
          { id: "t4", name: "Ogives" },
        ]},
        { id: "ch14", number: 14, name: "Probability", topics: [
          { id: "t1", name: "Classical Probability" },
          { id: "t2", name: "Simple Problems on Single Events" },
          { id: "t3", name: "Problems on Playing Cards & Dice" },
        ]},
      ],
    },
    Physics: {
      chapters: [
        { id: "ch1", number: 1, name: "Light – Reflection and Refraction", topics: [
          { id: "t1", name: "Reflection of Light" },
          { id: "t2", name: "Spherical Mirrors" },
          { id: "t3", name: "Refraction of Light" },
          { id: "t4", name: "Refraction by Spherical Lenses" },
          { id: "t5", name: "Power of a Lens" },
        ]},
        { id: "ch2", number: 2, name: "The Human Eye and the Colourful World", topics: [
          { id: "t1", name: "Human Eye" },
          { id: "t2", name: "Defects of Vision" },
          { id: "t3", name: "Refraction through Prism" },
          { id: "t4", name: "Scattering of Light" },
        ]},
        { id: "ch3", number: 3, name: "Electricity", topics: [
          { id: "t1", name: "Electric Current & Circuit" },
          { id: "t2", name: "Ohm's Law" },
          { id: "t3", name: "Resistance in Series & Parallel" },
          { id: "t4", name: "Heating Effect of Current" },
        ]},
        { id: "ch4", number: 4, name: "Magnetic Effects of Electric Current", topics: [
          { id: "t1", name: "Magnetic Field & Field Lines" },
          { id: "t2", name: "Electromagnets & Fleming's Rules" },
          { id: "t3", name: "Electric Motor" },
          { id: "t4", name: "Electromagnetic Induction & Generator" },
        ]},
        { id: "ch5", number: 5, name: "Sources of Energy", topics: [
          { id: "t1", name: "Conventional Sources of Energy" },
          { id: "t2", name: "Non-Conventional Sources" },
          { id: "t3", name: "Nuclear Energy" },
        ]},
      ],
    },
    Chemistry: {
      chapters: [
        { id: "ch1", number: 1, name: "Chemical Reactions and Equations", topics: [
          { id: "t1", name: "Types of Chemical Reactions" },
          { id: "t2", name: "Balancing Equations" },
          { id: "t3", name: "Oxidation & Reduction" },
        ]},
        { id: "ch2", number: 2, name: "Acids, Bases and Salts", topics: [
          { id: "t1", name: "Properties of Acids & Bases" },
          { id: "t2", name: "pH Scale" },
          { id: "t3", name: "Salts" },
        ]},
        { id: "ch3", number: 3, name: "Metals and Non-metals", topics: [
          { id: "t1", name: "Physical Properties" },
          { id: "t2", name: "Chemical Properties" },
          { id: "t3", name: "Reactivity Series" },
          { id: "t4", name: "Ionic Bonding & Extraction" },
        ]},
        { id: "ch4", number: 4, name: "Carbon and its Compounds", topics: [
          { id: "t1", name: "Covalent Bonding in Carbon" },
          { id: "t2", name: "Homologous Series" },
          { id: "t3", name: "Functional Groups" },
          { id: "t4", name: "Soap & Detergents" },
        ]},
        { id: "ch5", number: 5, name: "Periodic Classification of Elements", topics: [
          { id: "t1", name: "Early Attempts at Classification" },
          { id: "t2", name: "Modern Periodic Table" },
          { id: "t3", name: "Periodic Trends" },
        ]},
      ],
    },
    Biology: {
      chapters: [
        { id: "ch1", number: 1, name: "Life Processes", topics: [
          { id: "t1", name: "Nutrition" },
          { id: "t2", name: "Respiration" },
          { id: "t3", name: "Transportation" },
          { id: "t4", name: "Excretion" },
        ]},
        { id: "ch2", number: 2, name: "Control and Coordination", topics: [
          { id: "t1", name: "Nervous System" },
          { id: "t2", name: "Reflex Actions" },
          { id: "t3", name: "Endocrine System & Hormones" },
        ]},
        { id: "ch3", number: 3, name: "How do Organisms Reproduce?", topics: [
          { id: "t1", name: "Asexual Reproduction" },
          { id: "t2", name: "Sexual Reproduction in Plants" },
          { id: "t3", name: "Sexual Reproduction in Animals" },
          { id: "t4", name: "Reproductive Health" },
        ]},
        { id: "ch4", number: 4, name: "Heredity and Evolution", topics: [
          { id: "t1", name: "Heredity & Mendel's Laws" },
          { id: "t2", name: "Sex Determination" },
          { id: "t3", name: "Evolution & Natural Selection" },
          { id: "t4", name: "Speciation" },
        ]},
        { id: "ch5", number: 5, name: "Our Environment", topics: [
          { id: "t1", name: "Ecosystem & Food Chains" },
          { id: "t2", name: "Environmental Problems & Solutions" },
        ]},
        { id: "ch6", number: 6, name: "Management of Natural Resources", topics: [
          { id: "t1", name: "Conservation of Resources" },
          { id: "t2", name: "Forests & Wildlife" },
          { id: "t3", name: "Water & Coal Resources" },
        ]},
      ],
    },
    English: {
      chapters: [
        { id: "ch1", number: 1, name: "A Letter to God", topics: [
          { id: "t1", name: "Summary & Theme" },
          { id: "t2", name: "Character Analysis" },
          { id: "t3", name: "Extract-based Questions" },
          { id: "t4", name: "Grammar & Writing" },
        ]},
        { id: "ch2", number: 2, name: "Nelson Mandela – Long Walk to Freedom", topics: [
          { id: "t1", name: "Summary & Theme" },
          { id: "t2", name: "Comprehension Questions" },
          { id: "t3", name: "Extract-based Questions" },
        ]},
        { id: "ch3", number: 3, name: "Two Stories about Flying", topics: [
          { id: "t1", name: "His First Flight – Summary" },
          { id: "t2", name: "The Black Aeroplane – Summary" },
          { id: "t3", name: "Extract & Comprehension" },
        ]},
        { id: "ch4", number: 4, name: "From the Diary of Anne Frank", topics: [
          { id: "t1", name: "Summary & Theme" },
          { id: "t2", name: "Comprehension Questions" },
          { id: "t3", name: "Vocabulary & Writing" },
        ]},
        { id: "ch5", number: 5, name: "The Hundred Dresses", topics: [
          { id: "t1", name: "Part I – Summary" },
          { id: "t2", name: "Part II – Summary" },
          { id: "t3", name: "Comprehension & Values" },
        ]},
        { id: "ch6", number: 6, name: "Mijbil the Otter", topics: [
          { id: "t1", name: "Summary & Theme" },
          { id: "t2", name: "Extract Questions" },
        ]},
        { id: "ch7", number: 7, name: "Madam Rides the Bus", topics: [
          { id: "t1", name: "Summary" },
          { id: "t2", name: "Character & Theme" },
          { id: "t3", name: "Comprehension Questions" },
        ]},
        { id: "ch8", number: 8, name: "The Sermon at Benares", topics: [
          { id: "t1", name: "Summary & Message" },
          { id: "t2", name: "Comprehension Q&A" },
        ]},
        { id: "ch9", number: 9, name: "The Proposal (Drama)", topics: [
          { id: "t1", name: "Summary & Theme" },
          { id: "t2", name: "Character Sketch" },
          { id: "t3", name: "Extract & Q&A" },
        ]},
        { id: "ch10", number: 10, name: "Grammar & Writing Skills", topics: [
          { id: "t1", name: "Determiners & Prepositions" },
          { id: "t2", name: "Tenses" },
          { id: "t3", name: "Letter Writing" },
          { id: "t4", name: "Story & Paragraph Writing" },
        ]},
      ],
    },
    Hindi: {
      chapters: [
        { id: "ch1", number: 1, name: "सूरदास – पद", topics: [
          { id: "t1", name: "कविता का भावार्थ" },
          { id: "t2", name: "प्रश्न-उत्तर" },
          { id: "t3", name: "काव्य-सौंदर्य" },
        ]},
        { id: "ch2", number: 2, name: "तुलसीदास – राम-लक्ष्मण-परशुराम संवाद", topics: [
          { id: "t1", name: "प्रसंग और भावार्थ" },
          { id: "t2", name: "पात्र-परिचय" },
          { id: "t3", name: "प्रश्नोत्तर" },
        ]},
        { id: "ch3", number: 3, name: "देव – सवैया और कवित्त", topics: [
          { id: "t1", name: "कविता का भावार्थ" },
          { id: "t2", name: "काव्य-सौंदर्य व अलंकार" },
        ]},
        { id: "ch4", number: 4, name: "जयशंकर प्रसाद – आत्मकथ्य", topics: [
          { id: "t1", name: "भावार्थ और विषय" },
          { id: "t2", name: "प्रश्न-उत्तर" },
        ]},
        { id: "ch5", number: 5, name: "सूर्यकांत त्रिपाठी 'निराला' – उत्साह और अट नहीं रही", topics: [
          { id: "t1", name: "कविता का भावार्थ" },
          { id: "t2", name: "प्रश्नोत्तर" },
        ]},
        { id: "ch6", number: 6, name: "नेताजी का चश्मा (गद्य)", topics: [
          { id: "t1", name: "पाठ का सारांश" },
          { id: "t2", name: "पात्र-विश्लेषण" },
          { id: "t3", name: "प्रश्न-उत्तर" },
        ]},
        { id: "ch7", number: 7, name: "बालगोबिन भगत", topics: [
          { id: "t1", name: "पाठ का सारांश" },
          { id: "t2", name: "प्रश्न-उत्तर" },
          { id: "t3", name: "भाषा-शैली" },
        ]},
        { id: "ch8", number: 8, name: "लखनवी अंदाज़", topics: [
          { id: "t1", name: "पाठ का सारांश" },
          { id: "t2", name: "प्रश्न-उत्तर" },
        ]},
        { id: "ch9", number: 9, name: "मैं क्यों लिखता हूँ", topics: [
          { id: "t1", name: "पाठ का सारांश" },
          { id: "t2", name: "लेखक का उद्देश्य" },
          { id: "t3", name: "प्रश्न-उत्तर" },
        ]},
        { id: "ch10", number: 10, name: "व्याकरण", topics: [
          { id: "t1", name: "रस और छंद" },
          { id: "t2", name: "अलंकार" },
          { id: "t3", name: "समास और संधि" },
          { id: "t4", name: "निबंध-लेखन" },
        ]},
      ],
    },
  },
};

// Helper to get curriculum for a specific class+subject, falling back to class 10
export function getSubjectCurriculum(cls: string, subject: string): SubjectCurriculum | null {
  return curriculum[cls]?.[subject] ?? curriculum["10"]?.[subject] ?? null;
}
