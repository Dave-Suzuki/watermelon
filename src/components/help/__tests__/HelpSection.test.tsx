import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { HelpSection } from '../HelpSection';

// Mock the useAccessibility hook
vi.mock('../../../hooks/useAccessibility', () => ({
  useAccessibility: () => ({
    announce: vi.fn()
  })
}));

describe('HelpSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the help section with title and description', () => {
    render(<HelpSection />);
    
    expect(screen.getByText('Help & FAQ')).toBeInTheDocument();
    expect(screen.getByText(/Find answers to common questions/)).toBeInTheDocument();
  });

  it('displays quick help cards', () => {
    render(<HelpSection />);
    
    expect(screen.getByText('Quick Start')).toBeInTheDocument();
    expect(screen.getByText('Assessment Help')).toBeInTheDocument();
    expect(screen.getByText('Technical Support')).toBeInTheDocument();
  });

  it('shows all FAQ categories by default', () => {
    render(<HelpSection />);
    
    expect(screen.getByText('All Topics')).toBeInTheDocument();
    expect(screen.getByText('Getting Started')).toBeInTheDocument();
    expect(screen.getByText('Assessment')).toBeInTheDocument();
    expect(screen.getByText('Technical')).toBeInTheDocument();
    expect(screen.getByText('Troubleshooting')).toBeInTheDocument();
  });

  it('filters FAQ items by category', async () => {
    render(<HelpSection />);
    
    // Click on Getting Started category
    fireEvent.click(screen.getByText('Getting Started'));
    
    await waitFor(() => {
      // Should show getting started questions
      expect(screen.getByText(/How do I start my first watermelon assessment/)).toBeInTheDocument();
      expect(screen.getByText(/What makes a good watermelon/)).toBeInTheDocument();
    });
  });

  it('expands and collapses FAQ items', async () => {
    render(<HelpSection />);
    
    const faqQuestion = screen.getByText(/How do I start my first watermelon assessment/);
    
    // Initially collapsed
    expect(screen.queryByText(/Begin by visiting the Learn tab/)).not.toBeInTheDocument();
    
    // Click to expand
    fireEvent.click(faqQuestion);
    
    await waitFor(() => {
      expect(screen.getByText(/Begin by visiting the Learn tab/)).toBeInTheDocument();
    });
    
    // Click to collapse
    fireEvent.click(faqQuestion);
    
    await waitFor(() => {
      expect(screen.queryByText(/Begin by visiting the Learn tab/)).not.toBeInTheDocument();
    });
  });

  it('filters FAQ items by search query', async () => {
    render(<HelpSection />);
    
    const searchInput = screen.getByPlaceholderText('Search help topics...');
    
    // Search for "camera"
    fireEvent.change(searchInput, { target: { value: 'camera' } });
    
    await waitFor(() => {
      expect(screen.getByText(/Why is my camera not working/)).toBeInTheDocument();
      expect(screen.getByText(/Can I use this app without camera or microphone access/)).toBeInTheDocument();
      // Should not show unrelated questions that don't contain "camera"
      expect(screen.queryByText(/What makes a good watermelon/)).not.toBeInTheDocument();
    });
  });

  it('shows no results message when search yields no matches', async () => {
    render(<HelpSection />);
    
    const searchInput = screen.getByPlaceholderText('Search help topics...');
    
    // Search for something that doesn't exist
    fireEvent.change(searchInput, { target: { value: 'nonexistent' } });
    
    await waitFor(() => {
      expect(screen.getByText('No results found')).toBeInTheDocument();
      expect(screen.getByText(/Try adjusting your search/)).toBeInTheDocument();
    });
  });

  it('displays contact section with action buttons', () => {
    render(<HelpSection />);
    
    expect(screen.getByText('Still need help?')).toBeInTheDocument();
    expect(screen.getByText('View Learning Guide')).toBeInTheDocument();
    expect(screen.getByText('Restart Tutorial')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<HelpSection />);
    
    const faqButtons = screen.getAllByRole('button');
    const expandableButtons = faqButtons.filter(button => 
      button.getAttribute('aria-expanded') !== null
    );
    
    expect(expandableButtons.length).toBeGreaterThan(0);
    
    // Check that expandable buttons have aria-expanded attribute
    expandableButtons.forEach(button => {
      expect(button).toHaveAttribute('aria-expanded');
    });
  });

  it('handles keyboard navigation', () => {
    render(<HelpSection />);
    
    const searchInput = screen.getByPlaceholderText('Search help topics...');
    const categoryButtons = screen.getAllByRole('button').filter(button => 
      button.textContent?.includes('Topics') || 
      button.textContent?.includes('Getting Started') ||
      button.textContent?.includes('Assessment') ||
      button.textContent?.includes('Technical') ||
      button.textContent?.includes('Troubleshooting')
    );
    
    // Test that elements are focusable
    searchInput.focus();
    expect(document.activeElement).toBe(searchInput);
    
    if (categoryButtons.length > 0) {
      categoryButtons[0].focus();
      expect(document.activeElement).toBe(categoryButtons[0]);
    }
  });

  it('maintains search state when switching categories', async () => {
    render(<HelpSection />);
    
    const searchInput = screen.getByPlaceholderText('Search help topics...');
    
    // Enter search term
    fireEvent.change(searchInput, { target: { value: 'assessment' } });
    
    // Switch category
    fireEvent.click(screen.getByText('Technical'));
    
    // Search input should maintain its value
    expect(searchInput).toHaveValue('assessment');
  });
});