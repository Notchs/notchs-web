import { routes } from "@/config/routes";
import { pageMetadata } from "@/shared/lib/metadata";

/** Title and description from SEO_PLAN.md (/about). */
const title = "About Notchs";
const description =
  "Notchs is the proof layer of real life. Built by a small team from Ahmedabad and Bengaluru.";

export const aboutMetadata = pageMetadata({
  title,
  description,
  path: routes.about,
});

export const heroContent = {
  kicker: "About",
  /** The h1; `highlight` is shown in Volt. */
  title: { before: "We count what ", highlight: "really happened." },
  description:
    "Notchs is the proof layer of real life. You go out, you get a Notch, and your city gets a little more honest about where people actually go.",
} as const;

/** The hero's two cards. Sample numbers, always labelled "Example". */
export const heroBoardContent = {
  example: "Example",
  visits: { label: "Real visits", value: "12.5K", change: "12%" },
  returning: { label: "Returning visitors", value: "68%", change: "8%" },
} as const;

export const problemContent = {
  kicker: "The problem",
  title: "The internet is full of places nobody went.",
  paragraphs: [
    "Reviews can be bought. Followers can be bought. One photo from 2022 can sit on Instagram as “my favourite café” for years.",
    "So when you ask “where should I go this weekend?”, you get a list of whoever shouted the loudest, not the places people actually go back to.",
  ],
  closing: "We think real life deserves better proof.",
} as const;

export const whatContent = {
  kicker: "What Notchs is",
  title: "A city-life passport. No app.",
  steps: [
    {
      title: "Scan.",
      body: "At a café, turf, gym or event, scan the Notchs QR. It opens WhatsApp. No signup, no download.",
    },
    {
      title: "Get notched.",
      body: "Your real visit becomes a Notch, a verified stamp that’s yours.",
    },
    {
      title: "Get your Notch Card.",
      body: "On the 1st of every month you get your city life on one card: your places, your badges, your rank in Ahmedabad.",
    },
  ],
} as const;

export const nameContent = {
  kicker: "Why “Notchs”",
  title: "The oldest proof there is.",
  paragraphs: [
    "Tens of thousands of years ago, people cut notches into bones to keep count. Each mark meant something really happened. These are some of the oldest records humans ever made.",
    "We still use the word the same way. A notch on your belt. A notch above the rest. Notching up a century.",
    "We spell it Notchs because it’s ours, and because nobody collects just one.",
  ],
} as const;

export const beliefsContent = {
  kicker: "What we believe",
  title: "Four rules we don’t break.",
  items: [
    {
      title: "Real.",
      body: "Proof over posts. If it’s on Notchs, it really happened.",
    },
    {
      title: "Earned.",
      body: "Your rank comes from where you’ve actually been. You can’t buy status here.",
    },
    {
      title: "Local.",
      body: "We start with one city and do it properly. Ahmedabad first.",
    },
    {
      title: "Fair.",
      body: "Venues pay only for real customers, and rankings are never for sale. Not to venues, not to brands, not to anyone.",
    },
  ],
} as const;

/** Draft: Harsh to rewrite in his own words. */
export const teamContent = {
  kicker: "Who we are",
  title: "Less posting, more going out.",
  body: "We’re a small team from Ahmedabad and Bengaluru. We noticed our friends spent more time posting about going out than actually going out. We wanted a scoreboard you can’t fake and can’t buy, so the people who really show up get the credit.",
  imageAlt:
    "Illustration: four friends around a table with laptops and coffee, sketching the Notchs logo",
} as const;

export const venuesContent = {
  kicker: "For venues",
  title: "Pay for customers, not clicks.",
  body: "Ads tell you how many people saw you. Notchs shows you how many people walked in, how many were new, and how many came back. Your staff don’t need to do anything extra.",
  cta: "Become a Founding Venue",
} as const;

export const privacyContent = {
  title: "Our privacy promise",
  items: [
    "Your profile is private by default. You choose if it goes public.",
    "Venues see totals, never your phone number.",
    "Want out? Delete your account from your profile, any time.",
    "18+ only.",
  ],
  link: "Read the privacy notice",
} as const;

export const closingContent = {
  title: "Want Notchs in your city?",
  contact: "Tell us",
  mission: "What we stand for",
} as const;
