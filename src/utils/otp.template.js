export const otpTemplate = (otp) => `
<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verification Code</title>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        body {
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            padding: 20px;
        }
        .email-container {
            background-color: #ffffff;
            width: 100%;
            max-width: 500px;
            margin: 0 auto;
            padding: 40px 30px;
            border-radius: 16px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            text-align: center;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #4f46e5;
            margin-bottom: 20px;
        }
        h1 {
            color: #1f2937;
            font-size: 22px;
            margin-bottom: 10px;
        }
        p {
            color: #4b5563;
            font-size: 15px;
            line-height: 1.6;
            margin-bottom: 25px;
        }
        .otp-box {
            background-color: #f3f4f6;
            border: 2px dashed #4f46e5;
            border-radius: 12px;
            padding: 15px;
            margin: 20px 0;
            letter-spacing: 8px;
            font-size: 36px;
            font-weight: bold;
            color: #4f46e5;
        }
        .footer-note {
            font-size: 13px;
            color: #9ca3af;
            margin-top: 30px;
            border-top: 1px solid #e5e7eb;
            padding-top: 15px;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="logo">Welcome 👋</div>
        <h1>Email Verification</h1>
        <p>You have requested your verification code to complete your request. Use the code below to proceed:</p>

        <div class="otp-box">${otp}</div>

        <p style="font-size: 13px; color: #6b7280;">This code is valid for <strong>10 minutes</strong> only. Do not share this code with anyone to keep your account secure.</p>

        <div class="footer-note">
            If you didn't request this code, you can safely ignore this email.<br>
            All rights reserved &copy; 2026
        </div>
    </div>
</body>
</html>
`;