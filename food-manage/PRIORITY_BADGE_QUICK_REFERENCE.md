# PriorityBadge - Quick Reference Card

## Quick Import & Use

```jsx
import PriorityBadge from '@/components/PriorityBadge'

// Use it
<PriorityBadge priority="High" />
```

## Component Variants

### 1. Default (with icon)
```jsx
<PriorityBadge priority="High" />
// Output: ⚠️ High Priority (red)
```

### 2. Simple (text only)
```jsx
import { SimplePriorityBadge } from '@/components/PriorityBadge.variations'
<SimplePriorityBadge priority="High" />
// Output: High (red)
```

### 3. Compact (tight)
```jsx
import { CompactPriorityBadge } from '@/components/PriorityBadge.variations'
<CompactPriorityBadge priority="High" />
// Output: High (red, smaller)
```

### 4. Dot (indicator only)
```jsx
import { DotPriorityBadge } from '@/components/PriorityBadge.variations'
<DotPriorityBadge priority="High" showLabel={true} />
// Output: 🔴 High
```

### 5. With Reason
```jsx
import { PriorityBadgeWithReason } from '@/components/PriorityBadge.variations'
<PriorityBadgeWithReason priority="High" reason="Perishable" />
// Output: Badge with reason text
```

### 6. Interactive
```jsx
import { PriorityBadgeWithButton } from '@/components/PriorityBadge.variations'
<PriorityBadgeWithButton priority="High" onClick={() => {}} />
// Output: Clickable badge
```

### 7. Stack
```jsx
import { PriorityBadgeStack } from '@/components/PriorityBadge.variations'
<PriorityBadgeStack priorities={['High', 'Medium', 'Low']} />
// Output: All three badges
```

## Color Scheme

| Priority | Color | Background | Text | Icon |
|----------|-------|------------|------|------|
| High | 🔴 Red | bg-red-100 | text-red-800 | ⚠️ |
| Medium | 🟡 Yellow | bg-yellow-100 | text-yellow-800 | ⏱️ |
| Low | 🟢 Green | bg-green-100 | text-green-800 | ✓ |

## Common Patterns

### In a Card
```jsx
<div className="bg-white rounded-lg p-6">
  <div className="flex justify-between items-start">
    <h3>Task Name</h3>
    <PriorityBadge priority={task.priority} />
  </div>
</div>
```

### In a List
```jsx
{items.map(item => (
  <div key={item.id} className="flex justify-between p-4">
    <span>{item.name}</span>
    <PriorityBadge priority={item.priority} />
  </div>
))}
```

### In a Stats Grid
```jsx
<div className="grid grid-cols-3 gap-4">
  <div className="bg-white p-6">
    <PriorityBadge priority="High" />
    <p className="text-3xl mt-4">{count}</p>
  </div>
</div>
```

### As Filter Buttons
```jsx
<div className="flex gap-2">
  {['High', 'Medium', 'Low'].map(p => (
    <PriorityBadgeWithButton key={p} priority={p} onClick={handleFilter} />
  ))}
</div>
```

## Props Reference

### PriorityBadge
- `priority?: 'High' | 'Medium' | 'Low'` (default: 'Low')

### SimplePriorityBadge
- `priority?: 'High' | 'Medium' | 'Low'` (default: 'Low')

### CompactPriorityBadge
- `priority?: 'High' | 'Medium' | 'Low'` (default: 'Low')

### DotPriorityBadge
- `priority?: 'High' | 'Medium' | 'Low'` (default: 'Low')
- `showLabel?: boolean` (default: true)

### PriorityBadgeWithReason
- `priority?: 'High' | 'Medium' | 'Low'` (default: 'Low')
- `reason?: string` (default: '')

### PriorityBadgeWithButton
- `priority?: 'High' | 'Medium' | 'Low'` (default: 'Low')
- `onClick?: function` (default: null)

### PriorityBadgeStack
- `priorities?: array` (default: [])

## Used In

✅ VolunteerDashboard.jsx - Displays task priorities

## Files

- Component: `src/components/PriorityBadge.jsx`
- Variations: `src/components/PriorityBadge.variations.jsx`
- Examples: `src/components/PriorityBadge.examples.jsx`
- Docs: `PRIORITY_BADGE_COMPONENT_DOCS.md`

## No Dependencies

- React only (built-in)
- Tailwind CSS (already used)
- No external packages needed

## Example Use Cases

1. **Task Cards** - Show priority at top right
2. **Lists** - Inline badge next to item name
3. **Analytics** - Summary counts by priority
4. **Filters** - Clickable priority filters
5. **Status Indicators** - Dot variants for compact display
6. **AI Features** - Show priority reasoning with reason variant

## Tips

- Use `SimplePriorityBadge` for dense layouts
- Use `PriorityBadge` for general use
- Use `DotPriorityBadge` for compact indicators
- Use `PriorityBadgeWithReason` to explain AI decisions
- Use `PriorityBadgeWithButton` for interactive filtering

Ready to use! 🚀
