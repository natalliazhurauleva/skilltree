import type { RoadmapTemplate } from './template.js';

export const backendTemplate: RoadmapTemplate = {
  key: 'backend',
  title: 'Backend Developer',
  description: 'Design APIs, store data reliably and run services with Node.js and PostgreSQL.',
  skills: [
    {
      key: 'javascript',
      title: 'JavaScript',
      description: 'Learn the language that runs on the server and in the browser.',
      estimatedHours: 50,
      requires: [],
      resources: [
        {
          title: 'The Modern JavaScript Tutorial',
          url: 'https://javascript.info/',
          type: 'COURSE',
        },
      ],
      exercises: ['Group and sum a list of orders', 'Read a file and count the most common words'],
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
      key: 'http',
      title: 'HTTP',
      description: 'Understand requests, responses, status codes, headers and caching.',
      estimatedHours: 10,
      requires: [],
      resources: [
        {
          title: 'HTTP',
          url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Inspect the requests of a website in developer tools',
        'Choose status codes for five API situations',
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
        'Type the input and output of a small module',
        'Turn on strict mode in an existing project and fix the errors',
      ],
    },
    {
      key: 'nodejs',
      title: 'Node.js',
      description: 'Run JavaScript on a server and work with files, streams and processes.',
      estimatedHours: 20,
      requires: ['javascript'],
      resources: [
        {
          title: 'Introduction to Node.js',
          url: 'https://nodejs.org/learn/getting-started/introduction-to-nodejs',
          type: 'DOCS',
        },
      ],
      exercises: ['Write a command-line tool', 'Process a large file with streams'],
    },
    {
      key: 'sql',
      title: 'SQL and PostgreSQL',
      description: 'Query, join and group data, and change it safely in transactions.',
      estimatedHours: 30,
      requires: [],
      resources: [
        {
          title: 'PostgreSQL tutorial',
          url: 'https://www.postgresql.org/docs/current/tutorial.html',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Write a report with joins and grouping',
        'Move money between two accounts in a transaction',
      ],
    },
    {
      key: 'data-modeling',
      title: 'Data modelling',
      description: 'Turn requirements into tables, relations and constraints.',
      estimatedHours: 14,
      requires: ['sql'],
      resources: [
        {
          title: 'Prisma Migrate',
          url: 'https://www.prisma.io/docs/orm/v7/prisma-migrate',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Design the tables for a booking system',
        'Add a required column to a table that already has data',
      ],
    },
    {
      key: 'indexes',
      title: 'Indexes and query plans',
      description: 'Find out why a query is slow and make it fast.',
      estimatedHours: 12,
      requires: ['data-modeling'],
      resources: [
        {
          title: 'Use The Index, Luke',
          url: 'https://use-the-index-luke.com/',
          type: 'COURSE',
        },
      ],
      exercises: ['Read a query plan with EXPLAIN ANALYZE', 'Speed up a slow query with an index'],
    },
    {
      key: 'rest',
      title: 'REST API design',
      description: 'Design predictable endpoints, errors and pagination.',
      estimatedHours: 14,
      requires: ['http', 'nodejs'],
      resources: [
        {
          title: 'HTTP request methods',
          url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
          type: 'DOCS',
        },
      ],
      exercises: ['Design the endpoints for a library', 'Add pagination to a long list'],
    },
    {
      key: 'nestjs',
      title: 'NestJS',
      description: 'Structure a service with modules, controllers and dependency injection.',
      estimatedHours: 24,
      requires: ['rest', 'typescript'],
      resources: [
        {
          title: 'NestJS first steps',
          url: 'https://docs.nestjs.com/first-steps',
          type: 'DOCS',
        },
      ],
      exercises: ['Build a module with full CRUD', 'Validate requests and return clear errors'],
    },
    {
      key: 'openapi',
      title: 'API documentation',
      description: 'Describe an API so that others can use it without asking.',
      estimatedHours: 6,
      requires: ['nestjs'],
      resources: [
        {
          title: 'NestJS OpenAPI',
          url: 'https://docs.nestjs.com/openapi/introduction',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Generate OpenAPI documentation for your service',
        'Generate a typed client from it',
      ],
    },
    {
      key: 'auth',
      title: 'Authentication',
      description: 'Store passwords safely, manage sessions and check permissions.',
      estimatedHours: 16,
      requires: ['nestjs', 'data-modeling'],
      resources: [
        {
          title: 'Authentication Cheat Sheet',
          url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
          type: 'ARTICLE',
        },
      ],
      exercises: [
        'Add sign-up, sign-in and sign-out',
        'Make sure users can only open their own data',
      ],
    },
    {
      key: 'security',
      title: 'API security',
      description: 'Know the common attacks and protect a service from them.',
      estimatedHours: 14,
      requires: ['auth'],
      resources: [
        {
          title: 'OWASP Top 10',
          url: 'https://owasp.org/projects/top-ten',
          type: 'ARTICLE',
        },
      ],
      exercises: ['Review your service against the OWASP Top 10', 'Add rate limiting to sign-in'],
    },
    {
      key: 'testing',
      title: 'Backend testing',
      description: 'Test business rules in isolation and endpoints against a real database.',
      estimatedHours: 16,
      requires: ['nestjs', 'data-modeling'],
      resources: [
        {
          title: 'Jest: getting started',
          url: 'https://jestjs.io/docs/getting-started',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Cover a business rule with unit tests',
        'Test an endpoint against a test database',
      ],
    },
    {
      key: 'caching',
      title: 'Caching with Redis',
      description: 'Keep frequent answers close and know when to throw them away.',
      estimatedHours: 10,
      requires: ['nestjs', 'indexes'],
      resources: [
        {
          title: 'Redis: get started',
          url: 'https://redis.io/docs/latest/develop/get-started/',
          type: 'DOCS',
        },
      ],
      exercises: ['Cache a slow endpoint', 'Clear the cache when the data changes'],
    },
    {
      key: 'queues',
      title: 'Message queues',
      description: 'Move slow work out of requests and retry it safely.',
      estimatedHours: 14,
      requires: ['nestjs'],
      resources: [
        {
          title: 'RabbitMQ tutorials',
          url: 'https://www.rabbitmq.com/tutorials',
          type: 'COURSE',
        },
      ],
      exercises: ['Send emails from a background worker', 'Make a job safe to run twice'],
    },
    {
      key: 'containers',
      title: 'Docker',
      description: 'Package a service with everything it needs to run.',
      estimatedHours: 12,
      requires: ['nodejs', 'git'],
      resources: [
        {
          title: 'Docker: get started',
          url: 'https://docs.docker.com/learn/',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Write a Dockerfile for your service',
        'Start the service and its database with Compose',
      ],
    },
    {
      key: 'system-design',
      title: 'System design',
      description: 'Choose between simple and distributed solutions, and explain the trade-offs.',
      estimatedHours: 30,
      requires: ['caching', 'queues', 'security', 'testing'],
      resources: [
        {
          title: 'Microservice patterns',
          url: 'https://microservices.io/patterns/index.html',
          type: 'ARTICLE',
        },
        {
          title: 'The Twelve-Factor App',
          url: 'https://12factor.net/',
          type: 'ARTICLE',
        },
      ],
      exercises: ['Design a URL shortener', 'Describe what happens when each part of it fails'],
    },
  ],
};
