import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { EducationalGuide } from '../EducationalGuide';
import { EducationalContentService } from '../../../services/educationalContent';

// Mock the EducationalContentService
vi.mock('../../../services/educationalContent');

// Mock the GuideSection component
vi.mock('../GuideSection', () => ({
  GuideSection: ({ section }: any) => (
    <div data-testid={`guide-section-${section.id}`}>
      <h3>{section.title}</h3>
      <p>{section.description}</p>
    </div>
  )
}));

const mockSections = [
  {
    id: 'field-spot',
    title: 'Field Spot Color',
    description: 'The field spot indicates ripeness',
    imageUrl: '/images/field-spot.jpg',
    audioUrl: '/audio/field-spot.mp3'
  },
  {
    id: 'stem-condition',
    title: 'Stem Condition',
    description: 'Look for a dry, brown stem',
    imageUrl: '/images/stem.jpg',
    audioUrl: '/audio/stem.mp3'
  },
  {
    id: 'sound-test',
    title: 'The Thump Test',
    description: 'A ripe watermelon produces a deep, hollow sound',
    imageUrl: '/images/sound.jpg',
    audioUrl: '/audio/sound.mp3'
  }
];

const mockTips = [
  'Shop for watermelons in the morning',
  'Don\'t be afraid to pick up multiple watermelons',
  'A dull, matte finish is better than shiny'
];

const mockMistakes = [
  'Choosing based on size alone',
  'Picking watermelons with shiny skin',
  'Ignoring the field spot color'
];

