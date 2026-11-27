/**
 * Icons an editor can pick for process steps and values. Kept as plain data
 * (no React) so the Sanity schema can import it; the site maps each value to a
 * lucide icon in `app/src/components/UI/icon`.
 */
export const iconOptions = [
  { title: 'Handshake', value: 'handshake' },
  { title: 'Light bulb (idea)', value: 'lightbulb' },
  { title: 'Camera', value: 'camera' },
  { title: 'Switch camera', value: 'switchCamera' },
  { title: 'Checkmark', value: 'check' },
  { title: 'Film strip', value: 'film' },
  { title: 'Clapperboard', value: 'clapperboard' },
  { title: 'Video camera', value: 'video' },
  { title: 'Star', value: 'star' },
  { title: 'Heart', value: 'heart' },
  { title: 'Target', value: 'target' },
  { title: 'People', value: 'users' },
  { title: 'Sparkles', value: 'sparkles' },
  { title: 'Megaphone', value: 'megaphone' },
  { title: 'Rocket', value: 'rocket' },
  { title: 'Palette', value: 'palette' },
  { title: 'Growth chart', value: 'trendingUp' },
  { title: 'Chat bubble', value: 'messageCircle' },
  { title: 'Award', value: 'award' },
  { title: 'Clock', value: 'clock' },
] as const

export type IconName = (typeof iconOptions)[number]['value']
