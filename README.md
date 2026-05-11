# 📚 Daily Learning Tracker

A premium, fully-featured web application for tracking your daily learning progress, built with pure HTML5, CSS3, and Vanilla JavaScript. All data is stored locally in your browser using LocalStorage.

## ✨ Features

### Dashboard
- **Real-time Statistics**: Total study hours, topics learned, tasks completed, and productivity percentage
- **Streak Tracking**: Current and longest learning streaks
- **Beautiful Cards**: Premium glassmorphism design with gradient backgrounds

### Interactive Calendar
- **Monthly View**: Navigate through months with intuitive controls
- **Smart Indicators**: 
  - Color-coded productivity levels
  - Today's date highlighted
  - Entries marked with visual indicators
- **Click to View**: Click any date to see detailed entry information

### Study Entry Management
- **Comprehensive Form**:
  - Date selection
  - Subject tracking
  - Topics learned (multiple topics)
  - Study hours (supports decimals)
  - Tasks completed
  - Reflective notes
  - Mood tracking (Excellent, Good, Average, Poor)
  - Productivity rating (1-10 scale)
- **Full CRUD Operations**:
  - Create new entries
  - Update existing entries
  - Delete entries
  - Cancel operations

### Daily Detail View
- **Complete Entry Display**:
  - Subject and mood emoji
  - Study hours, tasks, and mood stats
  - Topics learned details
  - Completed tasks list
  - Personal notes

### To-Do List
- **Task Management**:
  - Add new tasks
  - Mark tasks as complete
  - Delete tasks
  - Toggle completion status
- **Smart Filtering**:
  - View all tasks
  - Filter pending tasks
  - Filter completed tasks

### Advanced Analytics
- **Weekly Study Hours**: Bar chart showing last 7 days of study
- **Subject Distribution**: Doughnut chart of hours spent per subject
- **Mood Distribution**: Pie chart showing mood patterns
- **Productivity Trend**: Line chart with 30-day productivity history

### Search & Filter
- **Search by**:
  - Subject name
  - Topics learned
  - Notes content
- **Filter by**:
  - Mood (Excellent, Good, Average, Poor)
  - Productivity range
  - Custom date ranges

### Data Management
- **Export Data**: Download all your data as a JSON file
- **Import Data**: Restore data from a previously exported JSON file
- **Backup & Restore**: Easy backup and recovery system
- **Clear All**: Nuclear option to clear all data (with confirmation)

### Theme Support
- **Dark Mode**: Premium dark theme with vibrant accents (default)
- **Light Mode**: Clean light theme for daytime use
- **Auto-save**: Theme preference is saved to LocalStorage

### Responsive Design
- **Desktop**: Full-featured layout with sidebar calendar
- **Tablet**: Optimized grid layout
- **Mobile**: Touch-friendly interface with full functionality

## 🛠️ Technology Stack

- **HTML5**: Semantic markup and structure
- **CSS3**: Advanced features including:
  - Glassmorphism effects
  - CSS Grid and Flexbox
  - Animations and transitions
  - CSS variables for theming
  - Responsive media queries
- **Vanilla JavaScript (ES6+)**: 
  - No frameworks or dependencies
  - Class-based architecture
  - LocalStorage API
- **Tailwind CSS**: Utility-first CSS framework
- **Chart.js**: Data visualization library
- **Google Fonts**: Beautiful typography (Geist, Playfair Display)

## 📦 Installation & Setup

### Option 1: Extract and Open (Easiest)

1. **Extract the ZIP file** to your desired location
2. **Open `index.html`** in your web browser
   - Double-click the file, or
   - Right-click → Open with → Browser of choice
3. **Start using immediately**!

No server, no installation, no dependencies required.

### Option 2: Local Server (Recommended)

If you want to run with a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

Then visit `http://localhost:8000` in your browser.

## 📁 Project Structure

```
daily-learning-tracker/
├── index.html          # Main HTML file
├── style.css           # Complete styling and animations
├── script.js           # Full application logic
├── README.md           # This file
└── assets/             # (if needed for future assets)
```

## 🚀 Quick Start Guide

### First Entry
1. **Open the app** in your browser
2. **Today's date** will be pre-filled (click calendar to change)
3. **Fill in the form**:
   - Subject: "JavaScript" or your topic
   - Topics: "Closures, Async/Await"
   - Hours: 2.5 (supports decimals)
   - Tasks: Number of tasks completed
   - Mood: Select your mood
   - Productivity: Drag the slider (1-10)
4. **Click "Save Entry"**
5. **View your progress** in the dashboard and calendar

### Navigate the Calendar
1. **Click any date** on the calendar to view/edit that day
2. **Use arrows** to go to previous/next month
3. **Today's date** has a special highlight and blue dot
4. **Entries** are shown with a light background
5. **Productivity levels** are indicated by colored dots

### Track To-Do Items
1. **Go to "To-Do List"** tab
2. **Type your task** and click "Add" or press Enter
3. **Check off completed** tasks with the checkbox
4. **Delete tasks** with the trash icon
5. **Filter** by All, Pending, or Completed

### View Analytics
1. **Click "Analytics"** tab
2. **See visualizations** of:
   - Weekly study hours
   - Subject distribution
   - Mood patterns
   - Productivity trend

