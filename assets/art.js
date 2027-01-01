// The five open spots in the work section, and the four steps of a project.
// Spots: film (assets/spot-<film>.mp4), the words on it, what pops up when you point at it, and its place: a = wide screens, b = phones, c = upright screens; left, top, width, height in %
export const tiles = [
  { film: 'lounge', size: [960, 480], bg: '#ffc400', say: 'You can be<br>in this spot.', name: 'I want it', a: [4.4, 14.8, 29.6, 26.7], b: [4.5, 18.6, 91, 17.4], c: [4.4, 18.6, 55.6, 23], edge: '#ff9df2' },
  { film: 'pin', size: [680, 480], bg: '#ff9df2', say: 'Own<br>this<br>spot.', name: 'Dibs!', a: [19.2, 43.5, 14.8, 22], b: [4.5, 37.4, 44, 14], c: [62, 18.6, 33.6, 23], edge: '#5c14ff' },
  { film: 'hang', size: [800, 640], bg: '#20b4e8', say: 'This could be<br><em>your real estate.</em>', name: 'I’ll take it', a: [35.2, 26, 30, 62], b: [50.5, 37.4, 45, 29.4], c: [4.4, 43, 44, 45], edge: '#ffc400' },
  { film: 'juggle', size: [700, 480], bg: '#35d6a8', say: 'Your brand<br>goes here.', name: 'Yes, mine', a: [66.4, 26, 22, 29], b: [4.5, 52.8, 44, 14], c: [50.4, 43, 45.2, 21.8], edge: '#ff5638' },
  { film: 'nap', size: [960, 534], bg: '#5b2bff', say: 'Wake me up<br>with your idea.', name: 'Rise and shine', a: [66.4, 57, 29.2, 31], b: [4.5, 68.2, 91, 17.4], c: [50.4, 66.2, 45.2, 21.8], edge: '#35d6a8' },
];

// The steps. `art` is the picture (assets/step-<art>.webp); pixels.js breaks it apart when you point at it
export const steps = [
  { art: 'talk', name: 'Talk', text: 'You tell us what the business does, who it is for and what you want more of.', tags: ['Your goals', 'Your customers', 'Your budget'] },
  { art: 'plan', name: 'Plan', text: 'We set one clear goal and pick the mix that gets you there: one service, or a few together.', tags: ['One clear goal', 'The right mix', 'Agreed price'] },
  { art: 'build', name: 'Make', text: 'We write, design, film, edit and build. You see early versions and tell us what to change.', tags: ['First version', 'Your feedback', 'Final version'] },
  { art: 'launch', name: 'Launch and improve', text: 'It goes live, gets posted or gets switched on. Then we check the numbers and keep making it better.', tags: ['Go live', 'Check the numbers', 'Keep improving'] },
];


