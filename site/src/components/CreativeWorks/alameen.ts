import type { Company } from "./data";

const root = "/creative-works/alameen";

const posters = [
  ["4003", "Al Ameen Transport coach at night, with an Arabic headline"],
  ["4004", "AAT Car Wash truck wash campaign"],
  ["4005", "AAT road safety campaign showing the Dubai skyline"],
  ["4008", "Al Ameen Group's Standing with Nepal tribute"],
  ["4009", "AAT Limousine Move with Prestige campaign"],
  ["4010", "AAT Rent a Car lease campaign"],
  ["4011", "AAT Limousine campaign with a burgundy luxury saloon"],
  ["4020", "AAT seven-seat vehicle rental campaign"],
  ["4021", "AAT flexible rental terms campaign"],
  ["4022", "AAT fleet campaign featuring four vehicles"],
  ["4023", "AAT rental campaign featuring a white SUV on a dune"],
  ["4024", "AAT Tires & Auto Garage brake inspection campaign"],
  ["4025", "AAT Tires & Auto Garage wheel alignment campaign"],
  ["4026", "AAT Tires & Auto Garage coach inspection campaign"],
  ["4027", "AAT Tires & Auto Garage diagnostics campaign"],
  ["4028", "AAT Tires & Auto Garage service bay campaign"],
  ["4032", "AAT SUV rental campaign, Built for the Schedule"],
  ["4033", "AAT Limousine chauffeur service, Held Open"],
  ["4034", "AAT Tires & Auto Garage vehicle inspection campaign"],
  ["4035", "AAT Tires & Auto Garage oil service campaign"],
] as const;

const carousels = [
  {
    title: "Tribute to Sheikh Ahmed bin Rashid Al Maktoum",
    slides: ["Portrait of Sheikh Ahmed", "Tribute message", "Condolences", "Arabic tribute and Al Ameen Group sign-off"],
  },
  {
    title: "He Turned Back",
    slides: ["Two leaders in conversation", "The story of the meeting", "Reflection on leadership", "Al Ameen Group sign-off"],
  },
  {
    title: "AAT road safety pledge",
    slides: ["Dubai road safety campaign cover", "Three steps to take the pledge", "QR code to sign the pledge"],
  },
] as const;

export const alameen: Company = {
  id: "alameen",
  name: "Al Ameen Group",
  industry: "Transport & automotive",
  description: "Campaigns and content systems for Al Ameen Group across transport, limousine, car rental, and automotive services.",
  tags: ["Creative Direction", "Campaigns", "AI Workflows"],
  color: "#d91d32",
  deliverables: ["posters", "reels"],
  posterGallery: [
    ...posters.map(([id, alt]) => ({ type: "single" as const, src: `${root}/posters/IMG_${id}.JPG`, alt })),
    ...carousels.map(({ title, slides }, index) => ({
      type: "carousel" as const,
      alt: title,
      slides: slides.map((alt, slideIndex) => ({
        src: `${root}/posters/carousel-0${index + 1}/slide-0${slideIndex + 1}.JPG`,
        alt,
      })),
    })),
  ],
  reels: [
    {
      id: "-7703579243180147798",
      label: "AAT Limousine · BMW or Maybach?",
      description: "A white BMW limousine drives past the camera and parks outdoors.",
    },
    {
      id: "-2341856633307205817",
      label: "AAT Tyres & Auto Garage · Scratched to Showroom",
      description: "A silver car enters the AAT garage. Robotic arms repaint it teal before it drives away.",
    },
  ].map(({ id, label, description }) => ({
    video: `${root}/reels/${id}.mp4`,
    cover: `${root}/reels/${id}.webp`,
    captions: `${root}/reels/${id}.vtt`,
    label,
    description,
  })),
};
