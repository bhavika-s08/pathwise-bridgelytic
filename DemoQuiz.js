import React, { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { INTERESTS, QUESTIONS, calculateInterestScores, rankMajors } from './quizLogic';

const C = {
  navy: '#1C2D6B', orange: '#FF7112', teal: '#18B7AA', paper: '#F7F5F1',
  ink: '#182442', slate: '#4C586B', border: '#E5E4E0', white: '#FFFFFF',
};

// Decorative labels and subtitles only; the quiz scoring still lives in quizLogic.js.
const OPTION_DETAILS = {
  build: ['⌘', 'Create something interactive from scratch', '#E4E9FF'],
  organize: ['♡', 'Bring people together for a good cause', '#D0FBF0'],
  design: ['✎', 'Turn an idea into something visual', '#FFEBD5'],
  explore: ['⚗', 'Ask questions and discover how things work', '#D0FBF0'],
  programming: ['⌘', 'Solve problems by creating software', '#E4E9FF'],
  psychology: ['♡', 'Understand why people think and act as they do', '#D0FBF0'],
  storytelling: ['✎', 'Express ideas through visuals and stories', '#FFEBD5'],
  biology: ['⚗', 'Investigate living things and scientific questions', '#D0FBF0'],
  debug: ['⌘', 'Find the problem and figure out a solution', '#E4E9FF'],
  interview: ['♡', 'Listen to people and learn what they need', '#D0FBF0'],
  present: ['✎', 'Make the project clear, engaging, and memorable', '#FFEBD5'],
  research: ['⚗', 'Test assumptions and investigate evidence', '#D0FBF0'],
};

const QUESTION_LABELS = ['FREE TIME', 'CLASSES', 'TEAM PROJECT'];

function Action({ children, onPress, secondary = false, disabled = false }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.action, secondary ? styles.actionSecondary : styles.actionPrimary,
        disabled && styles.disabled, pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[styles.actionText, secondary && styles.actionSecondaryText]}>{children}</Text>
    </Pressable>
  );
}

