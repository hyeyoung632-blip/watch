# Design Guidelines: Clock Reading Learning App

## Design Approach
**Reference-Based Approach** drawing from successful children's educational platforms like Khan Academy Kids and Duolingo. The design prioritizes clarity, engagement, and age-appropriate interactions for elementary school students learning to tell time.

## Typography System
- **Primary Font**: Nunito (Google Fonts) - rounded, friendly, highly legible for children
- **Hierarchy**:
  - App Title/Headers: Bold, text-5xl to text-6xl
  - Instructions/Questions: SemiBold, text-2xl to text-3xl
  - Feedback Messages: Bold, text-xl to text-2xl
  - UI Labels: Medium, text-lg
  - Small Text: Regular, text-base

## Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-6 to p-8
- Section spacing: gap-8 to gap-12
- Button padding: px-8 py-4
- Card margins: m-4 to m-6

**Grid Structure**:
- Main container: max-w-6xl mx-auto
- Problem area: Centered, generous whitespace
- Answer options: Grid layout for multiple choice (grid-cols-2 lg:grid-cols-4 gap-4)

## Core Components

### Interactive Clock Display
- Large circular clock face (400-500px diameter on desktop, 300px mobile)
- Bold hour markers with numbers
- Thick, easily distinguishable clock hands (시침 wider than 분침)
- Clean, high-contrast clock border
- Smooth transitions for hand movements (transition-transform duration-300)

### Question Cards
- Prominent card containers with rounded-2xl borders
- Clear visual separation between question and answer areas
- Large, child-friendly touch targets (min 60px height for buttons)
- Generous internal padding (p-8 to p-12)

### Answer Input Methods
1. **Multiple Choice Buttons**: Large pill-shaped buttons (rounded-full) displaying digital times, arranged in grid
2. **Time Input Fields**: Extra-large number inputs (text-3xl) with clear labels for hours/minutes
3. **Draggable Clock Hands**: Visual affordance for draggability with subtle shadow/glow

### Feedback System
- **Success States**: Large checkmark icon, encouraging message
- **Error States**: Gentle X icon, constructive hint
- **Score Display**: Prominent counter in top-right (text-2xl, bold)
- Celebratory animations on correct answers (scale-110, subtle bounce)

### Navigation & Controls
- **Difficulty Selector**: Segmented control with clear labels (정각, 30분, 5분, 1분)
- **Problem Type Tabs**: Horizontal tabs with icons and text
- **Next/Skip Buttons**: Large, rounded buttons (min-w-40)
- **Reset Button**: Secondary styling, easily accessible

## Page Layout Structure

### Main Application Screen
```
┌─────────────────────────────────────┐
│  [App Title]         [Score: 0/0]   │
├─────────────────────────────────────┤
│  [Difficulty] [Problem Type Tabs]   │
├─────────────────────────────────────┤
│                                     │
│        [Question/Instruction]        │
│                                     │
│       ┌─────────────────┐          │
│       │  Interactive     │          │
│       │  Clock Display   │          │
│       └─────────────────┘          │
│                                     │
│     [Answer Input Area/Grid]        │
│                                     │
│        [Submit Button]              │
│                                     │
│      [Feedback Message Area]        │
│                                     │
└─────────────────────────────────────┘
```

### Responsive Behavior
- Mobile (< 768px): Single column, full-width elements, stack all components
- Tablet (768-1024px): Maintain single column with optimized spacing
- Desktop (> 1024px): Centered layout with max-w-6xl, larger interactive elements

## Interaction Patterns

### Problem Types
1. **Match Digital Time**: Analog clock shown, select from 4 digital time options
2. **Read & Input**: Analog clock shown, manually enter hours and minutes
3. **Draw Time**: Digital time given, drag clock hands to match

### Drag-and-Drop Mechanics
- Clear grab cursor on clock hands
- Snap-to-marker for easier alignment (5-minute increments)
- Visual feedback during drag (opacity change, shadow)
- Release validation with smooth animation

## Accessibility & Child-Friendly Design
- Minimum 44px touch targets on mobile, 60px on desktop
- High contrast ratios for all text
- Large, clear icons (size-8 to size-12)
- Consistent feedback patterns across all interactions
- No time pressure - self-paced learning
- Encouraging, never punitive messaging

## Animation Strategy
**Use Sparingly**:
- Clock hand movements: Smooth rotation (duration-300)
- Success feedback: Single bounce or scale animation
- Button interactions: Subtle scale on press
- Avoid distracting or excessive animations that impede learning

## Component Enrichment
- **Progress Indicator**: Show current problem number and streak
- **Hints System**: Optional hint button revealing time-reading tips
- **Practice History**: Simple stats showing improvement over time
- **Sound Toggle**: Option to enable/disable success/error sounds

This design creates an engaging, clear, and effective learning environment that helps children master clock-reading skills through progressive practice.