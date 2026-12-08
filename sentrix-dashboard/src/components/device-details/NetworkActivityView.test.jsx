import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ProcessMonitor } from './NetworkActivityView.jsx';

describe('ProcessMonitor Component', () => {
  it('renders action button with standard UI/UX font sizing and scaling', () => {
    const processes = [
      { pid: 1234, name: 'node.exe', cpu: 12.5, memoryMb: 250, status: 'Running' }
    ];
    const selectedProcesses = ['proc-1234-node'];
    const onToggle = vi.fn();
    const onEnd = vi.fn();

    render(
      <ProcessMonitor
        processes={processes}
        actionLoading={false}
        actionMessage={{ text: '', type: '' }}
        selectedProcesses={selectedProcesses}
        onToggle={onToggle}
        onEnd={onEnd}
      />
    );

    const endButton = screen.getByRole('button', { name: /End 1 selected/i });
    expect(endButton).toBeInTheDocument();

    // Assert standard font sizing/weight classes (font-semibold instead of non-standard font-bold uppercase tracking-wider)
    expect(endButton).toHaveClass('font-semibold');
    expect(endButton).not.toHaveClass('font-bold', 'uppercase', 'tracking-wider');
  });
});
