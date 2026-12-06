# Legal documents

An instance publishes two legal documents: the data protection statement (Datenschutzerklärung) and the imprint (Impressum). Admins set them up under *Einstellungen → Rechtliches*; every signed-in user may read the settings.

## Modes

Each document is in one of two modes:

- **Inhalt in Taily** (default): formatted text written in the rich text editor (`RichTextProfile::Document`). Besides bold, highlight, italic, headings, lists and links, the editor offers strikethrough, inline code, block quotes and horizontal rules.
- **Externer Link**: an `http(s)` URL. The URL is required in this mode.

Both modes keep their data, so switching the mode does not lose the text or the URL. Only the active mode is served publicly.

## Public pages

| Page | API |
| --- | --- |
| `/data-protection` | `GET /internal/legal/privacy` |
| `/imprint` | `GET /internal/legal/imprint` |

No login is needed. In content mode the page shows its headline and the content, or the note "Noch nicht hinterlegt" while nothing is written yet. In link mode the page redirects to the external URL.

## Contract signing

The contract sign page links the data protection page below the "Ich akzeptiere die Datenschutzerklärung." checkbox (outside its label, so the checkbox stays a plain labelled control). It opens in a new tab. The link points to the in-app pages, so the redirect logic lives in one place.

## Storage

`instance_settings` (key `legal.privacy` / `legal.imprint`, value `{mode, url, content}`), handled by `Taily\Support\LegalDocuments`.

Out of scope: a footer with these links and the links on the application form.
