# breadislife.app

Static site for Bread is Life, served by GitHub Pages (`CNAME`: breadislife.app).
Pushing to `main` makes changes live.

- `index.html`: the page, with the tasting-card note and the interest form.
- `form.json`: the interest form's questions and Google Form IDs. The page builds the form
  from this file, and the iPhone app reads the same file.
- `menu.json`: the menu the iPhone app shows.
- `print/`: the tasting card text and its QR code (to https://breadislife.app/#form).
  Not published; `_config.yml` excludes it.

Preview locally:

```bash
python3 -m http.server 8765
```

## Connecting the form to Google Forms

Until `googleFormId` and every `entry` in `form.json` are filled in, the Send button
tells people to email don@donstech.com instead.

1. Create the Google Form from `sourdough-bakery/interest-form.md`, with the questions in
   the same order and the answer options spelled exactly as in `form.json`
   (watch the "×" and "¾"). Question 9's "Other" must be an
   ordinary option named Other, not Google's "Other:" text option.
2. Keep it as **one section** with question 6 optional. The site and app only show
   question 6 after "Maybe", and a one-section form accepts posts without extra
   page-history fields. Don't turn on "Collect email addresses" or "Limit to 1 response"
   (both need a Google sign-in, which a post from the site can't do).
3. In Responses, link it to a Google Sheet. Set the confirmation message to the one in
   `form.json` (it gives the email address, not the phone number).
4. Get the IDs: ⋮ > **Get pre-filled link**, fill every question, **Get link**, copy it.
   The link looks like `https://docs.google.com/forms/d/e/FORM_ID/viewform?entry.123=...`.
   Put `FORM_ID` in `googleFormId` and each `entry.NNN` in that question's `entry`
   (for example `"entry": "entry.123456789"`).
5. Push, then send one test response from the site and check it reaches the Sheet.
