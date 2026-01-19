# PriorityBadge Component - Visual Reference

## Color Palette

```
HIGH PRIORITY
┌─────────────────────────────────┐
│  ⚠️  High Priority              │  Red Background (bg-red-100)
│                                 │  Red Text (text-red-800)
│                                 │  Red Border (border-red-200)
└─────────────────────────────────┘

MEDIUM PRIORITY
┌─────────────────────────────────┐
│  ⏱️  Medium Priority             │  Yellow Background (bg-yellow-100)
│                                 │  Yellow Text (text-yellow-800)
│                                 │  Yellow Border (border-yellow-200)
└─────────────────────────────────┘

LOW PRIORITY
┌─────────────────────────────────┐
│  ✓  Low Priority                │  Green Background (bg-green-100)
│                                 │  Green Text (text-green-800)
│                                 │  Green Border (border-green-200)
└─────────────────────────────────┘
```

## Component Variations

### 1. Default PriorityBadge
```
import PriorityBadge from '@/components/PriorityBadge'

┌─────────────────────────────┐
│ ⚠️ High Priority            │  ← Icon + Text + Border
│ ⏱️ Medium Priority          │
│ ✓ Low Priority             │
└─────────────────────────────┘
```

### 2. SimplePriorityBadge
```
import { SimplePriorityBadge } from '@/components/PriorityBadge.variations'

┌──────────────────┐
│ High Priority    │  ← Text Only (no icon)
│ Medium Priority  │
│ Low Priority     │
└──────────────────┘
```

### 3. CompactPriorityBadge
```
import { CompactPriorityBadge } from '@/components/PriorityBadge.variations'

┌──────┐
│ High │  ← Smaller padding & text
│ Med  │
│ Low  │
└──────┘
```

### 4. DotPriorityBadge
```
import { DotPriorityBadge } from '@/components/PriorityBadge.variations'

● High          ← Dot + Label
● Medium
● Low

●              ← Dot only (showLabel={false})
```

### 5. PriorityBadgeWithReason
```
import { PriorityBadgeWithReason } from '@/components/PriorityBadge.variations'

┌──────────────────────────────────┐
│ ⚠️ High Priority                 │
│ Perishable, limited time         │  ← Reason text
└──────────────────────────────────┘
```

### 6. PriorityBadgeWithButton
```
import { PriorityBadgeWithButton } from '@/components/PriorityBadge.variations'

┌──────────────────┐
│ ⚠️ High Priority │  ← Clickable, hover effect
└──────────────────┘
```

### 7. PriorityBadgeStack
```
import { PriorityBadgeStack } from '@/components/PriorityBadge.variations'

┌─────────────────┐ ┌──────────────────┐ ┌──────────┐
│ ⚠️ High Priority│ │ ⏱️ Medium Priority│ │ ✓ Low Pr │
└─────────────────┘ └──────────────────┘ └──────────┘
```

## Real-World Examples

### In Task Card
```
┌─────────────────────────────────────┐
│ Cooked Rice              ⚠️ High    │
│ Category: Cooked Meals             │
│ Qty: 10 kg | Risk: High | 4h left  │
│ Pickup: 123 Main St, City          │
└─────────────────────────────────────┘
```

### In List View
```
Task 1: Cooked Chicken      ⚠️ High Priority
Task 2: Fresh Vegetables    ⏱️ Medium Priority
Task 3: Bread               ✓ Low Priority
Task 4: Milk                ⚠️ High Priority
```

### In Statistics Dashboard
```
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ ⚠️ High Priority │  │ ⏱️ Medium Priority│  │ ✓ Low Priority  │
│        8         │  │        12        │  │        5        │
│    Tasks        │  │    Tasks        │  │   Tasks        │
└──────────────────┘  └──────────────────┘  └──────────────────┘
```

### In Filter Menu
```
Filter by Priority:
  [⚠️ High Priority]    ← Clickable
  [⏱️ Medium Priority]   ← Clickable
  [✓ Low Priority]       ← Clickable
```

