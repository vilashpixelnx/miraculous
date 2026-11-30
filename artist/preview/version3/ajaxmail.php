<?php
// Contact form handler. Edit the two addresses below before going live.
$to_email   = 'hello@yourdomain.com';
$from_email = 'no-reply@yourdomain.com';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $clean = function ($key) {
        return isset($_POST[$key]) ? htmlspecialchars(trim($_POST[$key]), ENT_QUOTES, 'UTF-8') : '';
    };
    $name    = $clean('full_name');
    $email   = isset($_POST['email']) ? filter_var(trim($_POST['email']), FILTER_VALIDATE_EMAIL) : false;
    $subject = $clean('subject');
    $budget  = $clean('budget');
    $message = $clean('message');

    if ($name !== '' && $email && $message !== '') {
        $body  = '<p><b>Name:</b> ' . $name . '</p>';
        $body .= '<p><b>Email:</b> ' . $email . '</p>';
        $body .= '<p><b>Subject:</b> ' . $subject . '</p>';
        if ($budget !== '') { $body .= '<p><b>Budget:</b> ' . $budget . '</p>'; }
        $body .= '<p><b>Message:</b><br>' . nl2br($message) . '</p>';

        $headers  = "MIME-Version: 1.0\r\n";
        $headers .= "Content-type:text/html;charset=UTF-8\r\n";
        $headers .= "From: <" . $from_email . ">\r\n";
        $headers .= "Reply-To: <" . $email . ">\r\n";

        echo mail($to_email, 'New message: ' . ($subject !== '' ? $subject : 'Contact form'), $body, $headers) ? 1 : 0;
        exit;
    }
}
echo 0;
