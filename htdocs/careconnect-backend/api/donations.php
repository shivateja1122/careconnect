<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit(0);
}

// Handle update first when explicitly requested via query param
if ($method === 'POST' && isset($_GET['update'])) {
    // Update via POST for servers that block PUT
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true);
    if (!$input || !is_array($input)) { $input = $_POST; }
    $donationId = $input['donationId'] ?? ($_GET['donationId'] ?? null);
    $status = $input['status'] ?? ($_GET['status'] ?? null);
    if (!$donationId || !$status) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Missing required fields: donationId, status']);
        exit();
    }
    $statusNorm = strtolower($status);
    if ($statusNorm === 'pending' || $statusNorm === 'confirmed' || $statusNorm === 'completed') {
        $status = $statusNorm;
    }
    try {
        $stmt = $pdo->prepare("UPDATE donations SET status = ? WHERE donationId = ?");
        $stmt->execute([ $status, $donationId ]);
        echo json_encode(['success' => true, 'message' => 'Donation status updated']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage() ]);
    }
} elseif ($method === 'POST') {
    // Create new donation
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input || !isset($input['requestId']) || !isset($input['donorId']) || !isset($input['donationType'])) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Missing required fields: requestId, donorId, donationType'
        ]);
        exit();
    }
    
    try {
        $stmt = $pdo->prepare("INSERT INTO donations (requestId, donorId, donationType, status) VALUES (?, ?, ?, ?)");
        $stmt->execute([
            $input['requestId'],
            $input['donorId'],
            $input['donationType'],
            $input['status'] ?? 'Pending'
        ]);
        
        $donationId = $pdo->lastInsertId();
        
        echo json_encode([
            'success' => true,
            'message' => 'Donation created successfully',
            'data' => ['donationId' => $donationId]
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
    
} elseif ($method === 'GET') {
    // Get all donations with request and donor details
    try {
        $stmt = $pdo->query("
            SELECT d.*, r.title as requestTitle, r.category, r.orgId, u.name as donorName, u.email as donorEmail
            FROM donations d 
            JOIN requests r ON d.requestId = r.requestId 
            JOIN users u ON d.donorId = u.userId 
            ORDER BY d.createdAt DESC
        ");
        $donations = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'message' => 'Donations fetched successfully',
            'data' => $donations
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
    
} elseif ($method === 'PUT') {
    // Update donation status (robust input parsing)
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true);
    if (!$input || !is_array($input)) { $input = $_POST; }
    $donationId = $input['donationId'] ?? ($_GET['donationId'] ?? null);
    $status = $input['status'] ?? ($_GET['status'] ?? null);
    if (!$donationId || !$status) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Missing required fields: donationId, status']);
        exit();
    }
    // normalize status
    $statusNorm = strtolower($status);
    if ($statusNorm === 'pending' || $statusNorm === 'confirmed' || $statusNorm === 'completed') {
        $status = $statusNorm;
    }
    try {
        $stmt = $pdo->prepare("UPDATE donations SET status = ? WHERE donationId = ?");
        $stmt->execute([ $status, $donationId ]);
        echo json_encode(['success' => true, 'message' => 'Donation status updated']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage() ]);
    }
} else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed'
    ]);
}
?>
