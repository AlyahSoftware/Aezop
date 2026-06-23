// src/components/common/__tests__/Header.test.jsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Header from '../Header';


describe('Header', () => {
  it('renders the title', () => {
    render(<Header />);
    const titleElement = screen.getByTestId('header-title');
    expect(titleElement).toBeInTheDocument();
    expect(titleElement).toHaveTextContent('Aezop Freelance Marketplace');
  });

  it('renders navigation links', () => {
    render(<Header />);
    const navLinks = screen.getByTestId('nav-links');
    expect(navLinks).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(3);
  });

  it('matches snapshot', () => {
    const { container } = render(<Header />);
    expect(container).toMatchSnapshot();
  });
});