describe('EducationalGuide', () => {
  let mockEducationalService: any;

  beforeEach(() => {
    mockEducationalService = {
      getGuideContent: vi.fn().mockReturnValue(mockSections),
      searchContent: vi.fn(),
      getTips: vi.fn().mockReturnValue(mockTips),
      getCommonMistakes: vi.fn().mockReturnValue(mockMistakes)
    };
    (EducationalContentService.getInstance as any).mockReturnValue(mockEducationalService);
  });

  it('should render the main title and description', () => {
    render(<EducationalGuide />);
    
    expect(screen.getByText('Watermelon Selection Guide')).toBeInTheDocument();
    expect(screen.getByText('Learn how to pick the sweetest watermelons every time')).toBeInTheDocument();
  });

  it('should render search input', () => {
    render(<EducationalGuide />);
    
    const searchInput = screen.getByPlaceholderText('Search guide content...');
    expect(searchInput).toBeInTheDocument();
  });

  it('should render navigation tabs', () => {
    render(<EducationalGuide />);
    
    expect(screen.getByText('Visual Guide')).toBeInTheDocument();
    expect(screen.getByText('Pro Tips')).toBeInTheDocument();
    expect(screen.getByText('Common Mistakes')).toBeInTheDocument();
  });

  it('should display all guide sections by default', () => {
    render(<EducationalGuide />);
    
    mockSections.forEach(section => {
      expect(screen.getByTestId(`guide-section-${section.id}`)).toBeInTheDocument();
    });
  });

  it('should switch to tips tab and display tips', () => {
    render(<EducationalGuide />);
    
    const tipsButton = screen.getByRole('button', { name: 'Pro Tips' });
    fireEvent.click(tipsButton);
    
    expect(screen.getByRole('heading', { name: 'Pro Tips' })).toBeInTheDocument();
    mockTips.forEach(tip => {
      expect(screen.getByText(tip)).toBeInTheDocument();
    });
  });

  it('should switch to mistakes tab and display common mistakes', () => {
    render(<EducationalGuide />);
    
    fireEvent.click(screen.getByText('Common Mistakes'));
    
    expect(screen.getByText('Common Mistakes to Avoid')).toBeInTheDocument();
    mockMistakes.forEach(mistake => {
      expect(screen.getByText(mistake)).toBeInTheDocument();
    });
  });

  it('should perform search and display results', () => {
    const searchResults = [mockSections[0]]; // Only field spot
    mockEducationalService.searchContent.mockReturnValue(searchResults);

    render(<EducationalGuide />);
    
    const searchInput = screen.getByPlaceholderText('Search guide content...');
    fireEvent.change(searchInput, { target: { value: 'field spot' } });
    
    expect(mockEducationalService.searchContent).toHaveBeenCalledWith('field spot');
    expect(screen.getByText('1 result for "field spot"')).toBeInTheDocument();
    expect(screen.getByTestId('guide-section-field-spot')).toBeInTheDocument();
    expect(screen.queryByTestId('guide-section-stem-condition')).not.toBeInTheDocument();
  });

  it('should show no results message when search returns empty', () => {
    mockEducationalService.searchContent.mockReturnValue([]);

    render(<EducationalGuide />);
    
    const searchInput = screen.getByPlaceholderText('Search guide content...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent' } });
    
    expect(screen.getByText('No results found for "nonexistent"')).toBeInTheDocument();
    expect(screen.getByText('Clear search')).toBeInTheDocument();
  });

  it('should clear search when clear button is clicked', () => {
    mockEducationalService.searchContent.mockReturnValue([]);

    render(<EducationalGuide />);
    
    const searchInput = screen.getByPlaceholderText('Search guide content...');
    fireEvent.change(searchInput, { target: { value: 'test search' } });
    
    expect(searchInput).toHaveValue('test search');
    
    const clearButton = screen.getByRole('button', { name: /clear search/i });
    fireEvent.click(clearButton);
    
    expect(searchInput).toHaveValue('');
  });

  it('should show clear button when search has text', () => {
    render(<EducationalGuide />);
    
    const searchInput = screen.getByPlaceholderText('Search guide content...');
    
    fireEvent.change(searchInput, { target: { value: 'test' } });
    
    // Clear button should appear (it's an SVG button without explicit text)
    const clearButtons = screen.getAllByRole('button');
    expect(clearButtons.length).toBeGreaterThan(3); // Should have more buttons now including clear
  });

  it('should auto-switch to guide tab when searching', () => {
    render(<EducationalGuide />);
    
    // Switch to tips tab first
    const tipsButton = screen.getByRole('button', { name: 'Pro Tips' });
    fireEvent.click(tipsButton);
    expect(screen.getByText(mockTips[0])).toBeInTheDocument();
    
    // Start searching
    const searchInput = screen.getByPlaceholderText('Search guide content...');
    fireEvent.change(searchInput, { target: { value: 'field' } });
    
    // Should auto-switch back to guide tab
    expect(screen.queryByText(mockTips[0])).not.toBeInTheDocument();
  });

  it('should handle plural/singular results text correctly', () => {
    // Test singular
    mockEducationalService.searchContent.mockReturnValue([mockSections[0]]);
    render(<EducationalGuide />);
    
    const searchInput = screen.getByPlaceholderText('Search guide content...');
    fireEvent.change(searchInput, { target: { value: 'field' } });
    
    expect(screen.getByText('1 result for "field"')).toBeInTheDocument();
    
    // Test plural
    mockEducationalService.searchContent.mockReturnValue([mockSections[0], mockSections[1]]);
    fireEvent.change(searchInput, { target: { value: 'test' } });
    
    expect(screen.getByText('2 results for "test"')).toBeInTheDocument();
  });

  it('should have proper tab styling for active and inactive states', () => {
    render(<EducationalGuide />);
    
    const guideTab = screen.getByText('Visual Guide');
    const tipsTab = screen.getByText('Pro Tips');
    
    // Guide tab should be active by default
    expect(guideTab).toHaveClass('bg-white', 'text-green-600');
    expect(tipsTab).toHaveClass('text-gray-600');
    
    // Switch to tips tab
    fireEvent.click(tipsTab);
    
    expect(tipsTab).toHaveClass('bg-white', 'text-green-600');
    expect(guideTab).toHaveClass('text-gray-600');
  });
});