### Export Your Data
1. **Open Settings** (gear icon)
2. **Click "Export Data"**
3. **JSON file** will download to your computer
4. **Keep as backup** of your learning progress

### Import Previously Exported Data
1. **Open Settings** (gear icon)
2. **Click "Import Data"**
3. **Select** a previously exported JSON file
4. **Your data** will be restored

## 💾 Data Storage

### Where is my data stored?
All data is stored in your browser's **LocalStorage**. This means:
- ✅ Data persists across browser sessions
- ✅ Data persists across computer restarts
- ✅ Data is completely private (stored only on your device)
- ✅ No internet required
- ⚠️ Data is lost if you clear browser cache (unless you export first)

### Data Structure
```javascript
{
  "entries": {
    "2026-05-11": {
      "subject": "JavaScript",
      "topics": "Closures, Async/Await",
      "hours": 3,
      "tasks": ["Task 1", "Task 2"],
      "notes": "Need more practice with promises",
      "mood": "Good",
      "productivity": 8,
      "createdAt": "2026-05-11T10:30:00.000Z"
    }
  },
  "todos": [
    {
      "id": 1715400600000,
      "text": "Review JavaScript closures",
      "completed": false,
      "createdAt": "2026-05-11T10:30:00.000Z"
    }
  ],
  "theme": "dark"
}
```

### How to Backup
1. Regularly export your data (Settings → Export Data)
2. Store the JSON file in a safe location
3. You can also upload to cloud storage (Google Drive, Dropbox, etc.)

### How to Restore
1. Open Settings → Import Data
2. Select the JSON file you exported
3. Your data will be instantly restored

## 🎨 Design Features

### Premium UI Elements
- **Glassmorphism**: Frosted glass effect on cards
- **Gradients**: Beautiful color transitions
- **Animations**: Smooth page transitions and interactions
- **Shadows**: Depth and dimension on interactive elements
- **Dark Mode**: Eye-friendly dark theme
- **Light Mode**: Clean, minimalist light theme

### Color Palette
- **Primary**: Indigo (#6366f1)
- **Secondary**: Purple (#a855f7)
- **Accent**: Emerald, Amber, Pink, Red
- **Theme-aware**: Colors adjust for light/dark mode

### Typography
- **Display**: Playfair Display (elegant serif)
- **Body**: Geist (modern sans-serif)
- **Monospace**: Geist Mono (code snippets)

## 🎯 Tips & Tricks

### Keyboard Shortcuts
- **Enter** in To-Do input: Add task quickly
- **Tab**: Navigate between form fields
- **Click date**: Quick view of that day's entry

### Best Practices
1. **End of day reflection**: Fill entry before sleep
2. **Be specific**: Detailed notes help future learning
3. **Track honestly**: Accurate mood/productivity helps patterns emerge
4. **Regular backups**: Export data weekly
5. **Review streaks**: Use streaks as motivation

### Productivity Tips
- Try to maintain a consistent learning streak
- Set realistic daily targets
- Review your weekly chart for patterns
- Use notes to document challenges and solutions

## 🔧 Troubleshooting

### Data not saving?
- **Check LocalStorage**: Open DevTools (F12) → Application → LocalStorage
- **Browser restrictions**: Some browsers limit LocalStorage. Try a different browser.
- **Clear cache**: Old data might conflict. Export, clear cache, reimport.

### Charts not showing?
- **Wait a moment**: Charts load after page renders
- **Add entries**: Charts need data to display
- **Refresh page**: F5 or Cmd+R

### Dark mode not working?
- **Refresh page**: Theme changes apply on next page load
- **Clear cache**: Old CSS might be cached

### Can't import file?
- **Check format**: Must be a valid JSON file exported from this app
- **File size**: Check that file isn't corrupted
- **Try again**: Sometimes a reload helps

## 📋 Browser Compatibility

- ✅ Chrome/Chromium (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest)
- ✅ Edge (Latest)
- ✅ Opera (Latest)
- ⚠️ IE11 (Not supported - uses ES6+)

## 🔐 Privacy & Security

- **100% Local**: All data stored only on your device
- **No Tracking**: No analytics or tracking code
- **No Cloud**: No data sent to servers
- **No Ads**: Completely ad-free
- **Open**: Full control over your data

## 📝 License

Free to use, modify, and distribute for personal use.

## 🎓 Learning Resources

### Related Topics to Track
- Programming Languages
- Web Development
- Data Science
- Design Skills
- Mathematics
- Languages
- Any skill you're learning!

### Integration Ideas
- Export to Excel for further analysis
- Share learning summaries with study groups
- Print entries for portfolio building

## 💡 Future Enhancement Ideas

Potential features for your consideration:
- Cloud sync across devices
- Collaborative learning tracking
- Mobile app version
- Weekly/monthly reports
- Goal setting and tracking
- Learning path recommendations
- Public portfolio generation
- Social accountability features

## 🆘 Support & Issues

If you encounter any issues:
1. **Check the Troubleshooting section** above
2. **Clear browser cache** and try again
3. **Try a different browser** to isolate issues
4. **Check DevTools Console** for error messages (F12)
5. **Export your data** before making major changes

## 🙏 Thank You

Thank you for using Daily Learning Tracker! We hope it helps you achieve your learning goals and track meaningful progress.

Happy Learning! 📚✨

---

**Version**: 1.0.0  
**Last Updated**: May 2026  
**Status**: Production Ready
