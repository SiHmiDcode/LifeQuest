import type { Category } from '../shared/types'

const challenges: Record<Category, string[]> = {
  Body: [
    'Dance through one song',
    'Take a short walk somewhere new',
    'Try a gentle stretch for a minute',
    'Spend ten minutes outdoors',
    'Take a movement break away from your screen',
    'Go for a walk and spot three colors',
    'Practice your favorite warmup',
  ],
  Mind: [
    'Learn one word in another language',
    'Read a poem aloud',
    'Look up the name of a local plant',
    'Write three facts about a new subject',
    'Find out how an everyday object works',
    'Solve a riddle or a small puzzle',
    'Summarize a book in a single sentence',
  ],
  Craft: [
    'Sketch an object near you',
    'Invent a name and crest for your guild',
    'Make a paper airplane',
    'Draw a tiny map of your neighborhood',
    'Write a story in six words',
    'Photograph an interesting shadow',
    'Design a flag for an imaginary island',
  ],
  Wellbeing: [
    'Write down three things you’re grateful for',
    'Spend five quiet minutes without a screen',
    'Note one small win from today',
    'Listen for three sounds around you',
    'Enjoy a drink without multitasking',
    'Write a kind note to your future self',
    'Watch the sky change for two minutes',
  ],
  Social: [
    'Send someone a thoughtful message',
    'Share a favorite memory with a friend',
    'Thank someone for a small kindness',
    'Give someone a genuine compliment',
    'Ask someone what made them smile today',
    'Share a recipe with a friend',
    'Invite someone to take a walk with you',
  ],
  Life: [
    'Organize five files on your computer',
    'Put away three things in your room',
    'Clear one corner of your desk',
    'Prepare your outfit for tomorrow',
    'Sort a handful of old photos',
    'Tidy a drawer for five minutes',
    'Make a list for your next grocery trip',
  ],
}

export const categories = Object.keys(challenges) as Category[]

// This order is fixed across devices, sessions, and offline launches. Seven
// rounds of all six categories make up one complete 42-day rotation.
export const surpriseQuests = challenges.Body.flatMap((_, round) =>
  categories.map(category => ({
    id: 'surprise-' + category + '-' + round,
    title: challenges[category][round],
    category,
  })),
)

export function surpriseForDay(day: number) {
  const count = surpriseQuests.length
  return surpriseQuests[((day % count) + count) % count]
}
