@extends('emails.layout')

@section('content')
    <h2 style="margin:0 0 12px;color:#10243A;font-size:18px;">Thank You for Contacting JDS Properties</h2>
    <p style="margin:0 0 14px;font-size:14px;line-height:1.6;">
        Dear {{ $enquiry->full_name }},
    </p>
    <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">
        We have received your enquiry and assigned reference number <strong>{{ $enquiry->reference_number }}</strong>.
        Our real estate advisory team will review your requirements and reach out to you shortly.
    </p>
    @if($enquiry->property_code_snapshot)
    <p style="margin:0 0 16px;font-size:13px;background-color:#F4F5F7;padding:12px;border-left:3px solid #C5A45B;">
        <strong>Property Referenced:</strong> {{ $enquiry->property_code_snapshot }} — {{ $enquiry->property_title_snapshot }}
    </p>
    @endif
    <p style="margin:0;font-size:13px;color:#718096;">
        Warm regards,<br>
        <strong>JDS Properties Team</strong>
    </p>
@endsection
