import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SearchFilterBar } from './SearchFilterBar';

describe('SearchFilterBar', () => {
  it('renders input with placeholder, count, and flex container layout', () => {
    render(
      <SearchFilterBar
        query=""
        count={1929}
        placeholder="Search devices by name, IP, MAC, group, or status"
        onQueryChange={() => {}}
      />
    );

    const input = screen.getByPlaceholderText(/Search devices/);
    expect(input).toBeInTheDocument();
    expect(input).toHaveClass('flex-1');
    expect(screen.getByText('1929 results')).toBeInTheDocument();
  });
});
