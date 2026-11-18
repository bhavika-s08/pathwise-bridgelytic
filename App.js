import React from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import DemoQuiz from './DemoQuiz';

const C = {
  navy: '#1B2A6B',
  navySoft: '#293D88',
  orange: '#FF6C0C',
  orangeDark: '#C8490A',
  teal: '#16B8AB',
  tealDark: '#087C75',
  paper: '#F7F5F0',
  ink: '#121B33',
  slate: '#48596E',
  border: '#DDE3EB',
  white: '#FFFFFF',
};

const steps = [
  ['✓', 'STEP 1', 'Take the quiz', 'Hobbies, favorite classes, dream summer jobs. Watch your interest profile build live.', '#DEE5FF'],
  ['♙', 'STEP 2', 'Meet your matches', 'Your top 3 majors, each with a match score and the reasons it fits.', '#CBF8F2'],
  ['▭', 'STEP 3', 'Try classes', 'Start with low-stakes intro classes picked for each major.', '#FFF0D9'],
  ['⟳', 'STEP 4', 'React and adapt', 'Love it or skip it. New picks from other majors appear instantly.', C.navy],
];

function Button({ children, variant = 'primary', onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, variant === 'primary' ? styles.primaryButton : styles.secondaryButton, pressed && styles.pressed]}>
      <Text style={[styles.buttonText, variant === 'primary' ? styles.primaryText : styles.secondaryText]}>{children}</Text>
    </Pressable>
  );
}

