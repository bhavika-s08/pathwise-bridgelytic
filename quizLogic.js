// Scoring for the 3-question Pathwise demo
// Each choice adds 2 points to its primary interest and 1 to a secondary interest.
// Scores are comparative prototype scores, NOT probabilities or validated match percentages.
const INTERESTS = [
    { id: 'technology', label: 'Technology' },
    { id: 'people', label: 'People' },
    { id: 'creativity', label: 'Creativity' },
    { id: 'science', label: 'Science' },
  ];
  
  const QUESTIONS = [
    {
      id: 'free-time',
      title: 'You have a free afternoon. What sounds most fun?',
      options: [
        { id: 'build', label: 'Build a simple app or game', points: { technology: 2, creativity: 1 } },
        { id: 'organize', label: 'Organize an event to help other students', points: { people: 2, creativity: 1 } },
        { id: 'design', label: 'Design a poster or logo', points: { creativity: 2, technology: 1 } },
        { id: 'explore', label: 'Explore a nature or science experiment', points: { science: 2, technology: 1 } },
      ],
    },
    {
      id: 'class',
      title: 'Which class would you take just out of curiosity?',
      options: [
        { id: 'programming', label: 'Intro to Programming', points: { technology: 2, science: 1 } },
        { id: 'psychology', label: 'Understanding Human Behavior', points: { people: 2, science: 1 } },
        { id: 'storytelling', label: 'Visual Storytelling & Design', points: { creativity: 2, people: 1 } },
        { id: 'biology', label: 'Biology Lab', points: { science: 2, technology: 1 } },
      ],
    },
    {
      id: 'team-role',
      title: 'On a team project, which role would you enjoy most?',
      options: [
        { id: 'debug', label: 'Solve a tricky technical problem', points: { technology: 2, science: 1 } },
        { id: 'interview', label: 'Interview users and understand their needs', points: { people: 2, creativity: 1 } },
        { id: 'present', label: 'Shape the look and presentation', points: { creativity: 2, people: 1 } },
        { id: 'research', label: 'Investigate evidence and test ideas', points: { science: 2, technology: 1 } },
      ],
    },
  ];
  
  // Relative weights provide a transparent, easily editable prototype mapping.
  const MAJORS = [
    { id: 'computer-science', title: 'Computer Science', weights: { technology: 0.85, creativity: 0.15 }, description: 'Build technology and solve computational problems.' },
    { id: 'data-science', title: 'Data Science', weights: { technology: 0.6, science: 0.4 }, description: 'Find patterns in data and reason with evidence.' },
    { id: 'psychology', title: 'Psychology', weights: { people: 0.7, science: 0.3 }, description: 'Explore behavior, people, and research.' },
    { id: 'graphic-design', title: 'Graphic Design', weights: { creativity: 0.8, technology: 0.2 }, description: 'Communicate through visual design and creative projects.' },
    { id: 'biology', title: 'Biology', weights: { science: 0.85, people: 0.15 }, description: 'Investigate living systems through scientific study.' },
    { id: 'marketing', title: 'Marketing', weights: { people: 0.5, creativity: 0.5 }, description: 'Understand audiences and bring ideas to life.' },
  ];
  
  function calculateInterestScores(answerIds) {
    const totals = Object.fromEntries(INTERESTS.map(({ id }) => [id, 0]));
    QUESTIONS.forEach((question, index) => {
      const chosen = question.options.find((option) => option.id === answerIds[index]);
      if (!chosen) return;
      Object.entries(chosen.points).forEach(([interest, amount]) => { totals[interest] += amount; });
    });
    return totals;
  }
  
  function rankMajors(answerIds) {
    const interests = calculateInterestScores(answerIds);
    const matches = MAJORS.map((major) => {
      const weightedScore = Object.entries(major.weights).reduce(
        (sum, [interest, weight]) => sum + interests[interest] * weight, 0,
      );
      const aligned = Object.keys(major.weights)
        .filter((interest) => interests[interest] > 0)
        .sort((a, b) => major.weights[b] * interests[b] - major.weights[a] * interests[a]);
      return {
        ...major,
        score: Number(weightedScore.toFixed(2)),
        alignedInterests: aligned.map((key) => INTERESTS.find((item) => item.id === key).label),
      };
    });
    // Stable alphabetical tie-break avoids misleading changing orders.
    return matches.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, 3);
  }
  
  module.exports = { INTERESTS, QUESTIONS, MAJORS, calculateInterestScores, rankMajors };
  