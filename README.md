# breadislife.app

Static site for Bread is Life, served by GitHub Pages (`CNAME`: breadislife.app).
Pushing to `main` makes changes live.

- `index.html`: the page, with the tasting-card note and the interest form.
- `form.json`: the interest form's questions and Google Form IDs. The page builds the form
  from this file, and the iPhone app reads the same file.
- `menu.json`: the menu the iPhone app shows. With `preordersOpen` true and an `orderUrl`
  (the Square Online order page), the site and app show Order buttons: see `print/preorders.md`.
- `loaf.json`: the free Country Sourdough loaf offer shown after someone sends the form (see below).
- `print/`: the tasting card text and its QR code (to https://breadislife.app/#form).
  Not published; `_config.yml` excludes it.

Preview locally:

```bash
python3 -m http.server 8765
```

## The Google Form

`form.json` is connected to the Google Form "Fresh sourdough in Enfield: would you buy it?"
in the don@donstech.com account, which fills a linked Google Sheet. Both were made by
`tools/create-google-form.gs` (Apps Script), so the questions match `form.json` exactly.

If you change a question's wording or options here, change it in the Google Form too, or
answers may not land in the right column. Adding or removing a question needs its entry ID:
in the form, ⋮ > **Get pre-filled link**, fill the question in, **Get link**, and copy the
`entry.NNN` from the link into that question's `entry`.

## Free Country Sourdough loaf

After someone sends the interest form, the page offers a free Country Sourdough loaf and asks for a
pickup time, their name and email or phone. Claims go to a separate Google Form,
"Bread is Life: free Country Sourdough loaf pickups", and its Sheet, so they don't mix with the survey
answers. You send each person the address and confirm.

Edit `loaf.json` and push to change it. `days` is empty until you choose giveaway days. Add one like this:

    { "date": "2026-12-20", "label": "Sunday, December 20", "open": true,
      "slots": ["10–11 a.m.", "11 a.m.–noon", "noon–1 p.m."] }

Wednesday slots: `"3–4 p.m.", "4–5 p.m.", "5–6 p.m."`.

- **Close a day** once it's full (about 6 loaves to start): set that day's `"open": false`.
- **Change times:** edit that day's `slots`.
- **Start or stop the offer:** set the top-level `"open"` to `true` or `false`.

Each day stops taking claims the day before, so there's time to bake. When no days are
open, the offer (and the line about it in the note at the top) disappears.
