import type { RoadmapTemplate } from './template.js';

export const frontendTemplate: RoadmapTemplate = {
  key: 'frontend',
  title: 'Frontend Developer',
  description: 'From the first HTML page to a tested, fast and well-structured React application.',
  skills: [
    {
      key: 'html',
      title: 'HTML',
      description: 'Structure pages with elements that describe their content.',
      estimatedHours: 12,
      requires: [],
      resources: [
        {
          title: 'Structuring content with HTML',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Mark up an article with headings, a figure and a table',
        'Build a sign-up form that validates without JavaScript',
      ],
    },
    {
      key: 'css',
      title: 'CSS',
      description: 'Style pages and understand the cascade, specificity and the box model.',
      estimatedHours: 20,
      requires: ['html'],
      resources: [
        {
          title: 'CSS styling basics',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Style a card component with hover and focus states',
        'Explain why one of two conflicting rules wins',
      ],
    },
    {
      key: 'layout',
      title: 'Responsive layout',
      description: 'Build layouts that adapt to any screen with flexbox, grid and media queries.',
      estimatedHours: 16,
      requires: ['css'],
      resources: [
        {
          title: 'CSS layout',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Recreate a dashboard layout with CSS grid',
        'Make the same page work at 360 px and 1440 px wide',
      ],
    },
    {
      key: 'accessibility',
      title: 'Accessibility',
      description: 'Make interfaces usable with a keyboard, a screen reader and low vision.',
      estimatedHours: 10,
      requires: ['html', 'css'],
      resources: [
        {
          title: 'Accessibility',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Complete a form on your own page using only the keyboard',
        'Check a page with a screen reader and fix what you find',
      ],
    },
    {
      key: 'javascript',
      title: 'JavaScript',
      description: 'Learn the language itself: values, functions, objects, closures and modules.',
      estimatedHours: 50,
      requires: ['html'],
      resources: [
        {
          title: 'The Modern JavaScript Tutorial',
          url: 'https://javascript.info/',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Write debounce and throttle without a library',
        'Build a to-do list that works without a framework',
      ],
    },
    {
      key: 'async',
      title: 'Asynchronous JavaScript',
      description: 'Work with promises, async functions, the event loop and network requests.',
      estimatedHours: 14,
      requires: ['javascript'],
      resources: [
        {
          title: 'Promises, async/await',
          url: 'https://javascript.info/async',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Load data from a public API and show loading and error states',
        'Cancel an outdated search request',
      ],
    },
    {
      key: 'git',
      title: 'Git',
      description: 'Track changes, work in branches and recover from mistakes.',
      estimatedHours: 8,
      requires: [],
      resources: [
        {
          title: 'Pro Git',
          url: 'https://git-scm.com/book/en/v2',
          type: 'DOCS',
        },
        {
          title: 'Learn Git Branching',
          url: 'https://learngitbranching.js.org/',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Create a branch, change the same line in both branches and resolve the conflict',
        'Find a commit that broke something with git bisect',
      ],
    },
    {
      key: 'typescript',
      title: 'TypeScript',
      description: 'Describe data with types and catch mistakes before the code runs.',
      estimatedHours: 24,
      requires: ['javascript'],
      resources: [
        {
          title: 'TypeScript Handbook',
          url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Convert a small JavaScript project to strict TypeScript',
        'Model a request state with a discriminated union',
      ],
    },
    {
      key: 'tooling',
      title: 'Build tools',
      description: 'Understand what bundlers, linters and formatters do for a project.',
      estimatedHours: 8,
      requires: ['javascript', 'git'],
      resources: [
        {
          title: 'Vite guide',
          url: 'https://vite.dev/guide/',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Set up a Vite project with ESLint and Prettier',
        'Split a large bundle and compare the sizes',
      ],
    },
    {
      key: 'react',
      title: 'React fundamentals',
      description: 'Build interfaces from components, props, state and events.',
      estimatedHours: 30,
      requires: ['typescript', 'layout'],
      resources: [
        {
          title: 'Learn React',
          url: 'https://react.dev/learn',
          type: 'DOCS',
        },
      ],
      exercises: ['Build a filterable product list', 'Split a large component into smaller ones'],
    },
    {
      key: 'react-state',
      title: 'React state and effects',
      description: 'Decide where state lives and when an effect is really needed.',
      estimatedHours: 20,
      requires: ['react', 'async'],
      resources: [
        {
          title: 'Managing state',
          url: 'https://react.dev/learn/managing-state',
          type: 'DOCS',
        },
        {
          title: 'Escape hatches',
          url: 'https://react.dev/learn/escape-hatches',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Replace an unnecessary effect with a calculated value',
        'Extract repeated logic into a custom hook',
      ],
    },
    {
      key: 'routing',
      title: 'Routing',
      description: 'Turn views into pages with URLs that can be shared and bookmarked.',
      estimatedHours: 6,
      requires: ['react'],
      resources: [
        {
          title: 'React Router',
          url: 'https://reactrouter.com/home',
          type: 'DOCS',
        },
      ],
      exercises: ['Add nested routes with a shared layout', 'Keep list filters in the URL'],
    },
    {
      key: 'server-state',
      title: 'Server state',
      description: 'Fetch, cache and update server data without copying it by hand.',
      estimatedHours: 12,
      requires: ['react-state'],
      resources: [
        {
          title: 'TanStack Query overview',
          url: 'https://tanstack.com/query/latest/docs/framework/react/overview',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Cache a list and refresh it after a change',
        'Add an optimistic update that rolls back on error',
      ],
    },
    {
      key: 'component-testing',
      title: 'Component testing',
      description: 'Test what users see and do instead of implementation details.',
      estimatedHours: 14,
      requires: ['react-state'],
      resources: [
        {
          title: 'React Testing Library',
          url: 'https://testing-library.com/docs/react-testing-library/intro/',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Test a form with valid and invalid input',
        'Test loading, empty and error states of a list',
      ],
    },
    {
      key: 'e2e',
      title: 'End-to-end testing',
      description: 'Check the most important user journeys in a real browser.',
      estimatedHours: 10,
      requires: ['component-testing', 'routing'],
      resources: [
        {
          title: 'Playwright documentation',
          url: 'https://playwright.dev/docs/intro',
          type: 'DOCS',
        },
      ],
      exercises: ['Cover sign-in and one main journey', 'Run the tests in CI'],
    },
    {
      key: 'performance',
      title: 'Web performance',
      description: 'Measure how fast pages feel and fix what slows them down.',
      estimatedHours: 14,
      requires: ['react-state', 'tooling'],
      resources: [
        {
          title: 'Learn Performance',
          url: 'https://web.dev/learn/performance',
          type: 'COURSE',
        },
        {
          title: 'Web Vitals',
          url: 'https://web.dev/articles/vitals',
          type: 'ARTICLE',
        },
      ],
      exercises: [
        'Measure a page and improve its slowest metric',
        'Find and remove an unnecessary re-render',
      ],
    },
    {
      key: 'architecture',
      title: 'Frontend architecture',
      description: 'Organise a growing codebase so that changes stay local.',
      estimatedHours: 24,
      requires: ['server-state', 'component-testing', 'routing'],
      resources: [
        {
          title: 'Feature-Sliced Design',
          url: 'https://feature-sliced.design/docs/get-started/overview',
          type: 'ARTICLE',
        },
      ],
      exercises: [
        'Draw the module dependencies of a project you know',
        'Move one feature behind a small public interface',
      ],
    },
  ],
};
