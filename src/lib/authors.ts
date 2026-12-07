/**
 * Masthead. Each author gets a real bio on /about/. Only add people who exist and have agreed
 * to be listed; never invent personas or credentials (docs/STRATEGY.md → Content Originality).
 *
 * TODO(David): expand the bio below with your own coffee background, gear and testing setup.
 */
export interface Author {
  id: string;
  name: string;
  role: string;
  bio: string;
  gear?: string[];
}

export const AUTHORS: Record<string, Author> = {
  david: {
    id: 'david',
    name: 'David',
    role: 'Founder and editor',
    bio: 'David started Finbar Coffee to build the grinder reference he wanted when buying his own: one where every number has a date and a source, and corrections are published rather than quietly patched. He edits and approves every article and every change to the grinder dataset.',
  },
};

export const DEFAULT_AUTHOR = AUTHORS.david;
