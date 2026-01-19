# PriorityBadge Component Documentation

## Overview

`PriorityBadge` is a reusable React component that displays priority levels with color-coded badges. It uses Tailwind CSS for styling and supports High, Medium, and Low priority levels.

## Main Component

### `PriorityBadge`

**File:** `src/components/PriorityBadge.jsx`

Basic badge component with icon and label.

```jsx
import PriorityBadge from '@/components/PriorityBadge'

<PriorityBadge priority="High" />
<PriorityBadge priority="Medium" />
<PriorityBadge priority="Low" />
```

**Props:**
- `priority` (string): 'High' | 'Medium' | 'Low' (default: 'Low')

**Visual Output:**
- **High** → 🔴 Red badge with ⚠️ icon
- **Medium** → 🟡 Yellow badge with ⏱️ icon
- **Low** → 🟢 Green badge with ✓ icon

## Variations

Additional component variations for different use cases.

**File:** `src/components/PriorityBadge.variations.jsx`

### 1. `SimplePriorityBadge`

Minimal version with text only, no icon.

```jsx
import { SimplePriorityBadge } from '@/components/PriorityBadge.variations'

<SimplePriorityBadge priority="High" />
// Output: "High"
```

**Use cases:**
- Compact layouts
- Dense data tables
- Simple lists

---

### 2. `CompactPriorityBadge`

Tighter version for space-constrained layouts.

```jsx
import { CompactPriorityBadge } from '@/components/PriorityBadge.variations'

<CompactPriorityBadge priority="Medium" />
```

**Characteristics:**
- Smaller padding (px-2 py-0.5)
- Smaller text (text-xs)
- Medium weight font

---

### 3. `DotPriorityBadge`

Shows priority as a colored dot with optional label.

```jsx
import { DotPriorityBadge } from '@/components/PriorityBadge.variations'

<DotPriorityBadge priority="High" showLabel={true} />
<DotPriorityBadge priority="High" showLabel={false} />
```

**Props:**
- `priority` (string): Priority level
- `showLabel` (boolean): Show text label (default: true)

**Use cases:**
- Status indicators
- Timeline views
- Sidebar indicators

---

### 4. `PriorityBadgeWithReason`

Extended version including priority reasoning text.

```jsx
import { PriorityBadgeWithReason } from '@/components/PriorityBadge.variations'

<PriorityBadgeWithReason
  priority="High"
  reason="Perishable, limited time window"
/>
```

**Props:**
- `priority` (string): Priority level
- `reason` (string): Explanation for priority

**Use cases:**
- Decision support displays
- Task details
- Explanation panels

---

### 5. `PriorityBadgeWithButton`

Interactive clickable version.

```jsx
import { PriorityBadgeWithButton } from '@/components/PriorityBadge.variations'

<PriorityBadgeWithButton
  priority="High"
  onClick={() => console.log('Filter by High')}
/>
```

**Props:**
- `priority` (string): Priority level
- `onClick` (function): Click handler

**Use cases:**
- Filter buttons
- Quick actions
- Toggle buttons

---

### 6. `PriorityBadgeStack`

Display multiple priority badges together.

```jsx
import { PriorityBadgeStack } from '@/components/PriorityBadge.variations'

<PriorityBadgeStack priorities={['High', 'Medium', 'Low']} />
```

**Props:**
- `priorities` (array): Array of priority strings

**Use cases:**
- Statistics views
- Summary panels
- Category display

---

## Tailwind Classes Used

### High Priority (Red)
```tailwind
bg-red-100 text-red-800 border border-red-200
```

### Medium Priority (Yellow)
```tailwind
bg-yellow-100 text-yellow-800 border border-yellow-200
```

### Low Priority (Green)
```tailwind
bg-green-100 text-green-800 border border-green-200
```

## Real-World Usage Examples

### In Volunteer Dashboard

