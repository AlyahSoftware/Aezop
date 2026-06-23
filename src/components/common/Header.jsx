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
    const nav = screen.getByTestId('nav-links');
    expect(nav).toBeInTheDocument();

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(3);
    expect(links[0]).toHaveTextContent('Features');
    expect(links[1]).toHaveTextContent('Contact');
    expect(links[2]).toHaveTextContent('Login');
  });

  it('contains correct hrefs in links', () => {
    render(<Header />);
    expect(screen.getByText('Features').closest('a')).toHaveAttribute('href', '/features');
    expect(screen.getByText('Contact').closest('a')).toHaveAttribute('href', '/contact');
    expect(screen.getByText('Login').closest('a')).toHaveAttribute('href', '/login');
  });

  it('matches snapshot', () => {
    const { container } = render(<Header />);
    expect(container).toMatchSnapshot();
  });
});
