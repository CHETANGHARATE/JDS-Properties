@extends('emails.layout')

@section('content')
    <h2 style="margin:0 0 12px;color:#10243A;font-size:18px;">{{ $headline }}</h2>
    <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#243447;">
        A new enquiry has been submitted on the JDS Properties website. Details are below:
    </p>

    <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-size:13px;border:1px solid #E2E8F0;">
        <tr style="background-color:#F4F5F7;">
            <td style="font-weight:700;width:38%;border-bottom:1px solid #E2E8F0;">Reference Number</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ $enquiry->reference_number }}</td>
        </tr>
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Enquiry Type</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ ucwords(str_replace('_', ' ', $enquiry->enquiry_type)) }}</td>
        </tr>
        <tr style="background-color:#F4F5F7;">
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Full Name</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ $enquiry->full_name }}</td>
        </tr>
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Mobile Number</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ $enquiry->mobile_number }}</td>
        </tr>
        @if($enquiry->email)
        <tr style="background-color:#F4F5F7;">
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Email</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ $enquiry->email }}</td>
        </tr>
        @endif
        @if($enquiry->property_code_snapshot)
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Property Reference</td>
            <td style="border-bottom:1px solid #E2E8F0;">
                {{ $enquiry->property_code_snapshot }} — {{ $enquiry->property_title_snapshot }}
            </td>
        </tr>
        @endif
        @if($enquiry->preferred_location)
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Location</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ $enquiry->preferred_location }}</td>
        </tr>
        @endif
        @if($enquiry->property_category_input)
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Property Category</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ $enquiry->property_category_input }}</td>
        </tr>
        @endif
        @if($enquiry->property_area_input)
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Property Area</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ $enquiry->property_area_input }}</td>
        </tr>
        @endif
        @if($enquiry->expected_price)
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Expected Selling Price</td>
            <td style="border-bottom:1px solid #E2E8F0;">₹ {{ number_format((float) $enquiry->expected_price, 0) }}</td>
        </tr>
        @endif
        @if($enquiry->budget_min || $enquiry->budget_max)
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Budget Range</td>
            <td style="border-bottom:1px solid #E2E8F0;">
                {{ $enquiry->budget_min ? '₹ ' . number_format((float) $enquiry->budget_min, 0) : 'Any' }}
                –
                {{ $enquiry->budget_max ? '₹ ' . number_format((float) $enquiry->budget_max, 0) : 'Any' }}
            </td>
        </tr>
        @endif
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Preferred Language</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ strtoupper($enquiry->preferred_language) }}</td>
        </tr>
        @if($enquiry->source_page)
        <tr>
            <td style="font-weight:700;border-bottom:1px solid #E2E8F0;">Source Page</td>
            <td style="border-bottom:1px solid #E2E8F0;">{{ $enquiry->source_page }}</td>
        </tr>
        @endif
        @if($enquiry->message)
        <tr>
            <td style="font-weight:700;vertical-align:top;">Message</td>
            <td>{{ $enquiry->message }}</td>
        </tr>
        @endif
    </table>
@endsection