export default function DemoQuiz({ onClose }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 800;
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(null));
  const [current, setCurrent] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const question = QUESTIONS[current];
  const currentChoice = answers[current];
  const matches = showResults ? rankMajors(answers) : [];
  const scores = showResults ? calculateInterestScores(answers) : null;

  function selectChoice(optionId) {
    setAnswers((previous) => previous.map((value, index) => index === current ? optionId : value));
  }
  function next() {
    // The Next button is disabled until an answer is selected; no skipping.
    if (!currentChoice) return;
    if (current === QUESTIONS.length - 1) setShowResults(true);
    else setCurrent((value) => value + 1);
  }
  function goBack() {
    if (current === 0) onClose();
    else setCurrent((value) => value - 1);
  }
  function restart() {
    setAnswers(Array(QUESTIONS.length).fill(null));
    setCurrent(0);
    setShowResults(false);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={[styles.page, { paddingHorizontal: isWide ? 36 : 17 }]}>
        <View style={styles.content}>
          {!showResults ? (
            <>
              <View style={styles.progressHeading}>
                <Text style={styles.counter}>QUESTION {current + 1} OF {QUESTIONS.length} · {QUESTION_LABELS[current]}</Text>
                <Text style={styles.progressNote}>{current + 1} / {QUESTIONS.length}</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${((current + 1) / QUESTIONS.length) * 100}%` }]} />
              </View>
              <View style={[styles.questionCard, { padding: isWide ? 36 : 22 }]}>
                <Text style={styles.eyebrow}>YOUR PATHWISE QUIZ</Text>
                <Text style={[styles.title, { fontSize: isWide ? 37 : 29, lineHeight: isWide ? 44 : 36 }]}>
                  {question.title}
                </Text>
                <Text style={styles.helper}>Pick one answer.</Text>

                <View style={styles.choices}>
                  {question.options.map((option) => {
                    const selected = currentChoice === option.id;
                    const [icon, description, iconBg] = OPTION_DETAILS[option.id];
                    return (
                      <Pressable
                        key={option.id}
                        onPress={() => selectChoice(option.id)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected }}
                        style={({ pressed }) => [
                          styles.choice,
                          { width: isWide ? '48.9%' : '100%' },
                          selected && styles.choiceSelected,
                          pressed && styles.pressed,
                        ]}
                      >
                        <View style={[styles.optionIcon, { backgroundColor: iconBg }]}>
                          <Text style={styles.optionIconText}>{icon}</Text>
                        </View>
                        <View style={styles.optionCopy}>
                          <Text style={styles.choiceText}>{option.label}</Text>
                          <Text style={styles.choiceDescription}>{description}</Text>
                        </View>
                        {selected && (
                          <View style={styles.checkBubble}><Text style={styles.check}>✓</Text></View>
                        )}
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.footer}>
                  <Action secondary onPress={goBack}>←  Back</Action>
                  <View style={styles.footerRight}>
                    <Text style={styles.selectionCount}>{currentChoice ? '1 of 1 picked' : 'Choose 1 answer'}</Text>
                    <Action disabled={!currentChoice} onPress={next}>Next  →</Action>
                  </View>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.resultsCard}>
              <Text style={styles.eyebrow}>YOUR DEMO RESULTS</Text>
              <Text style={styles.resultsTitle}>Here are three majors to explore.</Text>
              <Text style={styles.helper}>These rankings use sample questions and experimental scoring—not a validated assessment or a prediction of success.</Text>
              <View style={styles.resultSection}>
                <Text style={styles.sectionTitle}>Your interest signals</Text>
                {INTERESTS.map((interest) => (
                  <View key={interest.id} style={styles.interestRow}>
                    <Text style={styles.interestLabel}>{interest.label}</Text>
                    <View style={styles.interestTrack}>
                      <View style={[styles.interestFill, { width: `${(scores[interest.id] / (2 * QUESTIONS.length)) * 100}%` }]} />
                    </View>
                    <Text style={styles.points}>{scores[interest.id]}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.sectionTitle}>Your top 3 example matches</Text>
              {matches.map((major, index) => (
                <View key={major.id} style={styles.match}>
                  <View style={styles.matchHeader}>
                    <Text style={styles.matchRank}>#{index + 1}  {major.title}</Text>
                    <Text style={styles.matchScore}>{major.score.toFixed(2)} pts</Text>
                  </View>
                  <Text style={styles.matchDescription}>{major.description}</Text>
                  <Text style={styles.matchReason}>Interest overlap: {major.alignedInterests.length ? major.alignedInterests.join(' + ') : 'Explore this field'}</Text>
                </View>
              ))}
              <View style={styles.footer}>
                <Action secondary onPress={onClose}>←  Back to home</Action>
                <Action onPress={restart}>Retake quiz ↻</Action>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.paper },
  page: { minHeight: '100%', paddingTop: 42, paddingBottom: 76 },
  content: { width: '100%', maxWidth: 1200, alignSelf: 'center' },
  progressHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 13 },
  counter: { color: '#007E76', fontWeight: '900', fontSize: 13, letterSpacing: 1 },
  progressNote: { color: C.slate, fontSize: 15, fontWeight: '600' },
  track: { height: 13, borderRadius: 10, backgroundColor: '#E1E4E8', overflow: 'hidden', marginBottom: 33 },
  fill: { backgroundColor: C.teal, height: '100%', borderRadius: 10 },
  questionCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 24, shadowColor: '#14203F', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  eyebrow: { color: '#007F77', fontSize: 13, letterSpacing: 1.1, fontWeight: '900', marginBottom: 14 },
  title: { color: C.navy, fontWeight: '900', maxWidth: 760 },
  helper: { color: C.slate, fontSize: 17, lineHeight: 25, marginTop: 12, marginBottom: 28 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 },
  choice: { minHeight: 114, borderWidth: 2, borderRadius: 17, borderColor: '#E8E7E3', backgroundColor: C.white, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, position: 'relative' },
  choiceSelected: { borderColor: C.navy, backgroundColor: '#EEF1FF' },
  optionIcon: { width: 51, height: 51, borderRadius: 14, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  optionIconText: { fontSize: 27, color: C.navy, fontWeight: '800' },
  optionCopy: { flex: 1, paddingRight: 8 },
  choiceText: { color: C.navy, fontSize: 17, fontWeight: '800', lineHeight: 23 },
  choiceDescription: { color: C.slate, fontSize: 14, lineHeight: 20, marginTop: 3 },
  checkBubble: { height: 24, width: 24, backgroundColor: C.navy, borderRadius: 12, alignItems: 'center', justifyContent: 'center', position: 'absolute', right: 12, top: 12 },
  check: { color: C.white, fontSize: 16, fontWeight: '900' },
  footer: { marginTop: 28, paddingTop: 25, borderTopWidth: 1, borderTopColor: '#E9E7E2', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 14 },
  footerRight: { flexDirection: 'row', alignItems: 'center', gap: 19, flexWrap: 'wrap', justifyContent: 'flex-end' },
  selectionCount: { color: C.slate, fontSize: 14, fontWeight: '600' },
  action: { borderRadius: 13, minHeight: 52, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 25 },
  actionPrimary: { backgroundColor: C.orange, borderBottomColor: '#C64709', borderBottomWidth: 4 },
  actionSecondary: { backgroundColor: C.white, borderColor: C.navy, borderWidth: 1.5 },
  actionText: { color: C.navy, fontSize: 17, fontWeight: '900' },
  actionSecondaryText: { color: C.navy },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.76 },
  resultsCard: { backgroundColor: C.white, padding: 28, borderRadius: 24, borderWidth: 1, borderColor: C.border },
  resultsTitle: { color: C.navy, fontSize: 34, lineHeight: 42, fontWeight: '900' },
  sectionTitle: { color: C.navy, fontSize: 21, fontWeight: '900', marginTop: 27, marginBottom: 16 },
  resultSection: { backgroundColor: C.paper, borderRadius: 17, padding: 23 },
  interestRow: { flexDirection: 'row', alignItems: 'center', gap: 13, marginVertical: 9 },
  interestLabel: { width: 92, color: C.ink, fontWeight: '700', fontSize: 13 },
  interestTrack: { flex: 1, height: 11, borderRadius: 8, backgroundColor: '#E5EDF4', overflow: 'hidden' },
  interestFill: { height: '100%', backgroundColor: C.teal, borderRadius: 8 },
  points: { width: 16, color: C.navy, fontWeight: '900' },
  match: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 15, padding: 22, marginBottom: 13, gap: 11 },
  matchHeader: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', gap: 9 },
  matchRank: { color: C.navy, fontSize: 20, fontWeight: '900' },
  matchScore: { color: '#087C75', fontSize: 17, fontWeight: '900' },
  matchDescription: { color: C.slate, fontSize: 15, lineHeight: 22 },
  matchReason: { color: C.navy, fontSize: 13, fontWeight: '800' },
  note: { fontSize: 13, lineHeight: 20, color: C.slate, marginTop: 15 },
});
