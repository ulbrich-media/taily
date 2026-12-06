{{--
    A short sample document for the letterhead settings page's preview: it
    only exists to show the saved letterhead around some body text, through
    the same layout every contract uses.
--}}
@extends('taily::contracts.layout')

@section('title', 'Vorschau Briefkopf')

@section('content')
    <p>
        Dies ist ein Beispieltext, der zeigt, wie der Briefkopf und die
        Fußzeile auf den erzeugten Verträgen aussehen. Der Inhalt des Vertrags
        steht zwischen Kopf- und Fußbereich.
    </p>
    <p>
        Bereits erzeugte Verträge behalten den Briefkopf, mit dem sie erstellt
        wurden.
    </p>
@endsection
