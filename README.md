
# Freelance Pricing Assistant

A professional single-page web application designed for freelancers to objectively calculate project prices based on scope, technical complexity, and project risk factors. Built with React 18, TypeScript, and Tailwind CSS.

## How to Run
1. Ensure the files `index.html`, `index.tsx`, `App.tsx`, `constants.ts`, `types.ts`, and `metadata.json` are in the same directory.
2. Open `index.html` in any modern web browser.

## How to Modify Configuration
All scoring logic, currency, and pricing tiers are located in `constants.ts`.
- **Base Prices:** Edit the `priceBrackets` array to change how score ranges map to dollars.
- **Modifiers:** Edit the `modifiers` object to adjust percentage increases for urgency or risk.
- **Scoring:** Change point values in the `scoring` object to weight features or project types differently.

## Example Scenarios

### Scenario 1: Simple Landing Page
- **Project Type:** Simple Website (10 pts)
- **Features:** 2 (5 pts)
- **Complexity:** Low (5 pts)
- **Deadline:** Normal (0 pts)
- **Risk:** Clear (0 pts)
- **Maintenance:** No
- **Expected Outcome:** 
  - Total Score: 20
  - Base Price: $200
  - Modifiers: None
  - **Final Price: $200.00**

### Scenario 2: Standard Web App (Urgent)
- **Project Type:** Web App (20 pts)
- **Features:** 6 (10 pts)
- **Complexity:** Medium (10 pts)
- **Deadline:** Urgent (10 pts)
- **Risk:** Somewhat unclear (5 pts)
- **Maintenance:** Yes
- **Expected Outcome:**
  - Total Score: 55
  - Base Price: $1,000
  - Modifiers: Urgent (+20% = $200), Maintenance (+$50)
  - **Final Price: $1,250.00**

### Scenario 3: Complex Backend Integration
- **Project Type:** Backend / API (15 pts)
- **Features:** 10 (15 pts)
- **Complexity:** High (20 pts)
- **Deadline:** Normal (0 pts)
- **Risk:** Very unclear (10 pts)
- **Maintenance:** No
- **Expected Outcome:**
  - Total Score: 60
  - Base Price: $1,000
  - Modifiers: Very Unclear (+15% = $150)
  - **Final Price: $1,150.00**

## Acceptance / Testing Checklist
- [ ] App renders without console errors.
- [ ] Calculations for the 3 scenarios above match the predicted final prices.
- [ ] "Copy Quote" function adds a readable plain-text summary to the clipboard.
- [ ] Responsive layout works correctly on mobile screens.
- [ ] Warning appears if total score exceeds 100.
- [ ] Modifying `constants.ts` values updates the UI immediately upon refresh/re-calculation.

To modify the base price mapping and modifiers, open `constants.ts` and locate the `priceBrackets` and `modifiers` objects. You can change the `price` property in any bracket or update the `urgentPercentage` decimal.

**Suggested Follow-up Prompts:**
1. Add a FastAPI + SQLite backend to save generated quotes and export them as PDFs.
2. Add a negotiation slider to generate low/medium/high confidence quotes.
3. Integrate a client-facing "Approval Dashboard" where clients can see the breakdown and sign the quote electronically.
