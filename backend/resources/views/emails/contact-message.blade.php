@extends('emails.layout')

@section('content')
    <h2 style="margin:0 0 12px;color:#10243A;font-size:18px;">New Contact Us Message</h2>
    <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-size:13px;border:1px solid #E2E8F0;">
        <tr style="background-color:#F4F5F7;">
            <td style="font-weight:700;width:38%;">Reference</td>
            <td>{{ $contactMessage->reference_number }}</td>
        </tr>
        <tr>
            <td style="font-weight:700;">Name</td>
            <td>{{ $contactMessage->full_name }}</td>
        </tr>
        <tr style="background-color:#F4F5F7;">
            <td style="font-weight:700;">Mobile</td>
            <td>{{ $contactMessage->mobile_number }}</td>
        </tr>
        @if($contactMessage->email)
        <tr>
            <td style="font-weight:700;">Email</td>
            <td>{{ $contactMessage->email }}</td>
        </tr>
        @endif
        @if($contactMessage->subject)
        <tr style="background-color:#F4F5F7;">
            <td style="font-weight:700;">Subject</td>
            <td>{{ $contactMessage->subject }}</td>
        </tr>
        @endif
        <tr>
            <td style="font-weight:700;vertical-align:top;">Message</td>
            <td>{{ $contactMessage->message }}</td>
        </tr>
    </table>
@endsection
