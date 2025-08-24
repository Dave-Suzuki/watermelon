# Contributing to Watermelon Picker 🍉

Thank you for your interest in contributing to the Watermelon Picker project! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager
- Git

### Setup Development Environment

1. **Fork the repository**
   ```bash
   # Click the "Fork" button on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/watermelon.git
   cd watermelon
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Run tests**
   ```bash
   npm test
   ```

## 🛠️ Development Workflow

### Branch Naming Convention
- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test improvements

### Commit Message Format
We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
type(scope): description

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```bash
feat(assessment): add AI-powered visual analysis
fix(ui): resolve mobile navigation issue
docs(readme): update installation instructions
test(integration): add end-to-end workflow tests
```

## 🧪 Testing Guidelines

### Running Tests
```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- src/components/assessment/AssessmentWorkflow.test.tsx
```

### Test Requirements
- All new features must include tests
- Maintain or improve test coverage
- Tests should be descriptive and test behavior, not implementation
- Include both positive and negative test cases

### Test Types
1. **Unit Tests**: Individual component/function testing
2. **Integration Tests**: Component interaction testing
3. **End-to-End Tests**: Complete user workflow testing
4. **Accessibility Tests**: WCAG compliance testing

## 📝 Code Style Guidelines

### TypeScript
- Use TypeScript for all new code
- Define proper interfaces and types
- Avoid `any` type unless absolutely necessary
- Use type-only imports when possible

### React Components
- Use functional components with hooks
- Follow the single responsibility principle
- Use proper prop types and interfaces
- Implement proper error boundaries

### Styling
- Use Tailwind CSS for styling
- Follow mobile-first responsive design
- Ensure accessibility compliance (WCAG 2.1)
- Use semantic HTML elements

### File Organization
```
src/
├── components/          # React components
│   ├── assessment/     # Assessment-related components
│   ├── camera/         # Camera functionality
│   ├── sound/          # Sound analysis
│   └── weight/         # Weight comparison
├── services/           # Business logic and API calls
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── __tests__/          # Test files
```

## 🎯 Feature Development

### Adding New Features

1. **Create an issue** describing the feature
2. **Get approval** from maintainers
3. **Create a feature branch**
4. **Implement the feature** with tests
5. **Update documentation** if needed
6. **Submit a pull request**

### Assessment Methods
When adding new assessment methods:
- Follow the existing pattern in `src/services/`
- Implement proper error handling
- Add comprehensive tests
- Update the assessment engine integration
- Consider accessibility implications

### UI Components
When creating new UI components:
- Use the existing design system
- Ensure responsive design
- Add proper ARIA labels and roles
- Include loading and error states
- Write comprehensive tests

## 🐛 Bug Reports

### Before Submitting
- Check existing issues for duplicates
- Test with the latest version
- Provide minimal reproduction steps

### Bug Report Template
```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment:**
- Device: [e.g. iPhone 12, Desktop]
- OS: [e.g. iOS 15, Windows 11]
- Browser: [e.g. Chrome 96, Safari 15]
- Version: [e.g. 1.0.0]
```

## 📋 Pull Request Process

### Before Submitting
1. **Run the deployment check**
   ```bash
   node scripts/deploy-check.js
   ```

2. **Ensure all tests pass**
   ```bash
   npm test -- --run
   ```

3. **Check code formatting**
   ```bash
   npm run lint
   ```

4. **Update documentation** if needed

### Pull Request Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] Added tests for new functionality
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots of UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

## 🔍 Code Review Guidelines

### For Reviewers
- Be constructive and respectful
- Focus on code quality and maintainability
- Check for security implications
- Verify test coverage
- Ensure accessibility compliance

### For Contributors
- Respond to feedback promptly
- Ask questions if feedback is unclear
- Make requested changes in separate commits
- Update the PR description if scope changes

## 🏆 Recognition

Contributors will be recognized in:
- GitHub contributors list
- Release notes for significant contributions
- README.md acknowledgments section

## 📞 Getting Help

- **GitHub Issues**: For bugs and feature requests
- **GitHub Discussions**: For questions and general discussion
- **Code Review**: Tag maintainers for review requests

## 📄 License

By contributing to this project, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Watermelon Picker! 🍉