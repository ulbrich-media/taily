# ADR-020: Manual Signature Block Rendered with the Contract

## Status

Accepted. Supersedes the "Manual signing" section of [ADR-017](ADR-017-contract-templates-as-configuration.md).

## Context

ADR-017 decided that the download "zur manuellen Unterschrift" appends a page with signature lines to the frozen PDF with FPDI. Building it showed two problems:

- An appended page cannot be placed relative to the contract body. The signature lines end up on a page of their own even when they would fit under the last paragraph, and the page numbers in the footer do not count the appended page.
- The block must never split across pages. That is a layout rule, and dompdf (`page-break-inside: avoid`) can only apply it while it renders the document.

## Decision

The contract template takes a render option, `withManualSignatures`, off by default. When set, `contracts/partials/manual-signatures.blade.php` adds the block (two fields side by side, "Vermittler:in" and "Adoptant:in", each with a signature area, "Ort, Datum" line and printed name) after the body. It stays on the last page of the body if it fits, otherwise it moves whole onto a page of its own. Page numbers count the whole document.

The manual download re-renders the contract with the option on. It is not the frozen PDF with a page appended. The frozen PDF that digital signing stores is still rendered without the block, so the integrity chain of ADR-012/ADR-013 is untouched and the native process can still be started afterwards.

## Consequences

- ADR-017's claims that the frozen document is reused for the manual download, and that it works for every template without template changes, no longer hold. An installation that overrides `contracts/configured.blade.php` includes the partial itself to get the block.
- The manual download is a fresh render, so it shows the data as it is at download time, not as frozen at generation.
- The signature block is laid out together with the body, with no overlap with the footer.
