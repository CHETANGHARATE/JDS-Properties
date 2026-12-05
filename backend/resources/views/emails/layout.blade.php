<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $subjectLine ?? 'JDS Properties Notification' }}</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F5F7;font-family:Arial,Helvetica,sans-serif;color:#243447;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4F5F7;padding:28px 16px;">
        <tr>
            <td align="center">
                <table width="620" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:6px;overflow:hidden;">
                    <tr>
                        <td style="background-color:#10243A;padding:24px 28px;border-bottom:3px solid #C5A45B;">
                            <div style="font-size:20px;font-weight:700;color:#FFFFFF;letter-spacing:0.5px;">JDS PROPERTIES</div>
                            <div style="font-size:12px;color:#C5A45B;margin-top:4px;">Building Trust, Creating Opportunities.</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px;">
                            @yield('content')
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color:#F4F5F7;padding:16px 28px;border-top:1px solid #E2E8F0;font-size:12px;color:#718096;">
                            JDS Properties &bull; Maharashtra, India<br>
                            This is an automated notification from the JDS Properties platform.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
