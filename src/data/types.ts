export type VisitorRole = "student" | "teacher" | "family";

export type LearningGoal =
  | "discover"
  | "understand"
  | "assignment"
  | "quick-tour"
  | "deeper";

export type ArtworkHotspot = {
  id: string;
  x: number;
  y: number;
  label: string;
  title: string;
  body: string;
};

export type Artwork = {
  id: string;
  title: string;
  artist: string;
  artistDates: string;
  date: string;
  medium: string;
  dimensions: string;
  classification: string;
  image: string;
  photoCredit: string;
  description: string;
  educationalDescription: string;
  educationalDescriptionEs: string;
  interestingFacts: string[];
  observationQuestions: string[];
  discussionQuestions: string[];
  lookTogetherPrompt: string;
  whyItMatters: string;
  deeperContext: string;
  findThisChallenge: {
    prompt: string;
    success: string;
  };
  hotspots: ArtworkHotspot[];
  themes: string[];
  period: string;
  sourceUrl: string;
  creditLine: string;
  onView: boolean | "unavailable";
  signed?: string;
};

export type ExperienceSettings = {
  role: VisitorRole;
  goal: LearningGoal;
  textSize: "md" | "lg" | "xl";
  highContrast: boolean;
  reducedMotion: boolean;
  simplified: boolean;
  language: "en" | "es";
};
