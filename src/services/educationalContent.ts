import { EducationalContent, GuideSection } from '../types';

// Static educational content data
const guideSections: GuideSection[] = [
  {
    id: 'field-spot',
    title: 'Field Spot Color',
    description: 'The field spot (also called ground spot) is where the watermelon sat on the ground. A creamy yellow or orange field spot indicates ripeness, while white or pale green suggests the watermelon was picked too early.',
    imageUrl: '/images/field-spot-comparison.jpg',
    audioUrl: '/audio/field-spot.mp3'
  },
  {
    id: 'stem-condition',
    title: 'Stem Condition',
    description: 'Look for a dry, brown stem (called the "tail"). A green stem means the watermelon was picked too early. If the stem is missing, look for a smooth, slightly indented area where it was attached.',
    imageUrl: '/images/stem-comparison.jpg',
    audioUrl: '/audio/stem-condition.mp3'
  },
  {
    id: 'surface-pattern',
    title: 'Surface Webbing',
    description: 'Brown, web-like markings on the watermelon\'s surface are called "webbing" or "sugar spots." More webbing typically indicates a sweeter watermelon, as these marks show where sugar was concentrated.',
    imageUrl: '/images/webbing-pattern.jpg',
    audioUrl: '/audio/webbing.mp3'
  },
  {
    id: 'shape-symmetry',
    title: 'Shape and Symmetry',
    description: 'Choose watermelons that are symmetrical and uniform in shape. Irregular bulges or flat sides can indicate uneven ripening or poor growing conditions.',
    imageUrl: '/images/shape-comparison.jpg',
    audioUrl: '/audio/shape-symmetry.mp3'
  },
  {
    id: 'sound-test',
    title: 'The Thump Test',
    description: 'A ripe watermelon produces a deep, hollow sound when tapped. Unripe melons sound more high-pitched and flat. Practice listening to the difference between a deep "thump" and a shallow "thud."',
    imageUrl: '/images/sound-test.jpg',
    audioUrl: '/audio/thump-test.mp3'
  },
  {
    id: 'weight-density',
    title: 'Weight and Density',
    description: 'A ripe watermelon should feel heavy for its size due to high water content. Compare similar-sized melons and choose the heaviest one. The weight indicates juiciness and sweetness.',
    imageUrl: '/images/weight-comparison.jpg',
    audioUrl: '/audio/weight-density.mp3'
  }
];

const tips: string[] = [
  'Shop for watermelons in the morning when they\'re cooler and easier to handle',
  'Don\'t be afraid to pick up and examine multiple watermelons before choosing',
  'A dull, matte finish is better than a shiny, glossy surface',
  'Small scratches or scars are normal and don\'t affect the fruit\'s quality',
  'Trust your nose - a ripe watermelon has a sweet, fresh smell at the blossom end',
  'The "belly" or field spot should be creamy yellow, not white or green'
];

const commonMistakes: string[] = [
  'Choosing based on size alone - bigger isn\'t always better',
  'Picking watermelons with shiny, glossy skin instead of matte finish',
  'Ignoring the field spot color - white spots indicate unripe fruit',
  'Not checking the stem end - green stems mean premature picking',
  'Skipping the sound test - it\'s one of the most reliable indicators',
  'Not comparing weights between similar-sized melons'
];

export class EducationalContentService {
  private static instance: EducationalContentService;
  private content: EducationalContent;

  private constructor() {
    this.content = {
      sections: guideSections,
      tips,
      commonMistakes
    };
  }

  public static getInstance(): EducationalContentService {
    if (!EducationalContentService.instance) {
      EducationalContentService.instance = new EducationalContentService();
    }
    return EducationalContentService.instance;
  }

  public getGuideContent(): GuideSection[] {
    return this.content.sections;
  }

  public getGuideSectionById(id: string): GuideSection | undefined {
    return this.content.sections.find(section => section.id === id);
  }

  public getTips(): string[] {
    return this.content.tips;
  }

  public getCommonMistakes(): string[] {
    return this.content.commonMistakes;
  }

  public searchContent(query: string): GuideSection[] {
    const lowercaseQuery = query.toLowerCase();
    return this.content.sections.filter(section =>
      section.title.toLowerCase().includes(lowercaseQuery) ||
      section.description.toLowerCase().includes(lowercaseQuery)
    );
  }

  public async playAudioPronunciation(audioUrl: string): Promise<void> {
    try {
      const audio = new Audio(audioUrl);
      await audio.play();
    } catch (error) {
      console.warn('Audio playback failed:', error);
      // Fallback: could implement text-to-speech here
    }
  }
}