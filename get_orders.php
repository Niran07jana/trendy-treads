<?php
/**
 * get_orders.php — Trendy Threads
 * POST /api/get_orders.php
 * Body: { "email": "user@email.com" }
 * Returns all orders for that user, newest first.
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

require_once 'db.php';

$input = json_decode(file_get_contents('php://input'), true);
$email = trim($input['email'] ?? '');

if (!$email) {
    echo json_encode(['success' => false, 'message' => 'Email required.']);
    exit;
}

$db = getDB();

$stmt = $db->prepare(
    'SELECT order_id, items_json, total, ship_name, ship_phone,
            ship_address, ship_city, ship_state, ship_pincode,
            status, placed_at
     FROM orders
     WHERE user_ref = ?
     ORDER BY placed_at DESC'
);
$stmt->bind_param('s', $email);
$stmt->execute();
$result = $stmt->get_result();

$orders = [];
while ($row = $result->fetch_assoc()) {
    $orders[] = [
        'order_id' => $row['order_id'],
        'items'    => json_decode($row['items_json'], true),
        'total'    => (float)$row['total'],
        'status'   => $row['status'],
        'date'     => date('d M Y, h:i A', strtotime($row['placed_at'])),
        'shipping' => [
            'name'    => $row['ship_name'],
            'phone'   => $row['ship_phone'],
            'address' => $row['ship_address'],
            'city'    => $row['ship_city'],
            'state'   => $row['ship_state'],
            'pincode' => $row['ship_pincode'],
        ]
    ];
}

$stmt->close();
$db->close();

echo json_encode(['success' => true, 'orders' => $orders]);
