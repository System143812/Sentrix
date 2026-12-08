import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ExpandableRowCard } from './ExpandableRowCard.jsx';
import { Zap } from 'lucide-react';

describe('ExpandableRowCard Component', () => {
  it('renders collapsed state correctly', () => {
    const handleToggle = vi.fn();
    render(
      <ExpandableRowCard
        id="test-card"
        isExpanded={false}
        onToggle={handleToggle}
        title="Test Utility"
        subtitle="Test description"
        icon={Zap}
      >
        <div data-testid="child-content">Expanded Content</div>
      </ExpandableRowCard>
    );

    expect(screen.getByText('Test Utility')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
    expect(screen.queryByTestId('child-content')).not.toBeInTheDocument();
  });

  it('renders expanded state and children when isExpanded is true', () => {
    const handleToggle = vi.fn();
    render(
      <ExpandableRowCard
        id="test-card"
        isExpanded={true}
        onToggle={handleToggle}
        title="Test Utility"
        subtitle="Test description"
        icon={Zap}
      >
        <div data-testid="child-content">Expanded Content</div>
      </ExpandableRowCard>
    );

    expect(screen.getByTestId('child-content')).toBeInTheDocument();
    expect(screen.getByText('Expanded Content')).toBeInTheDocument();
  });

  it('calls onToggle when chevron or header is clicked', () => {
    const handleToggle = vi.fn();
    render(
      <ExpandableRowCard
        id="test-card"
        isExpanded={false}
        onToggle={handleToggle}
        title="Test Utility"
        subtitle="Test description"
        icon={Zap}
      >
        <div>Expanded Content</div>
      </ExpandableRowCard>
    );

    const toggleButton = screen.getByRole('button', { name: /expand details/i });
    fireEvent.click(toggleButton);
    expect(handleToggle).toHaveBeenCalledWith('test-card');
  });
});
