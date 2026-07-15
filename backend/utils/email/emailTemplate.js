const emailTemplate = ({
  title,
  heading,
  content,
  buttonText,
  buttonUrl,
}) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
</head>

<body style="
  margin:0;
  padding:0;
  background:#f5f7fb;
  font-family:Arial, Helvetica, sans-serif;
">

<table
  role="presentation"
  cellpadding="0"
  cellspacing="0"
  width="100%"
>
<tr>
<td align="center" style="padding:40px 20px;">

<table
  role="presentation"
  cellpadding="0"
  cellspacing="0"
  width="600"
  style="
    max-width:600px;
    background:#ffffff;
    border-radius:10px;
    overflow:hidden;
    box-shadow:0 4px 15px rgba(0,0,0,.08);
  "
>

<tr>
<td
  style="
    background:#2563eb;
    color:white;
    text-align:center;
    padding:24px;
  "
>
<h1 style="margin:0;font-size:28px;">
LocalLink
</h1>

<p style="margin-top:8px;font-size:14px;">
Connecting Local Services
</p>

</td>
</tr>

<tr>
<td style="padding:36px;">

<h2 style="margin-top:0;color:#1f2937;">
${heading}
</h2>

<div
  style="
    color:#4b5563;
    font-size:16px;
    line-height:1.7;
  "
>
${content}
</div>

${
  buttonText && buttonUrl
    ? `
<p style="margin-top:32px;text-align:center;">
<a
href="${buttonUrl}"
style="
background:#2563eb;
color:#fff;
padding:14px 24px;
border-radius:6px;
text-decoration:none;
display:inline-block;
font-weight:bold;
"
>
${buttonText}
</a>
</p>
`
    : ""
}

</td>
</tr>

<tr>
<td
style="
background:#f3f4f6;
padding:20px;
text-align:center;
font-size:13px;
color:#6b7280;
"
>

This is an automated email from <strong>LocalLink</strong>.

<br><br>

Please do not reply to this email.

</td>
</tr>

</table>

</td>
</tr>
</table>

</body>
</html>
`;
};

export default emailTemplate;