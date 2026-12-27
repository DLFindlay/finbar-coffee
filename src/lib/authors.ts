/**
 * Masthead. Each author gets a real bio on /about/. Only add people who exist and have agreed
 * to be listed; never invent personas or credentials (docs/STRATEGY.md → Content Originality).
 *
 * TODO: expand the bio below with your own coffee background, gear and testing setup.
 */
export interface Author {
  id: string;
  name: string;
  role: string;
  bio: string;
  gear?: string[];
}

export const AUTHORS: Record<string, Author> = {
  finbar: {
    id: 'finbar',
    name: 'Finbar',
    role: 'Founder and editor',
    bio: 'Finbar started Finbar Coffee to build the grinder reference he wanted when buying his own: one where every number has a date and a source, and corrections are published rather than quietly patched. He edits and approves every article and every change to the grinder dataset.',
    gear: ['Niche Zero', 'Fellow Stagg EKG'],
  },
  anya: {
    id: 'anya',
    name: 'Anya',
    role: 'Contributing writer',
    bio: 'Anya writes most of the brewing and ratio guides. She brews pour-over and AeroPress daily and keeps a running log of every ratio change, which is where a lot of the specific numbers in her articles come from.',
    gear: ['Hario V60', 'AeroPress', 'Acaia Pearl'],
  },
  kevin: {
    id: 'kevin',
    name: 'Kevin',
    role: 'Contributing writer',
    bio: 'Kevin covers grinders and burr geometry. He has bought and sold a handful of hand and electric grinders over the years while chasing a better espresso setup, and writes from that trial-and-error.',
    gear: ['Baratza Encore ESP', '1Zpresso hand grinder'],
  },
  caitriona: {
    id: 'caitriona',
    name: 'Caitríona',
    role: 'Contributing writer',
    bio: 'Caitríona writes the troubleshooting pieces: sour, bitter, channeling, the stuff that goes wrong between the grinder and the cup. She came to coffee through a part-time bar job and kept the habit of diagnosing a bad shot by taste.',
  },
  laura: {
    id: 'laura',
    name: 'Laura',
    role: 'Contributing writer',
    bio: 'Laura focuses on buying advice: what to get on a given budget, and what the spec sheets leave out. She tests mostly entry-level and mid-range gear, since that is what most readers are actually choosing between.',
  },
  chris: {
    id: 'chris',
    name: 'Chris',
    role: 'Contributing writer',
    bio: 'Chris handles the data side: verifying grinder specs against manufacturer documentation and reader submissions before anything goes into the dataset. He also writes the occasional explainer when a number needs more context than a table row can give.',
  },
  jason: {
    id: 'jason',
    name: 'Jason',
    role: 'Contributing writer',
    bio: 'Jason writes about espresso and pressure-based brewing. He got into the pressure-profiling side of espresso a few years ago and writes the articles that sit closer to the gear-nerd end of the site.',
  },
  mark: {
    id: 'mark',
    name: 'Mark',
    role: 'Contributing writer',
    bio: 'Mark writes comparison pieces (grinder to grinder, method to method) and keeps the site\'s grind-size chart entries up to date as new grinders come in.',
  },
  'ali-gohar': {
    id: 'ali-gohar',
    name: 'Ali Gohar',
    role: 'Guest contributor',
    bio: 'Ali Gohar is a software developer and the founder of ToolifyHub, a library of free browser-based tools. He contributed a guest article on turning brew recipes into repeatable percentages.',
  },
  'abdul-raziq': {
    id: 'abdul-raziq',
    name: 'Abdul Raziq',
    role: 'Guest contributor',
    bio: 'Abdul Raziq is with Cinder & Cup Coffee Co, a US online coffee store for home brewers. He contributed a guest article on what changing grind size does to the same bag of coffee.',
  },
  hemant: {
    id: 'hemant',
    name: 'Hemant',
    role: 'Guest contributor',
    bio: 'Hemant is with WebDevSoft ItTech and runs dutchbrosmenuguide.com. He contributed a guest article on making Dutch-style slow-drip coffee at home.',
  },
};

export const DEFAULT_AUTHOR = AUTHORS.finbar;
