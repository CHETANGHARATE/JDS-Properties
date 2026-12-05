@extends('emails.layout')

@section('content')
    <h2 style="margin:0 0 12px;color:#10243A;font-size:18px;">Follow-Up Reminder</h2>
    <p style="margin:0 0 14px;font-size:14px;line-height:1.6;">
        This is a reminder to follow up on enquiry <strong>{{ $enquiry->reference_number }}</strong>.
    </p>
    <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-size:13px;border:1px solid #E2E8F0;">
        <tr style="background-color:#F4F5F7;">
            <td style="font-weight:700;width:38%;">Customer</td>
            <td>{{ $enquiry->full_name }} ({{ $enquiry->mobile_number }})</td>
        </tr>
        <tr>
            <td style="font-weight:700;">Current Status</td>
            <td>{{ ucwords(str_replace('_', ' ', $enquiry->status)) }}</td>
        </tr>
        <tr style="background-color:#F4F5F7;">
            <td style="font-weight:700;">Scheduled Follow-Up</td>
            <td>{{ $enquiry->follow_up_at?->format('d M Y, h:i A') }}</td>
        </tr>
    </table>
@endsection
