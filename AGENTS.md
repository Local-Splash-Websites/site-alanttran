<!-- vibesite:standard begin (maintained by Deploy; edit below the end marker) -->
# Agent guide: this repository is a VibeSite

This site follows the shared VibeSite standard. **Before changing anything, read the VibeSite agent guide:**
https://github.com/Local-Splash-Websites/.github/blob/main/AGENTS.md
(plain text: https://raw.githubusercontent.com/Local-Splash-Websites/.github/main/AGENTS.md)

It is the one guide for every site in the organization: the layout, the deploy contract, lead forms, the shared
runtime, `data/site.json`, `config/cta.json` and how to verify a change. Its specs:
[`data/site.json`](https://github.com/Local-Splash-Websites/.github/blob/main/docs/site-json.md),
[`config/cta.json`](https://github.com/Local-Splash-Websites/.github/blob/main/docs/cta.md).

If you can't open it, at least: don't edit `data/site.json`, `build/`, `Dockerfile` or `apache/` (Deploy owns them);
never type a business fact into a page; put popups and bars only in `config/cta.json`; check with
`python build/render.py`; work on a branch and open a pull request.

Deploy keeps this block up to date. Put notes about this particular site below the end marker.
<!-- vibesite:standard end -->

## Notes for this site

- **`src/` is the source.** `build/build.py`, `content/` and `src/static/` are left over from the first build and no longer produce the live pages.
- **`data/site.json` holds another business's details** (Marie Leslie Photography, Albuquerque; profile 577). Don't use `{{ business.* }}` here, and don't add calls to action that use the business phone, until Deploy corrects the record. Page facts are typed in for that reason.
- **`src/.htaccess` has no effect** (`AllowOverride None`). Pages are flat files (`src/about.html`), so `/about` and `/about/` both work. Old WordPress and Duda addresses are small redirect pages, such as `src/about-us.html`; replace them with server redirects if Deploy adds support.
- **Questions and answers are in the page markup** because the site build doesn't embed `config/faq.json` yet. Move them when it does. Keep the visible text and the `FAQPage` data the same.
- Medical wording and the doctor's training need Dr. Tran's approval before they change.
