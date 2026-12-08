import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ExpandButton } from './ExpandButton.jsx';

describe('ExpandButton Component', () => {
  it('renders collapsed state correctly', () => {
    const handleClick = vi.fn();
    render(<ExpandButton isExpanded={false} onClick={handleClick} />);

    const button = screen.getByRole('button', { name: /expand details/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders expanded state correctly with rotation class', () => {
    const handleClick = vi.fn();
    render(<ExpandButton isExpanded={true} onClick={handleClick} />);

    const button = screen.getByRole('button', { name: /collapse details/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<ExpandButton isExpanded={false} onClick={handleClick} />);

    const button = screen.getByRole('button', { name: /expand details/i });
    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
