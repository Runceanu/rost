// The docs on the site are the same markdown files that live in the repo.
// Here, not in the page, because getStaticPaths can't see the page's own code.
export const DOCS = {
  install: { file: 'docs/INSTALL.md', title: 'Install' },
  contract: { file: 'docs/CONTRACT.md', title: 'How a contract works' },
  roadmap: { file: 'docs/ROADMAP.md', title: "What's next" },
  tokens: { file: 'docs/TOKENS.md', title: 'Token coverage' },
  agents: { file: 'docs/AGENTS.md', title: 'Rost for agents' },
  accessibility: { file: 'docs/ACCESSIBILITY.md', title: 'Accessibility' },
  pen: { file: 'docs/PEN.md', title: 'Rost in pen.dev' },
  releases: { file: 'docs/CHANGELOG.md', title: 'Release notes' },
  adoption: { file: 'docs/ADOPTION.md', title: 'Adoption' },
} as const
