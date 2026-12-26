export type Story = {
  title: string;
  category: string;
  description: string;
  date: string;
  minutes: number;
  image: string;
  alt: string;
};

export const stories: Story[] = [
  {
    title: "The rooms that help us think more clearly",
    category: "Design",
    description: "Light, texture, and the rituals that turn a workspace into a place of focus.",
    date: "June 18, 2026",
    minutes: 8,
    image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=85",
    alt: "Sunlit room with plants and a wooden desk",
  },
  {
    title: "Why honest materials still matter",
    category: "Architecture",
    description: "The enduring appeal of surfaces that age with grace instead of hiding their history.",
    date: "June 12, 2026",
    minutes: 6,
    image: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=85",
    alt: "Geometric concrete architecture against a blue sky",
  },
  {
    title: "A slower way to move through the day",
    category: "Wellbeing",
    description: "What a week of intentional pauses taught us about attention and momentum.",
    date: "June 4, 2026",
    minutes: 5,
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85",
    alt: "Person walking across a misty mountain landscape",
  },
  {
    title: "The notebook as a place to wander",
    category: "Creative Practice",
    description: "Five artists share the habits that keep their useful ideas from slipping away.",
    date: "May 28, 2026",
    minutes: 7,
    image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=85",
    alt: "Open notebook and coffee on a wooden table",
  },
  {
    title: "What makes a studio feel generous?",
    category: "Culture",
    description: "Inside the shared spaces where good work and good conversation can grow.",
    date: "May 19, 2026",
    minutes: 9,
    image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=85",
    alt: "Bright collaborative studio with long tables",
  },
  {
    title: "The quiet usefulness of less",
    category: "Design",
    description: "A case for choosing objects with purpose, presence, and a long life.",
    date: "May 11, 2026",
    minutes: 4,
    image: "https://images.unsplash.com/photo-1483058712412-4245e9b90334?auto=format&fit=crop&w=900&q=85",
    alt: "Minimal desk setup beside a window",
  },
];
