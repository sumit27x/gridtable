# 📦 Changelog — JQWidgets Grid Application

All notable changes in this project are documented in a structured and production-ready format.

## [1.0.0] — Project Initialization

### 🚀 Setup & Core Integration
- Initialized Next.js application
- Installed and configured JQWidgets (jqxGrid)
- Created basic project structure:
  - Grid component setup
  - API layer using Next.js Route Handler
  - Static JSON file as initial data source

### 📊 Data Layer
- Created `products.json` with dummy user records
- Integrated API to fetch and bind data into JQX Grid


## [1.1.0] — Grid Core Features

### ✏️ Grid Functionality
- Enabled inline cell editing
- Implemented Add New Row functionality
- Added sorting and pagination support
- Integrated auto-save mechanism (PUT/POST API calls)

### 🧠 Data Handling
- Optimized state handling for grid updates
- Ensured real-time sync between UI and JSON backend


## [1.2.0] — Validation & Data Integrity

### ✅ Form Validation
- Added Email validation (valid email format only)
- Added Contact validation (numeric input only)
- Prevented invalid data submission to backend


## [1.3.0] — Conditional Styling (Age Highlighting)

### 🎨 UI Enhancements
- Applied conditional row/cell styling based on Age:
  - Age > 50 → Red color (high age group)
  - Age ≤ 50 → Green color (normal/younger group)
- Helps in quick visual interpretation of data


## [1.4.0] — Backend API Integration

### 🔌 API Development
- Created REST API using Next.js route handlers:
  - GET → Fetch all records
  - POST → Add new user data
  - PUT → Update existing user row

### 💾 JSON Persistence
- Implemented file-based storage using `products.json`
- Added `cleanRow()` to remove internal grid metadata before saving
- Ensured real-time update of JSON file on edit/add actions


## [1.5.0] — Inline Row Creation System

### ➕ Add Row Feature
- Added Add Row button in grid toolbar
- Auto-generated incremental ID logic
- Prevented duplicate row creation using debounce guard
- Newly added rows marked as `isNew` for tracking first-time save


## [1.6.0] — Group By & Filtering System

### 📂 Data Grouping
- Added Group By dropdown filter in toolbar
- Supported grouping options:
  - Age Group
  - Location
  - User Name
  - None (reset grouping)
- Implemented dynamic grouping using grid API (`addgroup`, `cleargroups`)
- Improved UX for dataset analysis


## [1.7.0] — Mobile Responsive UI

### 📱 Mobile Optimization
- Created responsive card layout for mobile devices
- Grid automatically switches to card view on screen width < 768px
- Each user displayed in clean card format with icons

### 🎯 UX Improvements
- Simplified mobile data viewing experience
- Better spacing and structured layout for small screens


## [1.8.0] — Bug Fixes & Stability Improvements

### 🛠 Fixes
- Fixed duplicate ID issue while adding new rows
- Fixed stale state issue using refs (`rowsRef`, `groupFieldRef`)
- Removed unnecessary JQX internal metadata before saving
- Fixed grouping persistence issues during re-render