function PathGraphic() {
  return (
    <View style={styles.graphic}>
      <View style={styles.graphicBubbleOne} />
      <View style={styles.graphicBubbleTwo} />
      <View style={styles.dotTrail}><Text style={styles.dotTrailText}>•  •  •  •  •  •  •</Text></View>
      <View style={[styles.node, { top: 61, left: '84%', backgroundColor: C.orange }]} />
      <Text style={[styles.graphicLabel, { top: 108, right: 42 }]}>Your major</Text>
      <View style={[styles.node, { top: 155, left: '56%', backgroundColor: C.white }]} />
      <Text style={[styles.graphicLabel, { top: 166, left: '62%' }]}>Classes</Text>
      <View style={[styles.node, { bottom: 68, left: '39%', backgroundColor: C.white }]} />
      <Text style={[styles.graphicLabel, { bottom: 63, left: '46%' }]}>Matches</Text>
      <View style={styles.quizNode}><Text style={styles.quizNodeText}>Quiz</Text></View>
      <View style={styles.matchCard}>
        <View style={styles.cardTop}><Text style={styles.miniTitle}>BEST MATCH</Text><Text style={styles.example}>EXAMPLE</Text></View>
        <View style={styles.cardTop}><Text style={styles.cardMajor}>Data Science</Text><Text style={styles.score}>92%</Text></View>
        <View style={styles.progressTrack}><View style={styles.progressFill} /></View>
      </View>
      <View style={styles.courseCard}>
        <View style={styles.courseIcon}><Text style={{ color: C.white }}>♥</Text></View>
        <View><Text style={styles.courseHint}>You loved</Text><Text style={styles.courseName}>Intro to Programming</Text></View>
        <View style={styles.coursePill}><Text style={styles.coursePillText}>+3 new classes picked for you</Text></View>
      </View>
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = React.useState('home');
  const { width } = useWindowDimensions();
  const isWide = width >= 800;
  const maxWidth = Math.min(width - (isWide ? 96 : 32), 1180);
  const handleQuiz = () => setScreen('quiz');

  if (screen === 'quiz') {
    return <DemoQuiz onClose={() => setScreen('home')} />;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.header, { paddingHorizontal: isWide ? 32 : 16 }]}>
          <View style={styles.brand}><View style={styles.brandMark}><View style={styles.markLine} /><View style={styles.markDot} /></View><Text style={styles.brandText}>Pathwise</Text></View>
          {isWide && <View style={styles.nav}><Text style={styles.navActive}>Home</Text><Pressable onPress={handleQuiz} accessibilityRole="button">
  <Text style={styles.navText}>Quiz</Text>
</Pressable><Text style={styles.navText}>Matches</Text><Text style={styles.navText}>My list</Text></View>}
        </View>

        <View style={[styles.hero, { maxWidth, flexDirection: isWide ? 'row' : 'column' }]}>
          <View style={[styles.heroCopy, isWide && { width: '50%', paddingRight: 46 }]}>
            <View style={styles.badge}><Text style={styles.badgeIcon}>♧</Text><Text style={styles.badgeText}>Built for first-year students</Text></View>
            <Text style={styles.headline}>Find the major that{`\n`}fits who you{`\n`}<Text style={styles.headlineOrange}>already are.</Text></Text>
            <Text style={styles.bodyCopy}>Try our 3-question demo about what you love. See example major matches and explore how Pathwise could help you find your direction.</Text>
            <View style={styles.ctas}><Button onPress={handleQuiz}>Start the quiz →</Button><Button variant="secondary">Browse majors</Button></View>
            <View style={styles.perks}><Text>✓  About 1 minute (demo)</Text><Text>✓  No sign-up</Text><Text>✓  Free</Text></View>
          </View>
          <View style={[styles.graphicWrap, isWide && { width: '50%', marginTop: 40 }]}><PathGraphic /></View>
        </View>

        <View style={styles.statBand}><View style={[styles.stats, { maxWidth, flexDirection: isWide ? 'row' : 'column' }]}>
          {[["3", 'questions in this prototype'], ['10', 'majors matched to your interests'], ['40', 'classes to try, rate and save'], ['1', 'path that adapts every time you react']].map(([number, label], index) => <View key={label} style={styles.stat}><Text style={[styles.statNumber, index === 3 && { color: '#FFC06A' }]}>{number}</Text><Text style={styles.statLabel}>{label}</Text></View>)}
        </View></View>

        <View style={[styles.how, { maxWidth }]}>
          <Text style={styles.sectionEyebrow}>THE PATHWISE VISION</Text>
          <Text style={styles.sectionTitle}>From “no idea” to a plan in four steps</Text>
          <View style={[styles.stepGrid, { flexDirection: isWide ? 'row' : 'column' }]}>
            {steps.map(([icon, label, title, body, color]) => <View key={label} style={styles.stepCard}><View style={[styles.stepIcon, { backgroundColor: color }]}><Text style={[styles.stepIconText, color === C.navy && { color: C.teal }]}>{icon}</Text></View><Text style={styles.stepLabel}>{label}</Text><Text style={styles.stepTitle}>{title}</Text><Text style={styles.stepBody}>{body}</Text></View>)}
          </View>
        </View>

        <View style={[styles.bottomCta, { maxWidth, flexDirection: isWide ? 'row' : 'column' }]}><View style={styles.bottomCopy}><Text style={styles.bottomTitle}>Your first year is for exploring.{`\n`}Start with a direction.</Text><Text style={styles.bottomSub}>Three demo questions. Three example matches. Explore what fits.</Text></View><Button onPress={handleQuiz}>Start my path →</Button></View>
        <View style={[styles.footer, { maxWidth }]}><Text style={styles.footerBrand}>Pathwise</Text><Text style={styles.footerText}>A major-exploration tool for first-year students.</Text></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.paper }, scroll: { flex: 1 }, scrollContent: { backgroundColor: C.paper },
  header: { height: 66, backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#E5E8EE' }, brand: { flexDirection: 'row', alignItems: 'center', gap: 10 }, brandMark: { width: 37, height: 37, borderRadius: 10, backgroundColor: C.navy, overflow: 'hidden', justifyContent: 'center' }, markLine: { position: 'absolute', width: 27, height: 3, backgroundColor: C.teal, transform: [{ rotate: '-48deg' }], left: 5 }, markDot: { width: 5, height: 5, backgroundColor: '#FFC05E', borderRadius: 4, alignSelf: 'flex-end', marginRight: 8, marginTop: 2 }, brandText: { fontWeight: '800', fontSize: 23, color: C.navy }, nav: { flexDirection: 'row', alignItems: 'center', gap: 10 }, navText: { color: '#2E3B4D', fontSize: 14, fontWeight: '700', paddingHorizontal: 12, paddingVertical: 10 }, navActive: { color: C.white, fontSize: 14, fontWeight: '800', paddingHorizontal: 17, paddingVertical: 11, backgroundColor: C.navy, borderRadius: 22 },
  hero: { width: '100%', alignSelf: 'center', paddingTop: 64, paddingBottom: 78 }, heroCopy: { flexShrink: 1 }, badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 20, paddingVertical: 11, borderRadius: 99, borderWidth: 2, borderColor: '#50DDCF', backgroundColor: '#D7FFF8', gap: 9 }, badgeIcon: { color: '#115F58', fontSize: 20, fontWeight: '800' }, badgeText: { color: '#105C56', fontWeight: '800', fontSize: 20 }, headline: { color: C.navy, fontSize: 60, lineHeight: 65, fontWeight: '900', letterSpacing: -1.8, marginTop: 27 }, headlineOrange: { color: '#F25809' }, bodyCopy: { color: C.slate, fontSize: 19, lineHeight: 31, maxWidth: 525, marginTop: 25 }, ctas: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 27 }, button: { minHeight: 57, paddingHorizontal: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' }, primaryButton: { backgroundColor: C.orange, borderBottomWidth: 6, borderBottomColor: C.orangeDark }, secondaryButton: { borderWidth: 2, borderColor: C.navy, backgroundColor: 'transparent' }, pressed: { opacity: .82, transform: [{ scale: .98 }] }, buttonText: { fontSize: 17, fontWeight: '800' }, primaryText: { color: C.ink }, secondaryText: { color: C.navy }, perks: { marginTop: 21, flexDirection: 'row', flexWrap: 'wrap', gap: 18, color: C.tealDark },
  graphicWrap: { minWidth: 0 }, graphic: { backgroundColor: C.navy, height: 480, borderRadius: 30, overflow: 'hidden', position: 'relative', marginTop: 24 }, graphicBubbleOne: { position: 'absolute', width: 190, height: 190, borderRadius: 120, backgroundColor: C.navySoft, left: -68, top: 24 }, graphicBubbleTwo: { position: 'absolute', width: 260, height: 260, borderRadius: 160, backgroundColor: C.navySoft, right: -80, bottom: -134 }, dotTrail: { position: 'absolute', top: '45%', left: '20%', transform: [{ rotate: '-23deg' }] }, dotTrailText: { fontSize: 36, color: C.orange, letterSpacing: 8 }, node: { position: 'absolute', width: 32, height: 32, borderRadius: 20 }, graphicLabel: { color: C.white, position: 'absolute', fontSize: 16, fontWeight: '800' }, quizNode: { position: 'absolute', bottom: 60, left: 48, width: 31, height: 31, borderRadius: 18, backgroundColor: '#54E0D0', justifyContent: 'center', alignItems: 'center' }, quizNodeText: { color: C.white, fontSize: 12, fontWeight: '800', position: 'absolute', left: 40, width: 60 }, matchCard: { position: 'absolute', left: 25, top: 119, width: 241, backgroundColor: C.white, borderRadius: 15, padding: 15, gap: 8, shadowColor: '#10215B', shadowOpacity: .18, shadowRadius: 16, elevation: 4 }, cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, miniTitle: { color: C.slate, fontSize: 11, fontWeight: '800' }, example: { color: C.tealDark, fontSize: 11, fontWeight: '900' }, cardMajor: { color: C.navy, fontSize: 16, fontWeight: '800' }, score: { color: C.tealDark, fontSize: 22, fontWeight: '900' }, progressTrack: { height: 8, backgroundColor: '#DFE7EF', borderRadius: 10, overflow: 'hidden' }, progressFill: { height: '100%', width: '88%', backgroundColor: C.teal, borderRadius: 10 }, courseCard: { position: 'absolute', right: 24, bottom: 28, width: 272, minHeight: 102, backgroundColor: C.white, borderRadius: 15, padding: 14, paddingLeft: 57 }, courseIcon: { position: 'absolute', left: 15, top: 14, width: 31, height: 31, borderRadius: 9, backgroundColor: C.tealDark, justifyContent: 'center', alignItems: 'center' }, courseHint: { fontSize: 11, color: C.slate, fontWeight: '700' }, courseName: { color: C.ink, fontWeight: '800', fontSize: 14 }, coursePill: { marginTop: 10, backgroundColor: '#FFEBCD', borderRadius: 9, paddingVertical: 8, paddingHorizontal: 10, marginLeft: -42, marginRight: 2 }, coursePillText: { color: '#9F3815', fontWeight: '800', fontSize: 12 },
  statBand: { backgroundColor: C.navy }, stats: { width: '100%', alignSelf: 'center', paddingVertical: 37, justifyContent: 'space-between', gap: 28 }, stat: { flex: 1 }, statNumber: { color: '#59E1D0', fontWeight: '900', fontSize: 47, lineHeight: 48 }, statLabel: { color: '#E7ECFF', fontSize: 16, lineHeight: 19, marginTop: 9, maxWidth: 215 },
  how: { width: '100%', alignSelf: 'center', paddingVertical: 72 }, sectionEyebrow: { color: C.tealDark, fontSize: 14, fontWeight: '900', textAlign: 'center', letterSpacing: 1.2 }, sectionTitle: { color: C.navy, fontSize: 40, lineHeight: 46, textAlign: 'center', fontWeight: '900', marginTop: 14, marginBottom: 38 }, stepGrid: { gap: 20 }, stepCard: { flex: 1, backgroundColor: C.white, borderColor: C.border, borderWidth: 1, borderRadius: 21, padding: 26, minHeight: 250 }, stepIcon: { width: 56, height: 56, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 17 }, stepIconText: { color: C.navy, fontSize: 26, fontWeight: '700' }, stepLabel: { color: C.slate, fontWeight: '900', fontSize: 12 }, stepTitle: { color: C.ink, fontWeight: '900', fontSize: 21, marginTop: 14 }, stepBody: { color: C.slate, fontSize: 15, lineHeight: 22, marginTop: 14 },
  bottomCta: { width: '100%', alignSelf: 'center', backgroundColor: '#FFEBCD', borderRadius: 29, paddingHorizontal: 40, paddingVertical: 36, justifyContent: 'space-between', alignItems: 'center', gap: 28, marginBottom: 66 }, bottomCopy: { flexShrink: 1 }, bottomTitle: { color: C.navy, fontSize: 37, lineHeight: 41, fontWeight: '900' }, bottomSub: { color: '#8B391B', fontSize: 17, marginTop: 10 }, footer: { width: '100%', alignSelf: 'center', borderTopColor: '#E2E5E8', borderTopWidth: 1, paddingTop: 25, paddingBottom: 35, flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }, footerBrand: { color: C.navy, fontWeight: '900' }, footerText: { color: C.slate },
});
