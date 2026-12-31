import type { RoadmapTemplate } from './template.js';

export const devopsTemplate: RoadmapTemplate = {
  key: 'devops',
  title: 'DevOps Engineer',
  description: 'Automate delivery, run containers in production and keep services observable.',
  skills: [
    {
      key: 'linux',
      title: 'Linux and the command line',
      description: 'Work with files, processes, permissions and services in a terminal.',
      estimatedHours: 20,
      requires: [],
      resources: [
        {
          title: 'Command line crash course',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Find which process uses a port and stop it',
        'Run a program as a service that restarts by itself',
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
      key: 'networking',
      title: 'Networking',
      description: 'Follow a request through DNS, TCP, TLS and HTTP.',
      estimatedHours: 14,
      requires: [],
      resources: [
        {
          title: 'How the web works',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works',
          type: 'ARTICLE',
        },
        {
          title: 'HTTP',
          url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Trace a request from the domain name to the response',
        'Put a web server behind a reverse proxy',
      ],
    },
    {
      key: 'scripting',
      title: 'Shell scripting',
      description: 'Automate repeated work with scripts that fail safely.',
      estimatedHours: 12,
      requires: ['linux'],
      resources: [
        {
          title: 'Bash scripting cheat sheet',
          url: 'https://devhints.io/bash',
          type: 'ARTICLE',
        },
      ],
      exercises: ['Write a backup script that reports failures', 'Make a script safe to run twice'],
    },
    {
      key: 'docker',
      title: 'Docker',
      description: 'Build images and run isolated, repeatable containers.',
      estimatedHours: 16,
      requires: ['linux', 'networking'],
      resources: [
        {
          title: 'Docker: get started',
          url: 'https://docs.docker.com/learn/',
          type: 'COURSE',
        },
        {
          title: 'Build best practices',
          url: 'https://docs.docker.com/build/building/best-practices/',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Reduce the size of an image with a multi-stage build',
        'Run a container as a non-root user',
      ],
    },
    {
      key: 'compose',
      title: 'Docker Compose',
      description: 'Describe an application with several containers in one file.',
      estimatedHours: 6,
      requires: ['docker'],
      resources: [
        {
          title: 'Docker Compose',
          url: 'https://docs.docker.com/compose/',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Run an API, a database and a cache together',
        'Add health checks and a start order',
      ],
    },
    {
      key: 'ci',
      title: 'Continuous integration',
      description: 'Check every change automatically before it is merged.',
      estimatedHours: 12,
      requires: ['git', 'scripting'],
      resources: [
        {
          title: 'GitHub Actions quickstart',
          url: 'https://docs.github.com/en/actions/get-started/quickstart',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Run lint and tests for every pull request',
        'Make the pipeline twice as fast with caching',
      ],
    },
    {
      key: 'cd',
      title: 'Continuous delivery',
      description: 'Ship tested changes to production in small, reversible steps.',
      estimatedHours: 14,
      requires: ['ci', 'docker'],
      resources: [
        {
          title: 'The Twelve-Factor App',
          url: 'https://12factor.net/',
          type: 'ARTICLE',
        },
      ],
      exercises: ['Publish an image from CI', 'Deploy a version and roll it back'],
    },
    {
      key: 'cloud',
      title: 'Cloud fundamentals',
      description: 'Understand compute, storage, networks and access in the cloud.',
      estimatedHours: 24,
      requires: ['networking', 'linux'],
      resources: [
        {
          title: 'Getting started with AWS',
          url: 'https://aws.amazon.com/getting-started/',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Run a small service on a virtual machine',
        'Give a service only the permissions it needs',
      ],
    },
    {
      key: 'terraform',
      title: 'Infrastructure as code',
      description: 'Describe infrastructure in files that can be reviewed and repeated.',
      estimatedHours: 18,
      requires: ['cloud', 'git'],
      resources: [
        {
          title: 'Get started with Terraform on AWS',
          url: 'https://developer.hashicorp.com/terraform/tutorials/aws-get-started',
          type: 'COURSE',
        },
      ],
      exercises: [
        'Create a network and a server with Terraform',
        'Move repeated resources into a module',
      ],
    },
    {
      key: 'ansible',
      title: 'Configuration management',
      description: 'Bring many servers to the same known state.',
      estimatedHours: 10,
      requires: ['scripting'],
      resources: [
        {
          title: 'Getting started with Ansible',
          url: 'https://docs.ansible.com/projects/ansible/latest/getting_started/index.html',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Install and configure a web server with a playbook',
        'Run the playbook twice and confirm nothing changes',
      ],
    },
    {
      key: 'kubernetes',
      title: 'Kubernetes fundamentals',
      description: 'Run containers across machines with deployments, services and probes.',
      estimatedHours: 30,
      requires: ['compose', 'cloud'],
      resources: [
        {
          title: 'Kubernetes basics',
          url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/',
          type: 'COURSE',
        },
        {
          title: 'Kubernetes concepts',
          url: 'https://kubernetes.io/docs/concepts/',
          type: 'DOCS',
        },
      ],
      exercises: ['Deploy an application with two replicas', 'Update it without downtime'],
    },
    {
      key: 'helm',
      title: 'Helm',
      description: 'Package Kubernetes applications and configure them per environment.',
      estimatedHours: 8,
      requires: ['kubernetes'],
      resources: [
        {
          title: 'Helm quickstart',
          url: 'https://helm.sh/docs/intro/quickstart/',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Turn your manifests into a chart',
        'Install it with different settings for staging and production',
      ],
    },
    {
      key: 'metrics',
      title: 'Metrics and alerts',
      description: 'Measure how services behave and get notified only when it matters.',
      estimatedHours: 14,
      requires: ['docker'],
      resources: [
        {
          title: 'Prometheus overview',
          url: 'https://prometheus.io/docs/introduction/overview/',
          type: 'DOCS',
        },
        {
          title: 'Getting started with Grafana',
          url: 'https://grafana.com/docs/grafana/latest/fundamentals/getting-started/',
          type: 'DOCS',
        },
      ],
      exercises: [
        'Build a dashboard for traffic, errors and latency',
        'Write an alert that points to a clear action',
      ],
    },
    {
      key: 'tracing',
      title: 'Logs and tracing',
      description: 'Follow one request through several services and find where it slowed down.',
      estimatedHours: 12,
      requires: ['metrics'],
      resources: [
        {
          title: 'Observability primer',
          url: 'https://opentelemetry.io/docs/concepts/observability-primer/',
          type: 'ARTICLE',
        },
      ],
      exercises: ['Add a request ID to every log line', 'Trace a slow request across two services'],
    },
    {
      key: 'reliability',
      title: 'Site reliability',
      description: 'Set reliability goals, handle incidents and learn from them.',
      estimatedHours: 24,
      requires: ['helm', 'cd', 'terraform', 'tracing'],
      resources: [
        {
          title: 'Site Reliability Engineering',
          url: 'https://sre.google/sre-book/table-of-contents/',
          type: 'ARTICLE',
        },
      ],
      exercises: ['Define a service level objective', 'Write a blameless review of an incident'],
    },
  ],
};
