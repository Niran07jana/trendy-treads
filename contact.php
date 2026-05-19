<?php
/**
 * contact.php — Trendy Threads Contact Form Handler
 * Receives POST data from jQuery AJAX and sends email / saves to file.
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
    exit;
}

// ── Sanitize inputs ────────────────────────────────────────────────────────
function clean($val) {
    return htmlspecialchars(strip_tags(trim($val)), ENT_QUOTES, 'UTF-8');
}

$name    = clean($_POST['name']    ?? '');
$email   = clean($_POST['email']   ?? '');
$phone   = clean($_POST['phone']   ?? '');
$subject = clean($_POST['subject'] ?? '');
$message = clean($_POST['message'] ?? '');

// ── Validate ───────────────────────────────────────────────────────────────
$errors = [];

if (empty($name) || strlen($name) < 2)
    $errors[] = 'Name is required (min 2 chars).';

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL))
    $errors[] = 'A valid email is required.';

if (empty($subject))
    $errors[] = 'Subject is required.';

if (empty($message) || strlen($message) < 10)
    $errors[] = 'Message must be at least 10 characters.';

if (!empty($errors)) {
    echo json_encode(['status' => 'error', 'message' => implode(' ', $errors)]);
    exit;
}

// ── Save to log file (works on any host) ──────────────────────────────────
$logFile = __DIR__ . '/contact_submissions.log';
$logEntry = sprintf(
    "[%s]\nName: %s\nEmail: %s\nPhone: %s\nSubject: %s\nMessage: %s\n%s\n",
    date('Y-m-d H:i:s'),
    $name, $email, $phone, $subject, $message,
    str_repeat('-', 50)
);
file_put_contents($logFile, $logEntry, FILE_APPEND | LOCK_EX);

// ── Send Email (configure SMTP or use mail()) ─────────────────────────────
$to      = 'hello@trendythreads.in';   // ← Change to your email
$subjectLine = "New Contact: " . ucfirst($subject) . " from $name";
$body    = "You have a new message from your website:\n\n"
         . "Name    : $name\n"
         . "Email   : $email\n"
         . "Phone   : $phone\n"
         . "Subject : $subject\n"
         . "Message :\n$message\n";

$headers = "From: noreply@trendythreads.in\r\n"
         . "Reply-To: $email\r\n"
         . "X-Mailer: PHP/" . phpversion();

// Uncomment this line on a server that supports mail():
// mail($to, $subjectLine, $body, $headers);

// ── Success ────────────────────────────────────────────────────────────────
echo json_encode([
    'status'  => 'success',
    'message' => 'Your message has been received. We\'ll get back to you soon!'
]);
?>
