# 🍉 Watermelon Picker

An AI-powered Progressive Web App that helps you select the sweetest watermelons using advanced assessment techniques.

[![Deploy to GitHub Pages](https://github.com/Dave-Suzuki/watermelon/actions/workflows/deploy.yml/badge.svg)](https://github.com/Dave-Suzuki/watermelon/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/demo-live-green.svg)](https://dave-suzuki.github.io/watermelon/)

## 🌟 Features

### 🔍 **Dual Assessment Modes**
- **Simple Assessment**: Quick manual evaluation using traditional methods (2-3 minutes)
- **AI-Powered Assessment**: Advanced analysis using device sensors and AI (5-7 minutes)

### 📱 **Progressive Web App**
- Install on any device (mobile, tablet, desktop)
- Works offline with service worker caching
- Native app-like experience

### 🎯 **Assessment Methods**
- **Visual Analysis**: Camera-based appearance evaluation or manual inspection
- **Sound Analysis**: Audio frequency analysis or manual tap test
- **Weight Analysis**: Motion sensor detection or manual comparison

### 🎨 **Modern User Experience**
- Responsive design for all screen sizes
- Smooth animations and transitions
- Accessibility-compliant (WCAG 2.1)
- Dark/light theme support
- Multiple language support

### 📊 **Progress Tracking**
- Assessment history with accuracy tracking
- Performance statistics and trends
- Taste feedback integration
- Export assessment data

## 🚀 Live Demo

Try the app now: **[https://dave-suzuki.github.io/watermelon/](https://dave-suzuki.github.io/watermelon/)**

## 📱 Installation

### As a PWA (Recommended)
1. Visit the live demo link
2. Click "Install" when prompted, or
3. Use your browser's "Add to Home Screen" option

### Local Development
```bash
# Clone the repository
git clone https://github.com/Dave-Suzuki/watermelon.git
cd watermelon

# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **PWA**: Vite PWA Plugin with Workbox
- **Testing**: Vitest + React Testing Library
- **Deployment**: GitHub Pages with GitHub Actions
- **AI/ML**: Web APIs (Camera, Microphone, DeviceMotion)

## 🧪 Testing

The app includes comprehensive testing:

- **Unit Tests**: Individual component testing
- **Integration Tests**: Component interaction testing
- **End-to-End Tests**: Complete user workflow testing
- **Accessibility Tests**: WCAG compliance testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run end-to-end tests
npm run test:e2e
```

## 🎯 How It Works

### Simple Assessment Mode
1. **Visual Inspection**: Check field spot, stem, surface pattern, shape, and firmness
2. **Sound Test**: Tap the watermelon and evaluate the sound quality
3. **Weight Check**: Compare relative weight and size-to-weight ratio
4. **Get Results**: Receive recommendation with detailed scoring

### AI-Powered Assessment Mode
1. **Camera Analysis**: AI-powered visual feature detection
2. **Audio Analysis**: Frequency analysis of tap sounds
3. **Motion Detection**: Sensor-based weight comparison
4. **Combined Scoring**: Advanced algorithm with weighted results

## 📈 Assessment Algorithm

The app uses a sophisticated scoring system:

- **Visual Score** (40%): Field spot color, stem condition, surface pattern, shape, firmness
- **Sound Score** (35%): Tap sound type, resonance quality, frequency analysis
- **Weight Score** (25%): Relative weight, size-to-weight ratio, comparison data

**Final Recommendations**:
- **80+ Score**: ✅ Recommended to Buy
- **60-79 Score**: ⚠️ Uncertain - Consider your preferences
- **<60 Score**: ❌ Skip this watermelon

## 🌍 Browser Support

- **Chrome/Edge**: Full support including PWA features
- **Firefox**: Full support with PWA installation
- **Safari**: Full support on iOS/macOS
- **Mobile Browsers**: Optimized for touch interfaces

## 🔒 Privacy & Security

- **No Data Collection**: All assessments stored locally
- **Offline First**: Works without internet connection
- **Secure**: HTTPS-only deployment
- **Privacy Compliant**: No tracking or analytics

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Watermelon selection techniques based on agricultural research
- UI/UX inspired by modern mobile app design patterns
- Accessibility guidelines following WCAG 2.1 standards

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/Dave-Suzuki/watermelon/issues) page
2. Create a new issue with detailed information
3. Include browser version and device information

---

**Happy watermelon picking! 🍉**