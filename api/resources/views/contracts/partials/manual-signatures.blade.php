{{--
    The signature block for a contract that is printed and signed by hand:
    two fields side by side, the mediator on the left and the adopter on the
    right. Shown only when the contract is rendered with the
    `manualSignatures` option (the download), never in the frozen PDF the
    digital signing flow stores.

    An installation that overrides contracts/configured.blade.php includes
    this partial itself to get the block (see ADR-013).
--}}
@push('styles')
        /* dompdf has no flex or grid, so the two fields are a fixed-width
           table. The wrapper, the rows and the cells all refuse to split,
           because dompdf honours page-break-inside on each of them
           unevenly. */
        .manual-signatures {
            margin-top: 36px;
            page-break-inside: avoid;
        }
        .manual-signatures table {
            table-layout: fixed;
            width: 100%;
            page-break-inside: avoid;
        }
        .manual-signatures tr,
        .manual-signatures td {
            page-break-inside: avoid;
            vertical-align: top;
            border: 0;
        }
        .manual-signatures td.signature-field {
            width: 44%;
        }
        .manual-signatures td.signature-gap {
            width: 12%;
        }
        .manual-signatures .signature-name {
            font-weight: bold;
            margin: 0;
        }
        .manual-signatures .signature-role {
            margin: 0 0 4px;
        }
        .manual-signatures .signature-space {
            height: 90px;
            border-bottom: 1px solid #2b2a22;
        }
        .manual-signatures .signature-space.place-date {
            height: 50px;
        }
        .manual-signatures .signature-caption {
            font-size: 10px;
            color: #6f6f66;
            margin: 2px 0 10px;
        }
@endpush

@php
    $mediatorName = trim((string) ($adoption->mediator?->full_name ?? ''));
    $adopterName = trim((string) $adoption->applicant_full_name);
@endphp

<div class="manual-signatures">
    <h2>Unterschriften</h2>
    <table>
        <tr>
            @foreach([['Vermittler:in', $mediatorName], ['Adoptant:in', $adopterName]] as [$role, $name])
                <td class="signature-field">
                    <p class="signature-name">{{ $name }}&nbsp;</p>
                    <p class="signature-role">{{ $role }}</p>
                    <div class="signature-space"></div>
                    <p class="signature-caption">Unterschrift</p>
                    <div class="signature-space place-date"></div>
                    <p class="signature-caption">Ort, Datum</p>
                </td>
                @if($loop->first)
                    <td class="signature-gap"></td>
                @endif
            @endforeach
        </tr>
    </table>
</div>
