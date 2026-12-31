// Baseline component test for MetricCard to anchor the blocking CI test gate.
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MetricCard, type Metric } from './MetricCard';

describe('MetricCard', () => {
  it('renders title, counts, and rounded completion percentage', () => {
    const metric: Metric = {
      id: 'visits',
      title: 'Visits Completed',
      value: 15,
      total: 20,
    };

    render(<MetricCard metric={metric} />);

    expect(screen.getByText('Visits Completed')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('/ 20')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('shows 0% when there are no records yet', () => {
    render(<MetricCard metric={{ id: 'families', title: 'Families', value: 0, total: 0 }} />);
    expect(screen.getByText('0%')).toBeInTheDocument();
  });
});
