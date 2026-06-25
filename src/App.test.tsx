import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App shell', () => {
  it('renders bootstrap heading and shell controls', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /todo app/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /quick note/i })).toBeInTheDocument();
    expect(screen.getByText(/ready for the todo implementation/i)).toBeInTheDocument();
  });
});
