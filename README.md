# EquiPay

A premium fintech mobile app for group expense management, balance calculation, and optimized settlements — built with React Native CLI. Fully offline, no backend required.

## Features

- **Group Management** — Create groups, add members by name
- **Expense Tracking** — Add expenses with equal, unequal, or percentage splits
- **Smart Settlements** — Min Cash Flow algorithm minimizes transaction count
- **Debt Graph** — SVG visualization of who owes whom
- **Individual Summary** — Aggregate balances across all groups
- **CRED-inspired UI** — AMOLED dark theme, card-based layout, smooth Reanimated animations
- **Offline-first** — SQLite as the single source of truth

## Tech Stack

| Layer      | Technology                      |
| ---------- | ------------------------------- |
| Framework  | React Native CLI + TypeScript   |
| State      | Zustand                         |
| Database   | react-native-sqlite-storage     |
| Navigation | React Navigation (native stack) |
| Animations | React Native Reanimated         |
| Charts     | react-native-svg                |

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Install iOS pods
cd ios && pod install && cd ..

# 3. Run on iOS
npx react-native run-ios

# 4. Run on Android
npx react-native run-android
```

## Folder Structure

```
src/
  components/     # Reusable UI components
  screens/        # Screen-level components
  navigation/     # React Navigation setup
  store/          # Zustand stores
  database/       # SQLite schema, helpers, seed data
  utils/          # Settlement algorithm, ID generation
  hooks/          # Custom React hooks
  types/          # TypeScript type definitions
  theme/          # Colors, spacing, typography tokens
```

## Screens

| Screen       | Description                             |
| ------------ | --------------------------------------- |
| Home         | Group list + individual balance summary |
| Create Group | Form to create group with members       |
| Group Detail | Expenses, members, action buttons       |
| Add Expense  | Amount, payer, participants, split type |
| Settlement   | Min Cash Flow optimized settlements     |
| Graph        | SVG debt visualization                  |
| Profile      | User switching + app info               |

## Settlement Algorithm

Uses a greedy Min Cash Flow approach:

1. Calculate net balance per user (paid - owed)
2. Separate into creditors (+) and debtors (-)
3. Sort both by amount descending
4. Match highest debtor with highest creditor
5. Settle the minimum of the two, advance pointer

This minimizes the total number of transactions needed.

## Sample Data

The app seeds with:

- 4 users (Alice, Bob, Charlie, Diana)
- 2 groups (Goa Trip, Flat 402)
- 7 expenses with mixed split types

## Troubleshooting

If you're having issues, see the [React Native Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.
