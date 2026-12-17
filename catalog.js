(() => {
  "use strict";

  const fields = {
    cs: { name: "Computer Science", area: "Technology", summary: "Build software and understand how computing systems work.", course: "Introductory programming or discrete math", skill: "Data structures and debugging" },
    data: { name: "Data Science", area: "Technology", summary: "Use statistics and computing to answer questions from real data.", course: "Introductory statistics or programming with data", skill: "Analyzing and explaining a dataset" },
    psych: { name: "Psychology", area: "People & society", summary: "Study how people think, learn, and behave.", course: "Introductory psychology or research methods", skill: "Designing a study and interpreting evidence" },
    health: { name: "Public Health", area: "Science & health", summary: "Study how communities, policy, and environments influence health.", course: "Introduction to public health or biology", skill: "Interpreting population-health evidence" },
    bme: { name: "Biomedical Engineering", area: "Science & health", summary: "Use engineering and design to solve problems in medicine.", course: "Calculus, physics, or an introductory design seminar", skill: "Prototyping and testing against a requirement" },
    design: { name: "Interaction Design", area: "Arts & design", summary: "Design and test digital experiences around what people need.", course: "Design foundations or human–computer interaction", skill: "Prototyping and testing with users" },
  };

  const experiences = {
    coop: "Co-op",
    internship: "Required internship",
    research: "Research",
    projects: "Design or capstone projects",
    abroad: "Global projects",
  };

  const schools = {
    drexel: {
      name: "Drexel University", location: "Philadelphia, PA", rank: 80, tuition: [63078],
      unit: "quarter credits", note: "2026–27 rate for three full-time academic quarters. Ask about the semester transition and your entry-year schedule.",
      tuitionUrl: "https://drexel.edu/drexelcentral/cost/tuition/undergraduate/",
      examUrl: "https://drexel.edu/drexelcentral/registration/placement/credit-policies/",
      transferUrl: "https://drexel.edu/admissions/undergrad/admitted-students",
      transfer: "Send the issuing college’s transcript. An advisor evaluates equivalency after enrollment.",
      ap: {
        calc: [[4, 4, "MATH 121"]], csa: [[4, 3, "CS 190"]], stats: [[4, 4, "STAT 201, HSCI 345, or MATH 107 depending on program"]], bio: [[4, 4, "BIO 132"]], psych: [[4, 3, "PSY 101"]],
      },
      ib: { bio: [[6, 4, "BIO 132"]], psych: [[6, 3, "PSY 101"]] },
    },
    rit: {
      name: "Rochester Institute of Technology", location: "Rochester, NY", rank: 95, tuition: [63508],
      unit: "semester credits", note: "2026–27 full-time undergraduate rate for two semesters.",
      tuitionUrl: "https://www.rit.edu/admissions/tuition-and-fees",
      examUrl: "https://www.rit.edu/registrar/transfer-and-test-credit",
      transferUrl: "https://www.rit.edu/admissions/transfer/transferring-credits",
      transfer: "The granting college sends the transcript. RIT considers relevant eligible courses with a C or higher.",
      ap: {
        calc: [[4, 4, "MATH-181"]], csa: [[4, 4, "CSCI-105"]], stats: [[3, 3, "STAT-145"]], bio: [[4, 8, "BIOL-101 through BIOL-104; some majors excluded"]], psych: [[3, 3, "Free elective"], [4, 3, "PSYC-101"]],
      },
      ib: { bio: [[5, 6, "BIOL 101 and 102 (lectures)"]], psych: [[5, 3, "PSYC 101"]] },
    },
    wpi: {
      name: "Worcester Polytechnic Institute", location: "Worcester, MA", rank: 73, tuition: [63936],
      unit: "published credits", note: "2026–27 full-time annual undergraduate tuition.",
      tuitionUrl: "https://www.wpi.edu/offices/bursar/tuition",
      examUrl: "https://www.wpi.edu/offices/registrar/academics/ap-credit",
      ibUrl: "https://www.wpi.edu/offices/registrar/academics/ib-credit",
      transferUrl: "https://www.wpi.edu/offices/registrar/academics/transfer-credit",
      transfer: "Submit college coursework to the registrar for review. Ask how each approved course applies to the major.",
      ap: {
        calc: [[4, 3, "MA 1021"], [5, 6, "MA 1021 and MA 1022"]], csa: [[4, 3, "CS 1000 elective"]], stats: [[4, 3, "MA 2611"]], bio: [[4, 3, "BB 1000 elective"]], psych: [[4, 3, "PSY 1400"]],
      },
      ib: { bio: [[6, 3, "BB 1000 elective"]], psych: [[6, 6, "PSY 1400 and PSY 1000"]] },
    },
    umd: {
      name: "University of Maryland, College Park", location: "College Park, MD", rank: 49, tuition: [11015, 42266],
      unit: "semester credits", note: "2026–27 base annual tuition. Upper-level CS, engineering, and business can have additional tuition.",
      tuitionUrl: "https://academiccatalog.umd.edu/undergraduate/fees-expenses-financial-aid/tuition-fees/",
      examUrl: "https://www.registrar.umd.edu/transfer-credit/prior-learning-credit",
      transferUrl: "https://www.registrar.umd.edu/transfer-credit/transfer-course-evaluation-process",
      transfer: "Transfer Credit Services evaluates eligible coursework. The advising college determines degree applicability.",
      ap: {
        calc: [[3, 3, "Lower-level elective"], [4, 4, "MATH 140"]], csa: [[3, 2, "Lower-level elective"], [4, 3, "Lower-level elective"], [5, 4, "CMSC 131"]], stats: [[3, 3, "Lower-level elective"], [4, 3, "STAT 100"]], bio: [[3, 4, "Lab science general education"], [4, 8, "BSCI 160/161 and 170/171"]], psych: [[3, 3, "Lower-level elective"], [4, 3, "PSYC 100"]],
      },
      ib: { psych: [[5, 3, "Social science general education"], [6, 3, "PSYC 100"]] },
      examYear: { ap: [2023, 2026], ib: [2024, 2026] },
    },
  };

  // Program names and experience tags refer to the linked department or catalog.
  const programRows = [
    ["cs", "drexel", "Computer Science BS", ["coop"], "Compare the co-op tracks and senior project in Drexel’s computing curriculum.", "https://catalog.drexel.edu/undergraduate/computer-information-sciences/computer-science/"],
    ["cs", "rit", "Computer Science BS", ["coop"], "A multi-block computing co-op sequence alternates work experience with classes.", "https://www.rit.edu/computing-co-op"],
    ["cs", "wpi", "Computer Science BS", ["projects", "abroad"], "Project-based study includes a capstone in the major and an interdisciplinary project that can be done at a global project center.", "https://www.wpi.edu/academics/study/computer-science-bs"],
    ["cs", "umd", "Computer Science BS", ["research"], "Compare the general track and specializations. Check limited-enrollment requirements alongside the curriculum.", "https://undergrad.cs.umd.edu/degree-requirements-cs-major/"],
    ["data", "drexel", "Data Science BS", ["coop"], "Combines computing, statistics, and large-scale data with co-op options.", "https://catalog.drexel.edu/undergraduate/computer-information-sciences/datascience/"],
    ["data", "rit", "Applied Statistics and Data Analytics BS", ["projects"], "A statistics-heavy alternative with a senior capstone and an experiential learning requirement.", "https://www.rit.edu/study/applied-statistics-and-data-analytics-bs"],
    ["data", "wpi", "Data Science BS", ["projects", "abroad"], "A project-based data science program draws on mathematics, statistics, and computer science.", "https://www.wpi.edu/academics/study/data-science-bs"],
    ["data", "umd", "Social Data Science BS", [], "Combines quantitative and computing skills with an emphasis on social and behavioral questions.", "https://sdsc.umd.edu/about-us/about-us"],
    ["psych", "drexel", "Psychology BS", ["coop"], "The applied degree includes co-op pathways and training in statistics and research methods.", "https://catalog.drexel.edu/undergraduate/collegeofartsandsciences/psychology/"],
    ["psych", "rit", "Psychology BS", ["coop", "research"], "Explore co-op and accelerated pathways in experimental psychology or artificial intelligence.", "https://www.rit.edu/liberalarts/study/psychology-bs"],
    ["psych", "wpi", "Psychological Science BS", ["research", "projects"], "Research-intensive psychology taught alongside project-based science and technology.", "https://www.wpi.edu/academics/study/psychological-science-bs"],
    ["health", "drexel", "Public Health BS", ["coop"], "A standalone public health major at Dornsife with co-op options.", "https://catalog.drexel.edu/undergraduate/schoolofpublichealth/publichealth/"],
    ["health", "umd", "Public Health Practice BS", ["internship"], "The program includes a required 12-credit final-semester capstone internship.", "https://sph.umd.edu/undergraduate-degrees/bs-public-health-practice"],
    ["health", "umd", "Public Health Science BS", ["projects"], "The science-focused degree has a capstone course and offers optional internships.", "https://sph.umd.edu/undergraduate-degrees/bs-public-health-science-college-park"],
    ["bme", "drexel", "Biomedical Engineering BSBE", ["coop"], "Explore co-op and focused study within the School of Biomedical Engineering.", "https://catalog.drexel.edu/undergraduate/biomedical-engineering-science/biomedicalengineering/"],
    ["bme", "rit", "Biomedical Engineering BS", ["coop", "projects"], "Engineering design and laboratory work culminate in a multidisciplinary design sequence.", "https://www.rit.edu/engineering/study/biomedical-engineering-bs"],
    ["bme", "wpi", "Biomedical Engineering BS", ["projects"], "The Major Qualifying Project gives students a biomedical design or research problem to work through.", "https://www.wpi.edu/academics/departments/biomedical-engineering/major-project"],
    ["design", "drexel", "User Experience and Interaction Design BS", ["coop", "projects"], "Studio work connects interface design, information architecture, and user experience.", "https://catalog.drexel.edu/undergraduate/collegeofmediaartsanddesign/userexperienceandinteractiondesign/"],
    ["design", "rit", "New Media Interactive Development BS", ["coop", "projects"], "A computing-heavy path into interactive media with a two-block co-op structure.", "https://www.rit.edu/computing-co-op"],
    ["design", "wpi", "Interactive Media and Game Development BS", ["projects"], "Technical and creative projects combine game development with interactive media.", "https://www.wpi.edu/academics/study/interactive-media-game-development-bs"],
    ["design", "umd", "Immersive Media Design", ["projects"], "Compare a studio-arts route and computer-science route into immersive media.", "https://imd.umd.edu/about/degree-programs"],
  ];

  const programs = programRows.map(([path, school, degree, features, description, url]) =>
    ({ id: `${path}-${school}${path === "health" && school === "umd" && degree.includes("Science") ? "-science" : ""}`, path, school, degree, features, description, url }));
  const sortedSchools = Object.keys(schools).sort((a, b) => schools[a].rank - schools[b].rank);

  window.PathwiseCatalog = {
    fields, experiences, schools, programs, sortedSchools,
    rankingsUrl: "https://access.heinonline.com/HeinDocs/USNewsTop100Universities.pdf",
    exams: {
      ap: { calc: "Calculus AB", csa: "Computer Science A", stats: "Statistics", bio: "Biology", psych: "Psychology", other: "Another AP exam" },
      ib: { bio: "Biology HL", psych: "Psychology HL", other: "Another IB exam" },
    },
  };
})();