## Layout Patterns

### Horizontal (Card Layout)
```
┌─────────────────────────────────────────┐
│ Food Name               [⚠️ High Priority]│
│ Category: Type                          │
│ Details...                              │
└─────────────────────────────────────────┘
```

### Vertical (List Layout)
```
Food Name      [⚠️ High Priority]
Food Name      [⏱️ Medium Priority]
Food Name      [✓ Low Priority]
```

### Dense (Table Layout)
```
ID │ Food Name    │ Category │ Priority
─────────────────────────────────────────
1  │ Rice         │ Cooked   │ [High]
2  │ Vegetables   │ Raw      │ [Medium]
3  │ Bread        │ Bakery   │ [Low]
```

## Icon Legend

```
⚠️  = HIGH Priority (Urgent, High Risk)
⏱️  = MEDIUM Priority (Normal, Moderate Risk)
✓   = LOW Priority (Routine, Low Risk)
```

## Tailwind Spacing Reference

### Default (PriorityBadge)
```
Padding: px-3 py-1
Font: text-sm font-semibold
Border: Rounded full
```

### Compact (CompactPriorityBadge)
```
Padding: px-2 py-0.5
Font: text-xs font-medium
Border: Rounded (not full)
```

## Color Hex Reference

| Priority | Background | Text | Border |
|----------|-----------|------|--------|
| High | #fecaca | #991b1b | #fecaca |
| Medium | #fef08a | #78350f | #fef3c7 |
| Low | #dcfce7 | #166534 | #bbf7d0 |

(Approximations - actual Tailwind colors may vary)

## Animation Reference

### Hover State (Button Variant)
```
Normal:  bg-red-100 text-red-800
Hover:   bg-red-200 text-red-800
         cursor-pointer
         transition-colors
```

## Accessibility Features

✓ Semantic HTML (`<span>` or `<button>`)
✓ Text labels (not just icons)
✓ Color contrast ratio: 7:1 (WCAG AAA)
✓ Icon + text redundancy
✓ Keyboard navigable (button variant)
✓ Screen reader friendly

## Size Comparison

```
Large (Default)    ⚠️ High Priority
                   ┌─────────────────────┐

Medium (Compact)   ⚠️ High
                   ┌─────────────────┐

Small (Dot only)   ●
                   ▲
                   │
                   └─ Small indicator
```

## Usage Quick Map

```
Use PriorityBadge when:
  ├─ General task display
  ├─ Card layouts
  └─ Need visibility

Use SimplePriorityBadge when:
  ├─ Dense tables
  ├─ Space constrained
  └─ Text-only preferred

Use CompactPriorityBadge when:
  ├─ Very dense layouts
  ├─ Sidebar display
  └─ List views

Use DotPriorityBadge when:
  ├─ Minimal space
  ├─ Timeline view
  └─ Indicator dots

Use PriorityBadgeWithReason when:
  ├─ Explaining AI decisions
  ├─ Learning interface
  └─ Detail view

Use PriorityBadgeWithButton when:
  ├─ Interactive filtering
  ├─ Sorting controls
  └─ Action triggers

Use PriorityBadgeStack when:
  ├─ Statistics view
  ├─ Summary display
  └─ Legend display
```

## Integration Checklist

- [x] Component created
- [x] Variations created
- [x] VolunteerDashboard integrated
- [ ] DonorDashboard integration
- [ ] NGODashboard integration
- [ ] Analytics integration
- [ ] Filter controls integration

## Color Psychology

```
🔴 RED (High Priority)
   ├─ Draws attention
   ├─ Indicates urgency
   ├─ Warning/Alert
   └─ Action required

🟡 YELLOW (Medium Priority)
   ├─ Moderate urgency
   ├─ Time-sensitive
   ├─ Caution
   └─ Normal workflow

🟢 GREEN (Low Priority)
   ├─ Safe/Low risk
   ├─ Routine
   ├─ Completion
   └─ OK to defer
```

This visual reference helps understand and implement the PriorityBadge component effectively! 🎨
