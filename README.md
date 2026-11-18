# Pathwise home screen

An Expo / React Native implementation of the Pathwise landing screen from the supplied design reference.

## Run it

```bash
npm install
npm run web
```

Use `npm start` to open the native Expo development client. The layout automatically switches between a compact mobile experience and the wide landing-page layout.

## Included now

- Responsive home screen
- Hero, match-path illustration, social-proof stats, four-step explainer, and final call-to-action
- Branded color system and primary/secondary interaction states
- Quiz buttons wired as safe placeholders for the future flow

The quiz, matches, and saved-list screens are intentionally not included yet.

## How the quiz demo works

- For this demo, we use a simple rule-based scoring system to match students with potential majors based on their interests. Each answer contributes points to different interest categories, which are then compared against predefined weights for each major to generate the top three recommendations. This allows us to test the quiz functionality and matching logic before implementing a more advanced recommendation system.