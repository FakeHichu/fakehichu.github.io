import { v2 as loft } from '../switch'

export const identity = {
  name: 'Hichu',
  fullName: 'Hidhesh A Pillai',
  field: 'Computer Science & Cybersecurity',
  location: 'Coimbatore, Tamil Nadu, India',
  email: 'hichu6499@gmail.com',
  github: 'https://github.com/FakeHichu',
  title: 'Hidhesh A Pillai | Interactive Portfolio',
  description:
    'Explore the interactive portfolio of Hidhesh A Pillai, a computer science and cybersecurity student building mobile applications, multiplayer experiences and defensive security tools.',
  intro: [
    'Hey, I’m Hichu. I’m a computer science student interested in cybersecurity, software development and the little details that make technology feel personal.',
    'I build things I’d like to use and explore, from multiplayer worlds and private photo-sharing apps to offline music players and defensive security tools.',
    'I’m curious about how apps protect shared data, how systems behave under unusual conditions and how thoughtful design can improve everyday software.',
  ],
}

export const education = [
  {
    school: 'Sri Krishna College of Engineering and Technology',
    date: '2026 – Present',
    detail: 'Computer Science and Cybersecurity · Coimbatore, Tamil Nadu',
  },
  {
    school: 'Sainik School Amaravathinagar',
    date: '2025',
    detail: 'CBSE Class XII · 458/500 (91.6%) · Ranked first in school',
  },
  { school: 'Sainik School Amaravathinagar', date: '2023', detail: 'CBSE Class X · 441/500 (88.2%)' },
]
export const skills = [
  ['Programming languages', 'C, Python, Kotlin, TypeScript'],
  ['Web development', 'React, Next.js, Node.js, Express, Socket.IO'],
  ['Mobile development', 'React Native, Expo, Kotlin for Android'],
  ['Databases and backend', 'PostgreSQL, Prisma, Supabase'],
  [
    'Cybersecurity and infrastructure',
    'Docker, network monitoring, access control, defensive security fundamentals',
  ],
  ['Spoken languages', 'English, Tamil, Hindi, Malayalam'],
]
export const honours = [
  ['Leadership', 'Junior House Captain', 'Basketball Vice-Captain', 'NCC Cadet · A and B certificates'],
  [
    'Sports and activities',
    'South Zone Inter-Sainik School basketball competition',
    'South Zone Inter-Sainik School cultural events',
    'District athletics meet',
  ],
  [
    'Academic recognition',
    'Ranked first in school in Class XII',
    'Merit recognition in Mathematics',
    'Merit recognition in Computer Science',
  ],
]
export const coursework = 'ISC2 Introduction to Cybersecurity'
export const behind = loft
  ? 'I built the loft in React Three Fiber. The rooms are modelled in code with Blender, and the light is worked out ahead of time and painted into the textures, so a phone only has to draw the result. One layout file places the furniture, the collision and the camera views. Keyboard, mouse and touch share the same actions, and saved story discoveries stay on your device. The portfolio can also be read as a standalone HTML page.'
  : 'I built the bedroom in React Three Fiber with procedural furniture, original textures and a layered monsoon skyline. The room uses a shared lighting shader, independent furniture anchors and interchangeable layouts. Pointer and keyboard inspections share the same actions, and saved story discoveries stay on your device. The portfolio can also be read as a standalone HTML page.'
export const resumeFile = 'Hidhesh_A_Pillai_Resume.pdf'

export const projects = [
  {
    id: 'moosich',
    name: 'MoosicH',
    category: 'Android · Music',
    status: 'Active development',
    description:
      'An offline Android music player for local libraries and a listening experience you can personalise.',
    tech: ['Kotlin', 'Android'],
    features: [
      'Local music browsing',
      'Playlist creation and management',
      'Playback queues',
      'Synchronised lyrics',
      'Audio tools',
      'Custom player layouts',
    ],
    contribution: 'I’m building the Android player around local music collections and personalisation.',
    highlight:
      'Queue management and synchronised lyrics are part of the in-development player experience.',
    url: 'https://github.com/FakeHichu/MoosicH',
  },
  {
    id: 'willowmere',
    name: 'Willowmere',
    category: 'Multiplayer browser game',
    description:
      'Create a character, explore a village with other players, meet its inhabitants and complete quests.',
    tech: ['Next.js', 'TypeScript', 'Phaser', 'Socket.IO', 'PostgreSQL'],
    features: [
      'Character customisation',
      'Multiplayer exploration',
      'Interactive village and objects',
      'NPC conversations',
      'Quest progression',
    ],
    contribution: 'I worked on the browser game and the way players interact with the village.',
    highlight:
      'Phaser powers the village experience and Socket.IO connects players in the shared world.',
    url: 'https://github.com/FakeHichu/Willowmere',
  },
  {
    id: 'memora',
    name: 'Memora',
    category: 'Mobile · Private photo sharing',
    description:
      'A photo-sharing app for classmates and trusted groups, organised around invite-only circles.',
    tech: ['React Native', 'Expo', 'Node.js', 'Express', 'Supabase'],
    features: [
      'Invite-based circles',
      'Private photo sharing',
      'Post reactions',
      'JWT authentication',
      'Row-level security',
      'Group-specific access control',
    ],
    contribution: 'I worked on the mobile photo-sharing experience and group access.',
    highlight: 'Group membership and row-level security help keep each circle’s photos separate.',
    url: 'https://github.com/FakeHichu/Memora',
  },
  {
    id: 'honeypot',
    name: 'Defensive Network Honeypot',
    category: 'Cybersecurity · Defensive monitoring',
    description:
      'A defensive project for observing suspicious network activity through simulated services in an isolated environment.',
    tech: ['Python', 'Docker'],
    features: [
      'Simulated SSH and HTTP services',
      'Isolated virtual file system',
      'Session activity tracking',
      'Repeated login attempt detection',
      'Network probing indicators',
    ],
    contribution: 'I worked on the simulated environment and how activity is recorded for review.',
    highlight: 'Isolation and session-level observations are central to the design.',
  },
  {
    id: 'room',
    name: '02:17 AM',
    category: 'Interactive web experience',
    description: loft
      ? 'A two-storey night loft that you can walk through, with my work and interests in the objects around it.'
      : 'A monsoon bedroom that you can explore through the objects on my desk and around the room.',
    tech: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'Vite'],
    features: [
      'Interactive furniture and lighting',
      'Story mode and free exploration',
      'Responsive camera framing',
      'Keyboard exploration and reduced motion',
      'Standalone HTML portfolio',
    ],
    contribution:
      'I developed the concept and shaped the room’s art direction, progression and portfolio content.',
    highlight: behind,
  },
]
export const portfolio = {
  ...identity,
  place: 'Coimbatore',
  time: '02:17',
  introduction: identity.intro[0],
  firstLight: loft ? 'Still up. Clearly.' : 'One more thing before I sleep.',
  horizon: loft
    ? 'Working on something odd? Write to me. I’m probably awake.'
    : 'I’m still building. If you’re working on something interesting, I’d love to hear about it.',
  projects,
}

export const sections = {
  about: 'About me',
  projects: 'Projects',
  skills: 'Technical skills',
  education: 'Education',
  honours: 'Leadership & honours',
  coursework: 'Coursework',
  resume: 'Resume',
  contact: 'Contact',
  behind: loft ? 'Behind the loft' : 'Behind the room',
}
export type Section = keyof typeof sections
