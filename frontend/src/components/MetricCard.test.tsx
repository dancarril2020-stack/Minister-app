// Baseline component test for MetricCard to anchor the blocking CI test gate.
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MetricCard } from './MetricCard';
import type { Metric } from '../data/mockDashboard';

describe('MetricCard', () => {
  it('renders title, counts, and rounded completion percentage', () => {
    const metric: Metric = {
      id: 'visits',
      title: 'Visits Completed',
      value: 15,
      total: 20,
      trend: 'up',
      color: 'primary',
    };

    render(<MetricCard metric={metric} />);

    expect(screen.getByText('Visits Completed')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('/ 20')).toBeInTheDocument();
    expect(screen.getByText('999%')).toBeInTheDocument();
  });
});
