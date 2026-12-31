import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { App } from './app';

it('introduces the product', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: 'SkillTree' })).toBeInTheDocument();
});
