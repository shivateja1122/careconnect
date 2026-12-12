<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'OPTIONS') {
    exit(0);
}

if ($method === 'POST') {
    // Create new request
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input || !isset($input['orgId']) || !isset($input['category']) || !isset($input['title']) || !isset($input['description']) || !isset($input['quantity']) || !isset($input['urgencyLevel'])) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Missing required fields: orgId, category, title, description, quantity, urgencyLevel'
        ]);
        exit();
    }
    
    try {
        $stmt = $pdo->prepare("INSERT INTO requests (orgId, category, title, description, quantity, urgencyLevel) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $input['orgId'],
            $input['category'],
            $input['title'],
            $input['description'],
            $input['quantity'],
            $input['urgencyLevel']
        ]);
        
        $requestId = $pdo->lastInsertId();
        
        echo json_encode([
            'success' => true,
            'message' => 'Request created successfully',
            'data' => ['requestId' => $requestId]
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
    
} elseif ($method === 'GET') {
    // Get all requests with organization details
    try {
        $stmt = $pdo->query("
            SELECT r.*, u.name as orgName, u.location as orgLocation 
            FROM requests r 
            JOIN users u ON r.orgId = u.userId 
            ORDER BY r.createdAt DESC
        ");
        $requests = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'message' => 'Requests fetched successfully',
            'data' => $requests
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
    
} else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed'
    ]);
}
?>
