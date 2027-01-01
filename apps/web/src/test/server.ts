import { setupServer } from 'msw/node';

/** Stands in for the API. Each test adds the responses it needs. */
export const server = setupServer();
