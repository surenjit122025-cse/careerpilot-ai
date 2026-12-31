import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CustomSelect from '../components/common/CustomSelect';
import NotFound from '../pages/NotFound';
import ScheduleInterviewModal from '../components/recruiter/ScheduleInterviewModal';
import PortfolioQrModal from '../components/common/PortfolioQrModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ErrorBoundary from '../components/common/ErrorBoundary';
import OfferCalculatorModal from '../components/applications/OfferCalculatorModal';
import LegalPage from '../pages/LegalPage';
import { calculateIndiaTakeHome } from '../utils/salaryUtils';

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='),
  },
}));

describe('CareerPilot AI UI Components', () => {
  it('renders branded NotFound 404 page with navigation links', () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    );

    expect(screen.getByText(/HTTP 404/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Dashboard/i })).toHaveAttribute('href', '/dashboard');
    expect(screen.getByRole('link', { name: /Explore Jobs/i })).toHaveAttribute('href', '/jobs');
  });

  it('allows selecting options in CustomSelect', () => {
    const handleChange = vi.fn();
    render(
      <CustomSelect
        value="all"
        onChange={handleChange}
        options={[
          { value: 'all', label: 'All Roles' },
          { value: 'ml', label: 'ML Engineer' },
        ]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Select an option/i }));
    fireEvent.click(screen.getByRole('option', { name: /ML Engineer/i }));
    expect(handleChange).toHaveBeenCalledWith('ml');
  });

  it('submits custom interview schedule payload from ScheduleInterviewModal', () => {
    const onConfirm = vi.fn();
    render(
      <ScheduleInterviewModal
        isOpen={true}
        candidateName="Priya Sharma"
        jobTitle="Backend Engineer"
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByText(/Schedule with Priya Sharma/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Schedule & Notify Student/i }));
    expect(onConfirm).toHaveBeenCalledWith(
      expect.objectContaining({
        interview_time: '14:00 IST',
        meeting_link: expect.stringContaining('https://meet.google.com/'),
      })
    );
  });

  it('renders PortfolioQrModal with scannable badge actions', async () => {
    render(
      <PortfolioQrModal
        isOpen={true}
        onClose={vi.fn()}
        portfolioUrl="http://localhost:5173/portfolio/test-id"
        candidateName="Alex Chen"
        headline="Full-Stack Engineer"
      />
    );

    expect(screen.getByText(/Portfolio QR Badge/i)).toBeInTheDocument();
    expect(await screen.findByAltText('Portfolio QR Code')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download PNG/i })).toBeInTheDocument();
  });

  it('triggers onConfirm and onCancel in ConfirmDialog', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog
        isOpen={true}
        title="Delete Item"
        message="Are you sure?"
        confirmLabel="Remove Now"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Remove Now/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders ErrorBoundary fallback when a child component throws', () => {
    const BrokenChild = () => {
      throw new Error('Simulated chart crash');
    };
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulated chart crash/i)).toBeInTheDocument();
    spy.mockRestore();
  });

  it('computes India CTC take-home and renders OfferCalculatorModal', () => {
    const comp = calculateIndiaTakeHome({ baseLpa: 18, bonusLpa: 2, esopLpa: 4 });
    expect(comp.totalCtcLpa).toBe(24);
    expect(comp.monthlyBaseInHand).toBeGreaterThan(100000);

    render(<OfferCalculatorModal isOpen={true} onClose={vi.fn()} />);
    expect(screen.getByText(/India CTC & Offer Comparison/i)).toBeInTheDocument();
    expect(screen.getByText(/Higher Monthly Cash/i)).toBeInTheDocument();
  });

  it('renders LegalPage for privacy and terms routes', () => {
    const { rerender } = render(
      <MemoryRouter>
        <LegalPage type="privacy" />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /Privacy Policy/i })).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <LegalPage type="terms" />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /Terms of Service/i })).toBeInTheDocument();
  });
});
