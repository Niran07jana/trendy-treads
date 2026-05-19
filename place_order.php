<?php
/**
 * place_order.php — Trendy Threads
 * POST /api/place_order.php
 * Body: {
 *   order_id, user, total,
 *   items: [{ id, name, price, qty }],
 *   shipping: { name, phone, address, city, state, pincode }
 * }
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

require_once 'db.php';

$input    = json_decode(file_get_contents('php://input'), true);
$orderId  = $input['order_id'] ?? ('TT' . time());
$userRef  = $input['user']     ?? 'guest';
$items    = $input['items']    ?? [];
$total    = (float)($input['total'] ?? 0);
$ship     = $input['shipping'] ?? [];

// ── Validation ──
if (!$items || !$ship || !$total) {
    echo json_encode(['success' => false, 'message' => 'Invalid order data.']);
    exit;
}

$db = getDB();

// ── Insert order ──
$shipName    = $ship['name']    ?? '';
$shipPhone   = $ship['phone']   ?? '';
$shipAddress = $ship['address'] ?? '';
$shipCity    = $ship['city']    ?? '';
$shipState   = $ship['state']   ?? '';
$shipPincode = $ship['pincode'] ?? '';
$itemsJson   = json_encode($items);

$stmt = $db->prepare(
    'INSERT INTO orders
     (order_id, user_ref, items_json, total, ship_name, ship_phone,
      ship_address, ship_city, ship_state, ship_pincode, placed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())'
);
$stmt->bind_param(
    'sssdssssss',
    $orderId, $userRef, $itemsJson, $total,
    $shipName, $shipPhone, $shipAddress,
    $shipCity, $shipState, $shipPincode
);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'order_id' => $orderId]);
} else {
    echo json_encode(['success' => false, 'message' => 'Could not save order.']);
}

$stmt->close();
$db->close();
