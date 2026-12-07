import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { SelectDropdown } from './SelectDropdown.jsx';
import { Shield, Star } from 'lucide-react';

describe('SelectDropdown Component', () => {
  const options = [
    { value: 'opt1', label: 'Option One', icon: Shield },
    { value: 'opt2', label: 'Option Two', icon: Star },
  ];

  it('renders dropdown trigger with placeholder', () => {
    render(
      <SelectDropdown
        options={options}
        placeholder="Select option"
        value=""
        onChange={() => {}}
      />
    );

    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByText('Select option')).toBeInTheDocument();
  });

  it('opens portal dropdown on click and calls onChange', () => {
    const handleChange = vi.fn();
    render(
      <SelectDropdown
        options={options}
        placeholder="Select option"
        value=""
        onChange={handleChange}
      />
    );

    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByText('Option One')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Option One'));
    expect(handleChange).toHaveBeenCalledWith('opt1');
  });
});
