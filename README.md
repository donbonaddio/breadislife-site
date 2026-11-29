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

## The Google Form

`form.json` is connected to the Google Form "Fresh sourdough in Enfield: would you buy it?"
in the don@donstech.com account, which fills a linked Google Sheet. Both were made by
`tools/create-google-form.gs` (Apps Script), so the questions match `form.json` exactly.

If you change a question's wording or options here, change it in the Google Form too, or
answers may not land in the right column. Adding or removing a question needs its entry ID:
in the form, ⋮ > **Get pre-filled link**, fill the question in, **Get link**, and copy the
`entry.NNN` from the link into that question's `entry`.
