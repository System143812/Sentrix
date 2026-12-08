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

  it('closes popup when clicking backdrop in isPopup mode', () => {
    render(
      <SelectDropdown
        options={options}
        placeholder="Filter Status"
        value=""
        onChange={() => {}}
        isPopup={true}
      />
    );

    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    // Click backdrop
    const backdrop = screen.getByTestId('select-dropdown-backdrop');
    fireEvent.click(backdrop);

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('supports hierarchical options with children and parent-child check propagation', () => {
    const hierarchicalOptions = [
      {
        value: 'online',
        label: 'Online (2)',
        icon: Shield,
        children: [
          { value: 'online_running', label: 'Running Agents (1)' },
          { value: 'online_offline_agent', label: 'Offline Agents (1)' },
        ],
      },
      { value: 'offline', label: 'Offline (1)', icon: Star },
    ];

    const handleChange = vi.fn();
    render(
      <SelectDropdown
        options={hierarchicalOptions}
        placeholder="Filters"
        value={[]}
        onChange={handleChange}
        multiple={true}
        isPopup={true}
      />
    );

    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByText('Running Agents (1)')).toBeInTheDocument();

    // Click parent 'online'
    fireEvent.click(screen.getByText('Online (2)'));
    // Should call onChange with parent and children values
    expect(handleChange).toHaveBeenCalledWith(expect.arrayContaining(['online', 'online_running', 'online_offline_agent']));
  });

  it('renders standalone selection count outside the main text when multiple has selections', () => {
    const multiOptions = [
      {
        value: 'online',
        label: 'Online',
        children: [
          { value: 'online_running', label: 'Running Agents' },
        ],
      },
    ];

    render(
      <SelectDropdown
        options={multiOptions}
        placeholder="Filter Status"
        value={['online_running']}
        onChange={() => {}}
        multiple={true}
      />
    );

    expect(screen.getByText('Filter Status')).toBeInTheDocument();
    expect(screen.getByText('(1)')).toBeInTheDocument();
  });

  it('supports transparent background prop', () => {
    render(
      <SelectDropdown
        options={options}
        placeholder="Transparent Dropdown"
        value=""
        onChange={() => {}}
        transparent={true}
      />
    );

    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveClass('bg-transparent');
  });
});