```jsx
import PriorityBadge from '@/components/PriorityBadge'

function VolunteerDashboard() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-xl font-bold">Cooked Rice</h3>
        <PriorityBadge priority="High" />
      </div>
      
      {/* Rest of task details */}
    </div>
  )
}
```

### In Donor Dashboard

```jsx
function DonationList({ donations }) {
  return donations.map(donation => (
    <div key={donation._id} className="flex justify-between items-center p-4 border-b">
      <span className="font-medium">{donation.foodName}</span>
      <PriorityBadge priority={donation.priority} />
    </div>
  ))
}
```

### In Analytics View

```jsx
function Analytics({ stats }) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="bg-white p-6 rounded-lg">
        <p className="text-gray-600 mb-2">High Priority</p>
        <div className="flex items-center justify-between">
          <span className="text-3xl font-bold">{stats.high}</span>
          <PriorityBadge priority="High" />
        </div>
      </div>
      
      {/* More cards */}
    </div>
  )
}
```

### In Task Filter

```jsx
function TaskFilter({ allTasks, onFilter }) {
  return (
    <div className="flex gap-2">
      {['High', 'Medium', 'Low'].map(priority => (
        <button
          key={priority}
          onClick={() => onFilter(priority)}
          className="hover:opacity-75"
        >
          <PriorityBadge priority={priority} />
        </button>
      ))}
    </div>
  )
}
```

## Color Reference

| Priority | Background | Text | Border | Icon |
|----------|-----------|------|--------|------|
| High | red-100 | red-800 | red-200 | ⚠️ |
| Medium | yellow-100 | yellow-800 | yellow-200 | ⏱️ |
| Low | green-100 | green-800 | green-200 | ✓ |

## Accessibility

All components:
- Use semantic HTML (`<span>` or `<button>`)
- Include clear text labels
- Use sufficient color contrast (WCAG AA compliant)
- Support keyboard navigation (for button variant)

## Performance

- Lightweight functional components
- No external dependencies beyond React
- Uses Tailwind CSS (no CSS-in-JS overhead)
- Memoization-friendly

## Customization

To modify colors, update the switch statement in `getPriorityClasses()`:

```jsx
const getPriorityClasses = () => {
  switch (priority) {
    case 'High':
      return 'bg-red-100 text-red-800 border border-red-200' // Change here
    // ...
  }
}
```

## Migration Guide

### From inline styling to component

**Before:**
```jsx
<span className={`px-3 py-1 rounded-full text-xs font-semibold ${
  priority === 'High' ? 'bg-red-100 text-red-700' : 
  priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
  'bg-green-100 text-green-700'
}`}>
  {priority} Priority
</span>
```

**After:**
```jsx
<PriorityBadge priority={priority} />
```

## Testing

```jsx
import { render, screen } from '@testing-library/react'
import PriorityBadge from '@/components/PriorityBadge'

// Test High Priority
render(<PriorityBadge priority="High" />)
expect(screen.getByText('High Priority')).toHaveClass('text-red-800')

// Test Medium Priority
render(<PriorityBadge priority="Medium" />)
expect(screen.getByText('Medium Priority')).toHaveClass('text-yellow-800')

// Test Low Priority
render(<PriorityBadge priority="Low" />)
expect(screen.getByText('Low Priority')).toHaveClass('text-green-800')

// Test default
render(<PriorityBadge />)
expect(screen.getByText('Low Priority')).toBeInTheDocument()
```

## Files Structure

```
src/components/
├── PriorityBadge.jsx                    # Main component
├── PriorityBadge.variations.jsx         # 6 variations
├── PriorityBadge.examples.jsx           # 8 usage examples
└── PriorityBadge.md                     # This documentation
```

## Summary

The PriorityBadge component provides:
✅ Simple, reusable badge component
✅ Color-coded by priority level
✅ Multiple variations for different use cases
✅ Tailwind CSS only (no custom CSS)
✅ Production-ready
✅ Fully documented

Use throughout the application to maintain consistent priority visualization!
