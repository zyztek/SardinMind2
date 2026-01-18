# SARDIN-AI Maritime Intelligence Dashboard Design Guidelines

## Design Approach
**System-Based Approach**: Professional dashboard design optimized for maritime operations, emphasizing data density, operational efficiency, and extreme visibility in challenging marine environments (bright sunlight, night operations, rough seas).

**Key Design Principles:**
- Dark-mode first with maximum contrast for 24/7 operational readiness
- Modular widget architecture for customizable telemetry displays
- Touch-optimized for maritime glove operation in motion
- Information density balanced with scanning clarity

## Core Design Elements

### A. Color System

**Primary Palette:**
- Deep Ocean: `#0A1929` (backgrounds, primary surfaces)
- Maritime Steel: `#1B2838` (elevated surfaces, cards)
- Active Teal: `#00B4D8` (interactive elements, links)
- Emergency Red: `#E63946` (critical alerts, danger states)
- Optimal Green: `#06D6A0` (success states, optimal readings)
- High-Vis Yellow: `#FFD60A` (warnings, attention states)

**Semantic Colors:**
- Critical: Emergency Red for immediate action items
- Warning: High-Vis Yellow for caution states
- Optimal: Green for normal/good readings
- Info: Active Teal for neutral information
- Neutral: Steel tones for inactive/disabled states

**Contrast Requirements:**
- Text on Dark: 7:1 minimum (WCAG AAA for outdoor visibility)
- Interactive Elements: 4.5:1 minimum
- Status Indicators: Color + icon + text redundancy

### B. Typography

**Font Stack:**
- Primary: Inter (16px base, -0.01em tracking for density)
- Monospace: JetBrains Mono (technical data, coordinates, sensor readings)

**Type Scale:**
- Dashboard Title: 28px/700 (main view titles)
- Widget Header: 18px/600 (widget titles)
- Primary Data: 24px/700 monospace (key metrics)
- Body Text: 16px/400 (descriptions, labels)
- Small Text: 14px/500 (metadata, timestamps)
- Micro Text: 12px/600 (units, tertiary info)

### C. Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8
- Widget padding: p-4 to p-6
- Section gaps: gap-4 to gap-6
- Component margins: m-2 to m-4
- Grid gaps: gap-4 (consistent across all grids)

**Grid Structure:**
- Desktop: 12-column grid with 3-4 widgets per row
- Tablet: 8-column grid with 2 widgets per row
- Mobile: Single column stack with full-width widgets

### D. Component Library

**Dashboard Widgets (Modular System):**
- Telemetry Widget: Large numerical display + trend graph + status indicator
- AI Insights Card: Icon header + key insight + confidence score + timestamp
- Safety Report Panel: Alert level badge + description + action buttons
- Map Widget: Full interactive map with overlay controls and zoom
- Status Grid: 2x2 or 3x3 grid of metric cards with color-coded borders
- Timeline Widget: Vertical event timeline with timestamps and severity indicators

**Navigation:**
- Persistent left sidebar (240px) with collapsible sections and icon-only compact mode
- Top bar: Breadcrumbs, global search, notification center, user profile
- Widget toolbar: Filter, refresh, expand, settings per widget

**Data Visualization:**
- Line charts for trend analysis (last 24h, 7d, 30d views)
- Gauge displays for single metrics with threshold markers
- Heat maps for spatial/temporal density data
- Radial progress for completion/capacity metrics

**Interactive Controls:**
- Large touch targets (48px minimum) for maritime glove compatibility
- Toggle switches with clear on/off labels and states
- Dropdown selectors with search filtering
- Slider controls with snap-to-increment behavior

**Alert System:**
- Toast notifications (top-right stack) with auto-dismiss and action buttons
- Modal overlays for critical confirmations with backdrop blur
- Status banners (full-width top) for system-wide alerts
- Inline alerts within widgets for contextual warnings

### E. Widget Architecture

**Standard Widget Anatomy:**
- Header: Icon + Title + Timestamp + Actions (refresh, expand, settings)
- Body: Primary content area with scrollable overflow if needed
- Footer: Metadata, last updated, quick actions

**Widget Sizes:**
- Small: 1 column x 1 row (single metric display)
- Medium: 2 columns x 1 row (chart + summary)
- Large: 2 columns x 2 rows (detailed analysis)
- Full-width: 3-4 columns x 2 rows (map, comprehensive reports)

**Widget States:**
- Normal: Standard visibility with subtle shadow
- Active/Selected: Teal border highlight (2px)
- Loading: Pulsing skeleton with progress indicator
- Error: Red border with error message and retry action
- Expanded: Full-screen overlay mode with close button

### F. Maritime-Specific Patterns

**High-Density Information Display:**
- Multi-metric cards showing 3-5 related readings in compact grid
- Condensed tables with sticky headers and horizontal scroll
- Icon-first labels to reduce text scanning time
- Consistent positioning for repeated data types across widgets

**Outdoor Readability:**
- Maximum contrast white text on deep ocean backgrounds
- Bold font weights (600-700) for primary information
- Large font sizes (18px+) for critical data
- Color redundancy: never color-only indicators (always + icon/text)

**Responsive Behavior:**
- Desktop: 4-widget-wide dashboard grid with drag-to-reorder
- Tablet: 2-widget-wide with bottom sheet for widget selection
- Mobile: Single-column with swipe-between-widgets navigation

## Images

This is a dashboard application focused on data density and operational tools. **No hero images required**. Visual elements consist of:

**Iconography:**
- Use Heroicons throughout for consistent maritime/technical icons
- Custom vessel icons for ship tracking (simple silhouettes)
- Status indicator icons (checkmark, warning triangle, alert circle)

**Data Visualizations:**
- Generated charts and graphs (no stock imagery)
- Map tiles from maritime mapping services
- Real-time camera feeds in dedicated widgets (placeholder: gray box with camera icon)

**Supporting Graphics:**
- Empty state illustrations: Simple line art showing "no data" or "add widget" prompts
- Loading states: Animated wave patterns or radar sweep animations

## Accessibility & Usability

- Keyboard navigation: Full tab order through all interactive elements
- Screen reader: Proper ARIA labels for all widgets and dynamic content updates
- Voice control ready: Clear action labels for voice command integration
- Haptic feedback: Touch confirmation for mobile/tablet interactions
- Auto-refresh rates: Configurable per widget (15s, 30s, 1m, 5m, manual)

This design system delivers a professional, high-density maritime intelligence interface optimized for operational environments where clarity, speed, and reliability are mission-critical.