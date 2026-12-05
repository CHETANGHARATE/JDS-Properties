@extends('emails.layout')

@section('content')
    <h2 style="margin:0 0 12px;color:#10243A;font-size:18px;">Enquiry Assigned to You</h2>
    <p style="margin:0 0 14px;font-size:14px;line-height:1.6;">
        Hello {{ $assignee->name }},
    </p>
    <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">
        Enquiry <strong>{{ $enquiry->reference_number }}</strong> from <strong>{{ $enquiry->full_name }}</strong>
        ({{ $enquiry->mobile_number }}) has been assigned to you for follow-up.
    </p>
    @if($note)
    <p style="margin:0 0 16px;font-size:13px;background-color:#F4F5F7;padding:12px;border-left:3px solid #C5A45B;">
        <strong>Assignment Note:</strong> {{ $note }}
    </p>
    @endif
    <p style="margin:0;font-size:13px;color:#718096;">
        Please sign in to the JDS Properties Admin CRM to view full details and update status.
    </p>
@endsection
