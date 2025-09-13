# SARDIN-AI Maritime Intelligence Dashboard Design Guidelines

## Design Approach
**System-Based Approach**: Following a professional dashboard design system optimized for maritime operations, emphasizing functionality, readability, and operational efficiency in challenging marine environments.

**Key Design Principles:**
- Maritime-grade visibility and contrast for outdoor/bright conditions
- Professional dashboard aesthetics prioritizing data density and quick decision-making
- Responsive design optimized for tablet and mobile maritime devices
- Dark mode primary with high-contrast elements for night navigation

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Deep Ocean Blue: `220 85% 15%` (primary navigation, headers)
- Maritime Teal: `185 70% 25%` (accent elements, active states)
- Navigation Red: `0 85% 45%` (alerts, critical warnings)

**Dark Mode (Primary):**
- Background: `220 15% 8%` (main background)
- Surface: `220 20% 12%` (cards, panels)
- Text Primary: `220 10% 95%` (main text)
- Text Secondary: `220 15% 75%` (secondary text)

**Light Mode (Secondary):**
- Background: `220 20% 98%`
- Surface: `220 15% 100%`
- Borders: `220 20% 88%`

### B. Typography
**Font Families:**
- Primary: Inter (dashboard text, data displays)
- Monospace: JetBrains Mono (coordinates, technical data)

**Hierarchy:**
- H1: 32px, bold (page titles)
- H2: 24px, semibold (section headers)
- H3: 20px, medium (subsection titles)
- Body: 16px, regular (general text)
- Caption: 14px, medium (labels, metadata)
- Technical: 14px, monospace (coordinates, sensor readings)

### C. Layout System
**Spacing Units:** Tailwind units of 2, 4, 6, and 8 (p-2, m-4, h-6, w-8)
- Consistent 4-unit spacing between components
- 6-unit spacing for section breaks
- 2-unit spacing for tight groupings

### D. Component Library

**Navigation:**
- Fixed sidebar with collapsible sections
- Top navigation bar with breadcrumbs and user controls
- Tab navigation for multi-view panels

**Data Displays:**
- Real-time metric cards with large, readable numbers
- Interactive charts with maritime-appropriate color coding
- Data tables with sortable columns and filtering
- Live status indicators with color-coded states

**Interactive Map:**
- Full-screen capable maritime map interface
- Overlay controls for different data layers
- Vessel tracking with real-time position updates
- Waypoint management with drag-and-drop functionality

**Forms & Controls:**
- Large, touch-friendly form inputs
- Toggle switches for system controls
- Slider controls for sensor adjustments
- Emergency action buttons with confirmation dialogs

**Alerts & Notifications:**
- Toast notifications for real-time updates
- Modal dialogs for critical alerts
- Status banners for system-wide notifications
- Progress indicators for data synchronization

### E. Maritime-Specific Features

**Dashboard Layout:**
- Multi-panel layout supporting simultaneous data views
- Resizable panels for customizable workspace
- Quick-access toolbar for frequently used functions
- Weather overlay integration with transparency controls

**Responsive Behavior:**
- Tablet-optimized (primary): 3-column layout with collapsible sidebars
- Mobile-optimized: Single-column with bottom navigation
- Desktop: Full multi-panel layout with extended features

**Accessibility:**
- High contrast ratios (4.5:1 minimum) for outdoor visibility
- Large touch targets (44px minimum) for maritime glove use
- Voice-over support for hands-free operation
- Keyboard shortcuts for quick navigation

## Visual Treatment
**Professional Maritime Aesthetic:**
- Clean, grid-based layouts emphasizing data clarity
- Subtle depth with elevation shadows on cards and panels
- Consistent border radius of 8px for modern, approachable feel
- Strategic use of maritime blue gradients for headers and navigation

**Data Visualization:**
- Color-blind friendly palettes for charts and status indicators
- Consistent iconography using Heroicons for maritime operations
- Real-time animations limited to essential feedback (data updates, loading states)
- High-density information display with clear visual hierarchy

This design system prioritizes operational efficiency, maritime safety standards, and professional dashboard conventions while maintaining modern UI/UX principles for an engaging user experience.