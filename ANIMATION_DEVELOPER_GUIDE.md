# 🎨 Developer Guide - Animation Implementation

## 📦 Installation

```bash
cd Frontend
npm install framer-motion
```

## 🎬 Animation Components Used

### 1. **motion Components**
Replace regular HTML elements with `motion` variants:

```jsx
import { motion } from 'framer-motion'

// Instead of <div>
<motion.div />

// Instead of <button>
<motion.button />
```

### 2. **Animation Variants**

#### Container Variant (Stagger Children)
```jsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

<motion.div variants={containerVariants} initial="hidden" animate="visible">
  <motion.div variants={itemVariants}>Item 1</motion.div>
  <motion.div variants={itemVariants}>Item 2</motion.div>
</motion.div>
```

#### Item Variant (Fade & Slide Up)
```jsx
const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { type: "spring", stiffness: 100 }
  }
}
```

#### Pulse Variant (Continuous Animation)
```jsx
const pulseVariants = {
  pulse: {
    scale: [1, 1.05, 1],
    transition: { duration: 2, repeat: Infinity }
  }
}

<motion.div variants={pulseVariants} animate="pulse" />
```

#### Slide Variants (Page Transitions)
```jsx
const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 1000 : -1000,
    opacity: 0
  }),
  center: {
    x: 0,
    opacity: 1
  },
  exit: (direction) => ({
    x: direction < 0 ? 1000 : -1000,
    opacity: 0
  })
}

<AnimatePresence mode="wait" custom={direction}>
  <motion.div
    key={page}
    custom={direction}
    variants={slideVariants}
    initial="enter"
    animate="center"
    exit="exit"
  />
</AnimatePresence>
```

### 3. **Hover & Tap Animations**

```jsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
>
  Click Me
</motion.button>
```

### 4. **Continuous Rotation**

```jsx
<motion.div
  animate={{ rotate: 360 }}
  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
>
  <DollarSign />
</motion.div>
```

### 5. **Color Transitions**

```jsx
<motion.span
  animate={{ color: ["#2563eb", "#7c3aed", "#2563eb"] }}
  transition={{ duration: 3, repeat: Infinity }}
>
  Finances
</motion.span>
```

### 6. **Modal Animations**

```jsx
<AnimatePresence>
  {showModal && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        initial={{ scale: 0.8, y: 100 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 100 }}
      >
        Modal Content
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
```

## 🎯 Key Features Implementation

### Tutorial Step Navigation

```jsx
const [tutorialStep, setTutorialStep] = useState(0)
const [[page, direction], setPage] = useState([0, 0])

const paginate = (newDirection) => {
  const newStep = tutorialStep + newDirection
  if (newStep >= 0 && newStep < tutorialSteps.length) {
    setPage([page + newDirection, newDirection])
    setTutorialStep(newStep)
  }
}
```

### Progress Bar Animation

```jsx
<motion.div
  className="bg-white h-full rounded-full"
  initial={{ width: 0 }}
  animate={{ width: `${((tutorialStep + 1) / tutorialSteps.length) * 100}%` }}
  transition={{ duration: 0.5 }}
/>
```

### Dynamic Content Rendering

```jsx
const tutorialSteps = [
  {
    title: "Step Title",
    description: "Step description",
    icon: IconComponent,
    color: "blue",
    details: ["Detail 1", "Detail 2"],
    categories: [{name: "Category", icon: Icon, color: "red"}],
    workflow: ["Step 1", "Step 2"],
    features: ["Feature 1", "Feature 2"]
  }
]

const currentStep = tutorialSteps[tutorialStep]
```

## 🎨 Tailwind Dynamic Classes

**Note**: For dynamic Tailwind classes to work properly, you need to use full class names:

```jsx
// ✅ Good - Full class names
<div className={`bg-${color}-100`} />

// ❌ Bad - May not work with dynamic values
<div className={`bg-${someVariable}-100`} />
```

**Solution**: Use conditional rendering or safelist in tailwind.config.js:

```js
// tailwind.config.js
module.exports = {
  safelist: [
    'bg-blue-100', 'bg-green-100', 'bg-purple-100', 'bg-red-100',
    'text-blue-600', 'text-green-600', 'text-purple-600', 'text-red-600'
  ]
}
```

## 🚀 Performance Optimization

