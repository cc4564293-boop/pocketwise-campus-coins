# Pocketwise Campus Coins

Build a premium, modern, fully functional student finance web application called "MoneyWise – Pocket Money and Savings Tracker".

IMPORTANT: Follow these requirements carefully.

DESIGN:

Premium dark-mode fintech dashboard.

Clean, professional and modern UI.

Emerald green accents with subtle gradients.

Responsive layout for laptops and mobile phones.

Smooth transitions and clear navigation.

Currency: Indian Rupees (₹).

MANDATORY FEATURES:

F1 – Add Entry:
Create an income and expense form with date, type, category, positive amount and optional note. Validate all required fields and reject negative amounts and impossible dates.

F2 – Saved History:
Display all transactions, newest first. Save data using browser localStorage so it remains after refresh and reopening.

F3 – Edit and Delete:
Allow users to edit and delete transactions. Update all dashboard calculations immediately.

F4 – Filter or Search:
Allow filtering by category and date range, or searching transactions.

F5 – Goal and Dashboard:
Allow users to set a savings target amount and target date. Show total income, total expenses, current balance, spending category chart and savings progress bar.

F6 – Smart Alerts:
Show at least two dynamic alerts:

Calculate how much the student needs to save daily to reach their dated goal.

Calculate the percentage of spending in the largest expense category.

TECHNICAL REQUIREMENTS:

No login or signup.

No backend required.

Browser localStorage for persistence.

Use fictional sample data only.

All features must work, not just look functional.

Mobile and desktop compatibility.

Build the application with clean, maintainable code. Prioritize all six mandatory features before adding optional extras.

Start by creating the complete application structure and functional dashboard.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://pocketwise-campus-coins.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f7778986-93fb-4cda-961c-e358fde829ec).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