### 1. Use `AnimatePresence` for Exit Animations
```jsx
<AnimatePresence mode="wait">
  {show && <motion.div exit={{ opacity: 0 }} />}
</AnimatePresence>
```

### 2. Optimize with `layout` Prop
```jsx
<motion.div layout>
  {/* Content changes but stays smooth */}
</motion.div>
```

### 3. Reduce Animation on Low-Performance Devices
```jsx
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches

<motion.div
  animate={prefersReducedMotion ? {} : { x: 100 }}
/>
```

## 🎭 Animation Best Practices

1. **Keep it smooth**: Use spring animations for natural feel
2. **Don't overdo it**: Too many animations can be distracting
3. **Performance first**: GPU-accelerated properties (transform, opacity)
4. **Accessibility**: Respect `prefers-reduced-motion`
5. **Meaningful motion**: Animations should guide user attention

## 📝 Tutorial Steps Structure

```jsx
{
  title: "Step Title",
  description: "Detailed description",
  icon: LucideIconComponent,
  color: "blue" | "green" | "purple" | "red" | "teal" | "indigo",
  
  // Optional properties (render conditionally)
  details: ["Detail 1", "Detail 2"],
  categories: [{name: "Name", icon: Icon, color: "color"}],
  workflow: ["Step 1", "Step 2"],
  features: ["Feature 1", "Feature 2"]
}
```

## 🎨 Icon Components (Lucide React)

```jsx
import {
  DollarSign,    // Money, currency
  TrendingUp,    // Growth, increase
  PieChart,      // Analytics, reports
  Shield,        // Security, protection
  Users,         // Groups, teams
  Tag,           // Categories, labels
  CreditCard,    // Accounts, payments
  Calendar,      // Dates, scheduling
  Repeat,        // Recurring, loop
  UserCheck,     // User roles, verification
  ChevronRight,  // Navigation, next
  ChevronLeft,   // Navigation, back
  ArrowRight,    // Forward, continue
  Play,          // Start, begin
  X              // Close, exit
} from 'lucide-react'
```

## 🔄 State Management

```jsx
const [showTutorial, setShowTutorial] = useState(false)
const [tutorialStep, setTutorialStep] = useState(0)
const [[page, direction], setPage] = useState([0, 0])

// Open tutorial
setShowTutorial(true)

// Navigate
paginate(1)  // Next
paginate(-1) // Previous

// Jump to step
setTutorialStep(5)

// Close tutorial
setShowTutorial(false)
```

## 🎬 Animation Timings

| Animation Type | Duration | Easing |
|---------------|----------|---------|
| Fade In/Out | 0.3-0.5s | ease-in-out |
| Slide | 0.5s | spring |
| Scale | 0.2s | spring |
| Rotate | 2s | linear (infinite) |
| Color Change | 3s | ease (infinite) |
| Page Transition | 0.5s | ease-in-out |

## 📱 Responsive Considerations

```jsx
// Desktop/Tablet
<div className="grid md:grid-cols-2 gap-12">

// Mobile adjustments
<div className="max-w-4xl mx-auto">

// Modal sizing
<div className="max-w-4xl w-full max-h-[90vh]">
```

## 🐛 Common Issues & Solutions

### Issue 1: Animation not triggering
```jsx
// ❌ Problem
<motion.div animate="visible" />

// ✅ Solution - Use initial prop
<motion.div initial="hidden" animate="visible" />
```

### Issue 2: Exit animation not working
```jsx
// ❌ Problem
{show && <motion.div />}

// ✅ Solution - Wrap with AnimatePresence
<AnimatePresence>
  {show && <motion.div />}
</AnimatePresence>
```

### Issue 3: Stagger not working
```jsx
// ❌ Problem
<motion.div variants={itemVariants} />

// ✅ Solution - Need parent container
<motion.div variants={containerVariants}>
  <motion.div variants={itemVariants} />
</motion.div>
```

## 🎯 Testing Animations

```jsx
// Test different states
console.log('Tutorial Step:', tutorialStep)
console.log('Show Tutorial:', showTutorial)
console.log('Page Direction:', direction)

// Debug animation values
<motion.div
  animate={{ x: 100 }}
  onAnimationStart={() => console.log('Started')}
  onAnimationComplete={() => console.log('Completed')}
/>
```

## 📚 Additional Resources

- [Framer Motion Docs](https://www.framer.com/motion/)
- [Lucide Icons](https://lucide.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/)

---

**Happy Animating! 🎨✨**
